# TaskMonster agent rules

Rules for AI coding agents working in this repository. The product plan is [docs/project-plan.md](docs/project-plan.md). Design detail is in [architecture.md](architecture.md) and [security.md](security.md).

TaskMonster is a Chrome extension (Manifest V3): a Pomodoro timer plus a character overlay that encourages the user on work tabs and mocks them on non-work tabs during focus.

## Tech stack

- Manifest V3 service worker. No persistent background page.
- Vanilla JavaScript. No UI framework and no new runtime dependency unless the reason is written into `architecture.md` first.
- Closed Shadow DOM for anything injected into a page.
- Chrome extension APIs: `chrome.alarms`, `chrome.tabs`, `chrome.runtime`, `chrome.storage.local`.
- No backend, no accounts, no analytics, no remote code or remote fonts.

## Folder structure

Keep this layout once code exists:

- `src/background/` — timer, alarms, classification, messaging
- `src/content/` — dialogue overlay, Spray Bottle Mode
- `src/popup/` — timer controls, settings, toxicity slider, mark-as-work and mark-as-non-work for the current domain, stats dashboard
- `src/shared/` — storage schema, message types, dialogue line bank
- `assets/` — original art only
- `docs/` — project plan and extracted figures

Do not put timer logic in the content script. Do not put DOM rendering in the service worker.

## Keep modules separate

Timer, classification, dialogue, settings, Spray Bottle Mode, and stats are separate modules. Share types and the storage schema through `src/shared/`. Do not import a module only to reach into another feature's internals.

## Timer

Never use `setInterval` or `setTimeout` as the Pomodoro timer. Manifest V3 service workers are terminated after inactivity, and a running counter dies with them.

- Persist `startTime` and `endTime`.
- Recompute remaining time when the service worker wakes.
- Use `chrome.alarms` only to wake the worker at a phase boundary.
- The content script displays the time it is sent. It does not keep the clock.

A short `setTimeout` used to debounce tab events or to pace a typewriter effect inside an open page is not the Pomodoro clock. Do not let that pattern become the timer.

## Copyright

Never add Undertale sprites, fonts, audio, names, dialogue, or other copyrighted game assets. Character art is original. The font is original or properly licensed. "Undertale-style" describes the dialogue-box layout only.

## Privacy and security

Follow [security.md](security.md).

- Classify by domain only. Do not read page content.
- Reclassify the current domain from the toolbar popup only. Do not put `Mark this site as work` or `Mark as non-work` in a content script or on the page.
- Do not send browsing data off the device. Do not store page content or a URL history for stats.
- No `eval`, no inline scripts, no remote code.
- Dialogue and Spray Bottle UI render inside a closed Shadow DOM.

## Spray Bottle Mode

Optional setting, default off. During focus, on a non-work tab, retro-inspired fake virus windows appear on the page and multiply over time up to a hard cap. The content script paces them with short timeouts. The service worker only turns the effect on or off.

- They must look obviously like TaskMonster: chunky pixel windows, neon colors, the Norm(al) the Niner icon, a slight glitch or shake, and titles such as `TASKMONSTER.EXE` or `LOCK_IN_NOW.EXE`.
- Never imitate a real operating system, Windows dialog, Defender, antivirus scanner, system font, or browser-security warning. No real product names or logos.
- Never claim the real computer, files, or accounts are at risk. Do not say the machine is infected, that files will be deleted, that an account is locked, or that the user must call a number, click a link, or install anything.
- Each pop-up is closeable.
- They do not trap focus and they do not block the page's own controls.
- They vanish when the user returns to a work tab, when focus ends, or when the setting is turned off.
- Do not implement them with `window.alert` or system-style `chrome.notifications`.

## Coding style

Match the surrounding code once it exists. Prefer plain functions and small modules. Name storage keys and message types once in `src/shared/` and use those names everywhere. Do not add a dependency, a framework, or a build step without recording why in `architecture.md`.
