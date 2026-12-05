

# AI Notes (raw material for README sections 4 and 5)

## Where AI got it wrong (and how I caught it)
1. Grok Build said Dec 6 was a Saturday; it's a Sunday. I corrected the timeline before building.

2. CLAUDE.md banned saying "infected" at all; too strict for my joke idea, so I loosened it safely.

3. AI deferred Jest tests to "later"; I pushed to include them now.

4. Spray Bottle used chrome.alarms (30s minimum), so only one pop-up appeared; redesigned to run in-page ("hydra").

5. AI copied my bumblebee example too literally (all animal facts); I clarified tone vs format.

6. "Harsh" toxicity was too gentle; had it research tone online and write 150 original lines.

7. Encouraging lines were flat; rewrote them to match the harsh ones' intensity.

8. Agent didn't move the "Mark this site as work" button the first time; I had to ask again.

9. Content script injected twice -> duplicate variable crash; fixed with a load-once guard.

## Where AI did well
- Caught that my old plan's "single afternoon" timeline conflicted with the new features.
- Wrote Jest tests on its own once asked, and all passed.
- Clear reload/test steps after every build.

## Tool problems and tradeoffs
- Hit Grok Build usage limit; tried Copilot Free (errors, limited models); paid for Grok Build.
- "High Load" error -> switched models.
- Live AI-generated lines would need an API key and break security.md; kept as a future feature.
- YouTube is ambiguous (study vs fun); solved with a manual work/non-work override.
- Chrome's New Tab page can't be drawn on by extensions (a limitation, not a bug).