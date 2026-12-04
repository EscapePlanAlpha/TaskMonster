# TaskMonster: A Reactive Focus-Enforcement Chrome Extension

Professional Software Project Plan

By: Kevin Philip

ITIS 4010/5010 - ITAI 4154/5154 — Assignment 2

Converted from [project-plan-original.docx](project-plan-original.docx). Wording is unchanged except where the four-day deadline (due Sunday, December 6, 2026 at 11:59pm) and user stories 4–7 would contradict the original: the timeline, MoSCoW priorities, functional requirements, use cases, data model, and the related risk and security notes.

## 1. Executive Summary

TaskMonster is a Chrome extension that pairs a standard Pomodoro timer with a reactive, Undertale-style character overlay. The character delivers encouraging commentary when the user is on a work-classified tab and mocking, "toxic" commentary when the user drifts to a non-work tab during a focus session. The goal is to replace passive, easily-ignored timer notifications with an emotionally engaging feedback loop that makes distraction socially uncomfortable and focus rewarding. This plan documents the problem, users, requirements, architecture, risks, and roadmap, informed by a structured comparison of five independent AI models consulted during analysis.

## 2. Problem Statement

Most focus and productivity tools (timers, website blockers, silent notifications) are easy to ignore because they carry no emotional weight and require no acknowledgment. Users habitually dismiss notifications and continue browsing distracting tabs, especially during self-directed work like schoolwork or remote jobs with little oversight. There is no lightweight tool that actively and humorously confronts the user in the moment they drift off-task.

## 3. Business / User Need

Students and remote workers frequently lose focus to browser tab-switching and lack built-in accountability. A tool that reacts immediately and personally to the behavior, rather than passively logging it, is more likely to change behavior in the moment, not just after the fact in a weekly report.

## 4. Target Users

Primary: college students and remote/hybrid workers who multitask across many browser tabs during self-directed work blocks, and who respond better to humor and light social pressure than to plain reminders or blocklists.

## 5. Value Proposition

TaskMonster turns the moment of distraction into immediate, character-driven feedback instead of a silent countdown. It is memorable and funny enough that users engage with it voluntarily, rather than disabling it, while still reinforcing real focus habits.

## 6. Goals

- Ship an MVP with reliable Pomodoro timing across Manifest V3 service-worker sleep cycles.
- Classify active tabs as work / non-work using a user-editable rule set.
- Deliver an Undertale-style dialogue overlay with two clear emotional states (encouraging / mocking).
- Persist timer state and user settings locally across browser restarts.

## 7. Non-Goals

- Content-aware machine learning classification of tab content (deferred beyond MVP).
- Cross-browser support (Firefox, Edge, Safari) in the initial release — Chrome only.
- A mobile companion app.
- Server-side accounts, cloud sync, or social/leaderboard features.

## 8. Success Criteria

The MVP is successful if a user can complete a full Pomodoro session with accurate tab classification and correctly-triggered dialogue at least 90% of the time in manual testing, and if test users report the character's commentary as "funny" rather than "annoying" or "discouraging" in informal feedback.

## 9. Research / Domain Analysis

Comparable tools include Forest (gamified focus via a dying tree) and StayFocusd (hard blocking). Both rely on passive or punitive mechanics rather than active, personality-driven feedback — the gap TaskMonster targets. Two verified technical constraints shaped this plan: Chrome Manifest V3 requires all new extensions to use event-driven service workers instead of persistent background pages, and those service workers are terminated after roughly 30 seconds of inactivity, which rules out using a running JavaScript timer (setInterval) to track Pomodoro time in the background.

Fact vs. AI recommendation: The Manifest V3 service-worker lifecycle behavior above was independently confirmed by all five AI models and is a documented Chrome platform constraint, not a model opinion. The specific mitigation — using chrome.alarms with timestamp math instead of a running counter — was an AI-generated recommendation, consistently proposed across models, and is treated in this plan as a design decision, not a verified fact.

## 10. Stakeholders

- End users — students and remote workers seeking a focus aid.
- Developer / maintainer — responsible for build, ship, and iteration.
- Instructor / class audience — evaluating the plan and reasoning process for this assignment.

## 11. User Personas

### Persona 1: "Distracted Dana"

- Goals: finish coursework in focused blocks without losing hours to YouTube/Reddit.
- Frustrations: opens a tab for a quick check and loses 40 minutes; existing timer apps are easy to ignore.
- Technical ability: moderate; comfortable installing extensions, not writing code.
- Environment: laptop, 15+ open tabs, works from dorm or library.
- What makes it valuable to her: something that interrupts the drift before it becomes an hour.

### Persona 2: "Grinding Gary"

- Goals: stay accountable during unsupervised remote work hours.
- Frustrations: already uses a Pomodoro app, but silent alerts blend into the background noise of his day.
- Technical ability: high; power user, multiple monitors and tabs for work tools.
- Environment: home office, work tabs mixed with personal browsing throughout the day.
- What makes it valuable to him: a deterrent with enough personality that he doesn't tune it out.

## 12. Functional Requirements

- Pomodoro engine: start / pause / reset configurable work and break intervals; track session count.
- Active tab classification: label the current tab as work or non-work using a user-editable domain allowlist / blocklist, with a manual override control.
- Tab-switch reaction: re-evaluate classification whenever the active tab changes and update dialogue state accordingly.
- Dialogue UI: render an Undertale-style overlay with character portrait and typewriter-effect text.
- Message selection: choose from a content bank of encouraging (work) or mocking (non-work) lines, varied by context (phase, streak).
- Settings panel: edit work/non-work domain lists, timer durations, and a toxicity intensity level.
- State persistence: timer state, streaks, and settings survive browser restarts via chrome.storage.local.
- Spray Bottle Mode: optional setting, off by default. During an active focus session, staying on a non-work tab shows cartoon joke pop-ups on that page. They multiply while the user stays. Each pop-up is obviously a joke, has a close control, and all of them disappear when the tab is classified as work again or focus ends. They must never imitate a real Windows dialog or antivirus warning.
- Stats dashboard: a local view of sessions completed, current streak, focus minutes, and time spent on non-work tabs during focus. No URLs and no page content.

## 13. Non-Functional Requirements

- Performance: tab classification and dialogue trigger complete in well under one second.
- Reliability: timer must not drift or reset incorrectly across Manifest V3 service-worker sleep cycles.
- Privacy: all tab/URL classification happens locally; no browsing data is transmitted externally in the MVP.
- Non-intrusiveness: the overlay must not break page layout or block critical site controls (Shadow DOM isolation).
- Usability: toxicity level must be adjustable and easy to mute or disable entirely.
- Maintainability: timer logic, classification, dialogue UI, settings, Spray Bottle Mode, and stats are kept as separate modules.
- Legal: no reproduction of copyrighted Undertale sprites, fonts, or audio — original character art and font only.

## 14. Constraints and Assumptions

### Constraints

- Must comply with Chrome Manifest V3 (mandatory for new/updated extensions).
- Chrome-only for MVP; no cross-browser guarantee.
- No use of actual Undertale IP (sprites, fonts, audio) — legal/copyright constraint.
- Development timeline is four days, due Sunday, December 6, 2026 at 11:59pm. Today is Thursday, December 3. Day 1 is documentation only, which bounds how much of the Should Have list can be polished.

### Assumptions

- Users are willing to manually correct tab misclassifications occasionally rather than expect perfect automatic detection.
- An opt-in toxicity slider is sufficient to keep the mocking tone funny rather than discouraging for most users.
- Users primarily browse in a single Chrome profile/window during focus sessions.

## 15. Prioritized Requirements / MVP (MoSCoW)

### Must Have (MVP)

- chrome.alarms-based Pomodoro engine with accurate state across service-worker sleep.
- Rule-based tab classification with manual override.
- Dialogue overlay with two states (encouraging / mocking) and typewriter text effect.
- Local persistence of timer state and settings.
- Settings panel for editing domain lists and timer durations.
- Adjustable toxicity slider, including mute.

### Should Have

- Spray Bottle Mode (optional, default off): cartoon joke pop-ups on non-work tabs during focus. Scheduled for Sunday, December 6. Not a blocker for the core loop.
- Local usage statistics dashboard (sessions completed, streak, focus minutes, non-work time during focus). Scheduled for Sunday, December 6. Thin and local only.

### Could Have

- Content-based or ML-assisted classification.
- Multiple selectable characters.
- Sound effects / audio blips.

### Future

- Cross-browser support.
- Cloud sync across devices.

Reasoning: the Must-Have list is the minimum set that makes the core concept functional and testable end-to-end (timer works, tabs get classified, character reacts, state survives a restart, and the user can edit domains, durations, and tone). Spray Bottle Mode and the stats dashboard are Should Have for this delivery: they extend the loop, they are scheduled for the due date, and the concept still works if they slip. Could Have and Future items stay out of this deadline.

## 16. Major Use Cases

- User starts a focus session and works on a whitelisted tab, receiving encouraging commentary.
- User switches to a non-work tab mid-session and receives mocking commentary prompting them back to work.
- User manually reclassifies a misjudged tab from the dialogue box.
- User closes and reopens the browser mid-session and finds their timer state intact.
- User adjusts the toxicity level or mutes the character from the settings panel.
- User edits work and non-work domain lists and focus and break durations in the settings panel, and the next interval and the next classification use the new values.
- User turns on Spray Bottle Mode, stays on a non-work tab during focus, sees cartoon joke pop-ups multiply, closes them or returns to a work tab, and sees them disappear.
- User opens the stats dashboard and sees sessions completed, streak, focus minutes, and non-work time during focus, stored only on the device.

## 17. User Stories and Acceptance Criteria

**Story 1:** As a student, I want the character to react when I open a non-work tab during focus so that I feel prompted to return to work.

Acceptance criteria: switching to a non-work-classified tab during an active focus session triggers a mocking dialogue line within 1 second; switching back to a work tab triggers an encouraging line within 1 second.

**Story 2:** As a user, I want to manually mark a tab as work so that misclassifications don't unfairly mock me.

Acceptance criteria: a visible control in the dialogue box or popup lets the user reclassify the current domain; the change persists and applies immediately and on future visits to that domain.

**Story 3:** As a user, I want my timer to persist across a browser restart so that I don't lose progress.

Acceptance criteria: closing and reopening the browser mid-session restores the correct remaining time and phase, calculated from stored start/end timestamps rather than an in-memory counter.

**Story 4:** As a user, I want a settings panel so that I can edit my work and non-work domain lists and my focus and break durations.

Acceptance criteria: the panel edits the work-domain list, the non-work-domain list, and the focus and break durations; saving writes `chrome.storage.local`; duration changes apply to the next interval; domain-list changes apply on the next classification.

**Story 5:** As a user, I want a toxicity slider so that mocking stays funny for me, and I want to mute the character entirely.

Acceptance criteria: a visible control ranges from gentle to harsh; the selected level changes which lines can be chosen; the change takes effect on the next dialogue; a mute control suppresses dialogue until it is turned off; the level and mute state persist in `chrome.storage.local`.

**Story 6:** As a user, I want an optional Spray Bottle Mode so that staying on a non-work tab during focus gets an obvious joke reaction I can turn off.

Acceptance criteria: the setting defaults to off; when it is on, during an active focus session, a non-work tab shows cartoon joke pop-ups that multiply while the user stays; each pop-up is obviously a joke, does not imitate a Windows dialog or an antivirus warning, and has a close control; all pop-ups disappear when the tab is classified as work again or the focus phase ends.

**Story 7:** As a user, I want a stats dashboard so that I can see how my focus sessions went without my browsing history leaving the device.

Acceptance criteria: the dashboard shows sessions completed, current streak, focus minutes, and time spent on non-work tabs during focus; the figures come from local aggregate counters; the dashboard does not list URLs or page content; the counters survive a browser restart via `chrome.storage.local`.

## 18. User Workflows

The diagram below shows the tab-switch reaction workflow: the user switches tabs, the extension classifies the new tab's domain, and the dialogue box shows an encouraging or mocking line depending on the result. Tab-switch events are debounced so rapid tab-flicking doesn't spam the dialogue box.

![Tab-switch workflow: classify the domain, then show an encouraging line on a work tab or a mocking line on a non-work tab. Events are debounced.](media/tab-switch-workflow.png)

## 19. Proposed Technical Architecture

Background service worker acts as the single source of truth for timer state, using chrome.alarms (not setInterval) and timestamp-based start/end times recalculated on wake, per the risk identified independently by all five consulted models. It also owns tab classification, listening to tabs.onActivated and tabs.onUpdated with debouncing to avoid reacting to rapid tab-switch bursts (a risk uniquely flagged by Claude among the five models). A content script, isolated using Shadow DOM, renders the dialogue overlay on ordinary web pages and listens for state-update messages pushed from the background worker via chrome.runtime.sendMessage; it does not track time itself. On restricted pages where content scripts cannot run (chrome:// pages, the Web Store), the extension falls back to showing state in the popup. All state — timer phase, streaks, and user-defined domain lists — is stored in chrome.storage.local and never transmitted externally.

![Original architecture sketch: service worker with a chrome.alarms timer and a debounced tab classifier, chrome.storage.local, a Shadow DOM content-script overlay, and a popup fallback for restricted pages.](media/architecture-diagram.png)

Components, data flow, and the design decisions for Spray Bottle Mode and the stats dashboard are written up in [architecture.md](../architecture.md) at the repository root. Security and privacy rules, including the joke-popup constraints, are in [security.md](../security.md).

## 20. Technology Stack and Justification

- Frontend/UI: Vanilla JavaScript + Shadow DOM — avoids injecting a heavy framework into every visited page, keeping the non-functional performance requirement intact.
- Backend: none required — the MVP is fully client-side, since all classification and timing logic can run inside the extension itself.
- Database/Storage: chrome.storage.local — built-in, synchronous with the extension runtime, sufficient for settings and timer state with no server dependency.
- APIs: chrome.alarms, chrome.tabs, chrome.runtime, chrome.storage — native Chrome extension APIs chosen specifically because they are the only reliable way to survive Manifest V3 service-worker sleep cycles.
- Authentication: none needed for MVP (no accounts).
- Hosting/Cloud: none for MVP; Chrome Web Store distribution only when ready to publish.
- Source control: Git / GitHub.
- CI/CD: manual testing for MVP; GitHub Actions deferred to a future milestone.
- Testing: Jest unit tests are in scope for this delivery, covering classification logic and the timer's remaining-time calculation. Manual test scenarios cover each user story. Jest is a development dependency and does not ship in the extension.

## 21. Data Model

Major entities, all stored locally in chrome.storage.local:

- TimerState — phase (focus/break), startTime, endTime, streakCount.
- UserSettings — workDomains[], nonWorkDomains[], toxicityLevel, muted, focusDurationMinutes, breakDurationMinutes, sprayBottleEnabled (default false).
- TabClassificationOverride — domain, userAssignedClassification.
- Stats — sessionsCompleted, focusMinutes, nonWorkMinutesDuringFocus. The dashboard also reads streakCount from TimerState. Counters are aggregates only.

No personally identifying information or page content is stored — only domain-level classification data the user themselves configures, timer timestamps, and aggregate counters, and it never leaves the device. The dashboard does not store URLs.

## 22. Security and Privacy Considerations

A dedicated critique pass was run against this plan (see AI Decision Log, Task 6) asking specifically about security, privacy, and abuse cases. Key findings adopted into this plan:

- Classification must stay domain/URL-based rather than reading page content, to avoid requesting broad host permissions that would alarm users during install and expand the privacy footprint unnecessarily.
- No tab or browsing data should be transmitted off-device in the MVP; any future AI-generated dialogue via an external API must be clearly disclosed to the user before being enabled.
- The extension must respect Manifest V3 Content Security Policy restrictions (no eval, no inline scripts) for the overlay rendering.
- Shadow DOM isolation is required so the injected overlay cannot be manipulated by, or leak styles into, the host page.
- Spray Bottle Mode, when the user enables it, stays an obvious in-page joke: cartoon pop-ups, each closeable, never styled or worded like a Windows dialog, antivirus scanner, or security warning, and removed when the user returns to a work tab or focus ends.

The full rules are in [security.md](../security.md).

## 23. Risks, Unknowns, and Open Questions

- Classification accuracy — ambiguous domains (e.g., YouTube tutorials vs. entertainment) will produce false positives/negatives. Mitigation: ship with manual override as a first-class feature, not an afterthought.
- Service-worker timer drift — Chrome may suspend the background worker mid-cycle. Mitigation: timestamp-based state recalculated on every wake, using chrome.alarms rather than setInterval.
- UI overlay conflicts — Shadow DOM reduces but does not eliminate risk of layout conflicts on aggressively-scripted sites (e.g., Google Docs). Mitigation: fall back to popup UI when injection fails.
- Tab-switch event storm — rapid tab flicking could trigger the dialogue dozens of times a minute. Mitigation: debounce classification/dialogue triggers.
- Tone calibration — "toxic" commentary risks feeling discouraging rather than funny for some users. Mitigation: adjustable toxicity slider and a mute option, informed by early user feedback.
- Copyright exposure — using actual Undertale assets would create IP risk. Mitigation: commission or draw original pixel art and use a licensed or original font.
- Spray Bottle Mode mistaken for a real warning — joke pop-ups could scare a user or look like scareware if they imitate an operating-system dialog or an antivirus scan. Mitigation: default off, cartoon styling, joke copy only, every pop-up closeable, a hard cap on how many can appear, and all of them removed when the tab is work again or focus ends. See [security.md](../security.md).
- Four-day schedule — Should Have items land on the due date, so Spray Bottle Mode and the stats dashboard may ship thin. Mitigation: Must Have work is scheduled for Friday and Saturday, before those two features.

## 24. Development Roadmap and Milestones

December 6, 2026 is a Sunday. The schedule is four days, due Sunday, December 6, 2026 at 11:59pm. Day 1 is documentation only. Build work starts Friday. Spray Bottle Mode and the stats dashboard stay on the due date so a slipped day still leaves a working timer and character.

- **Day 1 — Thursday, December 3, 2026 (tonight):** planning documents only — this file, [architecture.md](../architecture.md), [security.md](../security.md), and [CLAUDE.md](../CLAUDE.md). No extension code.
- **Day 2 — Friday, December 4, 2026:** project foundation and core timer. Manifest, storage schema, chrome.alarms Pomodoro engine, persistence across service-worker sleep.
- **Day 3 — Saturday, December 5, 2026:** rule-based tab classification, manual override, settings panel, toxicity slider, Shadow DOM dialogue overlay.
- **Day 4 — Sunday, December 6, 2026 (due 11:59pm):** Spray Bottle Mode, local stats dashboard, debounce and edge-case pass, demo packaging.

Note: an earlier AI-assisted estimate put the same work at roughly 16–21 days for a small team (foundation 2–3 days, timer 3–4, classification and settings 3–4, dialogue 4–5, hardening 3, packaging 1–2). Those figures are directional, not committed — development-time estimates are one of the least reliable outputs of AI models. This delivery follows the assignment deadline above instead of those estimates.

## 25. Project Infographic

A one-page visual summary covering the problem, target users, proposed solution, major capabilities, architecture direction, and milestones at a glance. The picture is the original summary. Its roadmap still lists the six team-sized milestones. The committed schedule is Section 24.

![TaskMonster one-page summary: problem, solution, MVP capabilities, architecture direction, and the original six-milestone roadmap.](media/project-infographic.png)

## 26. AI Decision Log

Five models were each given the identical prompt: "I'm building a Chrome extension: a Pomodoro timer that detects whether the active browser tab is 'work' or 'non-work,' and shows a talking character in an Undertale-style dialogue box that gives toxic/mocking motivation when you're on a non-work tab and positive motivation when you're on a work tab. Analyze this project and identify the key functional requirements, non-functional requirements, and the three biggest technical risks or open questions I should resolve before designing the architecture."

**Task 1 — Requirements & risk analysis.** Model: DeepSeek. Recommendation: hybrid content-script overlay with popup fallback; background service worker as source of truth using chrome.alarms; start with manual work/non-work toggle before attempting automatic classification. Evaluation: strongest concrete architectural suggestion of the five, directly actionable. Decision: accepted — forms the backbone of Section 19. Reason: solved the exact race-condition problem (service worker sleep) that other models only described.

**Task 2 — Requirements & risk analysis.** Model: Gemini. Recommendation: Shadow DOM specifically for overlay isolation; treat privacy (no data leaves device) as a formal non-functional requirement, not an assumption. Evaluation: agreed with DeepSeek on the core architecture but added a legitimate new requirement. Decision: accepted — added privacy as NFR-2 and adopted Shadow DOM explicitly in Section 19. Reason: closing this gap costs nothing and reduces real risk.

**Task 3 — Requirements & risk analysis.** Model: Grok. Recommendation: flagged copyright risk of using real Undertale assets, and "how toxic is too toxic" as a tone-calibration question. Evaluation: only model to raise legal/IP exposure, and only one to frame tone as a design guardrail rather than pure UX polish. Decision: accepted both — added as a constraint (Section 14) and a risk with mitigation (Section 23). Reason: copyright exposure is a real, verifiable risk independent of AI opinion; tone calibration directly affects whether users keep the extension installed.

**Task 4 — Requirements & risk analysis.** Model: Claude. Recommendation: flagged the tab-switch event storm (onActivated/onUpdated firing far more often than intended) as an unaddressed risk requiring debouncing. Evaluation: no other model identified this failure mode, despite it being a direct consequence of the Chrome tabs API the other four models all referenced. Decision: accepted — added debouncing to Section 19 architecture and Section 23 risks. Reason: without it, the core UX (comedic timing) breaks under normal use.

**Task 5 — Requirements & risk analysis.** Model: Copilot. Recommendation: asked directly whether classification should be rule-based or ML-based, and flagged cross-platform (OS-level) consistency. Evaluation: reframed the classification question as a decision to make explicitly rather than default into. Decision: accepted the framing, decided rule-based-with-override for MVP (Section 15); deferred OS-level consistency as out of scope since Chrome itself is cross-platform and no OS-specific APIs are used. Reason: rule-based is verifiable and shippable in the assignment's timeframe; ML classification was explicitly scoped out as a non-goal.

**Task 6 — Security/privacy critique pass.** Model: Claude (this session). Recommendation: keep classification domain-based rather than content-based to limit permissions requested at install; disclose any future external API use before enabling it; enforce Manifest V3 CSP compliance and Shadow DOM isolation. Evaluation: consistent with, and reinforces, Gemini's privacy NFR from Task 2. Decision: accepted — written into Section 22. Reason: no tradeoff cost identified against the MVP's stated goals.

## 27. Cross-Model Comparison

### What all five models agreed on

- Pomodoro timing must use chrome.alarms with timestamp-based state, not a running JavaScript timer, because Manifest V3 service workers sleep after inactivity.
- Work/non-work tab classification is the single hardest and most consequential design decision in the project.
- Where the dialogue overlay lives (injected into the page vs. a popup vs. a side panel) involves a real trade-off with no universally correct answer.
- Tab and browsing data should stay local and not be transmitted externally.

### Where they disagreed or each added something unique

- DeepSeek proposed shipping a manual classification toggle before attempting any automatic detection.
- Gemini pushed Shadow DOM specifically as the isolation mechanism and elevated privacy to a formal requirement.
- Grok raised copyright exposure from using real Undertale assets, and framed "how toxic is too toxic" as a design guardrail.
- Claude was the only model to flag the tab-switch event storm and the need for debouncing.
- Copilot was the only model to explicitly ask rule-based vs. ML classification as a decision point, and to raise cross-OS consistency.

No model was overtly overconfident or produced information that appeared factually incorrect; all five converged on the same core technical risk (Manifest V3 service-worker lifecycle), which is independently verifiable against Chrome's public extension documentation rather than being an AI-generated claim. Combining the five outputs produced a stronger risk list than any single model alone — each model surfaced at least one risk the others missed, which is the clearest evidence in this project that the multi-model process added real value rather than redundant confirmation.

## 28. Final Reflection

The most valuable use of multiple models in this exercise wasn't generating more content — all five gave reasonably similar high-level answers — it was in the small, specific details each one caught that the others didn't: Claude's event-storm warning, Grok's copyright flag, Gemini's formal privacy requirement, DeepSeek's staged-rollout suggestion, and Copilot's explicit decision framing. None of these were things a single model consultation would reliably have surfaced. The models were weakest at giving reliable time estimates and strongest at identifying architectural risk. The final technical decisions in this plan (rule-based classification with manual override, chrome.alarms-based timer, Shadow DOM overlay with popup fallback, local-only storage) were synthesized from the five outputs but chosen and owned by the author, not copy-pasted from any single model.
