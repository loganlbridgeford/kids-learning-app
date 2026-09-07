# Ship QA — Test / Game (challenge) mode

**App:** Learning Quest · `/Users/bridgeford/projects/kids-learning-app`  
**Scope:** Timed Test / Game run vs Learn, where the two modes share a path.  
**Walked in code:** `js/app.js` (`startQuiz`, timer, scoring, results, continue, practice misses), `js/quiz-engine.js`, `js/utils.js` (above-grade, leaderboards, miss queue), `js/ranks.js` (`getTestTimerMs`), `index.html` quiz + results screens.  
**Not a live-device playtest.** Findings are from the shipping code paths.

---

## Ship blockers

### 1. `QuizEngine.submit()` has no once-per-question lock — timeout + last-second tap can double-score and skip ahead

`submit()` always processes `this.currentQuestion` and increments `index`. It never sets an “already answered” flag, and it does not clear `currentQuestion`.

```366:412:js/quiz-engine.js
  submit(selectedAnswer) {
    clearTimeout(this.timerId);

    const q = this.currentQuestion || this.questions[this.index];
    if (!q) return;
    // ... scores, pushes answers, onAnswer ...
    this.index += 1;
  }
```

Two things make the race real in Game mode:

1. The **engine clock starts before the UI clock**. `next()` arms `setTimeout(..., this.timeLimit)` *then* calls `onQuestion` → DOM render → `startTimer(currentTestTimerMs)`. By the time the bar is at 100%, the engine is already ~50–200ms ahead. The bar can still show `1s` when the engine has already called `submit(null)`.
2. A tap that is already in the event queue still fires after `handleAnswer` disables the option buttons. First event: timeout `submit(null)` (0 points, index++). Second event: `submit(choice)` on the **same** question (may add 100+ speed bonus, index++ again).

Effects:

- Same item counted twice in `answers` / `correctCount` / `score`.
- Next `next()` is now one slot ahead — a question is never shown.
- Miss review maps `answers[i]` → `questions[i]` and will pair the wrong prompt with the wrong pick.
- Leaderboard score / accuracy can be inflated or the run can feel “short.”

Kids mash the answer as the bar hits zero. This is the Test-mode scoring integrity bug.

**Fix:** `if (this.locked) return; this.locked = true;` at the top of `submit()`, clear it in `next()`. Ignore a queued tap after timeout.

---

## Should-fix before deploy

### 1. Timeout looks like a regular miss — no “Time’s up”

Timeout is `submit(null)`. Live feedback is always:

> Not quite. The correct answer is **…**

`handleAnswer` does not read `selected`. Results later store `No answer / ran out of time`, but the kid never sees that while the question is on screen. Combined with the engine/UI clock desync, it reads as “the game stole my tap.”

Show **Time’s up!** vs **Not quite**, and freeze the bar at 0 with a red state.

### 2. Leftover time is scored but never shown

Correct Test answers award leftover time:

```381:385:js/quiz-engine.js
      if (this.mode === 'test') {
        const speedBonus = Math.max(0, Math.floor((this.timeLimit - elapsed) / 200));
        const difficultyBonus = (difficulty - 1) * 25;
        points += speedBonus + difficultyBonus;
      }
```

- Instant correct ≈ **+100 speed** (20 000 / 200) on top of 100 base + 0/25/50 difficulty.
- `handleAnswer` receives `points` and never displays it. Only the running total updates.
- Family Quiz Night *does* show `Yes! +N points`. Test does not.

Mode-select copy promises “Speed + harder questions = more points,” then the run never explains the jump. Kids cannot tell leftover from a bug.

**Fix:** `Correct! +175 (speed +50 · challenge +25)` and/or a leftover-seconds chip.

Leftover is **not** banked onto the next question (each item is a fresh 20s). That is fine — just don’t imply a carry.

### 3. Read-aloud burns the 20s clock (unfair for K–2)

Timer keeps running through **Read question**, **Read answers**, and per-choice speaker buttons. Grok Voice can take several seconds to start, then more to speak. A kindergartner who needs the speaker will timeout on items they know.

No pause, no grade-scaled limit. Current stems are short MC (no long G6 passages), so 20s is OK for silent readers — it is not OK once TTS is in the flow.

**Fix:** pause / add time while speech is playing, or stop the clock on first Read tap.

### 4. Next can sit below the fold — kids stall

After an answer the layout is: big question card (still showing 4 disabled choices + speaker buttons) → feedback + **Next Question** → score.

There is no `scrollIntoView` on `#quiz-feedback`. On a phone the Next button is often off-screen. Last item still says **Next Question**, not **See my score**. Results only open after that extra tap (`next()` → `index >= 15` → `finish()`).

Mashing Next is also unguarded (`nextQuestion` → `quizEngine.next()` with no lock). A double-tap after an answer can `selectNextQuestion()` twice and skip a prompt, or `finish()` early once the 15-item list is full (ghost unanswered item still in the accuracy denominator).

**Fix:** lock `next()`, scroll feedback into view, last CTA = **See my score**, consider auto-advance after ~2s in Test only.

### 5. Shared Top 10 is easy to break

Boards are keyed only by **content** `grade-subject` (`leaderboardKey`). Two problems:

| Play | What happens |
| --- | --- |
| 6th-grade profile on K math | Full skill, no penalty, crushes the K board |
| K profile on 6th-grade math | Raw score × **1.75** (+25% per level, cap 3) posted on the **6th-grade** board |

Above-grade bonus is applied *before* `recordHighScore`. A lucky/partial G6 run from a K profile outranks a same-raw 6th grader.

Master crest perk makes it worse: `perk_test_timer` is +2s **and** the speed formula uses `this.timeLimit`, so max speed is 110 instead of 100. Same board, higher ceiling.

Lab **Master Tester** (`isMaster`) is a normal scorer named “Master Tester” — not filtered from Top 10.

**Fix (pick one):** separate boards by profile grade; store `baseScore` and sort on that; or tag / exclude above-grade and lab entries.

### 6. Above-grade **stars** are uncapped and awarded on 0/15

Score bonus caps at 3 levels. Star bonus does not:

```325:327:js/utils.js
export function aboveGradeStarBonus(profileGrade, contentGrade) {
  return aboveGradeLevels(profileGrade, contentGrade); // +1 star per level above
}
```

Test stars: `Math.floor(correctCount / 2) + aboveGradeStarBonus(...)`.

A K profile playing 6th grade, **0 correct**, still gets **+6 climb stars** every run. Easy farm; does not match the “challenge bonus” story.

**Fix:** cap at 3, and require at least 1 (or ~5/15) correct.

### 7. Getting it right later in Test does not clear the miss queue

`rememberMissedQuestions` runs after every Test/Learn. Clears happen **only** in a Practice session:

```2367:2373:js/app.js
  if (isMissPracticeSession && active && Array.isArray(answers)) {
    const cleared = new Set(
      answers.filter(a => a && a.correct === true).map(a => a.id)
    );
```

Kid misses Q, later nails Q on a Test, Home still says **Practice my misses (N)**. Queue is stale (cap 40).

**Fix:** also drop IDs answered correctly in Test/Learn.

### 8. Timer UX is easy to miss

- Bar is **6px**, indigo, never turns amber/red in the last 5s.
- Default label `20s` is correct; perk shows `22s` with no “Master +2s” hint.
- UI timer only paints; **only** the engine timeout submits. If the tab is backgrounded, bar can hit 0s while the item is still live (kid thinks they are stuck) or the engine can fire while the bar still shows time.

### 9. Game Over has no “Play again”

Results (`Game Over — Great Run!`) offer **Practice my misses** (if any) and **Back to Home**. Another Test is Home → Continue (or grade → subject → mode). Continue is a **new** 15, not a mid-run resume — fine — but the extra hops after a timed run are friction.

Continue copy is **CONTINUE WHERE YOU LEFT OFF** and then starts a fresh Test. After an abandoned **Practice** (`lastPlayed.mode === 'practice'`), Continue treats anything non-`test` as Learn and launches a full 15, not more misses.

### 10. Input-type timeout path is still live and unsafe

Banks are all `"type": "multiple"` today (no `input` / `truefalse` items). `handleAnswer` only disables `#quiz-options button`. A future input item would stay typable after timeout and call `submit()` again (blocker #1). If input returns, disable the field + Check Answer too.

---

## Nice-to-have

- Difficulty chip (Easy / Medium / Challenge) so the ramp is visible. Engine already sends `difficulty` / `targetDifficulty` to `onQuestion`; UI ignores them.
- Grade-scaled timer (K a bit longer, G6 fine at 20s for these stems).
- Pause / extra seconds while Read-aloud plays (if not done in should-fix #3).
- `+N` toast matching Family Night.
- Last Next → **See my score**; results **Play another Test**.
- Skip the mode-select flash on Continue (`showScreen('mode-select')` then immediately `startTestMode()`).
- Don’t put lab / Guest rows on the kid Top 10, or label them.
- Show Master +2s on the timer (“22s · Master perk”).
- `totalTime` includes every second spent reading facts between items (and the last Next wait). Only used as a hidden leaderboard tie-break, but slow readers lose ties.
- Honor-roll perk note on Test results is dead code (`perkNote` is inside `if (mode === 'test')` but requires `mode === 'learn'`).

---

## What passed

### Start Test / Game from a grade + subject

Path is clean: Home grade → subject → mode-select **Start Challenge** → `startTestMode()` → `startQuiz('test')`. Empty bank alerts and returns. Options are shuffled. `SESSION_QUESTION_COUNT = 15`.

Timer + score chrome are **Test-only** (hidden for Learn and for Practice):

```2064:2068:js/app.js
  document.getElementById('quiz-score-display').classList.toggle('hidden', mode !== 'test' || missedOnly);
  document.getElementById('quiz-timer-container').classList.toggle('hidden', mode !== 'test' || missedOnly);
  document.getElementById('quiz-mode-label').textContent = missedOnly
    ? 'PRACTICE MY MISSES'
    : (mode === 'learn' ? 'LEARNING MODE' : 'TEST / GAME MODE');
```

### 15 questions, timer visible, score visible

Adaptive Test fills 15 from the bank (`totalPlanned()` = `min(15, bank.length)`). Banks are far larger than 15. Progress text is `Question N of 15`. Timer bar + `Ns` sit above the prompt; running score sits under it.

### Wrong / timeout / correct + leftover

| Event | Points | Live UI | Results |
| --- | --- | --- | --- |
| Correct | 100 + leftover/200ms + (diff−1)×25 | “Correct! 🎉”, total score updates | Counts toward accuracy / score |
| Wrong tap | 0 | “Not quite” + correct answer | Miss card + fact tip |
| Timeout | 0 | Same as wrong (see should-fix #1) | `Your answer: No answer / ran out of time` |

Leftover is implemented in the formula; it is just not explained (should-fix #2). No leftover carry between questions.

### Adaptive difficulty ramp

Shared engine for Learn and Test:

- `startingDifficultyForGrade`: **K / 1st → 1**, **2nd–6th → 2**.
- Two correct in a row → `targetDifficulty + 1` (max 3).
- One miss → `−1` (min 1), streak reset.
- At most **2** foundation (prior-grade) items, and only in the first two slots (`SESSION_FOUNDATION_TARGET`).
- `pickAdaptiveQuestion` prefers exact difficulty, then nearest; avoids `recentIds` (45) and near-duplicate stems.

`pickSessionQuestions` (fixed 1/1/2…3 plan) is **not** the live path — live sessions are adaptive.

### Playing above the profile grade

- Score: **+25% per level, cap +75% / 3 levels** (`applyAboveGradeScoreBonus`). Results show `Base N + above-grade bonus M` and `🚀 Above-grade challenge!`.
- Stars: +1 per level (uncapped — should-fix #6).
- Playing *below* profile grade is allowed and unpenalized (leaderboard issue — should-fix #5).

### Game Over, leaderboard, stars

- Title: **Game Over — Great Run!**
- Final score, time, accuracy, above-grade badge, personal best, Top 10 rank.
- Board: top 10 by score, tie-break faster `totalTime`, current row highlighted `(you)`.
- Test stars: `floor(correct/2) + above-grade + streak boost` (streak from Learn days; Test does **not** advance the daily quest).
- Miss review list + **Practice my misses** when there is anything to review.
- Rank-up / fight celebration queues after dismiss.

### Continue last session

`setLastPlayed` on start **and** complete. Home Continue restores grade + subject + mode and immediately starts that mode. It is a **new** 15 of the same challenge, not a mid-quiz resume. Exit confirm (“progress on this run will be lost”) matches that. After a finished Test, Continue correctly relaunches Test.

### Practice misses vs a fresh Test

| | Fresh Test | Practice my misses |
| --- | --- | --- |
| Engine mode | `test` | `learn` (`missedOnly`) |
| Count | 15 adaptive | Only saved miss IDs, **not** padded to 15 |
| Timer / live score | On | Hidden |
| Facts | Only when correct | Always (Learn rules) |
| Leaderboard | Yes | No |
| Stars | `floor(correct/2)` + bonuses | 1 per correct + daily +2 if Learn+Practice both done today |
| Clears misses | No | Yes, IDs answered correctly |
| Stale IDs | n/a | Alert + Home |

Home and mode-select both show a count. Results can jump straight into Practice.

### Master Tester perk / extra seconds

Two different things — both coded, neither is a silent no-op:

1. **Master crest perk** (`perk_test_timer`, 800 climb stars / `highestStarsEver`): `getTestTimerMs` → **20 000 + 2 000 = 22 000 ms**. Applied to both the engine `timeLimitPerQuestion` and `startTimer()`. Survives prestige because `hasUnlock` uses peak stars.
2. **Master Tester** is the parent-gated **Test Lab** profile (`isMaster`, flask, grade3). It does **not** grant extra seconds by itself. Jumping the lab profile to Master rank is what turns the perk on.

No other “Master Tester extra seconds” path. Family Night uses its own timer constant.

### Learn vs Test (facts and everything else)

| | Learn | Test / Game |
| --- | --- | --- |
| Questions | 15 adaptive, same picker | Same |
| Timer | Off | 20s (22s with Master perk) |
| Live score | Hidden | Visible |
| Points | Internal +100/correct, not shown | 100 + leftover + difficulty; shown as total only |
| Facts mid-run | If `fact` exists, **every** answer | If `fact` exists, **correct only** |
| Facts on results misses | Yes | Yes |
| Stars | 1 per correct + Honor Roll +1/session + above-grade + streak | `floor(correct/2)` + above-grade + streak |
| Daily quest / streak date | Marks Learn done | Does **not** — Test-only play lets the flame expire |
| Leaderboard | No | Yes |
| End title | Learning Complete! | Game Over — Great Run! |

Practice is Learn rules on a miss-only list.

### Other things that did not break

- `answersMatch`: case-insensitive except capitalization items (`match: 'exact'` or capital-letter stems).
- Guest can still run a Test (score as Guest, no stars, no Continue).
- Exit confirm; quiz engine + interval cleared.
- Stale practice IDs (removed from the bank) alert instead of a 0-question hang.
- Anti-repeat + stem de-dupe keep a 15-item session from feeling cloned.
- Mode-select copy (15, clock, speed, Top 10) matches the engine, aside from leftover not being shown.

---

## Suggested fix order

1. Lock `submit()` / `next()` (blocker + double-Next).
2. Timeout copy + leftover point toast (feedback).
3. Scroll to Next / last CTA (stuck kids).
4. Pause timer during read-aloud (fairness).
5. Leaderboard + star-bonus rules for above/below grade (integrity).
6. Clear misses on later correct Test answers; Play again on Game Over.
