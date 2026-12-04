export const STORAGE_KEYS = {
  timer: "timer",
  settings: "settings",
  overrides: "overrides",
  stats: "stats",
  spray: "spray",
};

export const ALARM_NAME = "taskmonster-phase-end";
export const SPRAY_ALARM_NAME = "taskmonster-spray";

export const MESSAGE = {
  GET_STATE: "getState",
  START: "start",
  PAUSE: "pause",
  RESET: "reset",
  MARK_SITE: "markSite",
  DIALOGUE: "dialogue",
  UPDATE_SETTINGS: "updateSettings",
  DISMISS_SPRAY: "dismissSpray",
  END_FOCUS: "endFocus",
  END_BREAK: "endBreak",
};

export const DEFAULT_WORK_DOMAINS = [
  "docs.google.com",
  "github.com",
  "instructure.com",
];

export const DEFAULT_NON_WORK_DOMAINS = [
  "youtube.com",
  "reddit.com",
  "tiktok.com",
];

export function defaultTimer() {
  return {
    phase: "focus",
    startTime: null,
    endTime: null,
    running: false,
    pausedRemainingMs: null,
    waitingForNext: false,
    streakCount: 0,
  };
}

export function defaultSettings() {
  return {
    workDomains: DEFAULT_WORK_DOMAINS.slice(),
    nonWorkDomains: DEFAULT_NON_WORK_DOMAINS.slice(),
    toxicityLevel: 1,
    muted: false,
    focusDurationMinutes: 25,
    breakDurationMinutes: 5,
    sprayBottleEnabled: false,
    cleanLanguage: false,
    autoStartNextPhase: false,
  };
}

export function defaultStats() {
  return {
    sessionsCompleted: 0,
    focusMinutes: 0,
    nonWorkMinutesDuringFocus: 0,
  };
}

export function defaultOverrides() {
  return [];
}
