# Ship checklist — Knights Learning Quest iOS

## Done on this Mac

- [x] Node.js (Homebrew)
- [x] Local fonts (Fredoka, Comic Neue) — no Google Fonts request
- [x] Local Font Awesome — no cdnjs request
- [x] App icons 1024 / 180 / 192 / 512 (RGB, no alpha)
- [x] Privacy page, web manifest, A2HS meta
- [x] Trademark comparison line removed from Family Quiz Night
- [x] Grok voice proxy disabled except `127.0.0.1:8080` / `localhost:8080`
- [x] Capacitor config (`com.bridgeford.learningquest`)
- [x] iOS Xcode project added (`ios/`) and synced from `www/`
- [x] `www/` sync script (drops unused knight_b / knight_n videos)

## Done since then

- [x] Full Xcode 26.6 installed (`xcode-select` already points at it)
- [x] Apple Developer Program paid (Aug 23, 2026)
- [x] `npm run cap:sync` (iOS project current)
- [x] Public HTTPS privacy + support pages (Vercel, no auth)

## You do next

Cable install on Logan’s iPhone is done. Next is TestFlight so family can install without Xcode.

**Your phone first (fast):** plug in the cable → Xcode → pick the iPhone → **Run** (▶). That overwrites the old cable install with v4.7.1. Look for **v4.7.1** under the welcome title (live store marketing version is 4.7).

**Family next (TestFlight):**

1. In Xcode, set the run destination to **Any iOS Device (arm64)** (not the Simulator). **Product → Archive**. Marketing version **4.7.1**, build **4**.
2. Organizer: select the archive → **Distribute App** → **App Store Connect** (or **TestFlight Internal Only**) → Upload.
3. In [App Store Connect](https://appstoreconnect.apple.com): name **Knights Learning Quest**, bundle `com.bridgeford.learningquest`. Paste privacy/support URLs, subtitle, keywords, description, and What’s New from `store/LISTING.md`.
4. TestFlight → Internal testers (you + family). They install Apple’s TestFlight app, then Knights Learning Quest.
5. Recapture screenshots that show the header (KIDS ACADEMY is gone). Hide Master Tester. Then submit 4.7.1.

Category: **Education**, age **4+**, free. Do not pick Kids Category on the first submit.

Public URLs (already live, no login wall):

- Privacy: https://learning-quest-ecru.vercel.app/privacy
- Support: https://learning-quest-ecru.vercel.app/support
