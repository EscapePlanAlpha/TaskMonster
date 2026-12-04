import { defaultSettings, defaultTimer } from "./schema.js";
import {
  finishBreak,
  finishFocus,
  pauseTimer,
  phaseCue,
  reconcile,
  remainingMs,
  resetTimer,
  startTimer,
} from "./timer.js";

const MINUTE = 60 * 1000;
const settings = { ...defaultSettings(), autoStartNextPhase: true };

describe("remaining time", () => {
  test("a fresh interval lasts the full focus duration", () => {
    const now = 1_000_000;
    const { timer, alarmWhen } = startTimer(defaultTimer(), settings, now);
    expect(timer.running).toBe(true);
    expect(timer.phase).toBe("focus");
    expect(timer.endTime - timer.startTime).toBe(25 * MINUTE);
    expect(alarmWhen).toBe(timer.endTime);
    expect(remainingMs(timer, settings, now)).toBe(25 * MINUTE);
  });

  test("time left is endTime minus now while the phase is still running", () => {
    const start = 0;
    const { timer } = startTimer(defaultTimer(), settings, start);
    const later = 10 * MINUTE;
    expect(remainingMs(timer, settings, later)).toBe(15 * MINUTE);
  });

  test("a wake after endTime reports zero until the phase advances", () => {
    const { timer } = startTimer(defaultTimer(), settings, 0);
    expect(remainingMs(timer, settings, timer.endTime + 5_000)).toBe(0);
  });

  test("pause freezes the remaining time", () => {
    const { timer: running } = startTimer(defaultTimer(), settings, 0);
    const pausedAt = 10 * MINUTE;
    const { timer, alarmWhen } = pauseTimer(running, settings, pausedAt);
    expect(timer.running).toBe(false);
    expect(timer.endTime).toBeNull();
    expect(alarmWhen).toBeNull();
    expect(remainingMs(timer, settings, pausedAt)).toBe(15 * MINUTE);
    expect(remainingMs(timer, settings, pausedAt + 30 * MINUTE)).toBe(15 * MINUTE);
  });

  test("start after pause continues the frozen interval", () => {
    const { timer: running } = startTimer(defaultTimer(), settings, 0);
    const { timer: paused } = pauseTimer(running, settings, 10 * MINUTE);
    const resumedAt = 40 * MINUTE;
    const { timer, alarmWhen } = startTimer(paused, settings, resumedAt);
    expect(timer.running).toBe(true);
    expect(timer.endTime - resumedAt).toBe(15 * MINUTE);
    expect(alarmWhen).toBe(timer.endTime);
    expect(remainingMs(timer, settings, resumedAt)).toBe(15 * MINUTE);
  });

  test("reset clears the current interval and keeps the streak", () => {
    const started = startTimer(defaultTimer(), settings, 0).timer;
    const withStreak = { ...started, streakCount: 2 };
    const { timer, alarmWhen } = resetTimer(withStreak);
    expect(timer.running).toBe(false);
    expect(timer.phase).toBe("focus");
    expect(timer.endTime).toBeNull();
    expect(timer.streakCount).toBe(2);
    expect(alarmWhen).toBeNull();
    expect(remainingMs(timer, settings, 50 * MINUTE)).toBe(25 * MINUTE);
  });

  test("a late wake during the break moves to break and counts one focus", () => {
    const { timer: focus } = startTimer(defaultTimer(), settings, 0);
    const duringBreak = focus.endTime + 2 * MINUTE;
    const { timer, alarmWhen } = reconcile(focus, settings, duringBreak);
    expect(timer.phase).toBe("break");
    expect(timer.running).toBe(true);
    expect(timer.startTime).toBe(focus.endTime);
    expect(timer.endTime).toBe(focus.endTime + 5 * MINUTE);
    expect(timer.streakCount).toBe(1);
    expect(alarmWhen).toBe(timer.endTime);
    expect(remainingMs(timer, settings, duringBreak)).toBe(3 * MINUTE);
  });

  test("a wake after focus and break both ended stops instead of skipping ahead", () => {
    const { timer: focus } = startTimer(defaultTimer(), settings, 0);
    const muchLater = focus.endTime + 5 * MINUTE + 60 * MINUTE;
    const { timer, alarmWhen } = reconcile(focus, settings, muchLater);
    expect(timer.phase).toBe("focus");
    expect(timer.running).toBe(false);
    expect(timer.endTime).toBeNull();
    expect(timer.streakCount).toBe(1);
    expect(alarmWhen).toBeNull();
    expect(remainingMs(timer, settings, muchLater)).toBe(25 * MINUTE);
  });

  test("a break that ends on time starts the next focus", () => {
    const focus = startTimer(defaultTimer(), settings, 0).timer;
    const onBreak = reconcile(focus, settings, focus.endTime).timer;
    const justAfterBreak = onBreak.endTime + 1_000;
    const { timer, alarmWhen } = reconcile(onBreak, settings, justAfterBreak);
    expect(timer.phase).toBe("focus");
    expect(timer.running).toBe(true);
    expect(timer.streakCount).toBe(1);
    expect(timer.startTime).toBe(onBreak.endTime);
    expect(alarmWhen).toBe(timer.endTime);
    expect(remainingMs(timer, settings, justAfterBreak)).toBe(25 * MINUTE - 1_000);
  });

  test("auto-start off waits at the end of focus instead of opening a break", () => {
    const manual = defaultSettings();
    const { timer: focus } = startTimer(defaultTimer(), manual, 0);
    const { timer, alarmWhen } = reconcile(focus, manual, focus.endTime);
    expect(timer.phase).toBe("focus");
    expect(timer.running).toBe(false);
    expect(timer.waitingForNext).toBe(true);
    expect(timer.streakCount).toBe(1);
    expect(alarmWhen).toBeNull();
    expect(remainingMs(timer, manual, focus.endTime)).toBe(0);
  });

  test("end focus starts a break, and end break starts focus", () => {
    const manual = defaultSettings();
    const { timer: focus } = startTimer(defaultTimer(), manual, 0);
    const ended = finishFocus(focus, manual, 10 * MINUTE);
    expect(ended.timer.phase).toBe("break");
    expect(ended.timer.running).toBe(true);
    expect(ended.timer.streakCount).toBe(1);
    const next = finishBreak(ended.timer, manual, ended.timer.endTime);
    expect(next.timer.phase).toBe("focus");
    expect(next.timer.running).toBe(true);
    expect(phaseCue(focus, ended.timer)).toBe("focus-to-break");
    expect(phaseCue(ended.timer, next.timer)).toBe("focus-welcome");
  });

  test("a finished focus waits, and starting the break does not count it twice", () => {
    const manual = defaultSettings();
    const { timer: focus } = startTimer(defaultTimer(), manual, 0);
    const waited = reconcile(focus, manual, focus.endTime);
    expect(phaseCue(focus, waited.timer)).toBe("focus-complete");
    const again = reconcile(waited.timer, manual, focus.endTime + 1000);
    expect(again.timer.streakCount).toBe(1);
    expect(again.timer.waitingForNext).toBe(true);
    expect(phaseCue(waited.timer, again.timer)).toBeNull();
    const started = finishFocus(waited.timer, manual, focus.endTime + 1000);
    expect(started.timer.phase).toBe("break");
    expect(started.timer.streakCount).toBe(1);
    expect(phaseCue(waited.timer, started.timer)).toBe("break-start");
  });

  test("auto-start off waits at the end of a break", () => {
    const manual = defaultSettings();
    expect(manual.autoStartNextPhase).toBe(false);
    const { timer: focus } = startTimer(defaultTimer(), manual, 0);
    const onBreak = finishFocus(focus, manual, 0).timer;
    const waited = reconcile(onBreak, manual, onBreak.endTime);
    expect(waited.timer.phase).toBe("break");
    expect(waited.timer.waitingForNext).toBe(true);
    expect(waited.timer.running).toBe(false);
    expect(waited.timer.streakCount).toBe(1);
    expect(remainingMs(waited.timer, manual, onBreak.endTime)).toBe(0);
    expect(phaseCue(onBreak, waited.timer)).toBeNull();
    const next = finishBreak(waited.timer, manual, onBreak.endTime);
    expect(next.timer.phase).toBe("focus");
    expect(next.timer.running).toBe(true);
    expect(phaseCue(waited.timer, next.timer)).toBe("focus-welcome");
  });
});
