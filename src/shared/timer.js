const PHASE_FOCUS = "focus";
const PHASE_BREAK = "break";

export function durationMs(settings, phase) {
  const raw = phase === PHASE_BREAK
    ? settings.breakDurationMinutes
    : settings.focusDurationMinutes;
  const minutes = Number.isFinite(raw) && raw > 0 ? raw : 1;
  return Math.round(minutes * 60 * 1000);
}

function normalize(timer) {
  const phase = timer.phase === PHASE_BREAK ? PHASE_BREAK : PHASE_FOCUS;
  const streakCount = Number.isFinite(timer.streakCount) && timer.streakCount > 0
    ? timer.streakCount
    : 0;
  return {
    phase,
    startTime: Number.isFinite(timer.startTime) ? timer.startTime : null,
    endTime: Number.isFinite(timer.endTime) ? timer.endTime : null,
    running: timer.running === true,
    pausedRemainingMs: Number.isFinite(timer.pausedRemainingMs)
      ? Math.max(0, timer.pausedRemainingMs)
      : null,
    streakCount,
  };
}

function idle(phase, streakCount) {
  return {
    phase,
    startTime: null,
    endTime: null,
    running: false,
    pausedRemainingMs: null,
    streakCount,
  };
}

export function remainingMs(timer, settings, now) {
  const state = normalize(timer);
  if (!state.running && state.pausedRemainingMs != null) {
    return state.pausedRemainingMs;
  }
  if (!state.running || state.endTime == null) {
    return durationMs(settings, state.phase);
  }
  return Math.max(0, state.endTime - now);
}

function advance(timer, settings, now) {
  if (timer.phase === PHASE_FOCUS) {
    const breakStart = timer.endTime;
    const breakEnd = breakStart + durationMs(settings, PHASE_BREAK);
    const streakCount = timer.streakCount + 1;
    if (now < breakEnd) {
      return {
        timer: {
          phase: PHASE_BREAK,
          startTime: breakStart,
          endTime: breakEnd,
          running: true,
          pausedRemainingMs: null,
          streakCount,
        },
        alarmWhen: breakEnd,
      };
    }
    return { timer: idle(PHASE_FOCUS, streakCount), alarmWhen: null };
  }

  const focusStart = timer.endTime;
  const focusEnd = focusStart + durationMs(settings, PHASE_FOCUS);
  if (now < focusEnd) {
    return {
      timer: {
        phase: PHASE_FOCUS,
        startTime: focusStart,
        endTime: focusEnd,
        running: true,
        pausedRemainingMs: null,
        streakCount: timer.streakCount,
      },
      alarmWhen: focusEnd,
    };
  }
  return { timer: idle(PHASE_FOCUS, timer.streakCount), alarmWhen: null };
}

export function reconcile(timer, settings, now) {
  const state = normalize(timer);
  if (!state.running || state.endTime == null || now < state.endTime) {
    return {
      timer: state,
      alarmWhen: state.running && state.endTime != null ? state.endTime : null,
    };
  }
  return advance(state, settings, now);
}

export function startTimer(timer, settings, now) {
  const { timer: current } = reconcile(timer, settings, now);
  if (current.running && current.endTime != null && now < current.endTime) {
    return { timer: current, alarmWhen: current.endTime };
  }
  const remaining = remainingMs(current, settings, now);
  const span = remaining > 0 ? remaining : durationMs(settings, current.phase);
  const endTime = now + span;
  return {
    timer: {
      ...current,
      running: true,
      pausedRemainingMs: null,
      startTime: now,
      endTime,
    },
    alarmWhen: endTime,
  };
}

export function pauseTimer(timer, settings, now) {
  const { timer: current, alarmWhen } = reconcile(timer, settings, now);
  if (!current.running || current.endTime == null) {
    return { timer: current, alarmWhen };
  }
  return {
    timer: {
      ...current,
      running: false,
      pausedRemainingMs: Math.max(0, current.endTime - now),
      startTime: null,
      endTime: null,
    },
    alarmWhen: null,
  };
}

export function resetTimer(timer) {
  const state = normalize(timer);
  return {
    timer: idle(state.phase, state.streakCount),
    alarmWhen: null,
  };
}
