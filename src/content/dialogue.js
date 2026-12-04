const MESSAGE_DIALOGUE = "dialogue";
const MESSAGE_GET_STATE = "getState";
const MESSAGE_MARK_WORK = "markWork";
const SVG_NS = "http://www.w3.org/2000/svg";

const OUTLINE = "#2a1d22";
const BODY = "#ff8faf";
const EYE = "#fffaf3";
const PUPIL = "#2a1d22";
const BLUSH = "#e85a84";

let host = null;
let actor = null;
let lineEl = null;
let button = null;
let lastLine = "";
let typeTimer = null;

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

function hide() {
  if (typeTimer != null) {
    clearTimeout(typeTimer);
    typeTimer = null;
  }
  if (host) {
    host.remove();
  }
  host = null;
  actor = null;
  lineEl = null;
  button = null;
  lastLine = "";
}

function svgEl(name, attrs) {
  const node = document.createElementNS(SVG_NS, name);
  Object.keys(attrs).forEach((key) => {
    node.setAttribute(key, attrs[key]);
  });
  return node;
}

function isFilled(rows, x, y) {
  return y >= 0 && x >= 0 && y < rows.length && x < rows[y].length && rows[y][x] === "#";
}

function paintBlob(parent, rows, originX, originY) {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      if (row[x] !== "#") {
        continue;
      }
      const edge = !isFilled(rows, x - 1, y)
        || !isFilled(rows, x + 1, y)
        || !isFilled(rows, x, y - 1)
        || !isFilled(rows, x, y + 1);
      parent.append(svgEl("rect", {
        x: originX + x,
        y: originY + y,
        width: 1,
        height: 1,
        fill: edge ? OUTLINE : BODY,
      }));
    }
  });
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

function addEyes(parent, x, y, pupilShift) {
  const eyes = svgEl("g", { class: "eyes" });
  block(eyes, x, y, 6, 6, EYE);
  block(eyes, x + 8, y, 6, 6, EYE);
  block(eyes, x + pupilShift, y + 2, 3, 3, PUPIL);
  block(eyes, x + 8 + pupilShift, y + 2, 3, 3, PUPIL);
  parent.append(eyes);
}

function addMonster(parent) {
  const body = [
    "......##..##......",
    "......######......",
    "....##########....",
    "...############...",
    "..##############..",
    ".################.",
    ".################.",
    "##################",
    "##################",
    "##################",
    "##################",
    ".################.",
    ".################.",
    "..##############..",
    "...############...",
    "....##########....",
    "......######......",
  ];
  paintBlob(parent, body, 7, 6);

  const happy = svgEl("g", { class: "face-happy" });
  addEyes(happy, 10, 11, 1);
  paintMask(happy, ["##", "##"], 9, 18, BLUSH);
  paintMask(happy, ["##", "##"], 21, 18, BLUSH);
  const happyShut = svgEl("g", { class: "mouth mouth-shut" });
  paintMask(happyShut, ["#......#", ".#....#.", "..####.."], 12, 19, OUTLINE);
  const happyOpen = svgEl("g", { class: "mouth mouth-open" });
  paintMask(happyOpen, [".######.", "#......#", ".######."], 12, 19, OUTLINE);
  paintMask(happyOpen, ["####"], 14, 20, "#ffd0dc");
  happy.append(happyShut, happyOpen);

  const annoyed = svgEl("g", { class: "face-annoyed" });
  const annoyedEyes = svgEl("g", { class: "eyes" });
  block(annoyedEyes, 10, 13, 6, 4, EYE);
  block(annoyedEyes, 18, 13, 6, 4, EYE);
  block(annoyedEyes, 10, 12, 6, 2, OUTLINE);
  block(annoyedEyes, 18, 11, 6, 2, OUTLINE);
  block(annoyedEyes, 13, 15, 2, 2, PUPIL);
  block(annoyedEyes, 21, 15, 2, 2, PUPIL);
  annoyed.append(annoyedEyes);
  const annoyedShut = svgEl("g", { class: "mouth mouth-shut" });
  paintMask(annoyedShut, ["......##", "..######", "####...."], 12, 19, OUTLINE);
  const annoyedOpen = svgEl("g", { class: "mouth mouth-open" });
  paintMask(annoyedOpen, ["......##", ".######.", "####..#."], 12, 19, OUTLINE);
  annoyed.append(annoyedShut, annoyedOpen);

  parent.append(happy, annoyed);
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
    "  z-index: 2147483646;",
    "  display: flex;",
    "  justify-content: center;",
    "  pointer-events: none;",
    "}",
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
    ".copy { flex: 1; min-width: 0; }",
    ".line {",
    "  margin: 0;",
    "  min-height: 4.4em;",
    "  color: #fff;",
    "}",
    "button {",
    "  margin-top: 10px;",
    "  border: 3px solid #fff;",
    "  background: #000;",
    "  color: #fff;",
    "  font-family: inherit;",
    "  font-size: 14px;",
    "  line-height: 1.4;",
    "  padding: 4px 6px;",
    "  box-shadow: 4px 4px 0 #fff;",
    "  cursor: pointer;",
    "}",
    "button:disabled { opacity: 0.45; cursor: default; box-shadow: none; }",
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
  ].join("\n");

  const anchor = document.createElement("div");
  anchor.className = "anchor";
  const panel = document.createElement("div");
  panel.className = "panel";
  actor = document.createElement("div");
  actor.className = "actor";
  const sprite = svgEl("svg", {
    viewBox: "0 0 32 32",
    width: "96",
    height: "96",
    "aria-hidden": "true",
  });
  addMonster(sprite);
  actor.append(sprite);
  const copy = document.createElement("div");
  copy.className = "copy";
  lineEl = document.createElement("p");
  lineEl.className = "line";
  button = document.createElement("button");
  button.type = "button";
  button.textContent = "Mark this site as work";
  button.addEventListener("click", () => {
    button.disabled = true;
    chrome.runtime.sendMessage({ type: MESSAGE_MARK_WORK }, (response) => {
      if (button) {
        button.disabled = false;
      }
      if (response && response.type === MESSAGE_DIALOGUE) {
        show(response);
      }
    });
  });
  copy.append(lineEl, button);
  panel.append(actor, copy);
  anchor.append(panel);
  shadow.append(style, anchor);
  document.documentElement.append(host);
}

function show(message) {
  if (!message || !message.visible) {
    hide();
    return;
  }
  ensure();
  actor.classList.toggle("annoyed", message.classification === "non-work");
  if (message.line !== lastLine) {
    lastLine = message.line || "";
    typewrite(lastLine);
  }
  button.hidden = false;
  button.disabled = message.classification !== "non-work";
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
