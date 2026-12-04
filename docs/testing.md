# TaskMonster Testing

This document captures the current testing strategy, automated unit coverage, and manual validation checklist.

## Testing Strategy

TaskMonster uses two layers of testing:

- **Automated unit tests (Jest-style tests in `src/shared/*.test.js`)**
  - Validate pure logic: timer math, domain classification, line-bank behavior, spray timing/caps.
  - Fast feedback for regressions without opening Chrome.
- **Manual browser tests**
  - Validate extension wiring and UX in real pages (content script injection, popup controls, tab transitions, overlays).
  - Confirm behavior on real work/non-work domains and settings combinations.

## Automated Unit Tests

### Test Inventory

| File | Test name | What it checks |
| --- | --- | --- |
| `src/shared/lines.test.js` | gentle only uses the gentle mocking lines | Toxicity level 1 never pulls medium/harsh mocking lines. |
| `src/shared/lines.test.js` | harsh can select a line that gentle cannot | Harsh bank can produce lines unavailable to gentle bank. |
| `src/shared/lines.test.js` | medium sits between gentle and harsh, and harsh adds fifty lines | Bank-size relationships: gentle < medium < harsh; harsh adds 50 lines; encouraging has 50 lines. |
| `src/shared/lines.test.js` | work tabs stay encouraging at every toxicity level | Work classification always picks from encouraging bank. |
| `src/shared/lines.test.js` | lines do not repeat until the bank is used up | Deck behavior prevents repeats until full bank is consumed. |
| `src/shared/lines.test.js` | about a third of harsh dialogue is censored, and clean language removes it | Harsh dialogue has censored subset; clean-language filter removes censored lines; defaults sanitize correctly. |
| `src/shared/spray.test.js` | a session starts with three pop-ups and never passes twelve | Hydra start count and hard cap behavior. |
| `src/shared/spray.test.js` | closing one makes room for a respawn within a second, and the cap still holds | Close/respawn timing and cap preservation. |
| `src/shared/spray.test.js` | new pop-ups are paced between three and five seconds | Growth interval boundaries are 3000-5000 ms. |
| `src/shared/spray.test.js` | harsh mode has fifty joke lines and gentle mode does not use them | Harsh spray bank size and separation from gentle bank; gentle/medium variety baseline. |
| `src/shared/spray.test.js` | pop-up lines do not repeat until the bank is used up | Spray deck behavior prevents repeats until bank exhaustion. |
| `src/shared/spray.test.js` | about a third of harsh pop-ups are censored, and clean language removes them | Harsh spray censored subset and clean-language filtering. |
| `src/shared/timer.test.js` | a fresh interval lasts the full focus duration | New focus session duration and alarm target correctness. |
| `src/shared/timer.test.js` | time left is endTime minus now while the phase is still running | Remaining-time arithmetic during active focus. |
| `src/shared/timer.test.js` | a wake after endTime reports zero until the phase advances | Post-end remaining time clamped to zero before reconcile. |
| `src/shared/timer.test.js` | pause freezes the remaining time | Pause behavior clears running end and preserves remaining time. |
| `src/shared/timer.test.js` | start after pause continues the frozen interval | Resume starts from paused remainder rather than full reset. |
| `src/shared/timer.test.js` | reset clears the current interval and keeps the streak | Reset semantics preserve streak count and clear alarm state. |
| `src/shared/timer.test.js` | a late wake during the break moves to break and counts one focus | Reconcile transition from focus end into break with streak increment. |
| `src/shared/timer.test.js` | a wake after focus and break both ended stops instead of skipping ahead | Long-sleep reconcile behavior avoids jumping multiple cycles. |
| `src/shared/timer.test.js` | a break that ends on time starts the next focus | Reconcile transition from break end back to running focus. |
| `src/shared/classify.test.js` | default work domains are work, including subdomains | Allowlist behavior and subdomain matching. |
| `src/shared/classify.test.js` | default distraction domains are non-work, including subdomains | Blocklist behavior and subdomain matching. |
| `src/shared/classify.test.js` | a domain on neither list defaults to work | Unknown-domain default classification. |
| `src/shared/classify.test.js` | a manual override beats the blocklist and applies to subdomains | Override precedence over defaults, including subdomains. |
| `src/shared/classify.test.js` | a more specific override wins over a parent override | Longest/specific override priority rule. |
| `src/shared/classify.test.js` | an override can mark an unknown domain as non-work | Override support for otherwise-unlisted domains. |
| `src/shared/classify.test.js` | the blocklist wins when a domain is on both lists | Conflict resolution between allowlist/blocklist entries. |
| `src/shared/classify.test.js` | urls become a bare domain and site keys use the matched rule | URL parsing/normalization and stable site-key behavior. |

## Full Suite Run (Latest)

Executed against all shared test files (`lines`, `spray`, `timer`, `classify`):

```text
ok gentle only uses the gentle mocking lines
ok harsh can select a line that gentle cannot
ok medium sits between gentle and harsh, and harsh adds fifty lines
ok work tabs stay encouraging at every toxicity level
ok lines do not repeat until the bank is used up
ok about a third of harsh dialogue is censored, and clean language removes it
ok a session starts with three pop-ups and never passes twelve
ok closing one makes room for a respawn within a second, and the cap still holds
ok new pop-ups are paced between three and five seconds
ok harsh mode has fifty joke lines and gentle mode does not use them
ok pop-up lines do not repeat until the bank is used up
ok about a third of harsh pop-ups are censored, and clean language removes them
ok a fresh interval lasts the full focus duration
ok time left is endTime minus now while the phase is still running
ok a wake after endTime reports zero until the phase advances
ok pause freezes the remaining time
ok start after pause continues the frozen interval
ok reset clears the current interval and keeps the streak
ok a late wake during the break moves to break and counts one focus
ok a wake after focus and break both ended stops instead of skipping ahead
ok a break that ends on time starts the next focus
ok default work domains are work, including subdomains
ok default distraction domains are non-work, including subdomains
ok a domain on neither list defaults to work
ok a manual override beats the blocklist and applies to subdomains
ok a more specific override wins over a parent override
ok an override can mark an unknown domain as non-work
ok the blocklist wins when a domain is on both lists
ok urls become a bare domain and site keys use the matched rule
```

## Manual Test Checklist by User Story

Use this checklist during extension QA in Chrome. Mark each story result as pass or fail.

### Story 1: Reactive dialogue on tab switch

- [ ] Start a focus session, open `github.com` (work): encouraging line appears.
- [ ] Switch to `youtube.com` (non-work): mocking line appears within ~1 second.
- [ ] Switch back to work tab: encouraging line appears within ~1 second.
- Result: [ ] Pass [ ] Fail

### Story 2: Manual override

- [ ] On non-work tab during focus, click `Mark this site as work`.
- [ ] Dialogue updates immediately to work behavior.
- [ ] Reload page / revisit same domain; classification remains work.
- Result: [ ] Pass [ ] Fail

### Story 3: Timer persistence across restart

- [ ] Start focus and wait at least 1 minute.
- [ ] Close and reopen browser (or reload extension + popup).
- [ ] Remaining time and phase are restored from timestamps, not reset.
- Result: [ ] Pass [ ] Fail

### Story 4: Settings panel controls

- [ ] Edit work/non-work domains and save.
- [ ] Edit focus/break minutes and save.
- [ ] Confirm values persist after closing/reopening popup.
- [ ] Confirm duration changes apply on next phase start.
- Result: [ ] Pass [ ] Fail

### Story 5: Toxicity slider, mute, clean language

- [ ] Set toxicity to gentle/medium/harsh and confirm line tone changes.
- [ ] Enable `Mute Norm(al) the Niner`: dialogue hides.
- [ ] Disable mute: dialogue returns.
- [ ] On harsh, enable `Clean language`: censored-profanity harsh lines no longer appear.
- Result: [ ] Pass [ ] Fail

### Story 6: Spray Bottle Mode

- [ ] Enable `Spray Bottle Mode`, start focus, open non-work tab.
- [ ] Verify hydra behavior: starts at 3, grows every 3-5s, caps at 12.
- [ ] Close one pop-up and verify replacement appears within 1 second.
- [ ] Verify all pop-ups clear on work tab, pause, focus end, or setting off.
- [ ] Verify pop-ups are clearly TaskMonster-styled and not OS/security lookalikes.
- Result: [ ] Pass [ ] Fail

### Story 7: Stats dashboard

- [ ] Verify sessions completed counter updates after completed focus intervals.
- [ ] Verify focus minutes accumulate.
- [ ] Verify non-work minutes during focus accumulate when lingering on distraction tabs.
- [ ] Verify stats persist across browser restart.
- [ ] Verify dashboard does not show URL/page-content history.
- Result: [ ] Pass [ ] Fail
