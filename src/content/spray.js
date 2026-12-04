(() => {
if (globalThis.__taskMonsterSprayBooted) {
  return;
}
globalThis.__taskMonsterSprayBooted = true;

const SPRAY_CAP = 12;
const SPRAY_START_COUNT = 3;
const SPRAY_RESPAWN_MS = 1000;
const SVG_NS = "http://www.w3.org/2000/svg";
const TITLES = [
  "TASKMONSTER.EXE",
  "LOCK_IN_NOW.EXE",
  "FOCUS_LEAK.EXE",
  "STAY_ON_TASK.EXE",
  "HOUR_GONE.EXE",
];

let layer = null;
let bank = [];
let deck = [];
let wanted = false;
let running = false;
let growPending = false;
let nextId = 1;
const timers = new Set();

function later(fn, delay) {
  const id = setTimeout(() => {
    timers.delete(id);
    fn();
  }, delay);
  timers.add(id);
}

function clearTimers() {
  timers.forEach((id) => {
    clearTimeout(id);
  });
  timers.clear();
  growPending = false;
}

function visibleCount() {
  return layer ? layer.children.length : 0;
}

function nextDelay() {
  return 3000 + Math.floor(Math.random() * 2001);
}

function randomSpot() {
  return {
    left: 3 + Math.floor(Math.random() * 62),
    top: 4 + Math.floor(Math.random() * 50),
  };
}

function svgRect(parent, x, y, width, height, fill) {
  const node = document.createElementNS(SVG_NS, "rect");
  node.setAttribute("x", String(x));
  node.setAttribute("y", String(y));
  node.setAttribute("width", String(width));
  node.setAttribute("height", String(height));
  node.setAttribute("fill", fill);
  parent.append(node);
}

function monsterIcon() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 18 18");
  svg.setAttribute("class", "spray-icon");
  svg.setAttribute("aria-hidden", "true");
  svgRect(svg, 5, 1, 8, 2, "#2a1d22");
  svgRect(svg, 3, 3, 12, 2, "#2a1d22");
  svgRect(svg, 2, 5, 14, 8, "#2a1d22");
  svgRect(svg, 3, 13, 12, 2, "#2a1d22");
  svgRect(svg, 5, 15, 8, 2, "#2a1d22");
  svgRect(svg, 6, 2, 6, 2, "#ff8faf");
  svgRect(svg, 4, 4, 10, 2, "#ff8faf");
  svgRect(svg, 3, 6, 12, 6, "#ff8faf");
  svgRect(svg, 4, 12, 10, 2, "#ff8faf");
  svgRect(svg, 6, 14, 6, 1, "#ff8faf");
  svgRect(svg, 5, 6, 3, 3, "#fffaf3");
  svgRect(svg, 10, 6, 3, 3, "#fffaf3");
  svgRect(svg, 6, 7, 2, 2, "#2a1d22");
  svgRect(svg, 11, 7, 2, 2, "#2a1d22");
  svgRect(svg, 7, 11, 4, 1, "#2a1d22");
  svgRect(svg, 8, 12, 2, 1, "#2a1d22");
  return svg;
}

function buildCard(text) {
  const card = document.createElement("div");
  card.className = "spray-card";
  card.dataset.tone = String(nextId % 3);
  const spot = randomSpot();
  card.style.left = spot.left + "%";
  card.style.top = spot.top + "%";

  const bar = document.createElement("div");
  bar.className = "titlebar";
  const title = document.createElement("span");
  title.className = "spray-title";
  title.textContent = TITLES[Math.floor(Math.random() * TITLES.length)];

  const copy = document.createElement("p");
  copy.className = "spray-copy";
  copy.textContent = text;

  const close = document.createElement("button");
  close.type = "button";
  close.className = "spray-close";
  close.textContent = "CLOSE";
  close.addEventListener("click", () => {
    card.remove();
    if (!wanted) {
      return;
    }
    later(() => {
      if (!running) {
        return;
      }
      spawnOne();
      scheduleGrow();
    }, SPRAY_RESPAWN_MS);
  });

  bar.append(monsterIcon(), title, close);
  card.append(bar, copy);
  return card;
}

function sameList(left, right) {
  if (left.length !== right.length) {
    return false;
  }
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) {
      return false;
    }
  }
  return true;
}

function nextCopy() {
  if (deck.length === 0) {
    deck = bank.slice();
    for (let index = deck.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      const current = deck[index];
      deck[index] = deck[swapIndex];
      deck[swapIndex] = current;
    }
  }
  return deck.pop();
}

function spawnOne() {
  if (!running || !layer || visibleCount() >= SPRAY_CAP || bank.length === 0) {
    return;
  }
  const text = nextCopy();
  const card = buildCard(text);
  card.dataset.id = String(nextId);
  nextId += 1;
  layer.append(card);
}

function scheduleGrow() {
  if (!running || growPending || visibleCount() >= SPRAY_CAP) {
    return;
  }
  growPending = true;
  later(() => {
    growPending = false;
    if (!running) {
      return;
    }
    spawnOne();
    scheduleGrow();
  }, nextDelay());
}

function halt() {
  running = false;
  clearTimers();
  if (layer) {
    layer.replaceChildren();
  }
}

function start() {
  if (!wanted || !layer || document.visibilityState === "hidden") {
    return;
  }
  if (running) {
    return;
  }
  running = true;
  clearTimers();
  layer.replaceChildren();
  for (let index = 0; index < SPRAY_START_COUNT; index += 1) {
    spawnOne();
  }
  scheduleGrow();
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    halt();
    return;
  }
  if (wanted) {
    start();
  }
});

globalThis.TaskMonsterSpray = {
  setActive(nextLayer, active, lines) {
    layer = nextLayer || null;
    if (Array.isArray(lines) && lines.length > 0 && !sameList(bank, lines)) {
      bank = lines.slice();
      deck = [];
    }
    wanted = Boolean(active) && bank.length > 0;
    if (!wanted) {
      halt();
      return;
    }
    start();
  },
};
})();
