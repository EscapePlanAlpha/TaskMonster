# TaskMonster

## 1) Project Overview

TaskMonster is a Chrome extension (Manifest V3) that combines a Pomodoro timer with an in-page character, Norm(al) the Niner, that reacts to tab behavior during focus sessions.

The name Norm(al) the Niner is a student parody for a non-commercial class project. It is based on Norm the Niner, the UNC Charlotte mascot. The pixel art is an original black-and-white nerdy monster and is not the official mascot.

Main features:

- Pomodoro timer with start, pause, reset, and persisted state.
- Domain-based tab classification (work vs non-work) with manual override.
- Dialogue overlay that encourages on work tabs and roasts on non-work tabs.
- Toxicity slider (`Gentle`, `Medium`, `Harsh`), mute toggle, and clean-language filter.
- Spray Bottle Mode hydra pop-ups on non-work tabs during focus.

## 2) Architecture Summary

TaskMonster uses a service-worker-first architecture:

- **Background service worker:** timer state, phase transitions, alarms, domain classification, and messaging.
- **Content scripts:** closed Shadow DOM dialogue and Spray Bottle rendering.
- **Popup UI:** timer controls and settings editing.
- **Local storage only:** `chrome.storage.local` for timer/settings/overrides/stats.

Technologies:

- Vanilla JavaScript (no framework)
- Chrome Extension Manifest V3
- `chrome.alarms`, `chrome.tabs`, `chrome.runtime`, `chrome.storage.local`

Key design decisions:

- Timer is timestamp + alarm based (not content-script interval).
- Classification is domain-only (no page-content inspection).
- Spray pop-ups are retro-inspired TaskMonster windows and never imitate real OS/security warnings.
- UI overlays render in closed Shadow DOM to isolate style and behavior.

See the full architecture document: [architecture.md](architecture.md)

## 3) AI Models and Tools Used

| Tool / Model | Role in this project | Notes |
| --- | --- | --- |
| Gemini | Planning comparison | Used during early planning comparison and requirements framing. |
| Grok | Planning comparison + implementation support | Used in planning comparison and in Grok Build coding/doc workflow. |
| DeepSeek | Planning comparison | Used to compare milestone structure and risk framing. |
| Claude | Planning comparison + review guidance | Used for planning comparison and later chat-based guidance/review of generated output. |
| GitHub Copilot (Free) | Attempted coding support | Attempted in this workflow but not sufficient/reliable for final implementation path. |
| Grok Build | Primary coding/doc environment | Used to draft design docs and implement extension features iteratively. |
| Claude chat | Secondary review and guidance | Used to critique and refine AI-produced plans/content. |

## 4) AI Engineering Analysis

TODO: written by Kevin

## 5) Engineering Reflection

TODO: written by Kevin

## 6) Supporting Documentation and Context Files

- [architecture.md](architecture.md)
- [security.md](security.md)
- [CLAUDE.md](CLAUDE.md)
- [docs/project-plan.md](docs/project-plan.md)
- [docs/ui-design.md](docs/ui-design.md)
- [docs/testing.md](docs/testing.md)
- [notes.md](notes.md)
- [screenshots/](screenshots/)

## How to Install

1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode**.
3. Click **Load unpacked**.
4. Select this project folder: `TaskMonster`.
5. Pin/open the extension and refresh any open `http(s)` tabs after reloads.
