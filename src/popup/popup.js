import { MESSAGE } from "../shared/schema.js";
import { remainingMs } from "../shared/timer.js";

const phaseEl = document.querySelector("#phase");
const timeEl = document.querySelector("#time");
const statusEl = document.querySelector("#status");
const classificationEl = document.querySelector("#classification");
const startButton = document.querySelector("#start");
const pauseButton = document.querySelector("#pause");
const resetButton = document.querySelector("#reset");

let snapshot = null;
let zeroCheckFor = null;

function formatMs(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function statusText(timer) {
  if (timer.running) {
    return "Running";
  }
  if (timer.pausedRemainingMs != null) {
    return "Paused";
  }
  return "Ready";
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
  startButton.disabled = snapshot.timer.running === true;
  pauseButton.disabled = snapshot.timer.running !== true;

  if (snapshot.timer.running && left === 0 && zeroCheckFor !== snapshot.timer.endTime) {
    zeroCheckFor = snapshot.timer.endTime;
    send(MESSAGE.GET_STATE);
  }
}

async function send(type) {
  const response = await chrome.runtime.sendMessage({ type });
  if (!response || !response.ok || !response.timer || !response.settings) {
    statusEl.textContent = "Could not reach the timer.";
    return;
  }
  snapshot = {
    timer: response.timer,
    settings: response.settings,
    classification: response.classification || null,
  };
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
