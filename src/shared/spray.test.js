import { containsCensoredProfanity, takeLine } from "./lines.js";
import {
  SPRAY_CAP,
  SPRAY_MAX_INTERVAL_MS,
  SPRAY_MIN_INTERVAL_MS,
  SPRAY_RESPAWN_MS,
  SPRAY_START_COUNT,
  closeSprayCount,
  growSprayCount,
  msUntilNextSpray,
  msUntilRespawn,
  sprayLinesFor,
} from "./spray.js";

describe("spray pop-up cap", () => {
  test("a session starts with three pop-ups and never passes twelve", () => {
    let count = 0;
    for (let index = 0; index < SPRAY_START_COUNT; index += 1) {
      count = growSprayCount(count);
    }
    expect(count).toBe(3);
    for (let index = 0; index < 40; index += 1) {
      count = growSprayCount(count);
    }
    expect(count).toBe(SPRAY_CAP);
    expect(SPRAY_CAP).toBe(12);
    expect(growSprayCount(SPRAY_CAP)).toBe(12);
  });

  test("closing one makes room for a respawn within a second, and the cap still holds", () => {
    let count = SPRAY_CAP;
    count = closeSprayCount(count);
    expect(count).toBe(11);
    expect(msUntilRespawn(count)).toBe(SPRAY_RESPAWN_MS);
    expect(SPRAY_RESPAWN_MS <= 1000).toBe(true);
    count = growSprayCount(count);
    expect(count).toBe(12);
    expect(msUntilRespawn(count)).toBe(null);
  });

  test("new pop-ups are paced between three and five seconds", () => {
    expect(msUntilNextSpray(0)).toBe(SPRAY_MIN_INTERVAL_MS);
    expect(msUntilNextSpray(1)).toBe(SPRAY_MAX_INTERVAL_MS);
    expect(SPRAY_MIN_INTERVAL_MS).toBe(3000);
    expect(SPRAY_MAX_INTERVAL_MS).toBe(5000);
    const middle = msUntilNextSpray(0.5);
    expect(middle >= 3000 && middle <= 5000).toBe(true);
  });

  test("harsh mode has fifty joke lines and gentle mode does not use them", () => {
    const harsh = sprayLinesFor(3);
    const gentle = new Set(sprayLinesFor(1));
    expect(harsh.length).toBe(50);
    expect(sprayLinesFor(1).length >= 12).toBe(true);
    expect(sprayLinesFor(2).length > sprayLinesFor(1).length).toBe(true);
    harsh.forEach((line) => {
      expect(gentle.has(line)).toBe(false);
    });
  });

  test("pop-up lines do not repeat until the bank is used up", () => {
    const bank = sprayLinesFor(3);
    const seen = [];
    let deck = [];
    for (let index = 0; index < bank.length; index += 1) {
      const next = takeLine(bank, deck);
      deck = next.deck;
      seen.push(next.line);
    }
    expect(new Set(seen).size).toBe(bank.length);
    expect(deck.length).toBe(0);
  });

  test("about a third of harsh pop-ups are censored, and clean language removes them", () => {
    const harsh = sprayLinesFor(3);
    const censored = harsh.filter((line) => containsCensoredProfanity(line));
    expect(censored.length).toBe(17);
    const clean = sprayLinesFor(3, true);
    expect(clean.length).toBe(harsh.length - 17);
    clean.forEach((line) => {
      expect(containsCensoredProfanity(line)).toBe(false);
    });
    sprayLinesFor(2).forEach((line) => {
      expect(containsCensoredProfanity(line)).toBe(false);
    });
  });
});