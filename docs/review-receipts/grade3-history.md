# Grade 3 history review

Replaced the civics set with Our American Heritage biographies on 24 October 2026. Question count is still 228. Ids on rewritten questions stayed. No new ids.

## Counts

- Questions reviewed: 228
- Civics items replaced: 69
- Civics left: 0
- U.S. history after the swap: 128
- Geography: 50
- World history: 50

Grade 3 hides a category button under 50 questions. Civics is empty, so the Civics button is gone and there is no civics stub. The new biography questions use category `us`, so they play from U.S. history and from All of them.

Biography questions already in U.S. history were left in place: `g3-hist-007`, `g3-hist-084`, `g3-hist-095`, `g3-hist-096`, `g3-hist-100`, `g3-hist-101`, `g3-hist-125`, `g3-hist-130`.

## Abeka scope

Opened the 2025 homeschool scope PDF and used the Grade 3 History & Geography pages printed as 59 and 60:

https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf

Page 59 prints Our American Heritage and the Founding of America biographies through Davy Crockett and Sam Houston. Page 60 continues with Harriet Tubman through Donald J. Trump, then Geography Study. Each new question uses a person and a deed printed on those two pages. Deeds the pages do not print were not added.

`g3-hist-062` asks what happened to Abraham Lincoln. The fun fact says he was assassinated. That sentence says why. No `wrongFact`.

The other new facts name the correct option and say why. `wrongFact` was left off those too.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade3/history.json`

- Printed digits: mean 7.84, median 7.40, min 1.34, max 15.57
- Spoken numerals: mean 8.04, median 7.47, min 1.34, max 15.57
- Alphabetic tokens: 7295
- Dolch pre-primer and primer: 30.3%
- Dolch 220 service words: 38.4%
- Dolch 220 plus the noun list: 39.0%

The max of 15.57 is `g3-hist-042`, an older short line. Curriculum names such as Constitutional Convention and Patient Protection and Affordable Care Act stay because page 59 or 60 prints them.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade3/history.json` reported 228 questions and 44 missing an explanation. Those facts already say why. The script only passes a fact that contains the option text exactly. None of the 69 new biography questions needed a separate `wrongFact`.
