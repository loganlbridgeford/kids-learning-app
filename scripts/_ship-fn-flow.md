# Family Quiz Night — happy-path ship QA

Walked as a parent on one iPhone: Home → Family Quiz Night → grade + potluck/subject → learners + Parent + second Parent + Visitor → same 10 / 20s / look-away → score → winner → climb stars → results + family board.

Flagged only things that confuse a family or score unfairly.

---

## Ship blockers

### Apostrophe choices are dead taps — timeout scores 0

`renderFamilyNightQuestion` inlines the choice into a single-quoted `onclick`:

```js
onclick="submitFamilyNightAnswer(decodeURIComponent('${encoded}'))"
```

`encodeURIComponent` does **not** escape `'`. Learn/Test already avoided this with `data-answer="${encoded}"` + `decodeURIComponent(this.dataset.answer)`. Family Night did not.

Tapping `don't`, `girl's`, `it's`, `They're`, `isn't literal`, etc. throws in the handler. The button looks fine (`escapeHtml` only wraps the label). Timer keeps running, then `submitFamilyNightAnswer(null)` → `answersMatch` never runs → `scoreFamilyAnswer(false, …)` → **0**.

This is the default setup: subject `<select>` leads with **Family potluck (mixed subjects)**, and `buildFamilyNightDeck('mixed')` pulls English. Correct keys that cannot be tapped include:

- `g4-eng-009` / `g5` clone — correct `don't`
- `g3-eng` / `g4` / `g5` — correct `girl's`
- `g2` / `g4` / `g5` — correct `A phrase whose meaning isn't literal`
- `g5` — correct `Characters' spoken words`
- `g6` — correct `It's`, `They're`, `You're`, `principal's`

PreK/G1 potluck is milder (`babys'` is a distractor on the baby→plural item) but that chip also does nothing.

**Fix:** copy the Learn/Test `data-answer` pattern. Do not ship potluck/English until a contraction button awards `100 + leftover bonus`.

---

## Should-fix before deploy

### Two Parent guests are the same person on screen

`GUEST_PLAYERS.parent` and `parent2` are both `{ name: 'Parent', avatar: '👨‍👩‍👧' }`. Setup chips are identical. Handoff becomes “Parent plays next” / “pass the device to Parent”. Results winner card and `recordFamilyNightScore` `winnerName` both say **Parent**.

Happy-path table: two kids + Parent + Parent + Visitor. Family cannot tell who won or whose row is whose. Scores are stored on different ids (`guest_parent` vs `guest_parent2`) — ranking is fair, the board is not readable.

Name them Parent 1 / Parent 2 (or Mom / Dad) with different avatars.

### Tie-break is real and invisible

`scoreFamilyNight`:

1. `score` desc
2. `correct` desc
3. `timeMs` asc (sum of `FAMILY_NIGHT_TIMER_MS - leftover` on **every** item, including wrongs/timeouts)

`finishFamilyNight` always paints a single WINNER (`ranked[0]`). `timeMs` is never shown. Two kids at 1400 / 8 of 10 — one gets the crown, no “faster” line. Feels like a bug.

If `score` and `correct` match, show time or a “won the tie — faster” note. If all three match, say it’s a tie.

### Climb stars are silent and oddly flat

`finishFamilyNight`:

```js
if (p.isVisitor) continue;
const extra = 1 + streakBoostPerCorrect(profile.currentStreak || 0) * (p.correct || 0);
applyStarGain(profile, extra);
```

`streakBoostPerCorrect` = `min(3, floor(streakDays / 10))`.

- No 10-day streak: **every learner gets exactly 1 star**, 0/10 or 10/10.
- 10-day streak: `1 + 1 * correct` (up to 11). 30-day: up to 31.
- Guests (`isVisitor: true`) correctly get 0.

Results never mention stars. Header `renderProfileBar()` only updates the **active** profile, so a sibling’s +1 is invisible until you switch. Kids will argue about who got stars.

Show per-learner `+N★` on the results board, and that guests don’t earn stars. Consider `max(1, correct)` (or similar) so a sweep is not worth the same as a wipe.

### +points flash is 850ms then auto-advance

`submitFamilyNightAnswer` → `setTimeout(advanceFamilyNightQuestion, 850)`. No Next. A kid on a phone will miss `Yes! +167 points` and why this item was 167 vs 120. Learn mode waits for Next.

Give ~2s, or a Next / “Got it” tap, especially after a miss (`Correct: …`).

---

## Nice-to-have

- `recordFamilyNightScore` returns `rank` and nobody uses it. Results could say “Family record #2”.
- Setup high-score rows are winner + score + date only — no grade/subject. A PreK potluck 1800 sits on the same list as Grade 6 Math.
- Choice chips are `py-3` without Learn’s `min-h-[44px]`. Fine for most taps; tight for two-line English stems on a small iPhone.
- No read-aloud on Family Night. Kindergarten needs the adult to read; acceptable for a couch game.
- Header logo calls `showHome()` with no confirm and does not `clearInterval(timerInterval)`. Accidental tap can leave a live timer. (Edge-case agent may already own this.)
- `startFamilyNight` has no in-flight lock; a double tap on a slow fetch can overlap decks.

---

## What passed

**Entry.** With an active learner, `renderHome` shows `#home-action-row` (`hidden` toggled off). Family Quiz Night opens `openFamilyNightSetup`. Grade `<select>` defaults to the active profile (`GRADE_LABELS`, `prek` shown as Kindergarten). Subject defaults to potluck, plus Math / Science / History / Reading / English.

**Roster.** Learner chips from `state.profiles.filter(p => !p.isMaster)`, all `is-on`. Guests start off; Parent / Parent 2 / Visitor toggle via `toggleFamilyPlayer`. `startFamilyNight` builds profile players (`isVisitor: false`) then `createGuestPlayer`. Need ≥1 player.

**Same 10, 20s, pass-the-phone.** `buildFamilyNightDeck` → `pickSessionQuestions(bank, FAMILY_NIGHT_COUNT=10, [])` once. Every player uses `familyNight.questions`. `shuffleChoices` re-shuffles options per render (overhearing “the second one” does not help). `FAMILY_NIGHT_TIMER_MS = 20000`. Handoff: “answers all N questions on the timer. Everyone else look away, then pass the device to {next}.” Last player omits the pass clause. `I'm ready` → `beginFamilyNightRound`.

**Scoring (when the tap registers).** `answersMatch(choice, q.correct, q)` — case-insensitive unless `q.match === 'exact'` or the stem hits `EXACT_MATCH_RE` (capital / lowercase / uppercase). Then `scoreFamilyAnswer(ok, leftover)`:

- Wrong or timeout (`choice == null`): `{ points: 0, timeBonus: 0 }`
- Correct: `timeBonus = floor((clamp(leftover, 0, 20000) / 20000) * 100)`, `points = 100 + timeBonus` (max **200**, leftover bonus max **+100**)

Instant tap (before the 100ms tick) still has `remainingMs = 20000` → +100. Timeout path cannot award the 100 base.

**Winner.** `scoreFamilyNight` order as above. Results card + numbered board (`correct/10 right`). Confetti + `playQuizSound('complete')`.

**Stars vs guests.** Profile ids get `applyStarGain`. `GUEST_PLAYERS` all `isVisitor: true` — skipped. Board reset copy is honest: *“learner stars stay.”*

**Family high scores.** `recordFamilyNightScore` appends, sorts by `winnerScore` desc, keeps `FAMILY_NIGHT_BOARD_SIZE` (10) on `state.familyNightBoard` (`learningQuest_v2`). Setup list via `renderFamilyNightBoard`. Reset is confirm + `resetFamilyNightBoard` + `saveState`. Stop mid-round (`exitFamilyNight`) does not save the night or grant stars.

**iPhone couch flow.** Modal `max-h-[90vh] overflow-y-auto`, Start is reachable. Play is tap-only (no keyboard). 20s bar + `20s`…`0s`. Look-away is honor system by design — not flagged.
