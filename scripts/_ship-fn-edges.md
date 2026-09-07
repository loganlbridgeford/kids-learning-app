# Family Quiz Night — edge-case ship QA

Scope: edges only. Happy-path FN is owned by the other agent.

Read: `js/family-night.js`, `js/app.js` (FN + reset/stop + screen nav), `index.html` (FN modal + play screen), `js/utils.js` (`familyNightBoard` load/save/default), `js/quiz-engine.js` (`answersMatch`, `pickSessionQuestions`, `loadQuestions`).

Method: static stress of the listed edges against current code. Production banks (K–6 × 5 subjects) are all present and large (70+ items each); no `type: "input"` items exist in `data/`.

---

## Ship blockers

### 1. Stop confirm does not pause the timer — a night can save while “this round will not be saved”

`exitFamilyNight` (`js/app.js` ~3069–3075) awaits `appConfirm(...)` **before** `clearInterval(timerInterval)` and **before** `familyNight = null`.

The play timer (`startFamilyNightTimer`, ~2950–2973) is wall-clock `Date.now()` and, at `remaining <= 0`, calls `submitFamilyNightAnswer(null)`. That path is not gated on the confirm dialog.

If Stop is tapped with little time left, or the parent hesitates on Yes/Cancel:

1. Timer expires under the dialog → timeout answers (0 pts) keep advancing.
2. On the last player’s last question this reaches `finishFamilyNight` (~3016–3062), which **always** `recordFamilyNightScore` + `applyStarGain` for non-guests + `saveState`.
3. User then hits Yes on “This round will not be saved.” Too late — board + stars already persisted.
4. Cancel after a mid-dialog timeout is also bad: they return to a reveal / next question they never took.

This is the specified Stop contract, and it fails on a realistic family-night tap (kid panics near 0s, parent reads the dialog).

**Fix:** pause/clear the interval *before* `appConfirm`. On cancel, resume from remaining ms (or treat as timeout once). On yes, null `familyNight`, drop any pending reveal timeout (see #3), do not record.

### 2. Header logo and profile switch abort FN with no confirm and leave the engine running

Specified Stop is the in-screen **Stop** button. Two fatter targets sit in the sticky header the whole night:

- Logo / title: `onclick="showHome()"` (`index.html` ~42).
- Avatar chips: `switchProfile` (`js/app.js` ~1346–1354) also `showScreen('home')`.

Neither asks. Neither clears `familyNight` nor `timerInterval`.

`showHome` (~1821–1827) only clears `currentGrade` / `currentSubject` / `currentMode`.

Consequences:

- Timer keeps ticking on a hidden screen and auto-plays the rest of the night as timeouts.
- `finishFamilyNight` then writes the family board and awards stars (at least 1★ per kid even at 0 correct: `extra = 1 + boost * correct`).
- If they tap **Learn** after a logo leave, Learn does not take `timerInterval`, so FN **still** auto-finishes during the Learn session (`saveState` + `renderProfileBar` mid-quiz). Test mode happens to steal the shared `timerInterval` and only then stops the ghost night (stale `familyNight` remains).

Passing one device around makes the logo an extremely likely “oops.” This is the same “must confirm; must not save” rule as Stop.

**Fix:** if `familyNight` is live, logo / profile switch / any other chrome exit must go through `exitFamilyNight` (or a shared `abortFamilyNight({confirm})`).

### 3. Setup modal (`z-[62]`) traps `app-dialog` (`z-[60]`) — Reset, empty roster, and empty deck alerts never appear

`#family-night-modal` is `z-[62]` (`index.html` ~680). `#app-dialog` is `z-[60]` (`index.html` ~402). Both are `fixed inset-0`.

While setup is open, these are unreachable:

| Action | Dialog | File |
|---|---|---|
| **Reset scores** | `appConfirm('Reset Family Quiz Night high scores?…')` | `resetFamilyNightScores` ~2810 |
| Start with nobody selected | `appAlert('Pick at least one player.')` | `startFamilyNight` ~2848 |
| Empty / failed deck | `appAlert('Could not load questions for that grade.')` | `startFamilyNight` ~2853 |

Reset is a listed edge. The **logic** of reset is correct (`resetFamilyNightBoard` only assigns `state.familyNightBoard = []`). The **button does not work** in the only UI that offers it: tap “Reset scores” → nothing visible. Start with an empty roster looks like a dead button.

Workaround (close the modal, *then* the buried dialog appears) is accidental, not shippable.

**Fix:** raise `#app-dialog` above every feature modal (e.g. `z-[80]`), or close setup before alerting.

---

## Should-fix before deploy

### Stop on the results screen still claims the round will not be saved

The Stop control is the screen header (`index.html` ~714), still visible over `#family-night-results`. By then `finishFamilyNight` has already recorded the board and stars. Confirm copy is a lie. Hide Stop on results, or route to `closeFamilyNightResults`.

### Reveal `setTimeout(850)` is not stored and not cancelled

`submitFamilyNightAnswer` (~2998) does `setTimeout(() => advanceFamilyNightQuestion(), 850)` with no handle. `exitFamilyNight` cannot cancel it.

If a new night is started inside that window (logo leave → immediate restart, or a very fast Stop + Start), `advanceFamilyNightQuestion` mutates the **new** `familyNight` (skips Q1 or jumps a player). Clear this timeout on abort / start.

### Leaving the tab / switching apps burns questions

No `visibilitychange` / `pagehide` handler anywhere in `js/`. The FN timer is real-time (`limit - (Date.now() - started)`). Backgrounding the phone for a handoff photo or a call expires the question as “Time’s up!” and may auto-advance several items. Pause on hide; resume or honor-timeout on show.

### Guest-only from an empty roster is blocked at the door

`renderHome` hides `#home-action-row` when there is no active profile (`js/app.js` ~1918). Family Quiz Night cannot be opened on a fresh device. Setup *does* support guests (`createGuestPlayer`, start allows `players.length >= 1` with only guests) and even has dead copy “Add learners first, then come back.” if `openFamilyNightSetup` is reached with `!state.profiles.length`.

Once a learner exists, deselecting every kid + toggling Parent/Visitor **does** start a guest-only night, and `finishFamilyNight` correctly skips `applyStarGain` for `isVisitor`. Ship the empty-install path or drop the guest-only claim.

### Thin / empty mixed deck is coded, but the chrome still says “10”

`buildFamilyNightDeck` unions subjects (or all five for `mixed`), drops items missing `question` / `correct`, then `pickSessionQuestions(bank, 10, [])`. Empty bank → `[]` → start alert (currently trapped, blocker #3). `loadQuestions` 404s to `[]`, so one missing subject in mixed is fine.

If the union is 1–9 items, play proceeds with `questions.length < 10`. Handoff/progress use the real length. Setup copy does not: “Each player answers all 10…”, button “Start 10 questions”. Warn or change the label.

`pickAdaptiveQuestion` also skips `q.id == null`. Fallback fill keeps only the first undefined-id item. Not a live-data problem today (banks are fully id’d) but a thin-bank footgun.

### Large-text and small-screen handoff

`body.large-text` only targets `#quiz-question` / `#quiz-options` (`css/styles.css` ~498–528). `#family-night-q` (`text-2xl`) and FN choice buttons do not enlarge. Handoff card is `p-8` + `text-5xl` avatar; on landscape phones it stacks under the sticky header and needs a scroll. `#family-night-scores` is one joined line — many players wrap/overflow. Rotate itself does not break JS (no orientation lock; `viewport-fit=cover` + `[data-screen]` safe-area padding exist). Apply large-text to FN, tighten handoff padding, wrap/scroll the live score row.

### Double-start / shared timer with Learn/Test

`startFamilyNight` is async with no in-flight guard. Double-tap “Start 10 questions” can build two decks and overwrite `familyNight`.

`timerInterval` is shared with Test mode. After a dirty leave (blocker #2), starting Test silently kills the FN timer; starting Learn does not.

### Live running totals during a turn

`renderFamilyNightQuestion` writes every player’s score onto the play screen. Same question set is still fair (see Passed), but later players see the target number while they answer. Hide until handoff/results if you want a stricter contest.

---

## Nice-to-have

- Cap roster or warn when every kid chip defaults `is-on` plus 3 guests (long night, easy mis-tap).
- Two guest chips are both labeled “Parent” / 👨‍👩‍👧 (`GUEST_PLAYERS.parent` and `.parent2`). IDs differ; the board cannot tell them apart.
- Disable choice buttons on lock in addition to `familyNight.locked` (already sufficient against double-submit).
- Fabricated options for a no-`options` item (`[correct, 'Not sure', 'Something else', 'Skip']`) are a last-resort; no current items need them.
- `Stop` during handoff (no timer) is clean; consider a calmer label than the play-time warning.
- Board shows winner only (not the full night table). Fine; full table is on the results screen.

---

## What passed

### Mid-game Stop — intended path (fast Yes, timer not expired)

`exitFamilyNight` copy is correct. `appConfirm` works on the play screen (no setup modal above it). On Yes: `clearInterval`, `familyNight = null`, `showHome()`. No `recordFamilyNightScore`, no `applyStarGain`, no `saveState`. Incomplete rounds are not persisted. Cancel leaves the night as-is (timer still running — see blocker #1).

### Reset scores — data contract (once the dialog can be confirmed)

`resetFamilyNightBoard` (`js/family-night.js` ~115–118) only sets `state.familyNightBoard = []`. `loadState` / `getDefaultState` (`js/utils.js` ~40–42, ~77) isolate that key from profiles.

Reset does **not** call `resetProfileProgress`, does **not** touch `totalStars`, `currentStreak`, `longestStreak`, `unlockedIds`, `prestigeCount`, `highScores`, `badges`, `leaderboards`, or cosmetics. Confirm copy is accurate: “This clears the family board only — learner stars stay.” Board wrap hides when empty so Reset is not shown on a blank board.

### Empty roster / one player / many players

- Zero selected (kids off, guests off) → `players.length < 1` → start refused (alert currently trapped).
- Master profiles are not offered (`filter(p => !p.isMaster)`).
- One player is allowed. Last-player handoff omits “then pass the device to …”. After 10, `finishFamilyNight` ranks a single winner.
- Many players: no cap; chips wrap; each still plays the same `questions` array in order. Functional, just long.

### Guest-only night (when setup is reachable)

Guests use stable ids `guest_parent` / `guest_parent2` / `visitor`, `isVisitor: true`. Finish skips star gain for visitors. Night still records on `familyNightBoard` under Parent / Visitor. Mix of kids + guests awards stars only to real profiles (and skips a profile deleted mid-night).

### Same question set for every player (fairness)

One `familyNight.questions` list is built at start and reused. `beginFamilyNightRound` resets `qIndex = 0` for each player. Option order is re-shuffled per render (`shuffleChoices`) so later players cannot memorize “second button.” Question **order** is identical. Handoff copy is honor-system “look away.”

### Timer expiry and double-submit

Expiry → `submitFamilyNightAnswer(null)` → `answersMatch` is false on `null` → 0 points, “Time’s up!”, correct answer shown, then advance.

Double-submit: `if (!familyNight || familyNight.locked) return;` then `locked = true` and `clearInterval` before scoring. Second click / simultaneous timeout is a no-op.

`scoreFamilyAnswer` clamps leftover ms to `[0, limit]`; timeout leftover 0 → 0 bonus.

### answersMatch / capitalization / type-in

FN is buttons only (no input field). There are **no** `type: "input"` items in `data/`. Choices go through `encodeURIComponent` / `decodeURIComponent` and `escapeHtml`.

Scoring uses `answersMatch(choice, q.correct, q)` (`js/quiz-engine.js` ~32–42): trim; case-insensitive unless `question.match === 'exact'` or the stem matches the capitalization regex. Exact-match English items exist (`match: "exact"`). Because the kid taps the option string itself, case is preserved — Monday vs monday stays fair.

### Mixed subject decks (production banks)

`subject === 'mixed'` loads math + science + history + reading + english, stamps `subject` for the “Math — …” prompt (`questionWithSubject`). Current files are all well above 10 items, so mixed and single-subject nights get a full 10. Empty-file / 404 path returns `[]` and refuses start (alert z-index: blocker #3).

### Device rotate / small screen (no logic break)

`viewport` + `viewport-fit=cover`. `[data-screen]` gets safe-area padding on small breakpoints. FN screen is not height-locked (`overflow` not hidden), so landscape / rotate scrolls rather than clipping “I’m ready.” Sticky header stays usable. No JS depends on orientation.

### Leaving FN and returning to Learn / Test — clean Stop / results path

`closeFamilyNightResults` / a confirmed `exitFamilyNight` null `familyNight` and `showHome()`, which wipes `currentGrade` / `currentSubject` / `currentMode`. FN does **not** write `lastPlayed`, so Home → Continue still resumes the previous Learn/Test. New Learn/Test builds a fresh `QuizEngine`. `finishFamilyNight` does not bump daily streak (`markDailyLearnComplete` is not called). Shared `timerInterval` is cleared on Stop and on finish.

(Dirty leave via logo / profile switch does **not** pass — blocker #2.)

---

## Suggested fix order

1. Pause/clear FN timer before Stop confirm; never record unless `finishFamilyNight` is the only exit.
2. Route header logo + `switchProfile` through that same abort.
3. Cancel the 850ms reveal timeout on abort/start.
4. Lift `#app-dialog` above `#family-night-modal` so Reset + empty-roster + empty-deck actually show.
5. Then the should-fixes (results Stop copy, visibility pause, guest-only entry, thin-deck label, large-text).
