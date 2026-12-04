import { classifyDomain, domainFromUrl, siteKey, normalizeDomain } from "../shared/classify.js";
import { nextDialogueLine, takeLine, transitionLines } from "../shared/lines.js";
import { sanitizeSettings } from "../shared/settings.js";
import { sprayLinesFor } from "../shared/spray.js";
import {
  ALARM_NAME,
  MESSAGE,
  SPRAY_ALARM_NAME,
  STORAGE_KEYS,
  defaultOverrides,
  defaultSettings,
  defaultStats,
  defaultTimer,
} from "../shared/schema.js";
import { finishBreak, finishFocus, pauseTimer, phaseCue, reconcile, resetTimer, startTimer } from "../shared/timer.js";
import { watchTabChanges } from "./tabs.js";

let queue = Promise.resolve();
let dialogueState = null;
let activeCue = null;
let waitingLine = "";
const cueDecks = {};

function drawCueLine(moment) {
  const next = takeLine(transitionLines(moment), cueDecks[moment] || []);
  cueDecks[moment] = next.deck;
  return next.line;
}

function rememberCue(before, after) {
  const kind = phaseCue(before, after);
  if (!kind) {
    return;
  }
  if (kind === "focus-to-break") {
    waitingLine = "";
    activeCue = {
      id: String(Date.now()),
      kind,
      completeLine: drawCueLine("focus-complete"),
      breakLine: drawCueLine("break-start"),
    };
    return;
  }
  if (kind === "focus-complete") {
    waitingLine = drawCueLine("focus-complete");
    activeCue = { id: "wait-" + after.streakCount, kind, line: waitingLine };
    return;
  }
  waitingLine = "";
  const moment = kind === "break-start" ? "break-start" : "focus-welcome";
  activeCue = { id: String(Date.now()), kind, line: drawCueLine(moment) };
}

function enqueue(task) {
  const run = queue.then(task, task);
  queue = run.then(
    () => {},
    () => {}
  );
  return run;
}

function withDomainDefaults(settings) {
  const base = { ...defaultSettings(), ...settings };
  if (!Array.isArray(settings.workDomains)) {
    base.workDomains = defaultSettings().workDomains;
  }
  if (!Array.isArray(settings.nonWorkDomains)) {
    base.nonWorkDomains = defaultSettings().nonWorkDomains;
  }
  return base;
}

async function readStored() {
  const stored = await chrome.storage.local.get([
    STORAGE_KEYS.timer,
    STORAGE_KEYS.settings,
    STORAGE_KEYS.overrides,
    STORAGE_KEYS.stats,
  ]);
  const seeded = {};
  if (!stored[STORAGE_KEYS.timer]) {
    seeded[STORAGE_KEYS.timer] = defaultTimer();
  }
  const settings = withDomainDefaults(stored[STORAGE_KEYS.settings] || defaultSettings());
  if (!stored[STORAGE_KEYS.settings]) {
    seeded[STORAGE_KEYS.settings] = settings;
  }
  if (!stored[STORAGE_KEYS.overrides]) {
    seeded[STORAGE_KEYS.overrides] = defaultOverrides();
  }
  if (!stored[STORAGE_KEYS.stats]) {
    seeded[STORAGE_KEYS.stats] = defaultStats();
  }
  if (Object.keys(seeded).length > 0) {
    await chrome.storage.local.set(seeded);
  }
  return {
    timer: stored[STORAGE_KEYS.timer] || seeded[STORAGE_KEYS.timer],
    settings,
    overrides: stored[STORAGE_KEYS.overrides] || seeded[STORAGE_KEYS.overrides] || [],
  };
}

async function syncNamedAlarm(name, when) {
  await chrome.alarms.clear(name);
  if (when != null) {
    await chrome.alarms.create(name, { when });
  }
}

async function activeBrowserTab() {
  const win = await chrome.windows.getLastFocused({
    populate: true,
    windowTypes: ["normal"],
  });
  if (!win || !win.tabs) {
    return null;
  }
  return win.tabs.find((tab) => tab.active) || null;
}

async function tabFor(sender) {
  if (sender && sender.tab) {
    return sender.tab;
  }
  return activeBrowserTab();
}

async function publishTab(tab) {
  const { timer, settings, overrides } = await readStored();
  const domain = tab && tab.url ? domainFromUrl(tab.url) : null;
  const classification = domain ? classifyDomain(domain, settings, overrides) : null;
  const active = !tab || tab.active !== false;
  const focusWaiting = timer.waitingForNext === true && timer.phase !== "break";
  if (focusWaiting && !waitingLine) {
    waitingLine = drawCueLine("focus-complete");
    activeCue = { id: "wait-" + timer.streakCount, kind: "focus-complete", line: waitingLine };
  }
  if (!focusWaiting && activeCue && activeCue.kind === "focus-complete") {
    activeCue = null;
    waitingLine = "";
  }
  let cue = null;
  if (active && settings.muted !== true && classification != null) {
    cue = activeCue;
    if (cue && cue.kind !== "focus-complete") {
      activeCue = null;
    }
  }
  const visible = cue != null
    || (active
      && settings.muted !== true
      && classification != null
      && timer.phase === "focus"
      && timer.running === true
      && timer.waitingForNext !== true);
  const sprayActive = active
    && settings.sprayBottleEnabled === true
    && timer.phase === "focus"
    && timer.running === true
    && timer.waitingForNext !== true
    && classification === "non-work";
  await chrome.alarms.clear(SPRAY_ALARM_NAME);
  const dialogue = {
    type: MESSAGE.DIALOGUE,
    visible,
    classification,
    domain,
    phase: timer.phase,
    cue: cue ? cue.kind : "",
    cueId: cue ? cue.id : "",
    line: cue && cue.line
      ? cue.line
      : visible
        ? (dialogueState = nextDialogueLine(dialogueState, {
          classification,
          domain,
          toxicityLevel: settings.toxicityLevel,
          cleanLanguage: settings.cleanLanguage === true,
        })).line
        : "",
    completeLine: cue && cue.completeLine ? cue.completeLine : "",
    breakLine: cue && cue.breakLine ? cue.breakLine : "",
    sprayActive,
    sprayLines: sprayActive ? sprayLinesFor(settings.toxicityLevel, settings.cleanLanguage === true) : [],
  };
  const canInject = tab && tab.id != null && typeof tab.url === "string" && /^https?:/i.test(tab.url);
  if (canInject) {
    try {
      await chrome.tabs.sendMessage(tab.id, dialogue);
    } catch {
      // Restricted pages have no content script. The popup still shows classification.
    }
  }
  return dialogue;
}

async function saveSiteOverride(sender, classification) {
  const assigned = classification === "non-work" ? "non-work" : classification === "work" ? "work" : null;
  if (!assigned) {
    return;
  }
  const tab = await tabFor(sender);
  const domain = tab && domainFromUrl(tab.url);
  if (!domain) {
    return;
  }
  const { settings, overrides } = await readStored();
  const key = siteKey(domain, settings);
  const next = (Array.isArray(overrides) ? overrides : []).filter((entry) => {
    return normalizeDomain(entry && entry.domain) !== key;
  });
  next.push({ domain: key, userAssignedClassification: assigned });
  await chrome.storage.local.set({ [STORAGE_KEYS.overrides]: next });
}

async function handleMessage(message, sender) {
  if (message && message.type === MESSAGE.MARK_SITE) {
    await saveSiteOverride(sender, message && message.classification);
  }
  if (message && message.type === MESSAGE.UPDATE_SETTINGS) {
    const { settings: current } = await readStored();
    const next = sanitizeSettings(message.settings, current);
    await chrome.storage.local.set({ [STORAGE_KEYS.settings]: next });
  }
  const { timer, settings } = await readStored();
  const now = Date.now();
  let result = null;
  if (!message || message.type === MESSAGE.GET_STATE || message.type === MESSAGE.MARK_SITE || message.type === MESSAGE.UPDATE_SETTINGS) {
    result = reconcile(timer, settings, now);
  } else if (message.type === MESSAGE.START) {
    result = startTimer(timer, settings, now);
  } else if (message.type === MESSAGE.PAUSE) {
    result = pauseTimer(timer, settings, now);
  } else if (message.type === MESSAGE.RESET) {
    result = resetTimer(timer);
    activeCue = null;
    waitingLine = "";
  } else if (message.type === MESSAGE.END_FOCUS) {
    result = finishFocus(timer, settings, now);
  } else if (message.type === MESSAGE.END_BREAK) {
    result = finishBreak(timer, settings, now);
  }
  if (result) {
    rememberCue(timer, result.timer);
  }
  if (!result) {
    return null;
  }
  await chrome.storage.local.set({ [STORAGE_KEYS.timer]: result.timer });
  await syncNamedAlarm(ALARM_NAME, result.alarmWhen);
  const dialogue = await publishTab(await tabFor(sender));
  return { timer: result.timer, settings, ...dialogue };
}

function wake() {
  return enqueue(() => handleMessage({ type: MESSAGE.GET_STATE }));
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    wake();
  }
});

chrome.runtime.onInstalled.addListener(() => {
  wake();
});

chrome.runtime.onStartup.addListener(() => {
  wake();
});

watchTabChanges(() => {
  enqueue(() => handleMessage({ type: MESSAGE.GET_STATE }));
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  enqueue(() => handleMessage(message, sender))
    .then((state) => {
      sendResponse(state
        ? { ok: true, ...state }
        : { ok: false });
    })
    .catch((error) => {
      sendResponse({ ok: false, error: String(error) });
    });
  return true;
});
