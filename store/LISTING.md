# App Store listing — Knights Learning Quest

This draft is for 5.2.1 build 7 and is not submitted. Do not treat an older repo copy as the live listing.

## Identity

| Field | Value |
| --- | --- |
| Name | Knights Learning Quest |
| Subtitle | K-6 family quiz, 5 subjects |
| Bundle ID | `com.bridgeford.learningquest` |
| SKU | `learning-quest-ios` |
| Primary category | **Education** (Made for Kids / Kids Category **unchecked**) |
| Age rating | 4+ |
| Price | Free |

Springboard / home-screen name stays **Learning Quest** (CFBundleDisplayName) so the icon label is not truncated. Visible store name is Knights Learning Quest. No “Kids” in name or subtitle.

## Promotional text (170)

Family quizzes for preschool through 6th grade. Math, reading, English, science, and history. Top 10 Timed Test scores stay on this device — no account.

## What's New (5.2.1)

Every school subject stays open. This device includes 20 free questions a day, shared by everyone on it. Bible Trivia stays free. Unlock All is a one-time purchase that removes the daily limit for every learner.

## Description
Knights Learning Quest is a family quiz app for preschool through 6th grade. Every school subject stays open. This device includes 20 free questions a day, shared by everyone on it. Bible Trivia stays free. Unlock All is a one-time purchase that removes the daily limit for every learner.

Pick a learner, pick a subject, and play Learn or a timed Test. Missed questions come back for practice. Family Quiz Night lets everyone pass the phone and race the clock.

Subjects: Math, Reading, English, Science, History.

Progress, stars, ranks, and Top 10 Test scores stay on this iPhone or iPad. There is no sign-in, no ads, and no tracking.

A grown-up can add learners, change grade, or reset a profile in Manage.

## Keywords (100 characters, no spaces)

kids,math,reading,english,science,history,quiz,family,grade,elementary,homeschool,practice,test,k-6

99/100. Do not repeat Knights / Learning / Quest. `kids` is a search keyword only — it is not in the name or subtitle.

## Support / privacy URLs

Paste these into App Store Connect. Both load in Safari without a login.

- Privacy: https://learning-quest-ecru.vercel.app/privacy
- Support: https://learning-quest-ecru.vercel.app/support
- Home: https://learning-quest-ecru.vercel.app/

The site is privacy + support only. It does not host the quizzes. Contact on the support page is logan.l.bridgeford@gmail.com.

## App Privacy (nutrition labels)

| Type | Answer |
| --- | --- |
| Data used to track you | No |
| Data linked to you | No |
| Data not linked to you | None collected by us |
| Contact Info | Not collected |
| Location | Not collected |
| Identifiers | Not collected |
| Usage Data | Not collected |
| Diagnostics | Not collected |

On-device first name + progress is stored only in the app (WKWebView localStorage). It is not sent to a server.

## Review notes

- No login. Tap a learner on the home screen to start.
- Learn = practice with facts. Test = timed quiz.
- Family Quiz Night is under the home buttons.
- Top 10 is Timed Test scores on this device only (no Game Center, no cloud board). Learn does not post a score.
- Read aloud uses the iOS voice. It does not send audio off the device.
- Test Lab is parent-gated (hidden). Reviewers do not need it.

## Encryption

Use standard encryption only (HTTPS if any). In App Store Connect: **ITSAppUsesNonExemptEncryption = No**.

## Screenshots to capture (after cable install)

iPhone 6.7" and 6.1" at minimum:

1. Home — `Hi [first name]!`, no Master Tester, header reads Knights Learning Quest (no KIDS ACADEMY)
2. Learn question with four answers
3. Fun fact / teaching line after an answer
4. Family Quiz Night
5. Ranks / stars / locker
6. Top 10 modal if you recapture a sixth shot

After the header rename, recapture **every** shot that still shows KIDS ACADEMY, not only screenshot 1.

No Test Lab. No debug overlays. Hide Master Tester (Test Lab → Hide) before capture.
