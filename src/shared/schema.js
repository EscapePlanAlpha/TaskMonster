export const STORAGE_KEYS = {
  timer: "timer",
  settings: "settings",
  overrides: "overrides",
  stats: "stats",
};

export const ALARM_NAME = "taskmonster-phase-end";

export const MESSAGE = {
  GET_STATE: "getState",
  START: "start",
  PAUSE: "pause",
  RESET: "reset",
};

export function defaultTimer() {
  return {
    phase: "focus",
    startTime: null,
    endTime: null,
    running: false,
    pausedRemainingMs: null,
    streakCount: 0,
  };
}

export function defaultSettings() {
  return {
    workDomains: [],
    nonWorkDomains: [],
    toxicityLevel: 1,
    muted: false,
    focusDurationMinutes: 25,
    breakDurationMinutes: 5,
    sprayBottleEnabled: false,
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
