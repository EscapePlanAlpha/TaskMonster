const ENCOURAGING = [
  "THIS is the rep nobody sees. This is where it's built. Keep going.",
  "You're not behind. You're EARLY. Most people quit before this part.",
  "Five years from now you'll thank yourself for this exact minute.",
  "Stop waiting to feel ready. You're doing it right now. That's the whole secret.",
  "Nobody's clapping yet. Good. Build in silence, let the results get loud.",
  "Stay on this page. This is the work that compounds.",
  "Future you is going to be grateful you did not flinch.",
  "The quiet hours are the ones that change the score.",
  "You showed up. That is already more than the version that quit.",
  "Keep the promise you made when you hit Start.",
  "This tab is the long game. Do not blink.",
  "Loud results come from boring minutes like this one.",
  "You are building proof, not waiting for permission.",
  "One more paragraph. That is how the gap opens in your favor.",
  "The people who win this are the ones who stay on the page.",
  "Grateful for this hour. Use it like it matters, because it does.",
  "Do not look up yet. The work is still in front of you.",
  "This is a private win. Nobody has to see it for it to count.",
  "You are early, and early looks exactly like this.",
  "Stay. The version of you that finishes is built here.",
  "Momentum is this page, not the feeling. Keep typing.",
  "Five years out, this minute is a brick. Lay it.",
  "You do not need an audience. You need the next line.",
  "Good. You are where the work actually happens.",
  "Most people are negotiating. You are doing it.",
  "Hold the tab. The result is on the other side of this block.",
  "This is the part they skip. This is why you pull ahead.",
  "Thank you for staying. Future you is taking notes.",
  "The scoreboard updates later. The work updates now.",
  "Keep going. Silence is not a sign you are wrong.",
  "You are stacking hours nobody can take from you.",
  "Ready was never coming. You started anyway. That is the skill.",
  "This page is how you get hard to overlook.",
  "Do not trade this focus for a clap you have not earned yet.",
  "Long game. Short block. Finish the block.",
  "You are in the room where it gets built. Stay in the room.",
  "Another minute on this tab is another minute in your favor.",
  "The comeback is not a speech. It is this document.",
  "You kept the promise. Do it again for the next paragraph.",
  "Nobody owes you a head start. You are making one.",
  "This is the unglamorous minute. It is also the one that pays.",
  "Eyes on the work. The noise can wait.",
  "You are not waiting on luck. You are present. That is better.",
  "Future you walks in prepared because you stayed on this page.",
  "Hype is cheap. This hour is the real thing. Keep it.",
  "Build it before anyone asks to see it.",
  "You are ahead of the you who would have switched tabs.",
  "The work favors a person who does not leave early.",
  "Say less. Finish the section. Let that be the announcement.",
  "This exact minute is the one you will be proud of. Do not skip it.",
];

const MOCKING = [
  { level: 1, text: "This tab can wait. Your work tab is still open." },
  { level: 1, text: "Tiny detour. The monster is raising one eyebrow." },
  { level: 1, text: "Not the plan, but the plan is still there." },
  { level: 1, text: "A short wander. Wander back when you can." },
  { level: 1, text: "Cute scroll. The assignment is still sitting there." },
  { level: 1, text: "This can be a two-minute break. Then go back." },
  { level: 1, text: "The monster is patient. The timer is less so." },
  { level: 1, text: "Side quest spotted. The main quest is a work tab." },
  { level: 1, text: "Nothing is urgent here. The work is just waiting." },
  { level: 1, text: "You can finish the thought later. The work tab did not move." },
  { level: 1, text: "Easy to come back. Do it while the block is still warm." },
  { level: 1, text: "A small pause is fine. A long one is a choice." },
  { level: 1, text: "The monster will still be here when you switch back." },
  { level: 1, text: "Snack tab. The assignment is the main course." },
  { level: 1, text: "Wander back. The plan is still the plan." },
  { level: 2, text: "This tab is not the assignment. You know that." },
  { level: 2, text: "Quick look, you said. The focus timer did not agree." },
  { level: 2, text: "Bold choice. A focus block, and you opened this." },
  { level: 2, text: "The work is still open somewhere. This is not somewhere." },
  { level: 2, text: "You already know how this detour ends." },
  { level: 2, text: "The timer is running. This page is not helping it." },
  { level: 2, text: "You can explain this later, or you can switch back now." },
  { level: 2, text: "Another refresh will not finish the paragraph." },
  { level: 2, text: "This is the part where focus usually slips. Stay with the plan." },
  { level: 2, text: "You opened this on purpose. You can close it on purpose." },
  { level: 2, text: "The monster is not mad. It is just not impressed." },
  { level: 2, text: "Twenty-five minutes was the deal. This tab was not in it." },
  { level: 2, text: "You will like the next hour more if you switch back." },
  { level: 2, text: "The interesting part can wait until the block ends." },
  { level: 2, text: "Stay honest. This is a stall, not a break." },
  { level: 3, text: "Nobody is coming to save you. Not your parents, not luck. Just you, and you're on YouTube. LOCK THE F*** IN." },
  { level: 3, text: "Your parents worked double shifts for this hour. You're spending it on Shorts." },
  { level: 3, text: "Someone with half your talent is studying right now. In five years they'll have your job." },
  { level: 3, text: "You keep saying \"tomorrow.\" Tomorrow-you is tired of cleaning up your mess." },
  { level: 3, text: "The grade is permanent. This video is forgettable." },
  { level: 3, text: "Nobody gives a d*** about your excuses. GET TO WORK." },
  { level: 3, text: "This minute is gone the second you spend it here." },
  { level: 3, text: "Your future self pays full price for this scroll." },
  { level: 3, text: "Luck is not on the way. The work tab is. CLOSE THIS S***." },
  { level: 3, text: "You are not stuck. You are choosing this page. CUT THE S*** AND SWITCH." },
  { level: 3, text: "The person who wanted it LESS is still on the assignment. What the f*** are you doing here?" },
  { level: 3, text: "Your parents are still putting in long days. This hour was supposed to be the return." },
  { level: 3, text: "\"Later\" is how the semester disappears. STOP SAYING THAT S***." },
  { level: 3, text: "The offer does not give a d*** how the video ended. CLOSE THIS TAB. NOW." },
  { level: 3, text: "You already know the next right tab. You opened this s*** anyway. SWITCH." },
  { level: 3, text: "Five years from now this feed is a blank line. The work would have been a skill." },
  { level: 3, text: "Nobody gives a d*** that you meant to start. START." },
  { level: 3, text: "The clock is moving. Your draft is not. LOCK THE F*** IN." },
  { level: 3, text: "Half the talent, all of the hours. That is who gets the seat." },
  { level: 3, text: "You can negotiate all night. The deadline does not give a d***. LOCK IN." },
  { level: 3, text: "This is the hour they bought. You are giving it away on this s***. STOP." },
  { level: 3, text: "Excuses do not show up on the transcript. The grade does." },
  { level: 3, text: "Someone is finishing the page you have not opened." },
  { level: 3, text: "Future you cannot redo a focus block you skipped. QUIT WASTING THIS S***." },
  { level: 3, text: "The feed will not remember you. FORGET THIS S*** AND WORK." },
  { level: 3, text: "You do not need a better mood. GET OFF THIS S***. NOW." },
  { level: 3, text: "Every refresh is a vote for staying behind. CLOSE THIS S***. NOW." },
  { level: 3, text: "Your parents did not grind so a timeline could have the evening." },
  { level: 3, text: "The job you talk about is being practiced by someone who closed this." },
  { level: 3, text: "Tomorrow is not a plan. It is a d*** delay. DO IT NOW." },
  { level: 3, text: "Nobody is coming to tap you and make you lock in." },
  { level: 3, text: "This video ends. The gap you are building does not." },
  { level: 3, text: "You will not get credit for almost starting." },
  { level: 3, text: "The money you want later is earned in the hours you keep skipping." },
  { level: 3, text: "A peer with fewer advantages is still working. You are watching." },
  { level: 3, text: "When you touch a hot pan, the sting fades by morning. What stays is having to tell someone you love that you had the chance and never tried." },
  { level: 3, text: "A stubbed toe throbs, then you walk it off. You do not walk off the notebook of plans you never opened." },
  { level: 3, text: "A paper cut is sharp for a second. The cut that lasts is handing your parents another excuse instead of the hour they paid for." },
  { level: 3, text: "Brain freeze hits and leaves. The freeze that stays is watching someone with half your talent take the job." },
  { level: 3, text: "Waking up late ruins a morning. What ruins the years after is knowing this was the semester you said you'd lock in, and you opened this." },
  { level: 3, text: "A static shock is one snap. The shock that doesn't leave is future you asking what this hour was for." },
  { level: 3, text: "You bite your tongue and forget it by lunch. You will not forget sitting on the time you had and spending it on a feed." },
  { level: 3, text: "Cold water on your face is a jolt, then it's over. The grade stays after this video is forgotten." },
  { level: 3, text: "A splinter is tiny until you press on it. Press on this: the offer went to the person who was studying while you refreshed." },
  { level: 3, text: "Coffee that's too hot burns for a sip. The burn you keep is looking back and saying you never even tried." },
  { level: 3, text: "Stepping on a toy in the dark gets a yelp. The quiet version is your kid asking what you wanted to be, and the honest answer is that you never started." },
  { level: 3, text: "Sun in your eyes makes you squint, then you turn. You cannot turn from five years with nothing built in this block." },
  { level: 3, text: "An alarm you slept through costs one morning. The cost that stacks is tomorrow-you still cleaning up a mess this block could have finished." },
  { level: 3, text: "Lemon in a paper cut is a bright second. What stays is your parents still on a long shift while you gave their hour to a timeline." },
  { level: 3, text: "Walking into a door stops you for a breath. What should stop you is the chance you felt and still did not take." },
];

export function clampToxicity(level) {
  const value = Number(level);
  if (value >= 3) {
    return 3;
  }
  if (value >= 2) {
    return 2;
  }
  return 1;
}

export function encouragingLines() {
  return ENCOURAGING.slice();
}

export function containsCensoredProfanity(text) {
  return /[A-Za-z]\*{2,}/.test(String(text || ""));
}

function allowWhenClean(entry, cleanLanguage) {
  return !cleanLanguage || !containsCensoredProfanity(entry.text);
}

export function mockingLines(level, cleanLanguage) {
  const clamped = clampToxicity(level);
  return MOCKING.filter((entry) => entry.level <= clamped && allowWhenClean(entry, cleanLanguage))
    .map((entry) => entry.text);
}

export function harshDialogueLines(cleanLanguage) {
  return MOCKING.filter((entry) => entry.level === 3 && allowWhenClean(entry, cleanLanguage))
    .map((entry) => entry.text);
}

function lineBank(classification, toxicityLevel, cleanLanguage) {
  if (classification === "non-work") {
    return mockingLines(toxicityLevel, cleanLanguage);
  }
  return encouragingLines();
}

export function shuffleBank(bank, random = Math.random) {
  const deck = bank.slice();
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const current = deck[index];
    deck[index] = deck[swapIndex];
    deck[swapIndex] = current;
  }
  return deck;
}

export function takeLine(bank, deck, random = Math.random) {
  const source = Array.isArray(deck) && deck.length > 0 ? deck.slice() : shuffleBank(bank, random);
  const line = source.shift();
  return { line, deck: source };
}

export function nextDialogueLine(state, input, random = Math.random) {
  const classification = input.classification === "non-work" ? "non-work" : "work";
  const level = clampToxicity(input.toxicityLevel);
  const cleanLanguage = input.cleanLanguage === true;
  const bankKey = classification === "work" ? "work" : "mock-" + level + (cleanLanguage ? "-clean" : "");
  const shownKey = bankKey + "|" + String(input.domain || "");
  const sameBank = Boolean(state && state.bankKey === bankKey);
  if (sameBank && state.shownKey === shownKey && state.line) {
    return state;
  }
  const next = takeLine(lineBank(classification, level, cleanLanguage), sameBank ? state.deck : [], random);
  return {
    bankKey,
    deck: next.deck,
    shownKey,
    line: next.line,
  };
}
