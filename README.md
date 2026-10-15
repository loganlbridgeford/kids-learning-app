# Knights Learning Quest

A family quiz app for **Kindergarten through 6th grade** across **Math, Social Studies, Science, Reading, and English**.

Progress (stars, profiles, high scores) saves **on this device only** — no account required.

## Version

**5.2.1** build 7. Every school subject stays open. This device includes 20 free questions a day, shared by everyone on it. Bible Trivia stays free. Unlock All is a one-time purchase that removes the daily limit for every learner. Native iOS wrap is in `ios/`.

## How to run

From the project folder:

```bash
cd /Users/bridgeford/projects/kids-learning-app
python3 -m http.server 8080
```

Then open: [http://127.0.0.1:8080/](http://127.0.0.1:8080/)

On a phone on the same Wi-Fi, use the Mac’s LAN address on port 8080. If the page looks old, hard-refresh (**⌘⇧R**). The version under the welcome title should read **v5.2.1**.

### Grok Voice (natural read-aloud)

Read Question uses **Grok Voice** (xAI TTS) only on the home computer (`127.0.0.1:8080` or `localhost:8080`) when the local proxy is running:

```bash
export XAI_API_KEY=xai-your-key-here
python3 scripts/tts-proxy.py
```

Keep the main app on port **8080** and the voice proxy on **8787**. The App Store / phone build uses the device voice only.

## App Store

See [store/CHECKLIST.md](store/CHECKLIST.md) and [store/LISTING.md](store/LISTING.md).

This Mac has Node and full Xcode. The iOS project is in `ios/`.

Privacy copy: [privacy.html](privacy.html) (data stays on the device; no account). Public HTTPS pages for Apple:

- Privacy: https://learning-quest-ecru.vercel.app/privacy
- Support: https://learning-quest-ecru.vercel.app/support

```bash
npm install
npm run cap:sync
```

## Features

- Multiple learner profiles (grade, avatar, stars)
- Learning mode + timed Test / Game mode
- Adaptive difficulty and anti-repeat sampling
- Above-grade score bonus when playing harder content
- End-of-quiz review of missed questions
- **School crest ranks** — earn climb stars toward Spark → … → Legendary; **Hall of Fame** prestige at **1,000** stars (platinum ⭐×N, climb resets with remainder kept)
- **Cosmetic unlocks** — themes, avatar frames, sash, extra avatars, Dean's List certificate (via `highestStarsEver`, kept after prestige)
- **Perks:** Honor Roll @ 300 stars (+1 star per Learn session) · Master @ 800 (+2 seconds on Test timer)
- **Master Tester** is developer-only: tap the small version label 5×, then type `lq-lab`. Hide it again from Test Lab. Kids never see it on a normal install.
- **Read question** + **Read answers** (per-choice speaker buttons) with math-friendly speech (`5×4` → “5 times 4”, `12÷3` → “12 divided by 3”)
- One-tap **Continue** for last session
- Top 10 Timed Test scores across profiles (on this device; home button + results)

## Content checks

```bash
python3 scripts/lint-content.py
python3 scripts/audit-option-quality.py
node scripts/test-ranks.mjs   # rank/prestige sanity checks (optional)
node scripts/test-top10.mjs   # Top 10 board helpers (Test-only, hide lab)
```

## Project layout

- `index.html` — screens and modals
- `js/` — app, quiz engine, utils, content policy
- `css/` — styles + offline utilities + self-hosted fonts
- `data/` — question banks by grade and subject
- `assets/` — images, fight videos, app icons
- `vendor/` — Font Awesome
- `store/` — App Store listing copy and ship checklist
