---
name: question-bank-review
description: >-
  Review one Knights Learning Quest question bank for a single correct answer,
  a fun fact, wrongFact, reading level, and cited Abeka scope. Use when checking
  or editing a file under data/. Leave Bible banks untouched unless the user
  includes Bible.
---

# Question bank review

Review one bank file. Write the receipt at `docs/review-receipts/<grade>-<subject>.md`.

The youngest grade is Kindergarten. The stored id stays `prek`. Kid-facing text says Kindergarten. Kindergarten follows Abeka K5, not K4.

Include a Bible bank only when the user says to include Bible. Otherwise do not open or edit `data/bible`.

## wrongFact

Leave `question.fact` as the fun fact. Add `question.wrongFact` when `fact` does not already say why the correct answer is right. `wrongFact` is a different sentence that says why. Omit `wrongFact` when `fact` already says why.

On a wrong answer in Learn, Test, and Family Quiz Night, the app shows `wrongFact` when it is present and `fact` when it is absent. A correct answer still shows `fact` on the fun-fact path. Do not change Bible rendering.

## Scope

Cite the public Abeka scope and sequence page for that grade. If you cannot check a claim, mark it unverified. Do not invent scope.

## Checks

Run the flag list, then decide each line yourself. A fact can explain the answer without quoting the option text.

```
node .cursor/skills/question-bank-review/flags.mjs <bank.json>
node .cursor/skills/question-bank-review/readability.mjs <bank.json>
```

Put the Flesch-Kincaid numbers and the Dolch coverage in the receipt. The readability script cites its formula and its word list.

Run the schema test, the uniqueness test, and the access test.

```
node scripts/test-question-schema.mjs
node scripts/test-quiz-uniqueness.mjs
node scripts/test-access.mjs
```

`scripts/test-question-schema.mjs` checks every bank, including Bible, for ids, one correct choice, unique stems, and a short list of wordings that do not match the ESV.

## Live app

Serve `index.html`. In Learn, Test, and Family Quiz Night, show a correct answer and a wrong answer for the bank you reviewed. The correct screen shows the fun fact and does not replace it with `wrongFact`. The wrong screen shows `wrongFact`, or `fact` when `wrongFact` was left off.

Drive a free profile to the paywall on question 21. Drive a paid or grandfathered profile past 20 with no paywall. `FREE_QUESTIONS_PER_DAY` in `js/access-rules.js` stays 20. Entitled and grandfathered access stays open.

## Do not touch

- Bible banks, unless the user includes Bible
- The app version and the build number
- App Store Connect
- Do not merge
- Do not force-push
