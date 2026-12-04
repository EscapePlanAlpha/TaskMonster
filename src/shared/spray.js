import { containsCensoredProfanity } from "./lines.js";

export const SPRAY_CAP = 12;
export const SPRAY_START_COUNT = 3;
export const SPRAY_MIN_INTERVAL_MS = 3000;
export const SPRAY_MAX_INTERVAL_MS = 5000;
export const SPRAY_RESPAWN_MS = 1000;

const SPRAY_LINES = [
  { level: 1, text: "A distraction bug landed on this tab." },
  { level: 1, text: "Norm(al) the Niner brought a spray bottle. This tab is the bug." },
  { level: 1, text: "Tiny detour. The work tab is still open." },
  { level: 1, text: "Cute window. The assignment is still waiting." },
  { level: 1, text: "Side quest. The main quest is a work tab." },
  { level: 1, text: "This can wait. Your focus block cannot." },
  { level: 1, text: "Norm(al) the Niner is watching this detour." },
  { level: 1, text: "Easy to switch back. The work tab did not move." },
  { level: 1, text: "A short wander. Wander back while the timer is warm." },
  { level: 1, text: "Snack tab. The real page is the other one." },
  { level: 1, text: "Nothing here is the plan." },
  { level: 1, text: "The bottle is gentle. The timer is not." },
  { level: 2, text: "Productivity pest spotted. Shoo." },
  { level: 2, text: "This tab is multiplying. So is the stall." },
  { level: 2, text: "Quick look, you said. The bottle disagrees." },
  { level: 2, text: "You know this is not the assignment." },
  { level: 2, text: "Another window will not write the paragraph." },
  { level: 2, text: "The focus deal did not include this tab." },
  { level: 2, text: "You opened this on purpose. Close it on purpose." },
  { level: 2, text: "This is a stall. Call it that." },
  { level: 2, text: "The interesting part can wait until the block ends." },
  { level: 2, text: "Refresh less. Finish more." },
  { level: 2, text: "Norm(al) the Niner is not impressed." },
  { level: 2, text: "Switch back before this becomes the whole block." },
  { level: 3, text: "Nobody is coming. You are on the wrong tab. LOCK THE F*** IN." },
  { level: 3, text: "They worked doubles for this hour. You spent it here." },
  { level: 3, text: "Half your talent is studying. They get the job." },
  { level: 3, text: "Tomorrow-you is done cleaning this s*** up. WORK." },
  { level: 3, text: "The grade stays. This video does not." },
  { level: 3, text: "Nobody gives a d*** about your excuse. MOVE." },
  { level: 3, text: "THIS MINUTE IS GONE. CLOSE THIS S***." },
  { level: 3, text: "Future you pays for this s***. SWITCH. NOW." },
  { level: 3, text: "Luck is not loading. CLOSE THIS S***." },
  { level: 3, text: "You picked this s***. GET TO WORK." },
  { level: 3, text: "Less talent. More hours. They pass you." },
  { level: 3, text: "Your parents are still working. You are scrolling." },
  { level: 3, text: "\"Later\" is s***. DO IT NOW." },
  { level: 3, text: "The offer will not replay this video." },
  { level: 3, text: "Open the right tab. NOW. Drop this s***." },
  { level: 3, text: "Five years from now this feed is nothing." },
  { level: 3, text: "Meant to start is not started. LOCK THE F*** IN." },
  { level: 3, text: "The clock moved. Your draft did not. MOVE YOUR A**." },
  { level: 3, text: "Discipline gets hired. This tab does not." },
  { level: 3, text: "The deadline gives zero d***s. STOP NEGOTIATING." },
  { level: 3, text: "You are giving this hour to s***. STOP." },
  { level: 3, text: "Excuses do not make the transcript. GET TO F***ING WORK." },
  { level: 3, text: "Someone is on the page you skipped." },
  { level: 3, text: "You cannot redo a block you skipped." },
  { level: 3, text: "The feed is s***. The blank page is the job." },
  { level: 3, text: "You do not need a mood. GET THE F*** TO WORK." },
  { level: 3, text: "Another refresh is a vote to fall behind. CLOSE THIS S***." },
  { level: 3, text: "They did not grind for this timeline." },
  { level: 3, text: "The job is being practiced without you." },
  { level: 3, text: "Tomorrow is a delay, not a plan." },
  { level: 3, text: "No one is coming to make you lock in." },
  { level: 3, text: "The video ends. The gap stays." },
  { level: 3, text: "Almost starting gets you nothing." },
  { level: 3, text: "The money is in the other tab." },
  { level: 3, text: "Fewer advantages. Still working. Not you." },
  { level: 3, text: "The hot pan fades by morning. Admitting you never tried does not." },
  { level: 3, text: "You walk off a stubbed toe. You do not walk off the plan you never opened." },
  { level: 3, text: "A paper cut is a second. Another excuse to your parents is not." },
  { level: 3, text: "Brain freeze leaves. Half your talent taking the job does not." },
  { level: 3, text: "Waking up late costs a morning. Skipping the semester you promised costs the years after." },
  { level: 3, text: "Static shock is a snap. Future you asking why you were here is not." },
  { level: 3, text: "You forget a bitten tongue. You will not forget wasting the hour you had." },
  { level: 3, text: "Cold water jolts, then it's over. The grade stays after this video is gone." },
  { level: 3, text: "A splinter is small. The offer that went to someone who was studying is not." },
  { level: 3, text: "Hot coffee burns for a sip. \"I never even tried\" lasts longer." },
  { level: 3, text: "A toy in the dark gets a yelp. Your kid asking what you started, and the answer being nothing, does not." },
  { level: 3, text: "You can turn from the sun. You cannot turn from five years with nothing built." },
  { level: 3, text: "A missed alarm costs one morning. Tomorrow-you still has the mess this block could have finished." },
  { level: 3, text: "Lemon in a cut is one sharp second. Your parents are still on the shift you skipped." },
  { level: 3, text: "A door in your path stops you for a breath. The chance you felt and did not take stays." },
];

function clampLevel(level) {
  const value = Number(level);
  if (value >= 3) {
    return 3;
  }
  if (value >= 2) {
    return 2;
  }
  return 1;
}

export function sprayLinesFor(toxicityLevel, cleanLanguage) {
  const level = clampLevel(toxicityLevel);
  const entries = level >= 3
    ? SPRAY_LINES.filter((entry) => entry.level === 3)
    : SPRAY_LINES.filter((entry) => entry.level <= level);
  return entries
    .filter((entry) => !cleanLanguage || !containsCensoredProfanity(entry.text))
    .map((entry) => entry.text);
}

export function growSprayCount(count, cap = SPRAY_CAP) {
  const current = Number.isFinite(count) && count > 0 ? count : 0;
  if (current >= cap) {
    return cap;
  }
  return current + 1;
}

export function closeSprayCount(count) {
  const current = Number.isFinite(count) && count > 0 ? count : 0;
  return Math.max(0, current - 1);
}

export function msUntilNextSpray(random01) {
  const roll = Math.min(1, Math.max(0, Number(random01) || 0));
  const span = SPRAY_MAX_INTERVAL_MS - SPRAY_MIN_INTERVAL_MS;
  return SPRAY_MIN_INTERVAL_MS + Math.floor(roll * span);
}

export function msUntilRespawn(visibleAfterClose, cap = SPRAY_CAP) {
  if (visibleAfterClose >= cap) {
    return null;
  }
  return SPRAY_RESPAWN_MS;
}
