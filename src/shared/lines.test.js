import { defaultSettings } from "./schema.js";
import { sanitizeSettings } from "./settings.js";
import {
  containsCensoredProfanity,
  encouragingLines,
  harshDialogueLines,
  mockingLines,
  nextDialogueLine,
  takeLine,
  transitionLines,
} from "./lines.js";

function drawAll(bank) {
  const seen = [];
  let deck = [];
  for (let index = 0; index < bank.length; index += 1) {
    const next = takeLine(bank, deck);
    deck = next.deck;
    seen.push(next.line);
  }
  return { seen, deck };
}

describe("toxicity line selection", () => {
  test("gentle only uses the gentle mocking lines", () => {
    const gentle = new Set(mockingLines(1));
    let state = null;
    for (let index = 0; index < 24; index += 1) {
      state = nextDialogueLine(state, {
        classification: "non-work",
        domain: "site" + index + ".com",
        toxicityLevel: 1,
      });
      expect(gentle.has(state.line)).toBe(true);
    }
  });

  test("harsh can select a line that gentle cannot", () => {
    const gentle = new Set(mockingLines(1));
    const harshOnly = mockingLines(3).filter((line) => !gentle.has(line));
    expect(harshOnly.length > 0).toBe(true);
    let state = null;
    let sawHarsh = false;
    for (let index = 0; index < 40; index += 1) {
      state = nextDialogueLine(state, {
        classification: "non-work",
        domain: "site" + index + ".com",
        toxicityLevel: 3,
      });
      if (harshOnly.indexOf(state.line) !== -1) {
        sawHarsh = true;
      }
    }
    expect(sawHarsh).toBe(true);
  });

  test("medium sits between gentle and harsh, and harsh adds fifty lines", () => {
    expect(mockingLines(1).length >= 12).toBe(true);
    expect(mockingLines(2).length > mockingLines(1).length).toBe(true);
    expect(harshDialogueLines().length).toBe(50);
    expect(mockingLines(3).length - mockingLines(2).length).toBe(50);
    expect(encouragingLines().length).toBe(50);
  });

  test("work tabs stay encouraging at every toxicity level", () => {
    const encouraging = new Set(encouragingLines());
    [1, 2, 3].forEach((level) => {
      const state = nextDialogueLine(null, {
        classification: "work",
        domain: "github.com",
        toxicityLevel: level,
      });
      expect(encouraging.has(state.line)).toBe(true);
      expect(mockingLines(3).indexOf(state.line)).toBe(-1);
    });
  });

  test("lines do not repeat until the bank is used up", () => {
    const bank = encouragingLines();
    const pass = drawAll(bank);
    expect(new Set(pass.seen).size).toBe(bank.length);
    expect(pass.deck.length).toBe(0);
    const again = takeLine(bank, pass.deck);
    expect(bank.indexOf(again.line) !== -1).toBe(true);
    const same = nextDialogueLine(again && {
      bankKey: "work",
      deck: [],
      shownKey: "work|github.com",
      line: bank[0],
    }, {
      classification: "work",
      domain: "github.com",
      toxicityLevel: 1,
    });
    expect(same.line).toBe(bank[0]);
  });

  test("about a third of harsh dialogue is censored, and clean language removes it", () => {
    const harsh = harshDialogueLines();
    const censored = harsh.filter((line) => containsCensoredProfanity(line));
    expect(censored.length).toBe(17);
    expect(harshDialogueLines(true).length).toBe(harsh.length - 17);
    harshDialogueLines(true).forEach((line) => {
      expect(containsCensoredProfanity(line)).toBe(false);
    });
    encouragingLines().forEach((line) => {
      expect(containsCensoredProfanity(line)).toBe(false);
    });
    mockingLines(2).forEach((line) => {
      expect(containsCensoredProfanity(line)).toBe(false);
    });
    let state = null;
    for (let index = 0; index < 40; index += 1) {
      state = nextDialogueLine(state, {
        classification: "non-work",
        domain: "clean" + index + ".com",
        toxicityLevel: 3,
        cleanLanguage: true,
      });
      expect(containsCensoredProfanity(state.line)).toBe(false);
    }
    expect(defaultSettings().cleanLanguage).toBe(false);
    expect(sanitizeSettings({ cleanLanguage: true }).cleanLanguage).toBe(true);
    expect(sanitizeSettings({}).cleanLanguage).toBe(false);
    expect(defaultSettings().autoStartNextPhase).toBe(false);
    expect(sanitizeSettings({ autoStartNextPhase: true }).autoStartNextPhase).toBe(true);
    expect(sanitizeSettings({}).autoStartNextPhase).toBe(false);
  });

  test("phase transition lines are encouraging and ten each", () => {
    ["focus-complete", "break-start", "focus-welcome"].forEach((moment) => {
      const bank = transitionLines(moment);
      expect(bank.length).toBe(10);
      const pass = drawAll(bank);
      expect(new Set(pass.seen).size).toBe(10);
      bank.forEach((line) => {
        expect(containsCensoredProfanity(line)).toBe(false);
        expect(mockingLines(3).indexOf(line)).toBe(-1);
      });
    });
    expect(transitionLines("focus-complete").indexOf("You LOCKED IN. Session complete.") >= 0).toBe(true);
    expect(transitionLines("break-start").indexOf("Enjoy your break. You earned it. See you soon.") >= 0).toBe(true);
    expect(transitionLines("focus-welcome").indexOf("I'm back. Let's get to work.") >= 0).toBe(true);
  });
});
