# Grade 1 history review

Reviewed all 85 questions in `data/grade1/history.json` on 23 October 2026. The question count is still 85. No duplicate was dropped.

## Counts

These counts overlap. One question can be an accuracy fix and a fun-fact rewrite.

- Questions reviewed: 85
- Accuracy fixes: 1
- Fun facts rewritten: 10
- wrongFact added: 2
- Reading-level rewrites: 0
- Curriculum-fit changes: 9

74 questions already had one defensible answer and a fact that says why. Those were left as they were. 83 questions omit `wrongFact`.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g1-hist-030 | Veterans Day honors people who served in the military. | Which person do we learn about? Paul Revere. |
| g1-hist-031 | Memorial Day honors people who died serving the country. | Which patriotic song do we learn about? The Star-Spangled Banner. |
| g1-hist-036 | Stripes stand for the 13 original colonies. The fact never said that the stripes do. | Same question. wrongFact says the 13 stripes stand for the 13 original colonies. |
| g1-hist-052 | Oceans are large bodies of salt water. The fact said the Atlantic and Pacific are the two oceans that border the United States. | Same question. Fact names the Atlantic and Pacific and does not say they are the only oceans on the U.S. border. |
| g1-hist-057 | Who makes many classroom rules? The fact talked about laws, then repeated the answer. | Same question. wrongFact says teachers and students often make classroom rules together. |
| g1-hist-058 | What is one useful result of recycling? | Which line on a globe do we learn about? The equator. |
| grade1-history-holidays-013 | New Year's Day is January 1. | Which person do we learn about? Benjamin Franklin. |
| grade1-history-holidays-014 | Christmas Day is December 25. | Which place do we learn about? Plymouth Rock. |
| grade1-history-holidays-015 | Martin Luther King Jr. Day honors fair treatment. | Which symbol do we learn about? Uncle Sam. |
| grade1-history-holidays-017 | Memorial Day honors people who died while serving. | Which symbol do we learn about? The Great Seal of the U.S. |
| grade1-history-holidays-018 | Flag Day is June 14. | Which patriotic song do we learn about? America, the Beautiful. |
| grade1-history-holidays-019 | Labor Day honors workers. | Which patriotic song do we learn about? My Country, 'Tis of Thee. |

## Abeka scope

- Homeschool scope and sequence (2025), Grade 1 History & Geography: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx

The Grade 1 course is My America and My World. It uses America: Our Great Country, Children of the World, and Community Helpers along with it. Checked lines:

- Countries: Mexico, Peru, The Bahamas, England, The Netherlands, Israel, Italy, Kenya, China, Australia, Canada, Norway, France, Germany, Switzerland, Egypt, India, Japan.
- Flag: history, meaning of colors, flag etiquette. Pledge of Allegiance. America's freedoms.
- Symbols: Great Seal, Uncle Sam, Statue of Liberty, U.S. coins, bald eagle, Liberty Bell.
- Documents: Declaration of Independence, Constitution, Bill of Rights.
- People: Pilgrims and the First Thanksgiving, George Washington, Abraham Lincoln, Paul Revere, Benjamin Franklin. American legends include George Washington and the cherry tree.
- Holidays named on this page: Presidents' Day and Thanksgiving Day.
- Community helpers: pastor, teacher, firefighter, police officer, doctor, nurse, dentist, farmer, server, baker, postal employee, mayor.
- Geography: North America, South America, Africa, Europe, Australia, Asia, globe, Atlantic Ocean, Pacific Ocean, cardinal directions, compass rose, island, 13 original colonies, equator, national capitals.
- Places include Washington, D.C., Niagara Falls, Mount Rushmore, Plymouth Rock, Fort McHenry, and the U.S. territories named on the page.
- Songs named on this page: "My Country, 'Tis of Thee," "The Star-Spangled Banner," and "America, the Beautiful."

The Arctic Ocean also borders Alaska, so the old ocean fact was false. The page names the Atlantic and the Pacific. It does not say those are the only two oceans on the U.S. border.

Unverified:

- The page says "Meaning of colors" and does not print the color words. `g1-hist-029` still says red for valor, white for purity, and blue for justice.
- The page names Washington, the Statue of Liberty, Mount Rushmore, U.S. coins, and the Declaration. It does not print "first President," New York Harbor, the four Rushmore names, the penny, the quarter, or July 4. Those questions stay because the person, symbol, or document is named and the added detail is accurate.
- Voting, courts, Congress, the White House, and the First Amendment are not printed. They stay as ordinary parts of freedoms, citizenship, and the documents the page names.
- The page lists six continents by name. `grade1-history-maps-018` still says a usual world map shows 7, including Antarctica. The K5 course used with Grade 1 says 7 continents. The count is the usual world-map count.
- Classroom rules are not a printed line. Teachers are. `g1-hist-057` stays, with a why line.
- Mail carriers are the ordinary name for the postal employee who delivers mail. The page says both "mail" and "postal employee."

Category counts: Community 44, Holidays and symbols 20, Maps 21.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade1/history.json`

- Printed digits: mean 6.16, median 6.80, min 0.16, max 15.57
- Spoken numerals: mean 6.28, median 6.82, min 0.53, max 15.57
- Alphabetic tokens: 2573
- Dolch pre-primer and primer: 31.7%
- Dolch 220 service words: 41.9%
- Dolch 220 plus the noun list: 44.5%

The max of 15.57 is `g1-hist-054` ("July 4 celebrates America's independence"). The formula scores a short line high when a few long words are most of the sentence. Curriculum words such as independence, continent, and president stay.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade1/history.json` reported 85 questions and 52 missing an explanation. Each of those 52 facts already says why. The script only passes a fact that contains the option text exactly. "Give thanks" is the option and "give thanks" is in the fact. Two items use `wrongFact` because the fun fact does not say why that option is right.

## Second pass

Checked the 12 questions that differ from `question-bank/wrong-fact-pilot`.

`g1-hist-057` showed a broken fun fact. The old sentence pasted the answer after a dash. The fact is now "Classroom rules help us stay safe and be fair." `wrongFact` is still a different sentence: "Teachers and students often make classroom rules together."

The other 11 edited items still have one correct answer and a true fact on a Grade 1 line. Memorial Day was not given the Grade 2 page's May 30 date.

## For Logan

- Grade 1 holidays on the page are Presidents' Day and Thanksgiving. Veterans Day, Memorial Day, Flag Day, and Labor Day are named in Grade 2, so they left this bank. Say if they should stay here anyway.
- New Year's Day, Christmas, and Martin Luther King Jr. Day are not on the Grade 1 history lines. Say if those dates should stay.
- The flag-color fact is still the usual valor, purity, and justice line. The page does not print those words.
