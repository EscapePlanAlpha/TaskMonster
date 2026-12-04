# TaskMonster architecture

This document expands Section 19 of [docs/project-plan.md](docs/project-plan.md). It describes the extension as it will be built. No application code exists yet.

TaskMonster is a Chrome extension (Manifest V3). A background service worker is the source of truth for the Pomodoro timer and for work / non-work classification. A content script draws the character dialogue and, when the user has opted in, Spray Bottle Mode. The toolbar popup holds timer controls, the settings panel, the toxicity slider, and the stats dashboard. On pages where a content script cannot run, the popup is the only interface.

## Components

| Piece | Responsibility |
| --- | --- |
| Service worker | Owns timer phase, start and end timestamps, alarm scheduling, tab classification, debouncing, and aggregate stats. Pushes state to the content script and the popup. |
| `chrome.storage.local` | Persists timer state, settings, domain overrides, and aggregate stats on the device. |
| Content script | Renders the dialogue overlay and Spray Bottle pop-ups inside a closed Shadow DOM. Does not track time and does not read page content. |
| Popup | Start, pause, and reset. Settings, toxicity slider, mute, Spray Bottle toggle, manual reclassification, and the stats dashboard. Fallback UI on `chrome://` pages and the Chrome Web Store. |

Modules stay separate: timer, classification, dialogue, settings, spray, and stats. They share message types and the storage schema. They do not share implementation.

Planned folders, once code starts:

- `src/background/` — timer, alarms, classification, messaging
- `src/content/` — dialogue overlay, Spray Bottle Mode
- `src/popup/` — controls, settings, stats
- `src/shared/` — storage schema, message types, dialogue line bank
- `assets/` — original character art only
- `docs/` — this plan and the project plan

## Data flow

```mermaid
flowchart LR
  tabsApi[chrome.tabs events] --> worker[Service worker]
  alarms[chrome.alarms] --> worker
  worker --> storage[chrome.storage.local]
  worker -->|state messages| content[Content script Shadow DOM]
  worker -->|state messages| popup[Popup]
  content --> dialogue[Dialogue overlay]
  content --> spray[Spray Bottle popups]
  popup --> settings[Settings and toxicity]
  popup --> stats[Stats dashboard]
```

1. The user starts a focus session from the popup. The worker stores `phase`, `startTime`, and `endTime`, and schedules a `chrome.alarms` alarm for `endTime`.
2. On `tabs.onActivated` or `tabs.onUpdated`, the worker debounces, reads the active tab's domain, and classifies it from the allowlist, the blocklist, and any manual override.
3. The worker sends one state message to the content script in that tab and to the popup. The message carries phase, remaining time (computed from the timestamps), classification, and whether Spray Bottle Mode is on.
4. The content script shows an encouraging line on a work tab and a mocking line on a non-work tab during focus. It does not decide the clock.
5. When the alarm fires, the worker may already have been asleep. It recomputes the phase from `endTime`, stores the new phase, and schedules the next alarm.
6. On a restricted page, injection fails. The popup shows the same timer state and classification. Dialogue on the page is skipped.

The original sketch from the project plan is below. The worker is the source of truth; storage is the persistence layer; the content script and the popup are views.

![Service worker, local storage, content-script overlay, and popup fallback.](docs/media/architecture-diagram.png)

## Design decisions

### The timer uses chrome.alarms and timestamps

Manifest V3 service workers are stopped after roughly 30 seconds of inactivity. A `setInterval` or `setTimeout` loop inside the worker dies with the worker, so it cannot be the Pomodoro clock. The worker stores `startTime` and `endTime` and recomputes remaining time whenever it wakes: on an alarm, on a tab event, on popup open, or on browser startup. `chrome.alarms` is only the wake-up. The timestamps are the clock.

This was recommended independently by every model consulted in the project plan. The sleep behavior itself is a documented Chrome platform constraint. The alarm-and-timestamp mitigation is the design choice adopted for it.

### The overlay is vanilla JavaScript in a closed Shadow DOM

A framework loaded into every page would fight the performance requirement and widen the content-security surface. A closed Shadow DOM keeps the dialogue and the joke pop-ups from inheriting the page's CSS, and keeps the page from restyling or reading the overlay. The content script listens for messages. It does not own timer state.

### Classification is a domain rule set plus a manual override

The active tab is work or non-work based on a user-editable allowlist and blocklist, then a per-domain override if the user has set one. The extension does not read page content and does not use a model. Ambiguous sites (a YouTube tutorial versus entertainment) will be wrong sometimes. The override is a first-class control in the dialogue box or the popup, and it persists for that domain.

`tabs.onActivated` and `tabs.onUpdated` fire far more often than a person switches tasks. Classification and dialogue updates are debounced so rapid tab flicking does not spam the character.

### There is no backend

Accounts, cloud sync, and a server are out of scope. `chrome.storage.local` holds everything the MVP needs, and nothing in that store is sent off the device.

## Spray Bottle Mode

Spray Bottle Mode is an optional setting, stored as `sprayBottleEnabled`, default `false`. It runs only while the phase is focus and the active tab is classified non-work.

The worker only tells the content script whether spray is on or off, and sends the line bank. The content script draws each pop-up in the same closed Shadow DOM as the dialogue and paces new windows with short timeouts. That pacing is UI, not the Pomodoro clock. Pop-ups are retro-inspired fake virus windows: chunky pixel frames, neon colors, the monster icon, a slight glitch, and a TaskMonster title such as `TASKMONSTER.EXE`. They are not `window.alert` dialogs and they are not system-style `chrome.notifications`. Styling must not imitate a Windows warning, Defender, an antivirus scanner, or a security alert, and must not use real OS logos, names, or fonts. Copy is about focus. It must not claim the real computer, files, or accounts are at risk. The full rules are in [security.md](security.md).

While the user stays on that non-work tab, the count increases over time, up to a hard cap. Closing one schedules a replacement. Each pop-up has its own close control. A clear message removes all of them when classification flips to work, the focus phase ends, the session is paused, or the user turns the setting off. The content script still does not keep the Pomodoro clock.

## Stats dashboard

The worker increments aggregate counters in `chrome.storage.local`: sessions completed, focus minutes, and minutes on non-work tabs during focus. Current streak already lives on timer state. The popup reads those counters and renders them. Counters are totals. The extension does not store a history of URLs or page content for the dashboard.

## Testing

Automated tests are part of this delivery, not a later milestone. Jest is a development dependency only. It does not ship in the extension. Classification and remaining-time math live in plain functions so Jest can run them without Chrome.

- Unit tests for classification: allowlist, blocklist, manual override, and the default when a domain is on neither list.
- Unit tests for remaining time: compute time left from `startTime` and `endTime`, including a wake after the end timestamp, a pause, and a fresh interval.
- Manual tests for every user story in [docs/project-plan.md](docs/project-plan.md), stories 1 through 7, exercised in Chrome.

## What this document does not decide

Content-based classification, extra characters, sound, cross-browser support, and cloud sync stay out of this delivery, as in the project plan's MoSCoW list.
