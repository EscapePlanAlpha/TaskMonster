import { classifyDomain, domainFromUrl, siteKey, normalizeDomain } from "../shared/classify.js";
import { pickLine } from "../shared/lines.js";
import {
  ALARM_NAME,
  DEFAULT_NON_WORK_DOMAINS,
  DEFAULT_WORK_DOMAINS,
  MESSAGE,
  STORAGE_KEYS,
  defaultOverrides,
  defaultSettings,
  defaultStats,
  defaultTimer,
} from "../shared/schema.js";
import { pauseTimer, reconcile, resetTimer, startTimer } from "../shared/timer.js";
import { watchTabChanges } from "./tabs.js";

let queue = Promise.resolve();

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
  const work = Array.isArray(base.workDomains) ? base.workDomains : [];
  const nonWork = Array.isArray(base.nonWorkDomains) ? base.nonWorkDomains : [];
  if (work.length === 0 && nonWork.length === 0) {
    base.workDomains = DEFAULT_WORK_DOMAINS.slice();
    base.nonWorkDomains = DEFAULT_NON_WORK_DOMAINS.slice();
  } else {
    base.workDomains = work;
    base.nonWorkDomains = nonWork;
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
  const storedSettings = stored[STORAGE_KEYS.settings];
  const listsWereEmpty = !storedSettings
    || (
      Array.isArray(storedSettings.workDomains)
      && storedSettings.workDomains.length === 0
      && Array.isArray(storedSettings.nonWorkDomains)
      && storedSettings.nonWorkDomains.length === 0
    );
  if (!storedSettings || listsWereEmpty) {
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

async function syncAlarm(when) {
  await chrome.alarms.clear(ALARM_NAME);
  if (when != null) {
    await chrome.alarms.create(ALARM_NAME, { when });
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
  const visible = active
    && timer.phase === "focus"
    && timer.running === true
    && settings.muted !== true
    && classification != null;
  const dialogue = {
    type: MESSAGE.DIALOGUE,
    visible,
    classification,
    domain,
    line: visible
      ? pickLine({ classification, streakCount: timer.streakCount, domain })
      : "",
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

async function saveWorkOverride(sender) {
  const tab = sender && sender.tab;
  const domain = tab && domainFromUrl(tab.url);
  if (!domain) {
    return;
  }
  const { settings, overrides } = await readStored();
  const key = siteKey(domain, settings);
  const next = (Array.isArray(overrides) ? overrides : []).filter((entry) => {
    return normalizeDomain(entry && entry.domain) !== key;
  });
  next.push({ domain: key, userAssignedClassification: "work" });
  await chrome.storage.local.set({ [STORAGE_KEYS.overrides]: next });
}

async function handleMessage(message, sender) {
  if (message && message.type === MESSAGE.MARK_WORK) {
    await saveWorkOverride(sender);
  }
  const { timer, settings } = await readStored();
  const now = Date.now();
  let result = null;
  if (!message || message.type === MESSAGE.GET_STATE || message.type === MESSAGE.MARK_WORK) {
    result = reconcile(timer, settings, now);
  } else if (message.type === MESSAGE.START) {
    result = startTimer(timer, settings, now);
  } else if (message.type === MESSAGE.PAUSE) {
    result = pauseTimer(timer, settings, now);
  } else if (message.type === MESSAGE.RESET) {
    result = resetTimer(timer);
  }
  if (!result) {
    return null;
  }
  await chrome.storage.local.set({ [STORAGE_KEYS.timer]: result.timer });
  await syncAlarm(result.alarmWhen);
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
