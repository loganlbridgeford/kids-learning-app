# Learning Quest — visual ship QA

Reviewed: `css/styles.css`, `css/offline-utils.css`, `index.html` (header / home / locker / certificates), `js/app.js` (`applyActiveCosmetics`, `renderProfileBar`, `renderHome`), `assets/images/` (classic collage, campus, forest, ocean, space, flag banner). Scope: whole UI — aspect ratios, banners, stars, color, transparency. Desktop + iPhone Add-to-Home-Screen.

Verdict: **do not ship Space as-is**, and **do not screenshot the iPhone header** until the nowrap cluster is fixed. Classic / Campus / Forest / Ocean home is close. The scene photos and solid-chip language are store-quality once contrast holes and A2HS chrome are closed.

---

## Ship blockers (unreadable or broken layout)

### 1. Space theme bleaches text that sits on light cards

`body.theme-space` forces `#f8fafc` + a dark halo on **every** `#home-screen .text-slate-800/700/600/500/400`, plus `#daily-quest-title`, `#daily-quest-sub`, and `#daily-quest-streak` (`styles.css` ~1140–1156).

That rule was meant for hero type on the navy photo. It also hits:

- **Today’s Quest card** (`.home-quest-card` is cream `#fff7ed` / white) — title and sub become white-on-cream.
- **Streak chip** (`.streak-chip` is peach with `#c2410c` ink) — forced white.
- **Tips bar** (`bg-white/80` + `text-slate-600`) — white on ~80% white.

Unreadable. Fix: delete the blanket `#home-screen .text-slate-*` and `#daily-quest-*` overrides. Keep light type **only** on uncarded hero nodes (`#welcome-message`, `#home-subtitle`, `#grade-section-label`, `#app-version-label`).

### 2. Space header learner name is white on a white chip

`#profile-bar > * { background-color: #ffffff; border-radius: 1rem; }` (`styles.css` ~463–467) paints the whole avatar + name + Manage row as a white pill.

Space then does:

```css
body.theme-space .header-learner-name,
body.theme-space .header-learner-meta,
body.theme-space .crest-rank-label {
  color: #f8fafc !important;
}
```

and `.header-bar { background: transparent !important; }` so the 78% white flag wash is the backdrop.

Result: **white name / indigo-replaced-with-white meta on a white chip** (or on a near-white flag). Logo title is correctly locked to `#1e293b` on the logo pill — do the same for `.header-learner-name` / `.header-learner-meta`. Do not invert header ink on Space.

### 3. Space contrast is home-only — Subjects / Mode / Quiz / Family Night chrome fails

Space light-type rules are scoped to `#home-screen` and the continue card. These sit **on the photo**, not on a card, and stay `text-slate-800/700/600/500`:

| Screen | Unreadable chrome |
|---|---|
| Subjects | Back, GRADE label, `#subjects-title`, “Choose a Subject” |
| Mode | Subjects back, `#mode-title`, “How do you want to practice today?” |
| Quiz | Exit, `#quiz-progress-text` (`text-slate-700`), timer labels, `#quiz-score-display` |
| Family Night play | Stop, `#family-night-progress`, turn/timer/score lines |

Question cards themselves are fine (`bg-white` / `.section-card` at `rgba(255,255,255,0.94)`). Fix: a single `body.theme-space [data-screen] > …` rule for uncarded titles + back links, **or** a dark scrim behind those chrome rows. Do not blanket-bleach `.text-slate-*` inside cards again.

### 4. iPhone header overflows — avatars can hit the logo

`header-bar-inner` is `flex-wrap: nowrap` on all breakpoints. Mobile (~390px, 20px side pad → ~350px content):

- Logo pill is `flex-shrink: 0`. Title stays 1.15rem “Learning Quest” + 2rem cap icon ≈ **200px+**.
- Stars pill + 44px Manage (label hidden, button remains) + at least one 2.15rem avatar ≈ **150px+**.
- `.header-learner` still occupies space (max 6.75rem, `min-width: 0` helps but does not free the logo).

Even **one** learner (avatar + truncated name + Manage + stars) exceeds 350px. Three kids (`max-width: min(42vw, 11rem)` with `flex-shrink: 0` chips) will spill. `.site-header { overflow: visible }` so the stack draws **over the logo**, which is the exact failure the −0.7rem overlap was meant to prevent.

A2HS portrait is the store screenshot. This will look broken.

Fix options (pick one, test at 375 and 390):

- Hide `.header-learner` below 640px (name already lives on the home greeting).
- Allow `.header-bar-inner` to wrap the right cluster under the logo.
- Shrink the wordmark to an icon-only pill below 400px.

### 5. iOS overscroll / A2HS can flash a blank page behind the scene

`html { background: transparent; }` and `body { background-color: transparent; }`. `#app-backdrop` is the correct `position: fixed; inset: 0; background-size: cover` layer (no `background-attachment: fixed` — good for iOS).

On Safari rubber-band and some A2HS overscroll, the transparent root shows **white** (or the OS default) above/below the photo. Theme fallbacks (`--app-bg-fallback`: classic `#e8eefc`, campus `#c7d2fe`, forest `#a7f3d0`, ocean `#0ea5e9`, space `#1e1b4b`) never paint the document.

Fix: `html, body { background-color: var(--app-bg-fallback); }` and keep the photo only on `#app-backdrop`.

---

## Should-fix before deploy

### Backgrounds & wash

- **Classic wash is too heavy.** `:root` is `rgba(255,255,255,0.28)` but the winning `body:not(.theme-campus):not(.theme-forest):not(.theme-ocean):not(.theme-space)` sets **0.52**. Comment says the collage “must stay visible.” At 52% white the dino / books / rocket / “2+2=4” go pastel. Unlock themes sit at 0.22–0.28 and look richer than the default store theme. Target ~0.32–0.38 for classic.
- **Photos themselves are fine.** All five scenes are landscape (~16:9). `background-size: cover; background-position: center` does not stretch. Portrait iPhone crops the sides (classic loses pencils + globe; campus loses side halls; forest/ocean/space keep the center subject). That is correct cover behavior, not a distortion bug.
- **Ocean + Forest hero labels.** `#grade-section-label` / “PICK A GRADE” is `text-slate-500` (#64748b) on mid-cyan water / dark tree edges after only a 0.24–0.26 wash. Not a hard fail like Space, but muddy in a listing screenshot. Add a light text-shadow or a short centered scrim behind the home hero (same idea as Space, without bleaching cards).
- **Campus / Forest / Ocean hide the flag.** Those themes set `.header-bar { background: rgba(…, 0.94) !important; }` so the patriotic banner disappears. Classic + Space show a 78% white-washed stripe band. Pick one header: either the flag is a brand element on every theme (drop the 0.94 overlays) or drop the flag and use a solid theme header. Halfway looks unfinished.

### Flag banner

- `american-flag-banner.jpg` is 1248×576, `object-fit: cover`, `object-position: center` inside a ~70–120px header. Center crop is **stripes only** — the canton rarely appears. Wash is `rgba(255,255,255,0.78)`, so even the stripes read as a faint pink texture. If the flag is a selling point: `object-position: left center` and drop wash to ~0.55–0.65. If it is only atmosphere, the current ghost-stripes are OK.

### Header / stars / ranks

- **Logo on Space is correct** — white pill, `#1e293b` title, indigo “KIDS ACADEMY.” Do not change that pattern; extend it to the learner chip.
- **Stars pill is good** (brown `#b45309` track, gold fill as climb %, white number with brown stroke). Readable at 0% and 100%. Keep it.
- `#crest-progress-mini` is **always** `hidden` in `renderCrestProgressMini()`. The gold fill already is the progress. Either delete the dead node or show “N% to {next rank}” under the pill (and do **not** force it white on Space).
- `.rank-ladder-row.is-current { ring: 2px solid #818cf8; }` is not a CSS property. Current rank is only a lavender wash. Use `box-shadow` / `outline`.
- `#profile-bar > * { background-color: #ffffff }` also flattens the empty-state “Add first learner” indigo chip to white. Scope the solid fill to `.header-profile-row` only, or drop it (Manage already has its own 0.9 white chip; avatars have frames).

### Grade pills vs Locker / Chapters / Family Night

- Chip language matches (solid white, 2px `#e2e8f0`, 1rem radius, 700 weight). Good.
- Grade grid is **4 columns** of 7 labels. JS appends ` · yours` to the profile grade (`renderHome`). On a 390px phone that is ~87px/cell at 0.72rem with `nowrap` + ellipsis → **“Kinder…”** for the kid’s own grade. “Family Quiz Night” is a comfortable auto-width chip next to crushed grade cells. Either 2×4 / wrap on small screens, or drop the ` · yours` suffix (the `.active` gradient already marks it).
- `.grade-pill` min-height 44 desktop / 40 on mobile. Action chips stay 44. Bump grade pills to 44 on phone.

### Home contrast by theme (carded UI)

| Theme | Greeting / Pick a grade | Continue card | Quest + tips |
|---|---|---|---|
| Classic (0.52 wash) | Dark type OK; photo faint | Solid indigo gradient — good | Cards OK |
| Campus (0.28) | Dark type on bright lawn/sky — good | Campus indigo — good | Cards 0.92 white — good |
| Forest (0.26) | Dark type OK in the sun path; edges riskier | Green gradient — good | Cards OK |
| Ocean (0.24) | Slate-500 labels muddy | Cyan gradient — good | Cards OK |
| Space (0.22) | Hero patched; cards/header/other screens **broken** | Purple gradient — good | **Broken** (blocker #1) |

Continue card is the one piece that is ship-ready on every theme (`!important` gradients, white kicker/sub, halo ring).

### Transparencies that go muddy

- Tips bar `bg-white/80` over a busy collage or Space nebula. Use `#fff` (or 0.94 like `.section-card`).
- `.quest-cert-inner` is `rgba(255, 252, 245, 0.55)` over the collage at 0.42 opacity. Printable, but a bit busy for a screenshot. 0.72–0.8 cream would read more “certificate.”
- `.us-flag-wash` 0.78 + theme header 0.94 = two stacked frosts. See flag note above.
- Manage button `rgba(255,255,255,0.9)` on the already-white profile row is a double chip.

### Safe area / A2HS / store chrome

- `viewport-fit=cover` + header `padding-top: env(safe-area-inset-top)` + inner `max(1.25rem, env(safe-area-inset-*))` + mobile `[data-screen]` side pad + `body` bottom inset: **good**. Flag can go edge-to-edge under the notch.
- **Missing A2HS / store tags entirely** (none in `index.html`):
  - no `apple-mobile-web-app-capable` / `mobile-web-app-capable`
  - no `apple-mobile-web-app-status-bar-style` (`black-translucent` if the flag should sit under the status bar)
  - no `apple-mobile-web-app-title`
  - no `theme-color`
  - no `apple-touch-icon`
  - no favicon
  - no web manifest
- Add-to-Home-Screen today = a Safari screenshot icon that opens **in Safari chrome**, not standalone. Not store-ready.
- Logo is a Font Awesome `<i class="fa-graduation-cap">` from cdnjs. Offline / first-launch without network = **empty indigo square** where the mark should be. Inline an SVG cap.
- Tailwind CDN + Google Fonts: FOUC, privacy, and A2HS-offline fallback to system UI. Fredoka is the brand. Self-host a woff2 subset.
- Version still says `4.4.5-blockers-knight` (meta, CSS query, `APP_VERSION`). HTML placeholder is `v3.0.0` until JS runs. Ship a clean semver; don’t flash v3.

### Unfinished / listing-risk copy & markup

- `index.html` still has `<!-- ========== QUIZ SCREEN (placeholder for next block) ========== -->` above the real quiz.
- Family Quiz Night body copy: “like Are You Smarter Than a 5th Grader.” Trademark risk on a store page — drop the comparison.
- Test Lab lives in production DOM (parent-gated, version-tap). Fine if it stays hidden; do not let a listing video land on it.
- Certificate titles are short (`Spark`, `Honor Roll`, `Dean's List`…) so `.quest-cert-title { white-space: nowrap }` is OK. Long learner names on `.quest-cert-name` can wrap — good. Kicker nowrap is fine.

---

## Nice-to-have / later

- Classic collage is a different art language (photoreal objects on a cloudy sky) than the four illustrated scenes. A illustrated “classroom / quest map” default would make theme unlocks feel like a set.
- Flag photo is a real cloth flag; scenes are illustration. A painted banner would match.
- `-webkit-text-stroke` on the star count is a bit chunky on iOS at 14px. A 1px text-shadow is cleaner.
- Platinum `⭐×N` badge on a 2.15rem phone avatar will clip / collide. Hide it in the header row; keep it on the locker preview.
- `.header-stars-content .text-amber-400 { color: #fffbeb !important }` fights the Tailwind class name. Rename the icon class.
- Quiz progress track is raw `bg-slate-200` (opaque). Fine. Timer bar is fine.
- Locker / chapter / cert / fight / rank-up modals are solid white and theme-proof. No change needed.
- Fight banner `aspect-ratio: 16 / 9` is correct; keep `object-fit: cover`.
- `html { overflow-x: hidden }` already in place — good insurance after the header fix.
- iPad landscape: 4-col grades and the header are comfortable. No separate issue.
- Reduced-motion is respected for celebrations and fight actors. Good.

---

## What looks good

- **Scene photos are the best thing in the build.** Campus courtyard, sunlit forest path, cartoon reef, smiling space set — all kid-safe, readable as a “place,” and they cover without stretching. These will sell the listing once wash/contrast is tuned.
- **iOS backdrop architecture is right.** Dedicated `#app-backdrop` (`position: fixed`, `cover`, `center`, wash on `::after`) instead of `background-attachment: fixed`. That is the correct Safari/A2HS pattern.
- **Logo pill pattern** (opaque white, dark “Learning Quest”, indigo “KIDS ACADEMY”) is the correct way to keep a wordmark on a flag / photo. Space already special-cases it — just don’t invert the rest of the header.
- **Stars pill** as a brown/gold climb bar is distinctive, readable, and does double duty as progress. Better than a separate thin bar.
- **Continue card** is the contrast gold standard: solid theme gradients, white type, 3px light ring. Copy that discipline to quest/tips/subjects chrome.
- **Solid chips** (grades, Locker, Chapters, Family Night, Manage) share one language. Once the 4-col squeeze is fixed they will look like one system.
- **Section cards at 0.92–0.94 white** on Campus/Forest/Ocean/Space keep quiz/mode/locker content readable. Don’t lower that alpha.
- **Safe-area thinking is real** — flag under the notch, content padded, `viewport-fit=cover`. Rare for a web kids app.
- **Certificates** have a real 11×8.5 landscape sheet, print stylesheet, and locker re-open. That is listing-feature complete, not a stub.
- **Avatar stack** (−0.7rem, active on top) is the right idea. It just needs a header that has room for it.
- **applyActiveCosmetics** is clean: one class per theme, unlock-gated, classic reset via `:not(.theme-*)`, `data-theme` for debugging.

---

## Suggested fix order

1. Space: stop bleaching card/header text; light type only on uncarded photo chrome (home + subjects + mode + quiz + family).
2. iPhone header: hide the name or wrap the cluster so avatars cannot cover the logo (375 + 390).
3. `html, body` fallback color = `--app-bg-fallback`.
4. Classic wash 0.52 → ~0.35; tips bar to solid white.
5. A2HS: touch icon, `theme-color`, standalone + status-bar meta, SVG logo, clean version string.
6. Grade grid on small screens; drop ` · yours` or wrap to 2 rows.
7. One header treatment for the flag across themes.

After 1–3, Space and iPhone A2HS are no longer ship-blockers. After 4–7, the default store screenshots will match the quality of the photos.
