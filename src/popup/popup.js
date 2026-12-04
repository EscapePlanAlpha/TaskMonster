import { MESSAGE } from "../shared/schema.js";
import { parseDomainText } from "../shared/settings.js";
import { remainingMs } from "../shared/timer.js";

const phaseEl = document.querySelector("#phase");
const timeEl = document.querySelector("#time");
const statusEl = document.querySelector("#status");
const classificationEl = document.querySelector("#classification");
const domainEl = document.querySelector("#domain");
const markWorkButton = document.querySelector("#mark-work");
const markNonWorkButton = document.querySelector("#mark-non-work");
const startButton = document.querySelector("#start");
const pauseButton = document.querySelector("#pause");
const resetButton = document.querySelector("#reset");
const endFocusButton = document.querySelector("#end-focus");
const endBreakButton = document.querySelector("#end-break");
const settingsForm = document.querySelector("#settings");
const workDomainsField = document.querySelector("#work-domains");
const nonWorkDomainsField = document.querySelector("#non-work-domains");
const focusMinutesField = document.querySelector("#focus-minutes");
const breakMinutesField = document.querySelector("#break-minutes");
const toxicityField = document.querySelector("#toxicity");
const toxicityLabel = document.querySelector("#toxicity-label");
const muteField = document.querySelector("#mute");
const cleanLanguageField = document.querySelector("#clean-language");
const sprayField = document.querySelector("#spray");
const autoStartField = document.querySelector("#auto-start");
const saveStatus = document.querySelector("#save-status");

const TOXICITY_LABELS = { 1: "Gentle", 2: "Medium", 3: "Harsh" };

let snapshot = null;
let zeroCheckFor = null;

function formatMs(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function statusText(timer) {
  if (timer.waitingForNext) {
    return timer.phase === "break" ? "Break complete" : "Focus complete";
  }
  if (timer.running) {
    return "Running";
  }
  if (timer.pausedRemainingMs != null) {
    return "Paused";
  }
  return "Ready";
}

function toxicityName(level) {
  return TOXICITY_LABELS[Number(level)] || TOXICITY_LABELS[1];
}

function fillSettings(settings, force) {
  const editing = !force && settingsForm.contains(document.activeElement);
  if (!settings || editing) {
    toxicityLabel.textContent = toxicityName(toxicityField.value);
    return;
  }
  workDomainsField.value = (settings.workDomains || []).join("\n");
  nonWorkDomainsField.value = (settings.nonWorkDomains || []).join("\n");
  focusMinutesField.value = settings.focusDurationMinutes;
  breakMinutesField.value = settings.breakDurationMinutes;
  toxicityField.value = settings.toxicityLevel;
  toxicityLabel.textContent = toxicityName(settings.toxicityLevel);
  muteField.checked = settings.muted === true;
  cleanLanguageField.checked = settings.cleanLanguage === true;
  sprayField.checked = settings.sprayBottleEnabled === true;
  autoStartField.checked = settings.autoStartNextPhase === true;
}

function paint() {
  if (!snapshot) {
    return;
  }
  const now = Date.now();
  const left = remainingMs(snapshot.timer, snapshot.settings, now);
  phaseEl.textContent = snapshot.timer.phase === "break" ? "Break" : "Focus";
  timeEl.textContent = formatMs(left);
  statusEl.textContent = statusText(snapshot.timer);
  classificationEl.textContent = snapshot.classification
    ? "This tab: " + snapshot.classification
    : "This tab: unavailable";
  const domain = snapshot.domain || "";
  domainEl.hidden = domain === "";
  domainEl.textContent = domain;
  markWorkButton.disabled = domain === "" || snapshot.classification === "work";
  markNonWorkButton.disabled = domain === "" || snapshot.classification === "non-work";
  const timer = snapshot.timer;
  const inSession = timer.running === true || timer.waitingForNext === true || timer.pausedRemainingMs != null;
  startButton.disabled = timer.running === true;
  pauseButton.disabled = timer.running !== true;
  endFocusButton.disabled = !(timer.phase !== "break" && inSession);
  endBreakButton.disabled = !(timer.phase === "break" && inSession);

  if (snapshot.timer.running && left === 0 && zeroCheckFor !== snapshot.timer.endTime) {
    zeroCheckFor = snapshot.timer.endTime;
    send(MESSAGE.GET_STATE);
  }
}

async function send(type, extra) {
  const response = await chrome.runtime.sendMessage({ type, ...(extra || {}) });
  if (!response || !response.ok || !response.timer || !response.settings) {
    statusEl.textContent = "Could not reach the timer.";
    return;
  }
  snapshot = {
    timer: response.timer,
    settings: response.settings,
    classification: response.classification || null,
    domain: response.domain || "",
  };
  fillSettings(response.settings);
  paint();
}

startButton.addEventListener("click", () => {
  send(MESSAGE.START);
});

pauseButton.addEventListener("click", () => {
  send(MESSAGE.PAUSE);
});

resetButton.addEventListener("click", () => {
  send(MESSAGE.RESET);
});

endFocusButton.addEventListener("click", () => {
  send(MESSAGE.END_FOCUS);
});

endBreakButton.addEventListener("click", () => {
  send(MESSAGE.END_BREAK);
});

markWorkButton.addEventListener("click", () => {
  send(MESSAGE.MARK_SITE, { classification: "work" });
});

markNonWorkButton.addEventListener("click", () => {
  send(MESSAGE.MARK_SITE, { classification: "non-work" });
});

toxicityField.addEventListener("input", () => {
  toxicityLabel.textContent = toxicityName(toxicityField.value);
});

settingsForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  saveStatus.textContent = "Saving...";
  const response = await chrome.runtime.sendMessage({
    type: MESSAGE.UPDATE_SETTINGS,
    settings: {
      workDomains: parseDomainText(workDomainsField.value),
      nonWorkDomains: parseDomainText(nonWorkDomainsField.value),
      focusDurationMinutes: focusMinutesField.value,
      breakDurationMinutes: breakMinutesField.value,
      toxicityLevel: toxicityField.value,
      muted: muteField.checked,
      cleanLanguage: cleanLanguageField.checked,
      sprayBottleEnabled: sprayField.checked,
      autoStartNextPhase: autoStartField.checked,
    },
  });
  if (!response || !response.ok || !response.settings) {
    saveStatus.textContent = "Could not save settings.";
    return;
  }
  snapshot = {
    timer: response.timer,
    settings: response.settings,
    classification: response.classification || null,
    domain: response.domain || "",
  };
  fillSettings(response.settings, true);
  paint();
  saveStatus.textContent = "Saved.";
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local" || !snapshot) {
    return;
  }
  if (changes.timer) {
    snapshot.timer = changes.timer.newValue;
  }
  if (changes.settings) {
    snapshot.settings = changes.settings.newValue;
  }
  paint();
});

send(MESSAGE.GET_STATE);

// Repaints the open popup from stored timestamps. This is not the clock.
setInterval(paint, 500);
