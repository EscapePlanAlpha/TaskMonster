# TaskMonster security and privacy

These rules expand Section 22 of [docs/project-plan.md](docs/project-plan.md). They come from the security and privacy critique in that plan (AI Decision Log, Task 6), the privacy non-functional requirement, and the constraints on Spray Bottle Mode.

The MVP runs entirely on the device. It has no accounts and no server.

## Classification stays on the domain

Work and non-work decisions use the tab's domain, compared with the user's allowlist, blocklist, and manual overrides. The user sets an override from the toolbar popup, which shows the current domain and the buttons `Mark this site as work` and `Mark as non-work`. The content script does not draw those buttons on the page. The extension does not read page content, form fields, or selected text. That keeps the permission list small at install time and keeps the privacy footprint limited to domains the user chose to classify.

## Nothing leaves the device

Tab identity, URLs, domain lists, timer state, and stats stay in `chrome.storage.local`. The extension does not transmit browsing data to an API, an analytics service, or another extension.

Any future feature that sends a prompt to an external model for dialogue must be off by default. The settings panel must explain what would be sent, and the user must turn it on explicitly before any request is made. That feature is not part of this delivery.

## Manifest V3 content security policy

Overlay and popup code follow the extension content security policy:

- No `eval`, no `new Function`, and no string-to-code execution.
- No inline event handlers and no inline scripts.
- No remote script, remote style, or remote font loaded into the extension pages or the overlay.
- Dialogue lines and joke copy ship with the extension. They are not fetched at runtime.

## Shadow DOM isolation

Dialogue and Spray Bottle pop-ups render inside a closed Shadow DOM attached by the content script.

- Page CSS does not restyle the overlay, and overlay CSS does not leak into the page.
- The page's scripts cannot reach into the closed shadow tree to rewrite the joke copy or the close buttons.
- The overlay does not cover the whole page and does not block the page's own controls. It does not trap keyboard focus.

If injection fails, including on `chrome://` pages and the Chrome Web Store, the extension shows state in the popup and does not try to work around the browser's restricted pages.

## What is stored

`chrome.storage.local` holds only:

- Timer state: phase, start time, end time, streak count.
- Settings: domain lists, toxicity level, mute, focus and break durations, and whether Spray Bottle Mode is on.
- Manual overrides: domain and the classification the user assigned.
- Aggregate stats: sessions completed, focus minutes, and non-work minutes during focus.

The store does not hold page content, full URLs for the dashboard, cookies, history entries, or personally identifying information. Domain strings in the lists and overrides are data the user configured.

## Spray Bottle Mode

Spray Bottle Mode is a joke the user turns on. It defaults to off.

When it is on, pop-ups appear only during a focus session, and only on a tab classified as non-work. The content script draws them in the page.

They are retro-inspired fake virus windows that are obviously part of TaskMonster. The look is a chunky 1990s pixel window: a title bar such as `TASKMONSTER.EXE` or `LOCK_IN_NOW.EXE`, neon colors, the Norm(al) the Niner icon, a slight glitch or shake, the bundled pixel font, and a close button labeled as a close control. A glance should read as a TaskMonster gag, not as a warning from the computer.

Required:

- Each pop-up is recognizably TaskMonster at a glance: original pixel art, neon frames, and a TaskMonster title. It is not a system chrome look.
- Do not use any real operating-system logo, product name, system font, or dialog design. No Windows, no Defender, no antivirus scanner, no gray system dialog, no browser security interstitial, and no other real warning.
- Title bars may use fake program names that belong to TaskMonster, such as `TASKMONSTER.EXE` or `LOCK_IN_NOW.EXE`. They must not name real software.
- Copy is about focus and procrastination. Harsh lines may be blunt about time, effort, and opportunity. They must not claim the real computer, files, or accounts are at risk. They must not say the machine is infected, that files will be deleted, that an account is locked, or that the user must call a number, click a link, or install anything.
- Every pop-up has a close control that works without ending the focus session.
- Pop-ups do not trap keyboard focus and do not block the page's own buttons, links, or form fields.
- The count is capped. Pop-ups stop multiplying at that cap.
- All pop-ups are removed when the tab is classified as work, focus is paused, the focus phase ends, or the user turns the setting off.
- Implementation uses in-page DOM inside the closed Shadow DOM. It does not use `window.alert`, `window.confirm`, or `chrome.notifications` styled like an operating-system or security alert.

## Permissions

Request only what the MVP uses:

- `alarms` — wake the service worker at a phase boundary.
- `storage` — `chrome.storage.local`.
- `tabs` — active-tab domain for classification, and tab activation events.

Do not request cookies, browsing history, `webRequest`, `webNavigation` beyond what classification already gets from the tabs API, debugger, native messaging, or host access used to scrape pages. Content-script host access is limited to what the overlay needs in order to render. It is not permission to read the document for classification.

No code path sends the active URL off the device in order to classify it.
