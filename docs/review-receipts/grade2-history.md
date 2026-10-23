# Grade 2 history review

Reviewed all 123 questions in `data/grade2/history.json` on 23 October 2026. The question count is still 123. No duplicate was dropped.

## Counts

These counts overlap. One question can be a curriculum change and a fun-fact rewrite.

- Questions reviewed: 123
- Accuracy fixes: 1
- Fun facts rewritten: 25
- wrongFact added: 2
- Reading-level rewrites: 0
- Curriculum-fit changes: 24

96 questions already had one defensible answer and a fact that says why. Those were left as they were. 121 questions omit `wrongFact`.

The accuracy fix is `g2-hist-019`. The old fact defined freedom and never mentioned the Pilgrims.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g2-hist-002 | How many branches of U.S. government are there? Three. | A suburb is a community near a what? A city. |
| g2-hist-004 | Checks and balances help keep any branch from becoming too powerful. | A town is smaller than a what? A city. |
| g2-hist-005 | A governor usually leads a state. | Demand means how much people do what? Want something. |
| g2-hist-008 | Freedom of speech and religion are protected by the First Amendment. | Flag Day is on which date? June 14. |
| g2-hist-009 | Which branch interprets laws? Judicial (courts). | Which landmark do we learn about? The Washington Monument. |
| g2-hist-013 | Thomas Jefferson wrote much of the Declaration of Independence. | Which Underground Railroad helper do we learn about? Levi Coffin. |
| g2-hist-014 | Which branch carries out laws? Executive (President). | Which landmark do we learn about? The Lincoln Memorial. |
| g2-hist-019 | Who were the Pilgrims? The fact defined freedom and did not name them. | Same question. Fact says the Pilgrims were English settlers who came seeking religious freedom. |
| g2-hist-020 | Martin Luther King Jr. led nonviolent civil rights protests. | Which baseball player do we learn about? Jackie Robinson. |
| g2-hist-031 | What is an amendment? | Which song do we learn about? Yankee Doodle. |
| g2-hist-034 | Earth is our planet. The fact added that Earth is the third planet from the sun. | Same question. Fact says Earth is the planet we live on. |
| g2-hist-036 | How many senators does each state have? 2. | Which pioneer do we learn about? Daniel Boone. |
| g2-hist-054 | Which branch makes laws? Legislative (Congress). | Which friend of the Pilgrims do we learn about? Squanto. |
| g2-hist-055 | Jamestown (1607) was an early permanent English settlement. | The early flag design we learn about had how many stars? 13. |
| g2-hist-056 | What is a capital of a state? The fact never said that. | Same question. wrongFact says a state capital is the city where the state government works. |
| g2-hist-057 | What is the Bill of Rights mainly about? | Which landmark do we learn about? Plymouth Rock. |
| g2-hist-061 | Rosa Parks refused to give up her bus seat. | Which Olympic athlete do we learn about? Jim Thorpe. |
| g2-hist-063 | What does "We the People" remind us of? | Which two states were added last? Alaska and Hawaii. |
| g2-hist-064 | What is the Constitution? | How many oceans do we learn about? 5. |
| g2-hist-066 | What do we call the first ten amendments? The Bill of Rights. | Which place do we learn about? The Smithsonian Institution. |
| g2-hist-069 | Sacagawea helped Lewis and Clark as a guide. | Which Underground Railroad leader do we learn about? William Still. |
| g2-hist-077 | House seats depend mainly on state population. | Which road do we learn about with Daniel Boone? The Wilderness Road. |
| g2-hist-080 | What do the 13 stripes represent? The fact never said that the stripes do. | Same question. wrongFact says the 13 stripes stand for the 13 original colonies. |
| g2-hist-083 | What does recycling do? | Which song do we learn about? God Bless America. |
| g2-hist-090 | What is the Census? | A wagon train was a way pioneers did what? Traveled west. |
| grade2-history-world-007 | Brazil is a large country on which continent? South America. | Peru is a country on which continent? South America. |
| grade2-history-world-017 | Madrid is the capital of which country? Spain. | Which country do we learn about? The Netherlands. |

## Abeka scope

- Homeschool scope and sequence (2025), Grade 2 History & Geography, Our America: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx

Checked lines from Our America:

- Pilgrims, Samoset, Squanto, the Mayflower, Plymouth Rock, and Thanksgiving.
- Colonies, colonial shops, and one-room schools.
- George Washington, the Declaration, July 4, 1776, and the American War for Independence. Washington chosen as first President.
- Flag design: 13 stripes, red and white, 13 white stars on blue. Pledge. Statue of Liberty, Liberty Bell, Washington Monument.
- Holidays: Independence Day, Presidents' Day, Flag Day on June 14, Memorial Day, Veterans Day, Labor Day.
- Songs: "Yankee Doodle," "The Star-Spangled Banner," "My Country, 'Tis of Thee," "America, the Beautiful," "God Bless America."
- Fort McHenry, pioneers, Daniel Boone, the Wilderness Road, wagon trains.
- Underground Railroad leaders: Harriet Tubman, William Still, Thomas Garrett, Levi Coffin.
- Abraham Lincoln and the Lincoln Memorial.
- Immigrants, consumer and producer, supply and demand, work ethic.
- Communities: cities, suburbs, towns, rural.
- Alaska and Hawaii added last. Territories: Guam, Puerto Rico, American Samoa, U.S. Virgin Islands.
- Geography: globe, cardinal directions, seven continents and five oceans, hemisphere, equator, poles.
- Named people include Jackie Robinson and Jim Thorpe.

The Constitution, three branches, the Bill of Rights, and Jamestown are printed in later grades, not in this Grade 2 section. Sacagawea is in the Grade 3 biography list. Spain and Brazil are not in the Grade 1 country list that Grade 2 builds on. Peru and The Netherlands are.

Unverified:

- The page names a suburb, a town, demand, a wagon train, and a state capital, and it does not define them. The questions use the ordinary meaning.
- The page prints Memorial Day as May 30. `g2-hist-048` still says the last Monday in May, which is the current federal day. The page's date was not substituted.
- The page spells it "Smithsonian Institute." The question uses the museum's name, Smithsonian Institution.
- Jackie Robinson and Jim Thorpe are names only. The page does not tell their stories, so the questions do not either.
- `g2-hist-078` still gives red, white, and blue the usual valor, purity, and justice meanings. This page prints the colors and the star-and-stripe design. It does not print those virtue words.

Category counts: Civics 42, U.S. history 40, Geography 21, World history 20.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade2/history.json`

- Printed digits: mean 6.61, median 6.28, min 0.53, max 15.57
- Spoken numerals: mean 6.81, median 6.58, min 0.53, max 15.57
- Alphabetic tokens: 3841
- Dolch pre-primer and primer: 32.5%
- Dolch 220 service words: 42.6%
- Dolch 220 plus the noun list: 44.6%

The max of 15.57 is `g2-hist-086` ("July 4 celebrates America's independence"). A short line with long history words scores high. Those words stay.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade2/history.json` reported 123 questions and 69 missing an explanation. Each of those 69 facts already says why. The script only passes a fact that contains the option text exactly. Two items use `wrongFact` because the fun fact does not say why that option is right.

## Second pass

Checked the 27 questions that differ from `question-bank/wrong-fact-pilot`.

`g2-hist-019` asked "Who were the Pilgrims (simple)?" The stem is now "Who were the Pilgrims?" The fact is still that the Pilgrims were English settlers who came seeking religious freedom.

`g2-hist-048` was not in this diff. Memorial Day stays the last Monday in May.

## For Logan

- Three branches, the Bill of Rights, the Constitution, Jamestown, and Sacagawea are later-grade lines. Say if Grade 2 should keep them as a preview.
- Martin Luther King Jr. and Rosa Parks are not on the Grade 2 people list. Jackie Robinson and Jim Thorpe are. Say if the civil-rights questions should stay.
- The page says five oceans. The new count question uses 5.
- This bank still has "What is culture (simple)?" That question was not in the pilot diff.
