# TaskMonster UI Design

This document describes the current UI/UX design for `TaskMonster`, including the popup, settings panel, dialogue overlay, and Spray Bottle Mode windows.

## Design Goals

- Keep the extension visually consistent with a pixel/retro style while staying original (no copied game or OS assets).
- Make focus state obvious in under one second: work tabs feel supportive, non-work tabs feel corrective.
- Keep controls reversible and transparent: users can tune toxicity, mute dialogue, or filter censored harsh language.
- Enforce anti-scareware constraints from `security.md`: joke pop-ups must never look like real OS or security alerts.

## Visual Language

- **Pixel aesthetic:** black backgrounds, thick white pixel borders, neon accents, and bundled local pixel font.
- **Character-first feedback:** Norm(al) the Niner, an original black-and-white nerdy monster, gives emotional context for classification changes. The name is a student parody for this non-commercial class project and is based on Norm the Niner, the UNC Charlotte mascot. The drawing is not the official mascot.
- **Motion as feedback:** subtle bob/blink/talk animation for dialogue, slight glitch/shake for spray pop-ups.
- **High contrast controls:** clickable controls are consistently bordered and shadowed for clear affordance.

## Popup and Settings Panel

The popup combines timer control and settings in one place:

- Timer controls (`Start`, `Pause`, `Reset`) are always visible.
- `End focus (start break)` and `End break (start focus)` skip the rest of the current phase. Each button is available only while that phase is running, paused, or waiting.
- Current phase, remaining time, and current-tab classification are shown at top. A finished phase that is waiting shows `00:00` and the status `Focus complete` or `Break complete`.
- Under `This tab: work` or `This tab: non-work`, the popup shows the current domain and two buttons: `Mark this site as work` and `Mark as non-work`. Those buttons are the only reclassification controls. They are not drawn on the page.
- Settings include:
  - Work and non-work domain lists.
  - Focus and break durations.
  - Toxicity slider (`Gentle`, `Medium`, `Harsh`).
  - `Mute Norm(al) the Niner`.
  - `Clean language` (default off) to remove censored-profanity harsh lines.
  - `Spray Bottle Mode` toggle.
  - `Auto-start next phase` (default off). When off, the timer waits at the end of focus and at the end of a break until the user starts the next phase. When on, the next phase starts by itself.
- Save behavior is explicit (`Save settings`) and reflects persistence through status text.

![Settings panel in popup](../screenshots/16-settings-panel.png)

## Dialogue Overlay

The dialogue overlay is rendered by the content script inside a **closed Shadow DOM** to isolate style and behavior from host pages.

Key behavior decisions:

- **Work tab during focus:** shows high-energy encouraging lines.
- **Non-work tab during focus:** shows mocking/harsh lines according to toxicity level.
- **Focus ends:** on the current page, work or non-work, a congratulations line such as "You LOCKED IN. Session complete." with the happy face. These lines stay encouraging at every toxicity level.
- **Break starts:** a send-off such as "Enjoy your break. You earned it. See you soon." The character waves and slides away. If auto-start is on, the congratulations line plays first, then the send-off.
- **Focus starts again:** a welcome such as "I'm back. Let's get to work." as the character slides back in.
- **During a break:** no roasting and no Spray Bottle. The character appears only for that short goodbye and, when focus returns, the greeting.
- **Typewriter, wave, and slide:** pacing for the overlay. They are not the Pomodoro clock.
- **No page controls for classification:** the dialogue box is the character and the line. Reclassification stays in the toolbar popup.
- **Mute interaction:** muting hides dialogue while preserving independent Spray Bottle behavior if enabled.

![Dialogue on work tab](../screenshots/13-dialogue-working.png)

![Restyled retro dialogue box](../screenshots/14-dialogue-restyle.png)

![High-energy encouraging line example](../screenshots/21-hype-work-tab.png)

## Toxicity and Language Controls

- **Gentle/Medium:** cleaner, lighter nudges for course correction.
- **Harsh:** strongest reality-check tone; includes a mix of direct lines and fake-out emotional punchlines.
- **Censored profanity policy:** harsh-only, censored with asterisks (`f***`, `s***`, `d***`, `a**`).
- **Clean language toggle:** when enabled, censored-profanity lines are filtered out from harsh dialogue and harsh spray banks.

This preserves customization while giving users a quick way to reduce language intensity without changing overall behavior.

## Spray Bottle Mode UI

Spray Bottle Mode pop-ups are intentionally stylized as **retro-inspired fake virus windows** that are clearly part of TaskMonster:

- Chunky pixel window frames.
- Neon title bars and accents.
- Norm(al) the Niner icon in the title bar.
- Fake executable titles like `TASKMONSTER.EXE` and `LOCK_IN_NOW.EXE`.
- Slight glitch/shake animation.
- Clear close button on each pop-up.

Hydra interaction design:

- Start with 3 windows.
- Add another every 3-5 seconds, up to 12.
- Closing one schedules a replacement within 1 second.
- Remove all instantly on a work tab, on pause, when focus ends, during a break, or when the setting is off.

![Retro Spray Bottle windows on non-work tab](../screenshots/20-retro-spray-working.png)

![Hydra behavior with settings visible](../screenshots/17-hydra-toxic-result.png)

## Safety and Anti-Impersonation Constraints

Per `security.md` and `CLAUDE.md`:

- Pop-ups must never imitate Windows dialogs, Defender, antivirus scanners, or browser security interstitials.
- No real OS logos, names, system fonts, or dialog patterns.
- Copy may joke about focus/productivity only; it must never claim real device/account risk.
- Pop-ups are always closeable and must not trap focus.

This keeps the experience intentionally playful while avoiding deceptive or harmful warning patterns.
