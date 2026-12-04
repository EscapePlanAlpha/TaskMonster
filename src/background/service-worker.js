import {
  ALARM_NAME,
  MESSAGE,
  STORAGE_KEYS,
  defaultOverrides,
  defaultSettings,
  defaultStats,
  defaultTimer,
} from "../shared/schema.js";
import { pauseTimer, reconcile, resetTimer, startTimer } from "../shared/timer.js";

let queue = Promise.resolve();

function enqueue(task) {
  const run = queue.then(task, task);
  queue = run.then(
    () => {},
    () => {}
  );
  return run;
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
  if (!stored[STORAGE_KEYS.settings]) {
    seeded[STORAGE_KEYS.settings] = defaultSettings();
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
    settings: stored[STORAGE_KEYS.settings] || seeded[STORAGE_KEYS.settings],
  };
}

async function syncAlarm(when) {
  await chrome.alarms.clear(ALARM_NAME);
  if (when != null) {
    await chrome.alarms.create(ALARM_NAME, { when });
  }
}

async function apply(result, settings) {
  await chrome.storage.local.set({ [STORAGE_KEYS.timer]: result.timer });
  await syncAlarm(result.alarmWhen);
  return { timer: result.timer, settings };
}

async function handleMessage(message) {
  const { timer, settings } = await readStored();
  const now = Date.now();
  if (!message || message.type === MESSAGE.GET_STATE) {
    return apply(reconcile(timer, settings, now), settings);
  }
  if (message.type === MESSAGE.START) {
    return apply(startTimer(timer, settings, now), settings);
  }
  if (message.type === MESSAGE.PAUSE) {
    return apply(pauseTimer(timer, settings, now), settings);
  }
  if (message.type === MESSAGE.RESET) {
    return apply(resetTimer(timer), settings);
  }
  return null;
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

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  enqueue(() => handleMessage(message))
    .then((state) => {
      sendResponse({ ok: true, timer: state && state.timer, settings: state && state.settings });
    })
    .catch((error) => {
      sendResponse({ ok: false, error: String(error) });
    });
  return true;
});
