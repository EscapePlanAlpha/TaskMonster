(() => {
if (globalThis.__taskMonsterDialogueBooted) {
  return;
}
globalThis.__taskMonsterDialogueBooted = true;

const MESSAGE_DIALOGUE = "dialogue";
const MESSAGE_GET_STATE = "getState";
const SVG_NS = "http://www.w3.org/2000/svg";

const INK = "#000";
const PAPER = "#fff";

let host = null;
let panel = null;
let sprayLayer = null;
let actor = null;
let lineEl = null;
let lastLine = "";
let typeTimer = null;
let cueTimer = null;
let lastCueId = "";
let cueLock = false;
let exited = false;

function typewrite(text) {
  if (typeTimer != null) {
    clearTimeout(typeTimer);
    typeTimer = null;
  }
  actor.classList.add("talking");
  let index = 0;
  const step = () => {
    lineEl.textContent = text.slice(0, index);
    if (index >= text.length) {
      typeTimer = null;
      actor.classList.remove("talking");
      return;
    }
    index += 1;
    typeTimer = setTimeout(step, 28);
  };
  step();
}

function clearCueTimer() {
  if (cueTimer != null) {
    clearTimeout(cueTimer);
    cueTimer = null;
  }
}

function present(line, options) {
  ensure();
  panel.classList.remove("is-hidden", "leaving", "entering");
  actor.classList.remove("annoyed", "waving");
  if (options.enter) {
    panel.classList.add("entering");
  }
  if (options.wave) {
    actor.classList.add("waving");
  }
  if (line !== lastLine) {
    lastLine = line || "";
    typewrite(lastLine);
  }
  if (options.exit) {
    cueTimer = setTimeout(() => {
      panel.classList.add("leaving");
      cueTimer = setTimeout(() => {
        panel.classList.add("is-hidden");
        panel.classList.remove("leaving");
        exited = true;
        cueLock = false;
      }, 700);
    }, 1600);
  }
}

function playCue(message) {
  exited = false;
  cueLock = true;
  if (message.cue === "focus-to-break") {
    present(message.completeLine, { enter: false, wave: false, exit: false });
    cueTimer = setTimeout(() => {
      present(message.breakLine, { wave: true, exit: true });
    }, 2600);
    return;
  }
  if (message.cue === "break-start") {
    present(message.line, { wave: true, exit: true });
    return;
  }
  if (message.cue === "focus-welcome") {
    present(message.line, { enter: true, wave: false, exit: false });
    cueTimer = setTimeout(() => {
      cueLock = false;
    }, 1200);
    return;
  }
  present(message.line, { enter: false, wave: false, exit: false });
  cueLock = false;
}

function hide() {
  if (globalThis.TaskMonsterSpray) {
    globalThis.TaskMonsterSpray.setActive(sprayLayer, false, []);
  }
  clearCueTimer();
  cueLock = false;
  exited = false;
  lastCueId = "";
  if (typeTimer != null) {
    clearTimeout(typeTimer);
    typeTimer = null;
  }
  if (host) {
    host.remove();
  }
  host = null;
  panel = null;
  sprayLayer = null;
  actor = null;
  lineEl = null;
  lastLine = "";
}

function svgEl(name, attrs, text) {
  const node = document.createElementNS(SVG_NS, name);
  Object.keys(attrs).forEach((key) => {
    node.setAttribute(key, attrs[key]);
  });
  if (text) {
    node.textContent = text;
  }
  return node;
}

function paintMask(parent, rows, originX, originY, color) {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      if (row[x] !== "#") {
        continue;
      }
      parent.append(svgEl("rect", {
        x: originX + x,
        y: originY + y,
        width: 1,
        height: 1,
        fill: color,
      }));
    }
  });
}

function block(parent, x, y, width, height, fill) {
  parent.append(svgEl("rect", { x, y, width, height, fill }));
}

function addNorm(parent) {
  parent.append(svgEl("title", {}, "Norm(al) the Niner"));

  block(parent, 8, 6, 3, 4, PAPER);
  block(parent, 21, 6, 3, 4, PAPER);
  block(parent, 13, 8, 6, 2, PAPER);
  block(parent, 11, 10, 10, 2, PAPER);
  block(parent, 9, 12, 14, 12, PAPER);
  block(parent, 11, 24, 10, 2, PAPER);
  block(parent, 13, 26, 6, 2, PAPER);
  block(parent, 11, 28, 4, 2, PAPER);
  block(parent, 17, 28, 4, 2, PAPER);

  const happy = svgEl("g", { class: "face-happy" });
  const happyEyes = svgEl("g", { class: "eyes" });
  block(happyEyes, 11, 15, 5, 5, INK);
  block(happyEyes, 17, 15, 5, 5, INK);
  block(happyEyes, 12, 16, 3, 3, PAPER);
  block(happyEyes, 18, 16, 3, 3, PAPER);
  block(happyEyes, 14, 18, 1, 1, INK);
  block(happyEyes, 20, 18, 1, 1, INK);
  happy.append(happyEyes);
  const happyShut = svgEl("g", { class: "mouth mouth-shut" });
  paintMask(happyShut, ["#....#", ".#..#.", "..##.."], 13, 21, INK);
  const happyOpen = svgEl("g", { class: "mouth mouth-open" });
  paintMask(happyOpen, ["######", "#....#", "######"], 13, 21, INK);
  paintMask(happyOpen, ["####"], 14, 22, PAPER);
  happy.append(happyShut, happyOpen);

  const annoyed = svgEl("g", { class: "face-annoyed" });
  const annoyedEyes = svgEl("g", { class: "eyes" });
  block(annoyedEyes, 11, 16, 5, 3, INK);
  block(annoyedEyes, 17, 16, 5, 3, INK);
  block(annoyedEyes, 12, 17, 3, 1, PAPER);
  block(annoyedEyes, 18, 17, 3, 1, PAPER);
  block(annoyedEyes, 13, 17, 1, 1, INK);
  block(annoyedEyes, 20, 17, 1, 1, INK);
  annoyed.append(annoyedEyes);
  const annoyedShut = svgEl("g", { class: "mouth mouth-shut" });
  paintMask(annoyedShut, ["....##", "..####", "###..."], 13, 21, INK);
  const annoyedOpen = svgEl("g", { class: "mouth mouth-open" });
  paintMask(annoyedOpen, ["....##", ".####.", "###.#."], 13, 21, INK);
  annoyed.append(annoyedShut, annoyedOpen);

  const glasses = svgEl("g", { class: "glasses" });
  block(glasses, 10, 14, 7, 1, INK);
  block(glasses, 10, 20, 7, 1, INK);
  block(glasses, 10, 14, 1, 7, INK);
  block(glasses, 16, 14, 1, 7, INK);
  block(glasses, 17, 14, 7, 1, INK);
  block(glasses, 17, 20, 7, 1, INK);
  block(glasses, 23, 14, 1, 7, INK);
  block(glasses, 16, 17, 2, 1, INK);
  const bow = svgEl("g", { class: "bow" });
  paintMask(bow, ["#.#.#", "#####", "#.#.#"], 13, 25, INK);
  parent.append(happy, annoyed, glasses, bow);
}

function ensure() {
  if (host) {
    return;
  }
  host = document.createElement("div");
  const shadow = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  const fontUrl = chrome.runtime.getURL("assets/fonts/Silkscreen-Regular.ttf");
  style.textContent = [
    "@font-face {",
    "  font-family: \"TaskMonsterPixel\";",
    "  src: url(\"" + fontUrl + "\") format(\"truetype\");",
    "  font-weight: normal;",
    "  font-style: normal;",
    "  font-display: swap;",
    "}",
    ":host { all: initial; }",
    ".anchor {",
    "  position: fixed;",
    "  left: 0;",
    "  right: 0;",
    "  bottom: 16px;",
    "  z-index: 2147483647;",
    "  display: flex;",
    "  justify-content: center;",
    "  pointer-events: none;",
    "}",
    ".panel.is-hidden { display: none; }",
    ".panel {",
    "  pointer-events: auto;",
    "  display: flex;",
    "  gap: 12px;",
    "  align-items: center;",
    "  box-sizing: border-box;",
    "  width: min(560px, calc(100% - 32px));",
    "  padding: 12px;",
    "  background: #000;",
    "  color: #fff;",
    "  border: 4px solid #fff;",
    "  box-shadow: 0 0 0 4px #000;",
    "  font-family: \"TaskMonsterPixel\", monospace;",
    "  font-size: 16px;",
    "  line-height: 1.45;",
    "  image-rendering: pixelated;",
    "}",
    ".actor {",
    "  width: 96px;",
    "  height: 96px;",
    "  flex: none;",
    "  animation: bob 1.1s steps(2, end) infinite;",
    "}",
    ".actor svg {",
    "  display: block;",
    "  width: 96px;",
    "  height: 96px;",
    "  image-rendering: pixelated;",
    "  shape-rendering: crispEdges;",
    "}",
    ".eyes {",
    "  transform-box: fill-box;",
    "  transform-origin: center;",
    "  animation: blink 3.6s steps(1, end) infinite;",
    "}",
    ".face-annoyed, .mouth-open { opacity: 0; }",
    ".annoyed .face-happy { opacity: 0; }",
    ".annoyed .face-annoyed { opacity: 1; }",
    ".talking .mouth-shut { animation: mouth-shut 0.16s steps(1, end) infinite; }",
    ".talking .mouth-open { animation: mouth-open 0.16s steps(1, end) infinite; }",
    ".spray-layer {",
    "  position: fixed;",
    "  inset: 0;",
    "  z-index: 2147483645;",
    "  pointer-events: none;",
    "  font-family: \"TaskMonsterPixel\", monospace;",
    "}",
    ".spray-card {",
    "  position: absolute;",
    "  width: 268px;",
    "  padding: 0;",
    "  background: #140018;",
    "  color: #f3fff6;",
    "  border: 4px solid #39ff14;",
    "  box-shadow: 6px 6px 0 #ff2bd6;",
    "  pointer-events: auto;",
    "  font-size: 12px;",
    "  line-height: 1.45;",
    "  image-rendering: pixelated;",
    "  animation: spray-glitch 2.6s steps(1, end) infinite;",
    "}",
    ".spray-card[data-tone='1'] {",
    "  border-color: #5ef2ff;",
    "  box-shadow: 6px 6px 0 #39ff14;",
    "}",
    ".spray-card[data-tone='2'] {",
    "  border-color: #ffe14a;",
    "  box-shadow: 6px 6px 0 #ff2bd6;",
    "}",
    ".spray-card .titlebar {",
    "  display: flex;",
    "  align-items: center;",
    "  gap: 6px;",
    "  padding: 4px;",
    "  background: #ff2bd6;",
    "  color: #140018;",
    "}",
    ".spray-card[data-tone='1'] .titlebar { background: #5ef2ff; }",
    ".spray-card[data-tone='2'] .titlebar { background: #ffe14a; }",
    ".spray-icon {",
    "  width: 28px;",
    "  height: 28px;",
    "  flex: none;",
    "  image-rendering: pixelated;",
    "  shape-rendering: crispEdges;",
    "  background: #140018;",
    "}",
    ".spray-title {",
    "  flex: 1;",
    "  min-width: 0;",
    "  font-size: 11px;",
    "  line-height: 1.2;",
    "}",
    ".spray-card .spray-copy { margin: 0; padding: 10px 8px 12px; }",
    ".spray-card .spray-close {",
    "  margin: 0;",
    "  border: 3px solid #140018;",
    "  background: #39ff14;",
    "  color: #140018;",
    "  box-shadow: none;",
    "  font-size: 10px;",
    "  line-height: 1.2;",
    "  padding: 3px 4px;",
    "  cursor: pointer;",
    "}",
    ".copy { flex: 1; min-width: 0; }",
    ".line {",
    "  margin: 0;",
    "  min-height: 4.4em;",
    "  color: #fff;",
    "}",
    "@keyframes bob {",
    "  0%, 100% { transform: translateY(0); }",
    "  50% { transform: translateY(-4px); }",
    "}",
    "@keyframes blink {",
    "  0%, 88%, 100% { transform: scaleY(1); }",
    "  92%, 96% { transform: scaleY(0.08); }",
    "}",
    "@keyframes mouth-shut {",
    "  0%, 49% { opacity: 0; }",
    "  50%, 100% { opacity: 1; }",
    "}",
    "@keyframes mouth-open {",
    "  0%, 49% { opacity: 1; }",
    "  50%, 100% { opacity: 0; }",
    "}",
    ".panel.leaving { transform: translateY(130%); transition: transform 0.7s steps(8, end); }",
    ".panel.entering { animation: arrive 0.7s steps(8, end); }",
    ".actor.waving { transform-origin: 50% 80%; animation: wave 0.4s steps(2, end) 4; }",
    "@keyframes arrive {",
    "  from { transform: translateY(130%); }",
    "  to { transform: translateY(0); }",
    "}",
    "@keyframes wave {",
    "  0%, 100% { transform: rotate(0deg); }",
    "  50% { transform: rotate(-14deg); }",
    "}",
    "@keyframes spray-glitch {",
    "  0%, 78%, 100% { transform: translate(0, 0); }",
    "  82% { transform: translate(-2px, 0); }",
    "  86% { transform: translate(2px, 1px); }",
    "  90% { transform: translate(-1px, -1px); }",
    "  94% { transform: translate(1px, 0); }",
    "}",
  ].join("\n");

  const anchor = document.createElement("div");
  anchor.className = "anchor";
  panel = document.createElement("div");
  panel.className = "panel";
  sprayLayer = document.createElement("div");
  sprayLayer.className = "spray-layer";
  actor = document.createElement("div");
  actor.className = "actor";
  const sprite = svgEl("svg", {
    viewBox: "0 0 32 32",
    width: "96",
    height: "96",
    "aria-hidden": "true",
  });
  addNorm(sprite);
  actor.append(sprite);
  const copy = document.createElement("div");
  copy.className = "copy";
  lineEl = document.createElement("p");
  lineEl.className = "line";
  copy.append(lineEl);
  panel.append(actor, copy);
  anchor.append(panel);
  shadow.append(style, sprayLayer, anchor);
  document.documentElement.append(host);
}

function show(message) {
  const sprayActive = Boolean(message && message.sprayActive);
  const dialogueOn = Boolean(message && message.visible);
  if (message && message.cue && message.cueId && message.cueId !== lastCueId) {
    lastCueId = message.cueId;
    clearCueTimer();
    playCue(message);
    if (globalThis.TaskMonsterSpray) {
      globalThis.TaskMonsterSpray.setActive(sprayLayer, sprayActive, message.sprayLines || []);
    }
    return;
  }
  if (cueLock) {
    if (globalThis.TaskMonsterSpray) {
      globalThis.TaskMonsterSpray.setActive(sprayLayer, sprayActive, message.sprayLines || []);
    }
    return;
  }
  if (exited && message && message.phase === "break") {
    if (globalThis.TaskMonsterSpray) {
      globalThis.TaskMonsterSpray.setActive(sprayLayer, false, []);
    }
    return;
  }
  if (!dialogueOn && !sprayActive) {
    hide();
    return;
  }
  ensure();
  panel.classList.remove("leaving", "entering");
  panel.classList.toggle("is-hidden", !dialogueOn);
  actor.classList.remove("waving");
  if (dialogueOn) {
    actor.classList.toggle("annoyed", message.classification === "non-work" && !message.cue);
    if (message.line !== lastLine) {
      lastLine = message.line || "";
      typewrite(lastLine);
    }
  } else {
    lastLine = "";
    actor.classList.remove("talking");
  }
  if (globalThis.TaskMonsterSpray) {
    globalThis.TaskMonsterSpray.setActive(sprayLayer, sprayActive, message.sprayLines || []);
  }
}

chrome.runtime.onMessage.addListener((message) => {
  if (message && message.type === MESSAGE_DIALOGUE) {
    show(message);
  }
});

chrome.runtime.sendMessage({ type: MESSAGE_GET_STATE }, (response) => {
  if (chrome.runtime.lastError) {
    return;
  }
  if (response && response.type === MESSAGE_DIALOGUE) {
    show(response);
  }
});
})();
