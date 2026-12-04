const ENCOURAGING = [
  "This block is a brick. Stack enough and five years from now you are standing inside the life you poured TODAY.",
  "Your parents worked for this hour before you were even awake enough to notice. LOOK AT YOU HONORING IT.",
  "Someone with flashier talent is refreshing a feed. You are moving the work. That gap is everything.",
  "No one is cheering this minute. Perfect. Quiet work is the kind that wins later.",
  "You are outworking people who thought they were ahead of you. KEEP THE PRESSURE ON.",
  "Future you is already leaning against the door, waiting to thank you for staying.",
  "You are not wishing for a break. You are building the kind of record that earns one.",
  "When you touch a hot pan, the burn is not the lesson... the lesson is finishing anyway with hands that still create. KEEP GOING.",
  "When you stub your toe, it is not the floor teaching you... it is you learning that pain passes and the page stays. FINISH IT.",
  "When a paper cut stings, it is not the paper that matters... it is that you still turn the next page. TURN IT.",
  "When brain freeze hits, it is not the cold that counts... it is you choosing focus over comfort. LOCK BACK IN.",
  "When you wake up late, the clock is not mocking you... it is handing you the next hour to reclaim. TAKE IT.",
  "When you lift something heavy, it is not your arms getting louder... it is your future getting lighter. KEEP LIFTING.",
  "When cold water hits your face, it is not the shock that matters... it is the part of you that decided to wake up and work. STAY AWAKE.",
  "When your hand cramps mid-sentence, it is not a warning to stop... it is proof you stayed long enough to matter. WRITE THE NEXT LINE.",
  "When your coffee goes cold, it is not wasted caffeine... it is a receipt that your focus outlasted comfort. STAY.",
  "When your phone lights up and you ignore it, it is not missing out... it is choosing the future that cannot text you back yet. STAY HERE.",
  "When the room is silent and nobody is watching, it is not emptiness... it is you becoming hard to compete with. BUILD.",
  "When the backpack digs into your shoulder, it is not just weight... it is practice for carrying bigger chances later. HOLD ON.",
  "When your eyes water from one more paragraph, it is not strain alone... it is the old ceiling cracking. PUSH.",
  "When an alarm cuts sleep short, it is not cruelty... it is your future self sending a wake-up call. ANSWER IT.",
  "When your notes look messy, it is not failure... it is the blueprint of a person who showed up. KEEP DRAFTING.",
  "This is the hour your parents paid for with long days. You are cashing it into skill RIGHT NOW.",
  "Talent without this block loses. You are the block. DO NOT LEAVE.",
  "The offer you want later is being rehearsed in this document. DO THE REPS.",
  "Doubt wanted you soft. You answered with a finished section. AGAIN.",
  "RIGHT NOW you are building the version of you that people have to respect.",
  "Someone else is waiting to feel ready. You are already in the work. THAT IS THE EDGE.",
  "Your family name gets heavier with every empty promise. You are making it lighter with every finished line.",
  "Five years from now this minute is a story you get to tell with pride. WRITE IT.",
  "The scoreboard is quiet. Your work is not. LET THE SILENCE WORK FOR YOU.",
  "You are not lucky today. You are practiced. Practice wins.",
  "The person who used to quit at this point is gone. You replaced them. STAY REPLACED.",
  "This is how you prove them wrong without saying a word: another honest hour.",
  "Future you does not need a speech. Future you needs this paragraph finished. FINISH.",
  "You are stacking proof that cannot be argued with. KEEP STACKING.",
  "Most people negotiate with the timer. You are obeying it. THAT IS POWER.",
  "This page is where opportunity learns your handwriting. KEEP WRITING.",
  "Your future kid will feel the stability you are earning in quiet rooms like this. EARN IT.",
  "You are turning pressure into a skill set. That conversion is the whole game.",
  "The gifted ones who skipped this hour just gave you an opening. TAKE IT.",
  "No audience. No applause. Just the work that makes applause inevitable. STAY.",
  "You are not escaping hard things. You are becoming the person hard things bounce off. KEEP GOING.",
  "This is the comeback without the montage. Just you and the next line. WRITE IT.",
  "Your parents did not grind so you could stall. They ground so you could BUILD. BUILD.",
  "Confidence is not arriving later. It is being manufactured by this block. MAKE MORE.",
  "You are expensive to overlook when you finish what you start. FINISH.",
  "The gap between you and the scrollers is growing with every sentence. WIDEN IT.",
  "This small block is forging a loud life. STAY IN THE FIRE.",
  "Keep going. Your future self is already standing taller because you did.",
];

const MOCKING = [
  { level: 1, text: "This tab can wait. Your work tab is still open." },
  { level: 1, text: "Tiny detour. Norm(al) the Niner is raising one eyebrow." },
  { level: 1, text: "Not the plan, but the plan is still there." },
  { level: 1, text: "A short wander. Wander back when you can." },
  { level: 1, text: "Cute scroll. The assignment is still sitting there." },
  { level: 1, text: "This can be a two-minute break. Then go back." },
  { level: 1, text: "Norm(al) the Niner is patient. The timer is less so." },
  { level: 1, text: "Side quest spotted. The main quest is a work tab." },
  { level: 1, text: "Nothing is urgent here. The work is just waiting." },
  { level: 1, text: "You can finish the thought later. The work tab did not move." },
  { level: 1, text: "Easy to come back. Do it while the block is still warm." },
  { level: 1, text: "A small pause is fine. A long one is a choice." },
  { level: 1, text: "Norm(al) the Niner will still be here when you switch back." },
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
  { level: 2, text: "Norm(al) the Niner is not mad. He is just not impressed." },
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

const FOCUS_COMPLETE = [
  "You LOCKED IN. Session complete.",
  "That block is done. You stayed. That is the win.",
  "Focus complete. Future you just got stronger.",
  "You finished the hour you promised. Well done.",
  "Session complete. The work moved because you stayed.",
  "LOCKED IN and finished. Take that with you.",
  "You did the hard part. The block is closed.",
  "Complete. Quiet reps like this are how it gets built.",
  "You held the line. Session complete.",
  "Done. Your parents' bet looks smarter already.",
];

const BREAK_START = [
  "Enjoy your break. You earned it. See you soon.",
  "Break time. Step away. You already did the work.",
  "Rest this one. I will be here when you come back.",
  "You earned the pause. Go be a person for a few minutes.",
  "Break starts now. The page will wait. So will I.",
  "Stretch. Breathe. You locked in, and it shows.",
  "Off you go. This break is part of the plan.",
  "Take the rest. You paid for it with that session.",
  "See you soon. The next block will still be yours.",
  "Good break. You showed up, and that is enough for now.",
];

const FOCUS_WELCOME = [
  "I'm back. Let's get to work.",
  "Welcome back. The next block is open.",
  "Break's over. You and I, back on the page.",
  "Good to see you. Let's lock in again.",
  "I'm here. Fresh block. Same promise.",
  "Back on the clock. You already know how to do this.",
  "Hello again. One more honest session.",
  "We meet again. Let's make this one count.",
  "Focus is back. So am I. Let's go.",
  "Welcome back. Future you is glad you returned.",
];

export function transitionLines(moment) {
  if (moment === "break-start") {
    return BREAK_START.slice();
  }
  if (moment === "focus-welcome") {
    return FOCUS_WELCOME.slice();
  }
  return FOCUS_COMPLETE.slice();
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
