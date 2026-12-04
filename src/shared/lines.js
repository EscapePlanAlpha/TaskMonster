const ENCOURAGING = [
  "Work tab. The monster checks its list and gives you a tiny nod.",
  "This is the tab that finishes things. Stay with it.",
  "You are where this focus session asked you to be.",
  "Keep going. This page is on your side.",
  "Nothing distracting detected. The monster is bored, which means you are doing it right.",
  "Back on a work tab. That is the whole trick.",
];

const MOCKING = [
  "This tab is not the assignment. You know that. The monster knows that.",
  "Quick look, you said. The focus timer did not agree.",
  "Your productivity is infected! Treatment: one work tab, applied directly to the forehead.",
  "Focus.exe has stopped working. The cause is this tab.",
  "Bold choice. A focus block, and you opened this.",
  "The work is still open somewhere. This is not somewhere.",
];

function hash(text) {
  let value = 0;
  for (let i = 0; i < text.length; i += 1) {
    value = (value * 31 + text.charCodeAt(i)) | 0;
  }
  return value;
}

export function pickLine({ classification, streakCount, domain }) {
  const bank = classification === "non-work" ? MOCKING : ENCOURAGING;
  const streak = Number.isFinite(streakCount) ? streakCount : 0;
  const index = Math.abs(hash(String(domain) + "|" + streak + "|" + classification)) % bank.length;
  return bank[index];
}
