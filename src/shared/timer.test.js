import { defaultSettings, defaultTimer } from "./schema.js";
import {
  pauseTimer,
  reconcile,
  remainingMs,
  resetTimer,
  startTimer,
} from "./timer.js";

const MINUTE = 60 * 1000;
const settings = defaultSettings();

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
});
