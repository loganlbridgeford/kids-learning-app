#!/usr/bin/env python3
"""
Teaching facts for Learning Quest.

A fun fact must explain the idea — Constitution facts for Constitution
questions, how the math works for math, what “the” does for articles.
It must never say “X is the answer because the question asks about Y.”
"""
from __future__ import annotations

import math
import re

# ---------------------------------------------------------------------------
# Weak / leftover templates (never ship these)
# ---------------------------------------------------------------------------
WEAK_FACT_RE = re.compile(
    r"answers this (history|science|math|reading|english) question|"
    r"because the question asks|"
    r"that matches this question|"
    r"is the answer\.|"
    r"is the right answer|"
    r"is the correct answer\.?$|"
    r"is the correct answer\b|"
    r"is the reading answer|"
    r"is the correct English choice|"
    r"is the science answer|"
    r"is the history answer|"
    r"is the history or civics answer|"
    r"community helper or historical figure|"
    r"what this reading term means|"
    r"what this history or civics term means|"
    r"Use the words in the question as clues|"
    r"follows the grammar or word rule this sentence|"
    r"follows the spelling, grammar, or meaning rule|"
    r"explains how this part of nature works|"
    r"The answer is .+ for this math question|"
    r"is the answer to [“\"']|"
    r"Divide both parts of .+ by 1|"
    r"best matches what the question|"
    r"is the word that fits this sentence|"
    r"example that matches the reading|"
    r"is the sentence that follows the grammar|"
    r"Connect the science idea|"
    r"^Remember:\s*|"
    r"is the correct word or sentence for this English|"
    r"is the best English choice|"
    r"fits the reading idea asked|"
    r"is the answer because it matches|"
    r"matches the people, places, or events|"
    r"about people, places, rules, or events|"
    r"it explains how this part of nature|"
    r"Yes — \d+\. (Division|Subtraction|Multiplication|Addition) asks|"
    r"^The answer is \d+|"
    r"Use that idea when you read:|"
    r"That is a real civics or history idea|"
    r"how this bit of nature works|"
    r"Check the operation in the question and work it|"
    r"grammar or word rule this sentence is practicing|"
    r"historical detail that fits|"
    r"History facts name real people, places, documents|"
    r"follows the English spelling, grammar, or meaning rule",
    re.I,
)


def norm(s: str) -> str:
    s = (s or "").lower()
    s = s.replace("’", "'").replace("“", '"').replace("”", '"')
    s = s.replace("—", "-").replace("–", "-")
    s = re.sub(r"[^a-z0-9%:+./' -]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def is_weak_fact(fact: str) -> bool:
    f = (fact or "").strip()
    if not f or len(f) < 28:
        return True
    if WEAK_FACT_RE.search(f):
        return True
    return False


def wrong_topic(question: str, fact: str) -> bool:
    """Catch lookups that landed on the wrong concept."""
    q, f = norm(question), (fact or "").lower()
    if any(k in q for k in ("article", "___ dog", "___ apple", "letter does", "first letter of the alphabet")):
        if "figurative" in f:
            return True
    if "diffusion" in q and "spread of ideas/goods between groups is the answer" in f:
        return True
    if "complex sentence" in q and "complete sentence has a subject and predicate" in f:
        return True
    if "clause vs phrase" in q and "subject of a sentence tells who" in f:
        return True
    if "definite article" in f:
        about_articles = any(
            k in q
            for k in (
                "article",
                "a / an",
                "a or an",
                "___ dog",
                "___ apple",
                "indefinite",
            )
        )
        if not about_articles:
            return True
    if "follows the english rule in this item" in f:
        return True
    if "follows the english spelling, grammar, or meaning rule" in f:
        return True
    if "characters are people or animals" in f and not any(
        k in q for k in ("character", "who is in the story", "people or animals")
    ):
        return True
    if "cats is the plural of cat" in f and "cat" not in q:
        return True
    if "rain is water falling from clouds" in f and not re.search(
        r"\b(rain|rains|precip|cloud|clouds|umbrella|raincoat)\b", q
    ):
        return True
    if "electoral college" in f and "electoral" not in q and "voting age" not in q:
        return True
    if "voting age" in q and "electoral" in f:
        return True
    if "letters build words" in f and not any(k in q for k in ("letter", "word", "sentence")):
        return True
    if "nocturnal animals" in f and "nocturnal" not in q and "night animal" not in q:
        return True
    if "the united states is made of states" in f and "constitution" in q:
        return True
    if "complete sentence has a subject and predicate" in f and "complex sentence" in q:
        return True
    if "fiction is made-up storytelling" in f and "realistic fiction" in q:
        return True
    if "paragraph groups sentences" in f and "conclusion" in q:
        return True
    if "congress meet" in q and "capitol" not in f:
        return True
    if ("same sound" in q or "rhymes with" in q) and ("article" in f or "follows the english" in f):
        return True
    if "as the article" in f and "article" not in q:
        return True
    if "indirect object" in q and "article" in f:
        return True
    return False


def _has_needle(haystack: str, needle: str) -> bool:
    if not needle:
        return False
    if len(needle) <= 3:
        return bool(re.search(rf"(?<![a-z0-9]){re.escape(needle)}(?![a-z0-9])", haystack))
    return needle in haystack


def _match(text: str, topics: list[tuple[tuple[str, ...], str]]) -> str | None:
    """Longest/most-specific keyword hit wins."""
    n = norm(text)
    best = None
    best_score = (0, 0)
    for needles, fact in topics:
        needles = tuple(norm(x) for x in needles)
        if needles and all(_has_needle(n, needle) for needle in needles):
            score = (len(needles), sum(len(x) for x in needles))
            if score > best_score:
                best_score = score
                best = fact
    return best


# ---------------------------------------------------------------------------
# History / civics — question-topic facts (specific first)
# ---------------------------------------------------------------------------
HISTORY_Q = [
    (("voting age for most",),
     "The 26th Amendment (1971) set the nationwide voting age at 18 for U.S. elections. Before that, many states used 21."),
    (("diffusion",),
     "Cultural diffusion is how ideas, foods, languages, and inventions spread when groups meet, trade, or migrate. Pizza, jeans, and borrowed words all traveled this way."),
    (("constitution is",),
     "The U.S. Constitution is the highest law and the plan for government. Written in 1787, it creates Congress, the President, and the courts — every other law has to follow it."),
    (("constitution was written",),
     "Delegates wrote the U.S. Constitution in Philadelphia in 1787 to replace the weaker Articles of Confederation with a stronger national government."),
    (("constitution written",),
     "The Constitution was written in 1787 in Philadelphia. It is still the supreme law of the United States."),
    (("who can declare war",),
     "The Constitution gives Congress — not the President alone — the power to declare war, so that big decision is shared."),
    (("where does congress meet",),
     "Congress meets in the U.S. Capitol building in Washington, D.C. The Senate and House both work in that building."),
    (("congress meet",),
     "Congress meets in the U.S. Capitol in Washington, D.C. — not the White House, which is the President’s home."),
    (("bill of rights is",),
     "The Bill of Rights is the first ten amendments to the Constitution. It protects freedoms such as speech, religion, the press, and a fair trial."),
    (("bill of rights protect",),
     "The Bill of Rights limits government power so people keep individual freedoms like speech, religion, and due process."),
    (("first amendment",),
     "The First Amendment protects five freedoms: speech, religion, the press, assembly, and petitioning the government."),
    (("19th amendment",),
     "The 19th Amendment (1920) says states cannot deny the vote because of sex — it guaranteed women’s right to vote nationwide."),
    (("13th amendment",),
     "The 13th Amendment (1865) abolished slavery in the United States after the Civil War."),
    (("we the people",),
     "“We the People” in the Preamble means the government’s power comes from citizens, not from a king."),
    (("preamble",),
     "The Preamble is the Constitution’s opening sentence. It lists goals like justice, peace, defense, and liberty."),
    (("federalism",),
     "Federalism splits power between the national government and the states — Washington, D.C. handles some jobs; states handle others."),
    (("separation of powers",),
     "Separation of powers divides government into legislative (makes laws), executive (carries them out), and judicial (interprets them) so one group cannot do everything."),
    (("checks and balances",),
     "Checks and balances let each branch stop the others from getting too strong — for example, the President can veto a bill, and Congress can override that veto."),
    (("electoral college",),
     "The Electoral College is the system that formally elects the U.S. President. Voters in each state choose electors, and those electors cast the official votes."),
    (("legislative branch",),
     "The legislative branch is Congress — the Senate and House of Representatives. Its main job is to make federal laws."),
    (("executive branch",),
     "The executive branch, led by the President, carries out and enforces laws passed by Congress."),
    (("judicial branch",),
     "The judicial branch is the court system. The Supreme Court is the highest court and interprets what laws and the Constitution mean."),
    (("judicial review",),
     "Judicial review is the courts’ power to decide whether a law follows the Constitution. Marbury v. Madison (1803) established that idea."),
    (("marbury",),
     "Marbury v. Madison (1803) is the Supreme Court case that established judicial review — courts can strike down laws that break the Constitution."),
    (("great compromise",),
     "The Great Compromise created a two-house Congress: the Senate (two senators per state) and the House (seats based on population)."),
    (("3/5",),
     "The Three-Fifths Compromise counted enslaved people as three-fifths of a person for representation and taxes — a painful deal that later generations rejected."),
    (("articles of confederation",),
     "The Articles of Confederation were America’s first plan of government. The national government was too weak to tax or enforce laws well, so leaders wrote the Constitution."),
    (("federalists supported",),
     "Federalists wanted the new Constitution ratified. They argued the country needed a stronger national government than the Articles of Confederation."),
    (("antifederalists",),
     "Antifederalists feared the new Constitution gave the national government too much power. Their pressure helped add the Bill of Rights."),
    (("how many branches",),
     "The U.S. government has three branches — legislative, executive, and judicial — so power is shared, not piled on one person."),
    (("three branches of government",),
     "The three branches are Congress (makes laws), the President (carries them out), and the courts (interpret them)."),
    (("senators per state",),
     "Every state, big or small, sends two senators to the U.S. Senate so states are equal there."),
    (("senate seats",),
     "Each state has two Senate seats. That is why the Senate has 100 senators today."),
    (("house seats",),
     "House seats are based on population. States with more people send more representatives."),
    (("presidential term",),
     "One presidential term is four years. The 22nd Amendment later limited a president to two elected terms."),
    (("maximum elected presidential",),
     "A president may be elected to only two terms (eight years). That rule is the 22nd Amendment, added after Franklin D. Roosevelt won four times."),
    (("presidential veto",),
     "A veto is the President’s “no” on a bill. Congress can still pass the bill if enough members vote to override the veto."),
    (("disagrees with",),
     "If the President disagrees with a bill, he or she can veto it — send it back to Congress unsigned."),
    (("rule of law",),
     "Rule of law means everyone — including leaders — must follow the same laws. No one is above the law."),
    (("primary election",),
     "A primary election is how a political party chooses its candidate before the main (general) election."),
    (("general election",),
     "A general election is when voters choose who actually takes office from the candidates on the ballot."),
    (("what is a ballot",),
     "A ballot is the paper or screen you use to record your vote in an election."),
    (("declaration of independence was adopted",),
     "The Declaration of Independence was adopted on July 4, 1776. It announced that the 13 colonies were free from British rule."),
    (("independence year",),
     "1776 is Independence Year — the Declaration of Independence told the world the colonies were a new nation."),
    (("main author of the declaration",),
     "Thomas Jefferson wrote most of the Declaration of Independence. Congress edited it and approved it in 1776."),
    (("main author of declaration",),
     "Thomas Jefferson was the main author of the Declaration of Independence in 1776."),
    (("revolutionary war was about",),
     "The Revolutionary War (1775–1783) was fought so the American colonies could become independent from Britain."),
    (("major cause of the american revolution",),
     "Colonists wanted a say in their government and fair treatment. Taxes and laws passed in Britain without colonial votes helped spark the Revolution."),
    (("boston tea party",),
     "At the Boston Tea Party (1773), colonists dumped British tea into Boston Harbor to protest tea taxes and British control."),
    (("british king during the revolution",),
     "King George III was Britain’s king during the American Revolution. Colonists listed complaints against him in the Declaration."),
    (("mayflower",),
     "The Mayflower brought the Pilgrims to America in 1620. They settled at Plymouth and signed the Mayflower Compact to govern themselves."),
    (("jamestown",),
     "Jamestown, founded in 1607, was the first permanent English settlement in what became the United States."),
    (("louisiana purchase",),
     "In 1803 President Jefferson bought the Louisiana Territory from France. The deal roughly doubled the size of the United States."),
    (("lewis and clark",),
     "Lewis and Clark led the Corps of Discovery (1804–1806) to map and study the Louisiana Purchase lands from the Mississippi to the Pacific."),
    (("sacagawea",),
     "Sacagawea, a Lemhi Shoshone woman, helped Lewis and Clark as a guide and interpreter across the West."),
    (("oregon trail",),
     "The Oregon Trail was a wagon route pioneers used in the 1800s to travel west toward Oregon and other new settlements."),
    (("manifest destiny",),
     "Manifest Destiny was a 1800s belief that the United States was meant to expand west across North America. It pushed settlement — and conflict with Native nations and Mexico."),
    (("civil war was mainly",),
     "The Civil War (1861–1865) was fought between North and South mainly over slavery and whether states could leave the Union."),
    (("major issue of the civil war",),
     "The Civil War’s core issues were slavery and keeping the nation together. Eleven Southern states seceded; the Union fought to restore the United States."),
    (("abraham lincoln is known",),
     "Abraham Lincoln led the Union during the Civil War and issued the Emancipation Proclamation. He worked to end slavery and keep the country together."),
    (("abraham lincoln led",),
     "Abraham Lincoln was President during the Civil War (1861–1865). His leadership helped preserve the Union."),
    (("emancipation proclamation",),
     "Lincoln’s Emancipation Proclamation (1863) declared enslaved people in Confederate states free and allowed Black men to join the Union army."),
    (("abolitionists",),
     "Abolitionists worked to end slavery. People like Frederick Douglass, Harriet Tubman, and William Lloyd Garrison spoke, wrote, and acted against it."),
    (("harriet tubman",),
     "Harriet Tubman escaped slavery and then returned south again and again to guide others to freedom on the Underground Railroad."),
    (("reconstruction was",),
     "Reconstruction (1865–1877) was the period after the Civil War when the nation rebuilt and tried to protect the rights of newly freed people."),
    (("what is reconstruction",),
     "Reconstruction means rebuilding the nation after the Civil War — readmitting Southern states and debating rights for formerly enslaved people."),
    (("industrial revolution",),
     "The Industrial Revolution replaced a lot of hand work with machines and factories. Cities grew, and the way people worked changed forever."),
    (("industrialization led",),
     "Industrialization built more factories and pulled people into cities for jobs. That urban growth created both wealth and new problems like crowded housing."),
    (("progressive era",),
     "Progressive Era reformers in the late 1800s and early 1900s tried to fix industrial-age problems: unsafe factories, corruption, and unfair business power."),
    (("new deal",),
     "The New Deal was President Franklin D. Roosevelt’s set of programs in the 1930s to fight the Great Depression — jobs, banking rules, and Social Security."),
    (("great depression",),
     "The Great Depression was a severe 1930s downturn. Banks failed, jobs vanished, and families struggled until New Deal programs and World War II production helped."),
    (("pearl harbor",),
     "Japan attacked the U.S. naval base at Pearl Harbor, Hawaii, on December 7, 1941. The next day the United States entered World War II."),
    (("world war i began",),
     "World War I began in Europe in 1914 after a web of alliances turned a regional crisis into a huge war. The U.S. joined in 1917."),
    (("united nations formed",),
     "The United Nations was founded in 1945 after World War II so countries could talk and try to prevent another world war."),
    (("cold war was",),
     "The Cold War was a long rivalry between the United States and the Soviet Union. They competed with alliances, nuclear arms, and proxy wars — but not a full direct war with each other."),
    (("monroe doctrine",),
     "The Monroe Doctrine (1823) warned European countries not to start new colonies in the Americas. It became a famous U.S. foreign-policy idea."),
    (("civil rights movement sought",),
     "The civil rights movement fought for equal rights under the law — ending legal segregation and protecting voting rights, especially for Black Americans."),
    (("mlk",),
     "Martin Luther King Jr. led nonviolent protests for civil rights. His “I Have a Dream” speech and marches helped push the Civil Rights Act and Voting Rights Act."),
    (("rosa parks",),
     "Rosa Parks refused to give up her bus seat in Montgomery, Alabama, in 1955. Her arrest helped start the Montgomery Bus Boycott for equal rights."),
    (("bus protest",),
     "The Montgomery Bus Boycott (1955–56) was a long protest against segregated buses after Rosa Parks was arrested. It helped launch the modern civil rights movement."),
    (("veterans day",),
     "Veterans Day (November 11) honors everyone who has served in the U.S. military — living veterans, not only those who died."),
    (("memorial day",),
     "Memorial Day, on the last Monday in May, honors Americans who died while serving in the military."),
    (("america's birthday",),
     "Independence Day is July 4 — the date in 1776 when the Declaration of Independence was adopted. People call it America’s birthday."),
    (("fourth of july",),
     "The Fourth of July celebrates the 1776 Declaration of Independence from Britain."),
    (("holiday celebrates independence",),
     "The Fourth of July is Independence Day. It marks July 4, 1776, when the colonies declared they were free from Britain."),
    (("july 4 celebrates",),
     "July 4 celebrates America’s independence — the day in 1776 the colonies declared they were free from Britain."),
    (("why do we have national holidays",),
     "National holidays give a whole country a shared day to remember important people and events — like independence, veterans, or civil rights leaders."),
    (("why national holidays",),
     "National holidays help communities pause together and remember people and events that shaped the country."),
    (("a holiday is",),
     "A holiday is a special day set aside to celebrate or remember. Some honor history (July 4); others mark seasons or traditions (Thanksgiving)."),
    (("holiday is",),
     "A holiday is a special day to celebrate or remember. Communities use holidays to keep important stories alive."),
    (("stars on the flag stand",),
     "Each star on the U.S. flag stands for one state. There are 50 stars because there are 50 states."),
    (("stars on flag mean",),
     "The flag’s 50 stars stand for the 50 states. A new star is added when a new state joins."),
    (("how many stars are on",),
     "There are 50 stars on the current U.S. flag — one for each state. Hawaii’s star was added in 1960."),
    (("how many stars on current",),
     "The current U.S. flag has 50 stars, one for each state."),
    (("stripes on the flag",),
     "The flag’s 13 stripes stand for the 13 original colonies that became the first U.S. states."),
    (("stripes mean",),
     "The 13 stripes remember the original 13 colonies. The stars were added later as new states joined."),
    (("u.s. flag colors",),
     "The flag is red, white, and blue. Tradition says red stands for valor, white for purity, and blue for justice."),
    (("liberty bell",),
     "The Liberty Bell in Philadelphia became a symbol of American freedom. It is tied to Independence Hall and the nation’s founding."),
    (("bald eagle is",),
     "The bald eagle is the national bird of the United States and appears on the Great Seal. It was chosen as a symbol of strength and freedom."),
    (("bald eagle symbolize",),
     "The bald eagle stands for strength and freedom. It has been the U.S. national symbol since 1782."),
    (("american flag is a symbol",),
     "The American flag is a symbol of the United States and its ideals — unity, liberty, and the 50 states together."),
    (("treat the flag",),
     "The U.S. Flag Code asks people to treat the flag with respect — not let it touch the ground, and retire a worn flag properly."),
    (("treat the american flag",),
     "Showing respect for the flag means handling it carefully. That respect is meant for the country and the people the flag represents."),
    (("what is a symbol",),
     "A symbol is something that stands for a bigger idea or group — a flag can stand for a country, a heart for love."),
    (("washington, d.c.",),
     "Washington, D.C. is the U.S. capital. Congress meets there, the President lives there, and it is a federal district, not a state."),
    (("u.s. capital",),
     "The capital of the United States is Washington, D.C. — named for George Washington and built as a special federal city."),
    (("capital city is",),
     "A capital city is where a government does its main work. A state capital houses the governor and legislature; Washington, D.C. is the national capital."),
    (("a capital city is",),
     "A capital is the city where leaders of a state or nation work — making laws, running courts, and meeting as a government."),
    (("president's home",),
     "The White House in Washington, D.C. is where the U.S. President lives and works."),
    (("where does the president live",),
     "The President lives in the White House at 1600 Pennsylvania Avenue in Washington, D.C."),
    (("who is on the quarter",),
     "George Washington, the first U.S. President, has been on the quarter since 1932. He also appears on the $1 bill."),
    (("who was the first president",),
     "George Washington was the first U.S. President (1789–1797). He led the Continental Army and later set many traditions for the office."),
    (("first president",),
     "George Washington was the first President of the United States. Americans later called him the “Father of His Country.”"),
    (("the president leads",),
     "The President leads the country as head of the executive branch — carrying out laws, commanding the military, and representing the U.S. at home and abroad."),
    (("president leads",),
     "The President is the nation’s chief executive: the person voters choose to lead the country and carry out federal laws."),
    (("who helps keep people safe and may wear a badge",),
     "Police officers help keep communities safe, respond to emergencies, and enforce laws. A badge shows they serve in that public job."),
    (("who helps kids learn at school",),
     "Teachers help kids learn at school. They plan lessons, explain new ideas, and coach students through practice."),
    (("who teaches kids",),
     "Teachers are the adults whose job is to help kids learn reading, math, science, and more."),
    (("who helps students at school besides teachers",),
     "Principals, counselors, librarians, and other school helpers support students besides classroom teachers."),
    (("why study maps with history",),
     "Maps show where events happened. Geography helps explain why people settled, fought, traded, or traveled certain routes."),
    (("why maps with history",),
     "History happens in places. A map lets you see oceans, mountains, and borders that shaped those events."),
    (("a map helps you",),
     "A map helps you find places and see how they relate — distances, directions, and landmarks."),
    (("map helps you",),
     "Maps are tools for finding places. Historians use them to track routes, battles, and settlements."),
    (("map key",),
     "A map key (legend) explains what the symbols and colors mean — a star for a capital, blue for water, and so on."),
    (("map legend",),
     "A map legend is the decoder box. Without it, you might guess wrong about what a star, line, or color stands for."),
    (("n, s, e, w",),
     "N, S, E, and W are the cardinal directions: north, south, east, and west. A compass rose on a map shows them."),
    (("n,s,e,w",),
     "North, south, east, and west are the four main (cardinal) directions used on maps and compasses."),
    (("latitude lines",),
     "Latitude lines run east–west. They measure how far north or south a place is from the equator (0° latitude)."),
    (("longitude lines",),
     "Longitude lines run north–south. They measure how far east or west a place is from the Prime Meridian (0° longitude)."),
    (("prime meridian",),
     "The Prime Meridian is 0° longitude. It runs through Greenwich, England, and is the starting line for measuring east and west."),
    (("equator is",),
     "The equator is 0° latitude, an imaginary belt around Earth’s middle. Places near it are usually warm year-round."),
    (("which ocean is east",),
     "The Atlantic Ocean is east of the United States. The East Coast faces the Atlantic."),
    (("east coast ocean",),
     "The East Coast of the U.S. borders the Atlantic Ocean."),
    (("west coast ocean",),
     "The West Coast of the U.S. borders the Pacific Ocean, the largest ocean on Earth."),
    (("oceans are",),
     "Oceans are huge bodies of salt water. The Atlantic and Pacific are the two that border the United States."),
    (("a citizen is",),
     "A citizen is a legal member of a country or community. Citizens have rights (like voting when old enough) and duties (like obeying laws)."),
    (("citizen is",),
     "A citizen belongs to a country. Citizenship brings rights the government must protect and responsibilities like following laws."),
    (("what is immigration",),
     "Immigration means moving to a new country to live. Families immigrate for work, safety, or to join relatives — and they bring culture with them."),
    (("immigration means",),
     "Immigration means moving to a new country to live. The United States has been shaped by many waves of immigrants."),
    (("what is a consumer",),
     "A consumer is someone who buys or uses goods and services. When you buy lunch or use a library, you are a consumer."),
    (("what is the national anthem",),
     "The U.S. national anthem is The Star-Spangled Banner. Francis Scott Key wrote it in 1814 after seeing the flag still flying over Fort McHenry."),
    (("what is culture",),
     "Culture is a group’s shared way of life — food, language, beliefs, arts, and traditions passed from one generation to the next."),
    (("purpose of community laws",),
     "Community laws help keep people safe and treat others fairly — speed limits, stealing laws, and park rules are everyday examples."),
    (("studying history help",),
     "Studying history helps us understand what happened in the past and how it shaped today’s laws, borders, and holidays."),
    (("what is an urban area",),
     "An urban area is a city: many people, buildings, streets, and jobs packed closer together than in the countryside."),
    (("good citizenship",),
     "Good citizenship includes following rules, being honest, helping others, and taking care of shared places."),
    (("a good citizen might",),
     "A good citizen might follow laws, respect other people, and help the community — voting, volunteering, or just being kind in public."),
    (("good citizen might",),
     "Good citizens follow rules, help neighbors, and look out for the community, not only themselves."),
    (("rules and laws help",),
     "Rules and laws help keep people safe and treat one another fairly — like traffic laws or playground rules."),
    (("laws help",),
     "Laws are community rules with official force. They protect rights and safety so people can live together."),
    (("purpose of a town",),
     "Town rules exist so neighbors stay safe and get along — speed limits, quiet hours, and park rules are everyday examples."),
    (("purpose of local rules",),
     "Local rules help people share a town safely: they say what is allowed so everyone knows what to expect."),
    (("courts help",),
     "Courts decide legal questions fairly. Judges and juries listen to both sides and apply the law, including whether a law matches the Constitution."),
    (("listening shows",),
     "Listening is a way to show respect. In a community it means you care what other people think, not only about speaking."),
    (("kindness looks like",),
     "Kindness looks like helping and including others — sharing, inviting someone in, or standing up for a classmate."),
    (("right is",),
     "A right is a freedom you are allowed to have and that others (including government) should not take away unfairly — like free speech."),
    (("human rights",),
     "Human rights are basic freedoms and protections every person should have — safety, fairness, and dignity — just for being human."),
    (("what does saving money",),
     "Saving money means keeping some now so you can pay for a need or goal later — a bike, an emergency, or college."),
    (("what is a producer",),
     "In economics, a producer makes goods or provides services — a baker, a farmer, or a nurse."),
    (("someone who buys or uses",),
     "A consumer is someone who buys or uses goods and services. You are a consumer when you buy lunch or use a library."),
    (("human resource",),
     "Human resources are people and their skills. A teacher’s knowledge and a carpenter’s hands are human resources."),
    (("natural resource example",),
     "Natural resources come from nature: water, trees, soil, oil, and sunlight. People use them to meet needs."),
    (("capital resource",),
     "Capital resources are tools, machines, and buildings used to make other things — a tractor, a factory, or a laptop."),
    (("needs are",),
     "Needs are things required to live, like food, water, shelter, and clothing. Wants are extras you would like."),
    (("wants are",),
     "Wants are things you would like but do not need to survive — toys, extra snacks, or the newest game."),
    (("scarcity",),
     "Scarcity means there is not enough of something for everyone who wants it. That is why people have to choose and budget."),
    (("supply is",),
     "Supply is how much of a good or service is available. If farmers grow more apples, the supply of apples goes up."),
    (("demand is",),
     "Demand is how much people want and can buy. When lots of people want a toy, demand is high."),
    (("opportunity cost",),
     "Opportunity cost is the next-best option you give up when you choose. If you spend your $10 on a book, the movie you skipped is the opportunity cost."),
    (("market economy",),
     "In a market economy, prices and production depend more on supply, demand, and private choices than on a central plan."),
    (("command economy",),
     "In a command economy, the government plans much of what is produced and at what price, instead of mostly private buyers and sellers."),
    (("gdp",),
     "GDP (gross domestic product) roughly measures the value of goods and services a country produces in a year. Economists use it as one snapshot of the economy."),
    (("inflation means",),
     "Inflation is a general rise in prices. When inflation is high, the same dollar buys less than it did before."),
    (("recycling do for shared",),
     "Recycling reuses materials so communities throw away less and save resources — old bottles can become new ones."),
    (("useful result of recycling",),
     "Recycling means materials can be used again, so less trash goes to landfills and fewer new resources have to be taken from nature."),
    (("culture includes",),
     "Culture is a group’s shared way of life: language, beliefs, food, customs, arts, and traditions passed down over time."),
    (("community is",),
     "A community is people living or working together and sharing places and rules — a neighborhood, town, or school."),
    (("rural means",),
     "Rural means countryside: more open land, fewer people, and often farms. It is the opposite of a crowded city."),
    (("what is a rural area",),
     "A rural area is countryside — less crowded land, more space between homes, often with farms or forests."),
    (("urban means",),
     "Urban means city: many people, buildings, and jobs packed closer together."),
    (("what is the census",),
     "The Census is the official count of the population. The U.S. counts everyone every 10 years to see how many people live in each state."),
    (("landform example",),
     "A landform is a natural shape of the land — a mountain, valley, plain, plateau, or peninsula."),
    (("regions can be grouped",),
     "Regions group places that share features, such as climate, language, or landforms. “The Southwest” is a region, not one state."),
    (("climate vs weather",),
     "Weather is what the air is doing today (rain or sun). Climate is the usual pattern over many years (a desert climate is usually dry)."),
    (("primary source example",),
     "A primary source was created at the time: a letter, photo, diary, speech, or artifact from the event itself."),
    (("secondary source",),
     "A secondary source is made later and interprets the past — a textbook, biography, or documentary about an event the author did not live through."),
    (("what is bias in a source",),
     "Bias is a slant that unfairly favors one side. Every source has a point of view; good readers look for missing voices and loaded words."),
    (("bias in a source",),
     "Bias means a source leans one way. Knowing the author’s purpose helps you decide how much to trust it."),
    (("makes a website more trustworthy",),
     "A more trustworthy site names its author, shows a date, gives evidence, and does not hide strong bias. Anyone can post online — check those clues."),
    (("corroboration",),
     "Corroboration means checking more than one source against each other. If independent accounts agree, the claim is stronger."),
    (("contextualization",),
     "Contextualization means placing an event in its time and place — what else was happening, and what did people then believe?"),
    (("primary source analysis",),
     "When you analyze a primary source, ask: who made it, when, why, and what is their perspective? Those questions unlock the document."),
    (("what is a claim in argument",),
     "A claim is the writer’s main position — the point they want you to accept, which they then support with reasons and evidence."),
    (("globalization",),
     "Globalization means countries becoming more connected through trade, travel, technology, and culture. A phone may be designed in one country and built in another."),
    (("who was british king",),
     "King George III ruled Britain during the American Revolution. Colonists blamed many harsh laws on his government."),
    (("early english settlers seeking religious",),
     "The Pilgrims were early English settlers who came seeking religious freedom. They sailed on the Mayflower in 1620."),
    (("united states is",),
     "The United States is a country made of states that share one national government, one Constitution, and one president — while each state also has its own government."),
    (("u.s. is",),
     "The U.S. is a country of states. Fifty state governments sit under one federal government in Washington, D.C."),
    (("study history",),
     "Studying history means learning what happened in the past and how it shaped today — why we have certain laws, holidays, and borders."),
    (("history is",),
     "History is the story of what happened in the past and how those people and events shaped the world we live in now."),
    (("star-spangled banner",),
     "The Star-Spangled Banner is the U.S. national anthem. Francis Scott Key wrote the poem after seeing the flag still flying over Fort McHenry in 1814."),
    (("benjamin franklin",),
     "Benjamin Franklin was an inventor, writer, scientist, and American leader. He helped with the Declaration and later the Constitution."),
    (("an inventor, writer",),
     "Benjamin Franklin wore many hats: inventor (lightning rod), writer (Poor Richard’s Almanack), and founder who helped create the new nation."),
]

HISTORY_A = [
    (("spread of ideas",),
     "That spread is called cultural diffusion — ideas and goods move when people trade, travel, or move. One group’s food or invention can become another group’s everyday life."),
    (("highest law",),
     "The Constitution is the highest law of the land. If another law conflicts with it, the Constitution wins."),
    (("first ten amendments",),
     "Those first ten amendments are the Bill of Rights (1791). They were added to protect personal freedoms from government overreach."),
    (("george washington",),
     "George Washington led the Continental Army, presided over the Constitutional Convention, and became the first U.S. President."),
    (("thomas jefferson",),
     "Thomas Jefferson wrote much of the Declaration of Independence and later served as the third U.S. President. He also bought the Louisiana Territory."),
    (("abraham lincoln",),
     "Abraham Lincoln, the 16th President, led the Union through the Civil War and helped end slavery in the United States."),
    (("washington, d.c.",),
     "Washington, D.C. is the nation’s capital — a federal district created so no single state would own the capital city."),
    (("white house",),
     "The White House is the President’s home and workplace. Every President since John Adams has lived there."),
    (("1776",),
     "1776 is the year the 13 colonies declared independence from Britain. Americans celebrate it every Fourth of July."),
    (("1787",),
     "1787 is the year delegates met in Philadelphia and wrote the U.S. Constitution."),
    (("world war ii",),
     "World War II (1939–1945) was a global war. The U.S. joined in 1941 after Pearl Harbor and fought with the Allies against the Axis powers."),
    (("civil war",),
     "The American Civil War lasted from 1861 to 1865. It ended with the Union preserved and slavery abolished."),
    (("bald eagle",),
     "Congress chose the bald eagle as a national symbol in 1782. It appears on the Great Seal and many coins."),
    (("atlantic",),
     "The Atlantic Ocean sits between North America and Europe/Africa. It is the ocean on the U.S. East Coast."),
    (("pacific",),
     "The Pacific Ocean borders the U.S. West Coast. It is Earth’s largest ocean."),
    (("cardinal directions",),
     "The four cardinal directions are north, south, east, and west. Learn those first; northeast and southwest are in between."),
    (("people who served in the military",),
     "Veterans Day thanks living people who served in the armed forces. Memorial Day is the day for those who died in service."),
    (("people who died serving",),
     "Memorial Day is for those who died in military service. It is different from Veterans Day, which honors all who served."),
    (("those who died in service",),
     "Memorial Day remembers Americans who died in military service. Many towns hold parades and visit cemeteries."),
    (("13 original colonies",),
     "The 13 original colonies ran along the East Coast and declared independence in 1776. They became the first U.S. states."),
    (("original colonies",),
     "The original 13 colonies were British settlements that became the first states after the Revolution."),
    (("red, white, and blue",),
     "Red, white, and blue are the U.S. flag’s colors. The same colors appear on many other national flags, but the stars-and-stripes pattern is uniquely American."),
    (("king george",),
     "King George III was the British monarch during the Revolution. The Declaration accuses his government of taking away colonists’ rights."),
]


# ---------------------------------------------------------------------------
# Science
# ---------------------------------------------------------------------------
SCIENCE_Q = [
    (("brain and nerves belong",),
     "The nervous system is the brain, spinal cord, and nerves. It sends messages so you can think, feel, and move."),
    (("what do you wear to stay dry in the rain",),
     "A raincoat or umbrella keeps falling rain off your clothes and skin so you stay dry."),
    (("what do fish live in",),
     "Fish live in water and breathe with gills, which pull oxygen out of the water. Fins help them swim."),
    (("what is a food chain",),
     "A food chain shows who eats whom so energy can move: plant → rabbit → fox. Each arrow means “is eaten by” or “gives energy to.”"),
    (("a food chain shows",),
     "A food chain is a simple path of energy. Real ecosystems are food webs — many chains linked together."),
    (("food web is",),
     "A food web is many food chains woven together. Most animals eat more than one thing, so energy has more than one path."),
    (("what helps boats float",),
     "Boats float when they are less dense than water, or shaped so they displace enough water (buoyancy). A steel ship floats because of its hollow shape."),
    (("what happens in spring to many trees",),
     "In spring, longer days and warmer air wake many trees up: buds open and new leaves and flowers grow."),
    (("what do magnets stick to",),
     "Magnets strongly attract iron, nickel, and cobalt — and steels that contain iron. They do not stick to most wood, plastic, or aluminum."),
    (("magnets attract some",),
     "A magnet’s invisible field pulls on certain metals, especially iron. Opposite poles attract; like poles repel."),
    (("magnets strongly attract",),
     "Iron and some other metals feel a magnet’s pull. That is why fridge magnets stick to steel doors."),
    (("what is a habitat",),
     "A habitat is the place an animal or plant lives and finds food, water, shelter, and space. A pond is a frog’s habitat."),
    (("a habitat is",),
     "A habitat is where an organism lives and gets what it needs to survive. Change the habitat and the living things may have to move or adapt."),
    (("what is pollution",),
     "Pollution is harmful trash, chemicals, or waste in air, water, or land. It can make people, animals, and plants sick."),
    (("what is steam",),
     "Steam is water that has turned into a gas (water vapor) when it is heated. You see a cloud above a kettle when that hot vapor meets cooler air."),
    (("boiling water can produce",),
     "When water boils (100°C / 212°F), it turns into steam — water as a gas. That is a physical change, not a new substance."),
    (("what is soil",),
     "Soil is a mix of weathered rock, dead plants, water, air, and tiny living things. Roots hold onto it and drink water and nutrients from it."),
    (("soil helps plants",),
     "Soil holds roots in place and stores water and minerals plants need. Healthy soil is full of living decomposers, not just “dirt.”"),
    (("what is a scientist",),
     "A scientist’s job is to ask questions and test ideas about the world — observe, measure, experiment, and change their mind when the evidence says so."),
    (("difference between weather and climate",),
     "Weather is today’s rain or sun. Climate is the usual pattern over many years. One snowy day does not change a warm climate."),
    (("which sense do you use with your nose",),
     "Smell is the sense you use with your nose. Tiny bits of stuff in the air land on sensors high in the nose, and your brain reads them as odors."),
    (("which sense helps you feel if something is soft",),
     "Touch is the sense in your skin that feels soft, hard, hot, or cold. Nerve endings send those signals to your brain."),
    (("how many legs do insects",),
     "Insects have 6 legs and three body parts: head, thorax, and abdomen. Spiders have 8 legs, so they are not insects."),
    (("insects typically have how many legs",),
     "Count six legs and you are looking at an insect. Ants, bees, and beetles all have six."),
    (("what do caterpillars turn into",),
     "Many caterpillars go through metamorphosis and become butterflies or moths. The resting stage in between is a chrysalis or cocoon."),
    (("what do flowers often need from bees",),
     "Bees spread pollen from flower to flower (pollination). That helps plants make seeds and fruit — and bees get nectar."),
    (("main source of energy for earth",),
     "The sun is Earth’s main energy source. Plants capture sunlight; almost every food chain starts there."),
    (("center of our solar system",),
     "The sun is a star at the center of our solar system. Gravity keeps the planets in orbit around it."),
    (("the sun is a",),
     "The sun is a star — a giant ball of hot glowing gas. It looks bigger than other stars only because it is much closer."),
    (("the sun gives us what",),
     "The sun gives Earth light and heat. Without it, plants could not make food and the planet would be frozen."),
    (("what lights the sky during the day",),
     "The sun lights the daytime sky. At night we see the moon and stars because that part of Earth is turned away from the sun."),
    (("which sense organs help balance",),
     "Structures in your inner ears sense motion and help you keep your balance, along with your eyes and muscles."),
    (("which is a solid",),
     "A solid keeps its own shape. An ice cube is solid water — its particles are packed tightly together."),
    (("which is a liquid",),
     "A liquid takes the shape of its container but keeps its volume. Water in a glass is a liquid."),
    (("states of matter include",),
     "Three common states of matter are solid, liquid, and gas. Heat or cold can change water among ice, liquid, and vapor."),
    (("three common states of matter",),
     "Solid, liquid, and gas are the states you meet every day. Plasma is a fourth state, but it is rare on Earth’s surface."),
    (("which animal is cold-blooded and often lays eggs",),
     "Snakes are reptiles: cold-blooded (their body temperature follows the surroundings) and most lay eggs."),
    (("what do we use our eyes for",),
     "Eyes are the organs of sight. They gather light and send signals to the brain so you can see."),
    (("what gas do humans need",),
     "People need oxygen from air. Lungs move that oxygen into the blood so cells can release energy from food."),
    (("what gas do people need",),
     "Oxygen is the gas your body cannot live without for more than a few minutes. It makes up about 21% of air."),
    (("gas plants release that humans need",),
     "Plants release oxygen during photosynthesis. That is the same oxygen animals and people breathe."),
    (("water changing from gas to liquid",),
     "Condensation is gas turning into liquid — like dew on grass or drops on a cold glass. Water vapor cools and clumps into droplets."),
    (("condensation is gas becoming",),
     "When a gas cools enough, its particles slow down and become liquid. That change is condensation."),
    (("condensation is when",),
     "Condensation is the opposite of evaporation: water vapor becomes liquid water again."),
    (("what do seeds need to start growing",),
     "Most seeds need water, warmth, and air to sprout. Soil holds them and later feeds the seedling."),
    (("which is weather",),
     "Rain, sun, wind, and snow are weather — what the air is doing right now. Climate is the long-term pattern."),
    (("what happens to water when it freezes",),
     "When water freezes it becomes ice, a solid. That happens at 0°C / 32°F. Ice takes up a little more space than liquid water."),
    (("freezing turns liquid water",),
     "Freezing is a physical change: H₂O is still water, just in solid form as ice."),
    (("what do bees make",),
     "Honeybees turn flower nectar into honey and store it in a hive. People harvest extra honey; bees keep enough to eat."),
    (("water changing from liquid to gas",),
     "Evaporation is liquid water becoming invisible water vapor. Puddles shrink on a sunny day because of evaporation."),
    (("evaporation is liquid becoming",),
     "Heat gives water particles enough energy to fly into the air as gas. That is evaporation."),
    (("evaporation is when",),
     "Evaporation turns liquid into gas. It is one step of the water cycle, along with condensation and precipitation."),
    (("which animal hops and has long ears",),
     "A rabbit hops on strong back legs and uses long ears to hear danger. Rabbits are mammals and eat plants."),
    (("producers are usually",),
     "Producers make their own food, usually plants using sunlight (photosynthesis). They start almost every food chain."),
    (("producer in a food web",),
     "In a food web the producer is usually a plant or algae. Everything else is a consumer or decomposer."),
    (("which animal says",),
     "Cows say “moo.” They are farm mammals that eat grass and give milk."),
    (("day and night are caused",),
     "Day and night happen because Earth rotates (spins) once about every 24 hours. The side facing the sun has day."),
    (("day and night happen because",),
     "Earth spins like a top. When your part of Earth turns toward the sun it is day; when it turns away it is night."),
    (("what do birds use to fly",),
     "Birds fly with wings. Feathers, light bones, and strong chest muscles make that flight possible."),
    (("what falls from clouds when it rains",),
     "Rain is water falling from clouds once the droplets get heavy enough. That water evaporated from lakes, oceans, and plants, then condensed."),
    (("force that pulls objects toward earth",),
     "Gravity is the pull toward Earth’s center. It keeps you on the ground and the moon in orbit."),
    (("force of gravity pulls",),
     "Gravity always pulls toward Earth (or whatever big mass you are near). Jump up, and gravity brings you back down."),
    (("what pulls things down toward the ground",),
     "Gravity pulls things toward the ground. The bigger the planet, the stronger that pull feels as weight."),
    (("where does milk often come from",),
     "On a farm, milk often comes from cows (and sometimes goats or sheep). Mammals make milk for their babies."),
    (("which animal has a long trunk",),
     "An elephant’s trunk is a long nose-and-lip in one. Elephants use it to drink, grab food, and greet each other."),
    (("what do we call a baby dog",),
     "A baby dog is a puppy. Dogs are mammals, so puppies drink their mother’s milk."),
    (("what do you wear to stay dry",),
     "A raincoat or umbrella keeps rain off your body. The waterproof material does not let liquid water soak through."),
    (("photosynthesis helps plants",),
     "Photosynthesis is how green plants use sunlight, water, and carbon dioxide to make sugar food — and release oxygen."),
    (("photosynthesis mainly happens",),
     "Photosynthesis happens in chloroplasts inside plant cells. The green pigment chlorophyll captures sunlight."),
    (("plants make food using sunlight",),
     "That process is photosynthesis. The everyday idea: plants eat light, drink water, and breathe in carbon dioxide to make sugar."),
    (("photosynthesis equation",),
     "Plants take in carbon dioxide and water and, with light, make sugar and oxygen. That is the photosynthesis idea in words."),
    (("what season is usually the coldest",),
     "Winter is usually the coldest season because sunlight hits that part of Earth at a weaker angle and days are shorter."),
    (("decomposers help by",),
     "Decomposers (fungi, bacteria, worms) break down dead plants and animals and recycle nutrients back into soil."),
    (("what do lungs do",),
     "Lungs take in oxygen and release carbon dioxide when you breathe. They are the main organs of the respiratory system."),
    (("an ecosystem includes",),
     "An ecosystem is all the living things plus nonliving parts (water, soil, air, sunlight) interacting in a place."),
    (("a push or a pull is a",),
     "A force is a push or a pull. Forces can start, stop, speed up, slow down, or change the direction of motion."),
    (("what grows on trees and can be red or green",),
     "Apples grow on apple trees. The fruit holds seeds; animals (and people) eat the sweet part and may spread the seeds."),
    (("is a rock a living thing",),
     "No. Rocks are not living — they do not grow, eat, reproduce, or need energy the way organisms do."),
    (("which is renewable",),
     "Sunlight is renewable: Earth keeps receiving it. Coal and oil are nonrenewable because they take millions of years to form."),
    (("renewable resource",),
     "A renewable resource can be replaced in a human lifetime — sunlight, wind, and (if managed well) trees. Oil is not renewable."),
    (("earth orbits the",),
     "Earth orbits, or revolves around, the sun about once a year. That trip, plus Earth’s tilt, gives us seasons."),
    (("water cycle includes",),
     "The water cycle is evaporation, condensation, and precipitation (and often collection). The same water keeps moving around Earth."),
    (("earth's natural satellite",),
     "The moon is Earth’s natural satellite — it orbits Earth and reflects sunlight, which is why it shines at night."),
    (("friction usually",),
     "Friction is a force that resists motion when two surfaces rub. It slows a sliding book and lets your shoes grip the floor."),
    (("sound is made by",),
     "Sound is made by vibrations. Those vibrations travel through air (or water or solids) to your ears."),
    (("sound is caused by",),
     "No vibration, no sound. A guitar string, a drum head, and your vocal cords all vibrate to make sound."),
    (("seasons are caused mainly by",),
     "Seasons come from Earth’s tilt as it orbits the sun — not from Earth getting closer or farther. Tilted toward the sun = summer."),
    (("earth's tilt mainly causes",),
     "Earth’s axis is tilted about 23.5°. That tilt changes how directly sunlight hits each hemisphere through the year, causing seasons."),
    (("which animal swims and has fins",),
     "Fish swim with fins and breathe with gills. Most fish are covered in scales and live their whole lives in water."),
    (("organ that pumps blood",),
     "The heart is a muscle that pumps blood. Blood carries oxygen and nutrients to every part of your body."),
    (("what do we call frozen rain that is white and soft",),
     "Snow is ice crystals that grew in clouds and fell. Each flake has a six-sided pattern, but no two look exactly alike."),
    (("a shadow forms when light is",),
     "A shadow forms when an object blocks light. The dark shape is the place the light could not reach."),
    (("why do we see a shadow",),
     "Light travels in straight lines. When something blocks those rays, the area behind it stays dark — a shadow."),
    (("a hypothesis is",),
     "A hypothesis is a testable idea or prediction: “If I do this, then that will happen.” Scientists test it; they do not just believe it."),
    (("what do roots do for a plant",),
     "Roots hold the plant in the soil and take in water and minerals. Some roots also store food, like a carrot."),
    (("moon phases occur",),
     "Moon phases happen because we see different parts of the moon’s sunlit half as the moon orbits Earth. The moon is not actually changing shape."),
    (("moon phases happen because",),
     "The moon is always half-lit by the sun. From Earth we see more or less of that lit half during the month — new, crescent, quarter, full."),
    (("how many planets in our solar system",),
     "There are 8 planets in our solar system: Mercury through Neptune. Pluto is now classed as a dwarf planet."),
    (("which part of your body helps you hear",),
     "Your ears collect sound vibrations and turn them into signals your brain understands as hearing."),
    (("which is a plant",),
     "A tree is a plant. Plants make their own food with sunlight and usually stay in one place, rooted in soil."),
    (("which animal lives in a shell and is slow",),
     "A turtle (or tortoise) carries a hard shell for protection and usually moves slowly."),
    (("which animal is a mammal",),
     "A dog is a mammal: it has hair or fur and feeds milk to its puppies. Mammals are warm-blooded."),
    (("tool that measures temperature",),
     "A thermometer measures how hot or cold something is, in degrees Fahrenheit or Celsius."),
    (("which tool measures temperature",),
     "Use a thermometer for temperature. A ruler measures length; a scale measures weight or mass."),
    (("consumers get energy by",),
     "Consumers cannot make their own food. They get energy by eating plants, other animals, or both."),
    (("red planet",),
     "Mars is called the Red Planet because rusty iron in its soil looks reddish. It is the fourth planet from the sun."),
    (("what comes out at night and looks bright",),
     "The moon and stars look bright at night. Stars make their own light; the moon only reflects the sun."),
    (("is ice hot or cold",),
     "Ice is cold solid water. It stays ice at or below 0°C / 32°F."),
    (("what do plants need to grow",),
     "Plants need water, light, and air (carbon dioxide). Soil holds roots and provides minerals, but the energy comes from sunlight."),
    (("what do plants need for photosynthesis",),
     "Photosynthesis needs sunlight, water, and carbon dioxide. Chlorophyll in green leaves captures the light."),
    (("electric current needs",),
     "Electric current needs a closed circuit — an unbroken loop from the energy source through the wires and back."),
    (("mass vs weight",),
     "Mass is how much matter is in an object (it stays the same). Weight is the pull of gravity on that mass — lighter on the moon."),
    (("chemical change example",),
     "A chemical change makes a new substance. Baking soda plus vinegar fizzes because a new gas (carbon dioxide) forms."),
    (("best example of a chemical change",),
     "Vinegar and baking soda make new gas bubbles — a chemical change. Melting ice is only a physical change; it is still water."),
    (("physical change example",),
     "Ice melting is a physical change: water is still water, just a different state. No new substance is made."),
    (("best example of a physical change",),
     "Melting, freezing, tearing, and dissolving are usually physical changes. The stuff is the same; only form or mix changes."),
    (("a niche is",),
     "A niche is an organism’s role in its ecosystem — what it eats, what eats it, and how it uses the habitat."),
    (("about energy, which is best",),
     "Energy can change forms — light, heat, motion, sound — but in ordinary systems it is not created or destroyed."),
    (("law of conservation of energy",),
     "The law of conservation of energy says energy can change forms but is not created or destroyed in ordinary systems."),
    (("digestion mainly",),
     "Digestion breaks food into smaller bits your body can absorb for energy and building materials."),
    (("erosion is",),
     "Erosion is the movement of rock and soil by wind, water, or ice. A river carving a canyon is erosion over a long time."),
    (("best tool for liquid volume",),
     "A graduated cylinder measures liquid volume more accurately than a kitchen cup. Scientists read the meniscus at eye level."),
    (("biodiversity means",),
     "Biodiversity is the variety of living things in an area. More kinds of plants and animals usually make an ecosystem stronger."),
    (("greenhouse effect mainly",),
     "Some gases in the atmosphere trap heat, like a blanket — the greenhouse effect. Earth needs some of it; extra gases can overheat the climate."),
    (("cell is",),
     "A cell is the basic unit of life. Every living thing is made of one cell or many cells."),
    (("nucleus of a cell",),
     "The nucleus is the cell’s control center. It holds DNA, the genetic instructions."),
    (("which planet do we live on",),
     "We live on Earth, the third planet from the sun. It has liquid water and an atmosphere that living things can breathe."),
    (("why do animals have camouflage",),
     "Camouflage helps animals hide from predators or sneak up on prey by blending into the background."),
    (("protons have",),
     "Protons have a positive charge and live in an atom’s nucleus. The number of protons is the atomic number."),
    (("electrons have",),
     "Electrons have a negative charge and move around the nucleus. Their flow in a wire is electric current."),
    (("which animal is an insect",),
     "An ant is an insect: six legs, three body parts, and antennae. Insects are the most numerous animals on land."),
    (("potential energy is",),
     "Potential energy is stored energy — a stretched rubber band or a book on a high shelf. It can turn into motion later."),
    (("kinetic energy is",),
     "Kinetic energy is energy of motion. A rolling ball and a running dog both have kinetic energy."),
    (("mixture example",),
     "Salt water is a mixture: salt and water together, and you can tell them apart again by evaporating the water."),
    (("solution example",),
     "Sugar dissolved in water is a solution — a mixture so even you cannot see the sugar, but it is still there (taste it)."),
    (("clouds are mostly made of",),
     "Clouds are mostly tiny water droplets or ice crystals floating in air. When they grow heavy, they fall as rain or snow."),
    (("dependent variable is",),
     "The dependent variable is what you measure as the result in an experiment. It “depends” on what you changed."),
    (("independent variable is",),
     "The independent variable is what you change on purpose. Everything else should stay the same so the test is fair."),
    (("why do we need sleep",),
     "Sleep lets your body and brain rest, repair, and grow. Kids need more sleep than adults because they are still developing."),
    (("atmosphere is",),
     "The atmosphere is the layer of gases around Earth. It gives us air to breathe and helps trap enough heat to live."),
    (("why do some animals hibernate",),
     "Hibernation is a deep winter rest. Animals slow their bodies down to save energy when food is scarce and weather is cold."),
    (("why do coats help us in winter",),
     "Coats trap a layer of warm air next to your body so heat escapes more slowly. That is insulation, like a bird’s feathers."),
    (("why might a desert animal be light-colored",),
     "Light colors reflect more sunlight, so a desert animal can stay cooler — and pale fur can also blend into sand."),
    (("what do we call animals that are active at night",),
     "Nocturnal animals are active at night. Many have sharp hearing or eyes that work in low light — owls, bats, raccoons."),
    (("why do we wash our hands",),
     "Washing with soap and water removes germs you picked up from surfaces and people, which helps stop you from getting sick."),
    (("work (physics) is",),
     "In physics, work is force times distance in the direction of the force. Holding a heavy box still is tiring, but it is not “work” in that formula."),
    (("plate tectonics",),
     "Earth’s outer shell is broken into plates that slowly move. Their collisions and slips cause earthquakes, volcanoes, and mountain building."),
    (("newton's 1st law",),
     "Newton’s first law: objects keep doing what they are doing (rest or steady motion) unless a force acts. That “keep going” idea is inertia."),
    (("respiration releases energy from",),
     "Cellular respiration releases energy from food (glucose), often using oxygen. It is not the same word as “breathing,” though breathing brings the oxygen in."),
    (("force formula",),
     "A common school formula is F = m × a: force equals mass times acceleration. Push harder on the same mass and it speeds up faster."),
    (("density is",),
     "Density is mass per unit volume — how tightly matter is packed. A steel cube sinks; a same-size foam cube floats because foam is less dense."),
    (("refraction is",),
     "Refraction is light bending when it enters a new medium, like air to water. A straw in a glass looks bent because of refraction."),
    (("reflection is",),
     "Reflection is light bouncing off a surface. Smooth mirrors reflect a clear image; rough walls scatter the light."),
    (("carnivores mainly eat",),
     "Carnivores eat other animals (meat). Lions, hawks, and sharks are carnivores; cows are herbivores."),
    (("herbivore",),
     "Herbivores eat plants. Their teeth and guts are built for leaves, grass, or fruit, not hunting."),
    (("omnivore",),
     "Omnivores eat both plants and animals. Bears, raccoons, and humans are omnivores."),
    (("what do magnets stick",),
     "Magnets stick to iron and some other metals because of their magnetic field — an invisible push-and-pull around the magnet."),
]

SCIENCE_A = [
    (("oxygen",),
     "Oxygen is the gas in air that animals need for their cells to release energy. Plants release extra oxygen during photosynthesis."),
    (("gravity",),
     "Gravity is the force that pulls objects toward Earth’s center. It also keeps the moon orbiting Earth and Earth orbiting the sun."),
    (("photosynthesis",),
     "Photosynthesis is how green plants use sunlight to make sugar and give off oxygen. Almost all food energy on Earth starts there."),
    (("evaporation",),
     "Evaporation is liquid becoming gas. The sun evaporates ocean water; that vapor later falls as rain somewhere else."),
    (("condensation",),
     "Condensation is gas becoming liquid. Clouds form when water vapor cools and condenses around tiny bits of dust."),
    (("solid, liquid, gas",),
     "Solid, liquid, and gas are states of matter. The same water can be ice, drink, or steam depending on temperature."),
    (("the sun",),
     "The sun is a star that supplies Earth with light and heat. Planets orbit it because of its gravity."),
    (("winter",),
     "Winter is usually the coldest season where you live because sunlight hits at a lower angle and days are shorter."),
]


# ---------------------------------------------------------------------------
# Reading
# ---------------------------------------------------------------------------
READING_Q = [
    (("what does", "retell",),
     "To retell is to say the important parts of a story again, in order, in your own words — beginning, middle, and end."),
    (("difference between fiction and realistic fiction",),
     "All fiction is made up. Realistic fiction could happen in real life; fantasy fiction has magic, talking dragons, or other impossibilities."),
    (("realistic fiction",),
     "Realistic fiction is invented but could happen in real life — no magic. Fantasy is invented and could not happen."),
    (("which way do we read english",),
     "English words are read left to right, and pages top to bottom. Other languages, like Arabic, read right to left."),
    (("which comes first when reading a page",),
     "Start at the top left of a page of English words, then move right along the line, then down to the next line."),
    (("difference between letters and words",),
     "Letters are the building blocks (A, B, C). A word is a group of letters that means something — C-A-T is the word cat."),
    (("which book is more likely real",),
     "A book of facts about real farm animals is nonfiction. Talking-animal stories are fiction, even if they feel true."),
    (("what is the plot",),
     "Plot is the chain of events in a story — what happens, in order, because of the characters’ choices and problems."),
    (("an illustrator",),
     "An illustrator creates the pictures. The author writes the words; sometimes one person does both jobs."),
    (("predict means",),
     "Predicting is using clues plus what you know to guess what might happen next. Good readers check whether they were right."),
    (("main idea is",),
     "The main idea is what the text is mostly about — the big point. Details support that point; they are not the whole point."),
    (("what is the main idea",),
     "Ask “what is this mostly about?” That answer is the main idea. Titles and first sentences often hint at it."),
    (("what is inferring",),
     "Inferring means using clues in the text plus what you already know to figure out something the author did not say outright."),
    (("what is an effect in a cause-and-effect",),
     "The effect is what happened as a result. In “Because it rained, the game stopped,” the effect is the game stopped."),
    (("the cause is",),
     "The cause is why something happened. Rain caused the game to stop — rain is the cause."),
    (("what is a nursery rhyme",),
     "A nursery rhyme is a short rhyming poem for young kids, like “Twinkle, Twinkle” or “Jack and Jill.”"),
    (("what is the setting",),
     "Setting is where and when a story happens — a forest at night, a school on Monday, or a spaceship in the future."),
    (("what is reading with expression",),
     "Reading with expression means your voice matches the feelings — not a robot drone. That is part of fluency."),
    (("which book is make-believe",),
     "A talking-dragon story is make-believe (fiction). Real-dragon facts would be nonfiction — and we do not have those."),
    (("how do you hold a book to read the front",),
     "Hold the book right side up with the front cover facing you. The spine is on the left for most English books."),
    (("difference between author and narrator",),
     "The author is the real person who wrote the book. The narrator is the voice telling the story — sometimes a character, sometimes not."),
    (("two common reasons people read",),
     "People read to learn information (nonfiction, news, instructions) and to enjoy stories (novels, poems, comics)."),
    (("nonfiction is",),
     "Nonfiction is writing about real information — science, history, true lives. Fiction is invented, even when it feels real."),
    (("fiction is",),
     "Fiction is made-up storytelling. The characters and events are invented, though they may be based on real life."),
    (("what is a glossary",),
     "A glossary is a mini-dictionary at the back of a book. It defines important words used in that book."),
    (("what is a fable often teach",),
     "A fable is a short story, often with animal characters, that teaches a moral — a lesson about how to act."),
    (("what does a fable often teach",),
     "Fables teach a moral or lesson. Aesop’s “The Tortoise and the Hare” teaches that slow and steady can win."),
    (("what is a moral",),
     "A moral is the lesson a story teaches. Fables often state it at the end; other stories leave you to infer it."),
    (("what is a fact",),
     "A fact can be checked and proven true — “Water freezes at 0°C.” An opinion is what someone thinks or feels."),
    (("what is an opinion",),
     "An opinion is what someone thinks or feels: “Pizza is the best food.” You can agree or disagree; you cannot prove it like a fact."),
    (("which is an opinion",),
     "“Pizza is the best food” is an opinion. “Pizza is a food made with dough” is a fact you can check."),
    (("third-person pov",),
     "Third-person point of view uses he, she, or they. The narrator is outside the story, not an “I” character."),
    (("first-person",),
     "First-person narration uses I or we. The narrator is a character inside the story, so you only get that person’s view."),
    (("point of view",),
     "Point of view is who is telling the story. First person = I; second person = you; third person = he/she/they."),
    (("what is sequence in a story",),
     "Sequence is the order events happen — first, next, then, last. Timelines and words like “after” signal sequence."),
    (("compare/contrast",),
     "Compare/contrast structure shows how things are alike and how they are different. Venn diagrams are built for this."),
    (("cause/effect shows",),
     "Cause/effect structure shows reasons and results. Look for because, so, therefore, and as a result."),
    (("text structure", "cause",),
     "Cause-and-effect text structure explains why things happen and what follows. Science and history writing use it a lot."),
    (("stage directions tell",),
     "Stage directions tell actors how to move or speak. They are usually in italics or parentheses, not said out loud."),
    (("poetry often uses",),
     "Poetry often uses line breaks, rhythm, rhyme, and figurative language. Those tools make meaning in a smaller space than prose."),
    (("strong evidence is",),
     "Strong evidence is relevant (on topic), specific (not vague), and reliable (from a trustworthy source)."),
    (("mood is",),
     "Mood is the feeling the reader gets — creepy, joyful, tense. Authors build mood with setting, word choice, and images."),
    (("tone is",),
     "Tone is the author’s attitude toward the subject — serious, sarcastic, hopeful. Mood is how the reader feels."),
    (("cliffhanger",),
     "A cliffhanger ends a chapter or episode on suspense so you want to keep reading. The hero is left in trouble on purpose."),
    (("paraphrase",),
     "To paraphrase is to restate an idea in your own words. You still give credit; you just do not copy the original sentence."),
    (("flashback",),
     "A flashback jumps back to an earlier time so you learn what happened before the main story."),
    (("bias in a text",),
     "Bias in a text is a slant that unfairly favors one side. Loaded words and missing facts are clues."),
    (("what is fluency",),
     "Fluency is reading smoothly, accurately, and with expression — not racing, and not getting stuck on every word."),
    (("evaluate a source",),
     "Evaluate a source by checking the author, date, evidence, and possible bias. “I found it online” is not enough."),
    (("allusion is",),
     "An allusion is a quick reference to a well-known story, person, or event — saying someone “met their Waterloo” points to Napoleon."),
    (("antagonist is",),
     "The antagonist is the force opposing the protagonist (main character). It can be a villain, nature, society, or the hero’s own fear."),
    (("protagonist",),
     "The protagonist is the main character the story follows. Readers usually root for that person (or animal)."),
    (("claim in argument",),
     "A claim is the writer’s main position in an argument. Reasons and evidence should support that claim."),
    (("plagiarism",),
     "Plagiarism is using someone else’s words or ideas without giving proper credit. Quote, paraphrase, and cite so it is honest."),
    (("symbol is",),
     "A symbol is something that stands for a bigger idea — a dove for peace, a storm for trouble, a flag for a country."),
    (("theme",),
     "Theme is the big idea or message about life that a story explores — not just “what happened,” but “what it means.”"),
    (("conflict",),
     "Conflict is the struggle that drives a story: person vs. person, vs. nature, vs. society, or vs. self."),
    (("climax",),
     "The climax is the turning point — the most intense moment when the main conflict comes to a head."),
    (("resolution",),
     "The resolution is how the story’s problems wrap up after the climax. Loose ends get tied (or sometimes left open)."),
    (("caption",),
     "A caption is the short text under a picture that explains what the image shows."),
    (("heading",),
     "A heading is a title for a section of text. In nonfiction, headings help you scan for the part you need."),
    (("table of contents",),
     "The table of contents lists chapters or sections in order with page numbers so you can jump to a part of the book."),
    (("index",),
     "An index is an alphabetical list of topics in the back of a nonfiction book with page numbers."),
    (("author's purpose",),
     "Authors write to inform (teach), persuade (convince), or entertain (enjoy) — and sometimes more than one at once."),
    (("simile",),
     "A simile compares two things using like or as: “brave as a lion.” A metaphor would say “he is a lion.”"),
    (("metaphor",),
     "A metaphor compares by saying one thing is another: “time is money.” It does not use like or as."),
    (("personification",),
     "Personification gives human traits to nonhuman things: “the wind whispered.” Wind cannot really whisper."),
    (("context clue",),
     "Context clues are hints in nearby words that help you figure out an unknown word without a dictionary."),
    (("prefix",),
     "A prefix is a word part added to the beginning that changes meaning — un- means not, so unhappy means not happy."),
    (("suffix",),
     "A suffix is a word part added to the end — -ful means full of, so hopeful means full of hope."),
    (("what is a character",),
     "Characters are the people or animals who act in a story. The main character is often called the protagonist."),
    (("what is a syllable",),
     "A syllable is a beat in a word. Clap cat (one), clap ti-ger (two), clap el-e-phant (three)."),
    (("what does a fairy tale often have",),
     "Fairy tales often have magic or make-believe — talking animals, wishes, or a “once upon a time” world that could not happen in real life."),
    (("what is a biography",),
     "A biography is a true story of a real person’s life, written by someone else. An autobiography is when that person writes it themselves."),
    (("a biography is",),
     "A biography tells a real person’s life story with facts. It is nonfiction, even when it reads like a story."),
    (("biography is",),
     "Biography = a true account of a person’s life. Look for real names, dates, and events, not invented magic."),
    (("what do we call the person who draws the pictures",),
     "The illustrator draws the pictures. The author writes the words; some people do both jobs."),
    (("illustrator is",),
     "An illustrator is the person who creates the pictures in a book. Pictures can show setting, feelings, and clues the words skip."),
    (("a moral is",),
     "A moral is the lesson a story teaches — what the author wants you to take away about how to act or what matters."),
    (("compare means",),
     "To compare is to find similarities — how two things are alike. Contrast is the partner skill: how they are different."),
    (("contrast means",),
     "To contrast is to find differences. Compare = alike; contrast = different. Venn diagrams show both."),
    (("chronological order is",),
     "Chronological order is time order: first, next, then, last. History and most stories use it so events do not jump around."),
    (("what do pictures in a story help",),
     "Pictures help you understand a story — they show setting, faces, and actions that the words might not spell out."),
    (("text evidence is",),
     "Text evidence is words from the passage that support your answer. If you cannot point to a line, the answer is only a guess."),
    (("fluency is",),
     "Fluency is accurate reading with appropriate speed and expression — smooth enough that meaning comes through, not a race."),
    (("cause is",),
     "A cause is why something happens. The effect is what happens because of it. Rain (cause) can cancel a game (effect)."),
    (("paraphrasing is",),
     "Paraphrasing is restating ideas in your own words. You keep the meaning and still give credit — you just do not copy the sentence."),
    (("hyperbole is",),
     "Hyperbole is extreme exaggeration: “I’ve told you a million times.” It is figurative, not a real count."),
    (("a secondary source is",),
     "A secondary source is created later by someone interpreting events — a textbook or biography written after the fact."),
    (("a primary source is",),
     "A primary source was created at the time by someone involved — a letter, photo, diary, or speech from that day."),
    (("cite the text means",),
     "To cite the text means to use words from the passage (and often a line or page) so a reader can see where your answer came from."),
]

READING_A = [
    (("left to right",),
     "English is written left to right. Starting on the left of each line is a print habit you practice from the first picture books."),
    (("moral or lesson",),
     "A moral is the lesson. Fables and many folktales are built so that lesson is the whole point of the story."),
    (("he / she / they",),
     "He, she, and they are third-person pronouns. If the narrator uses those (not I), the point of view is third person."),
]


# ---------------------------------------------------------------------------
# English / language
# ---------------------------------------------------------------------------
ENGLISH_Q = [
    (("choose the correct article: ___ dog",),
     "Use “a” before a consonant sound: a dog, a book. “The” would mean one specific dog; here we just need the indefinite article."),
    (("choose the correct article: ___ apple",),
     "Use “an” before a vowel sound: an apple, an hour. “An” is the same kind of word as “a” — an indefinite article."),
    (("article before honest",),
     "Say the word: honest starts with a vowel sound (on-est) because h is silent, so the article is “an honest.”"),
    (("what is the first letter of the alphabet",),
     "The English alphabet has 26 letters and starts with A. A is a vowel; the vowels are A, E, I, O, U (and sometimes Y)."),
    (("what letter does", "apple",),
     "Apple starts with A. We write a capital A at the beginning of a sentence or a name."),
    (("they're means",),
     "They’re is a contraction of they are. Their shows belonging; there is a place. The apostrophe marks missing letters."),
    (("___ going to the store. (they are)",),
     "They’re = they are. If you can swap in “they are,” you want they’re, not their or there."),
    (("___ coats are warm. (belonging)",),
     "Their shows possession: their coats = the coats that belong to them."),
    (("their shows",),
     "Their is a possessive pronoun — it means belonging to them. There is a place; they’re means they are."),
    (("there can mean",),
     "There often means a place: “The book is over there.” It can also start a sentence: “There are three cookies.”"),
    (("put it over ___. (place)",),
     "There names a place. Put it over there = put it in that spot."),
    (("which sentence uses “there” correctly",),
     "There points to a place: “The book is over there.” Their would be belonging; they’re would be they are."),
    (("which sentence uses “their” correctly",),
     "Their marks belonging: “Their coats are warm” = the coats belong to them."),
    (("which is correct in “the dog wagged ___ tail”",),
     "Its (no apostrophe) shows belonging: the dog wagged its tail. It’s always means it is or it has."),
    (("which is correct: it's or its in “___ going to rain”",),
     "It’s = it is. “It’s going to rain” = “It is going to rain.” Its without an apostrophe would mean belonging to it."),
    (("which is correct: your or you’re in “___ invited”",),
     "You’re = you are, so “You’re invited” is correct. Your would mean belonging to you (your backpack)."),
    (("which is correct in “is this ___ backpack?”",),
     "Your shows belonging: Is this your backpack? You’re would mean you are, which does not fit."),
    (("also / as well",),
     "Too can mean “also.” To is a preposition or infinitive (to run); two is the number 2."),
    (("number word for 2",),
     "The number 2 is spelled two. Too means also or very; to is the other common little word."),
    (("comparative of tall",),
     "Taller is the comparative (comparing two). Tallest is the superlative (the most in a group). Short adjectives often add -er / -est."),
    (("superlative of tall",),
     "Tallest means the most tall in a group of three or more. Use -est (or most) for the superlative."),
    (("superlative: the ___ runner",),
     "Fastest is the superlative of fast — the one who outruns everyone else on the team."),
    (("comparative: this book is ___",),
     "Longer compares two things: this book vs. that one. Use -er or more, not both (not “more longer”)."),
    (("complex sentence",),
     "A complex sentence has an independent clause plus a dependent clause: “Because it rained, we stayed in.” The because-part cannot stand alone."),
    (("a complex sentence has",),
     "A complex sentence has an independent clause plus a dependent clause: “Because it rained, we stayed in.”"),
    (("clause vs phrase: a clause has",),
     "A clause has a subject and a verb. A phrase does not have both. “When she smiled” is a clause; “in the morning” is a phrase."),
    (("which sentence contains a dependent clause",),
     "“Because it rained, practice was canceled.” Because it rained cannot stand alone — that is a dependent clause."),
    (("which sentence uses an adverb clause",),
     "“We left when the lights dimmed.” The when-clause tells when and has its own subject and verb."),
    (("which sentence uses an adjective clause",),
     "“The book that I borrowed is overdue.” That I borrowed describes the book — an adjective clause."),
    (("which sentence is conditional",),
     "A conditional often uses if: “If you practice daily, your writing will improve.” One part depends on the other."),
    (("which sentence is written in the past tense",),
     "Past tense tells what already happened: “We walked home.” Many regular verbs add -ed."),
    (("they ___ soccer. (present)",),
     "With they, the present-tense verb is play (no -s). He/she/it takes plays."),
    (("she ___ soccer. (present)",),
     "With she, add -s in the simple present: she plays. That subject-verb agreement is a core English rule."),
    (("the dog ___ barking",),
     "One dog = is barking. Use is with a singular subject in the present progressive."),
    (("dogs ___ barking",),
     "More than one dog = are barking. Plural subjects take are, not is."),
    (("which word rhymes with “cat”",),
     "Hat rhymes with cat — they share the -at sound. Rhymes match ending sounds, not just ending letters."),
    (("which word rhymes with “bee”",),
     "Tree rhymes with bee: both end with the long-e sound. Rhyme is about sound, not spelling (see also key, me)."),
    (("which word starts like “sun”",),
     "Sand starts with the same /s/ sound as sun. Beginning sounds (onsets) are an early phonics skill."),
    (("which word has the same beginning sound as “mouse”",),
     "Moon and mouse both start with the /m/ sound. Matching first sounds helps with reading and spelling."),
    (("which word ends with the same sound as",),
     "Words that end with the same sound share that ending (the coda). Duck and truck both end with the /k/ sound spelled ck."),
    (("which word ends with the same sound as “duck”",),
     "Truck and duck both end with the /k/ sound (spelled ck). Ending sounds are called codas."),
    (("indirect object",),
     "The indirect object is who receives the direct object. In “Sam gave Mia a gift,” gift is what was given; Mia is who got it."),
    (("what is syntax",),
     "Syntax is the way words and phrases are arranged in sentences. Change the order and you change the meaning or the grammar."),
    (("which is a run-on sentence",),
     "A run-on jams two complete sentences together without a period, semicolon, or conjunction. “I finished my essay I submitted it” needs a stop."),
    (("a run-on is",),
     "A run-on is two sentences joined incorrectly. Fix it with a period, a semicolon, or a comma plus and/but/so."),
    (("identify the appositive",),
     "An appositive is a noun phrase that renames another noun. In “My neighbor, a firefighter,” a firefighter renames neighbor."),
    (("appositive example",),
     "An appositive is a noun phrase renaming another noun, often set off with commas: my brother, a dentist."),
    (("identify the sentence type", "stunning",),
     "“What a stunning view!” is exclamatory — it shows strong feeling and ends with an exclamation point."),
    (("identify the sentence type", "close the door",),
     "“Close the door.” is imperative — it gives a command. The subject you is understood."),
    (("correlative conjunction",),
     "Correlative conjunctions come in pairs: either/or, neither/nor, both/and. Both parts of the pair have to be there."),
    (("correctly punctuated compound sentence",),
     "A compound sentence joins two complete thoughts with a comma + and/but/or (or a semicolon): I wanted to hike, but the trail was closed."),
    (("clear antecedent",),
     "An antecedent is the noun a pronoun refers to. “When Maya met Priya, Maya smiled” keeps the who clear — she would be fuzzy."),
    (("which is a sentence fragment",),
     "A fragment is not a complete sentence. “After the final buzzer” has no independent clause — it leaves you waiting."),
    (("which is a fragment",),
     "“After the rain.” is a fragment: a leftover phrase, not a full thought with a subject and verb."),
    (("a fragment is",),
     "A fragment is an incomplete sentence — missing a subject, a verb, or a complete thought. It cannot stand alone."),
    (("pronoun agreement for", "each",),
     "Each is singular, so traditional formal English uses his or her: Each student turned in his or her project. (Many writers now use they.)"),
    (("identify the direct object",),
     "The direct object receives the action. “Jada wrote a poem” — wrote what? A poem. That is the direct object."),
    (("which choice is an infinitive phrase",),
     "An infinitive is to + verb. “To finish the outline” is an infinitive phrase — it names an action as a thing."),
    (("correct subject-verb agreement",),
     "The verb agrees with the real subject, not the nearest noun. “The list of winners is…” — list is singular, so is."),
    (("strong paraphrase practice",),
     "A strong paraphrase restates the idea in your own words and still credits the source. Copying the sentence is quoting, not paraphrasing."),
    (("best integrates evidence",),
     "Integrated evidence names the source and weaves the fact into your sentence: “According to the study, students who sleep eight hours…”"),
    (("choose the sentence with a dangling modifier",),
     "“Running to class, the bell rang” is dangling — it sounds like the bell was running. The runner should be the subject."),
    (("restrictive clause",),
     "A restrictive clause tells which one and takes no commas: Students who study regularly improve. Those commas would change the meaning."),
    (("central idea in nonfiction",),
     "The central idea is the most important point a nonfiction text develops. Details and examples all support that point."),
    (("story's beginning often called",),
     "A story’s beginning is often called the beginning or start (sometimes the exposition). It introduces characters and setting."),
    (("the subject is",),
     "The subject is who or what the sentence is about. In “The dogs bark,” dogs is the subject."),
    (("declarative sentence",),
     "A declarative sentence states something and ends with a period: “The sun is bright.” It is not a question or a command."),
    (("pick the correct sentence",),
     "A correct sentence has a subject, a verb, and a complete thought, and it starts with a capital: “She is my friend.”"),
    (("which is correct in", "wagged",),
     "Its (no apostrophe) shows belonging: the dog wagged its tail. It’s always means it is or it has."),
    (("which word correctly completes: i can",),
     "Throw is the action that fits: I can throw the ball. Can is a helping verb; throw is the main action."),
    (("complete: the bird flew",),
     "Over is a preposition of place: the bird flew over the tree — above it and across."),
    (("which word best completes: the cat",),
     "Sat is the past tense of sit. The cat sat on the mat is a classic short-vowel sentence."),
    (("put it over",),
     "There names a place: put it over there. Their = belonging; they’re = they are."),
    (("coats are warm. (belonging)",),
     "Their shows belonging: their coats = the coats that belong to them."),
    (("going to the store. (they are)",),
     "They’re is they are. If you can swap in they are, you want they’re."),
    (("superlative: the", "runner",),
     "Fastest is the superlative of fast — the one who outruns everyone else. Superlative = the most in a group."),
    (("subject-verb: the dogs",),
     "Dogs is plural, so the verb is are: The dogs are barking. A single dog is barking."),
    (("subject-verb: the dog",),
     "Dog is singular, so the verb is is: The dog is barking. Plural dogs are barking."),
    (("which word correctly completes",),
     "The missing word is the verb that names the action. Match the tense and the subject."),

    (("which word has one syllable",),
     "Fish has one syllable — one beat. Clap it: fish. Elephant has three: el-e-phant."),
    (("which word has three syllables",),
     "Elephant has three syllables: EL-e-phant. Clap once for each beat to count syllables."),
    (("how many letters are in the word “dog”",),
     "Dog has three letters: D, O, G. Letters are not the same as sounds, but here each letter makes one sound."),
    (("pick the word that means “more than one” dog",),
     "Dogs is the plural of dog. Most English nouns add -s to mean more than one."),
    (("which word is a feeling word",),
     "Happy names a feeling. Feeling words are often adjectives: sad, angry, excited, proud."),
    (("which word correctly completes: i can ___ the ball",),
     "Throw is the action verb that fits: I can throw the ball. Can is a helping verb; throw is the main action."),
    (("which word best completes: the cat ___ on the mat",),
     "Sat is the past tense of sit. The cat sat on the mat is a classic short-a sentence."),
    (("complete: the bird flew ___ the tree",),
     "Over is a preposition showing position: the bird flew over the tree (above it and across)."),
    (("which sentence needs a capital letter at the start",),
     "Sentences start with a capital letter. “we play outside.” should be “We play outside.”"),
    (("which should be capitalized",),
     "Monday is a proper noun — a specific day name — so it is capitalized. Common nouns like day are not."),
    (("which sentence uses capital letters correctly",),
     "Names of people and places are capitalized: Mia, Texas. Ordinary words in the middle of a sentence are not."),
    (("choose correct capitalization",),
     "Capitalize the first word of a sentence and proper nouns (Grand Canyon, Arizona). Do not randomly capitalize other words."),
    (("statement ends with",),
     "A statement (declarative sentence) ends with a period. Questions end with ? and strong feelings often with !"),
    (("a question ends with",),
     "A question ends with a question mark: ?  “Where is my hat?” is an interrogative sentence."),
    (("question ends with",),
     "Put a question mark at the end of a question. A period would turn it into a statement by mistake."),
    (("which sentence is a question",),
     "“Where is my hat?” asks something, so it is a question (interrogative) and needs a question mark."),
    (("which sentence is interrogative",),
     "Interrogative means it asks a question: “When does the lab start?” Look for a question word or a flipped helping verb."),
    (("which sentence is declarative",),
     "A declarative sentence states something and ends with a period: “The lab starts at noon.”"),
    (("which sentence is an exclamation",),
     "An exclamation shows strong feeling and often ends with ! — “What a great day!”"),
    (("which sentence is correct",),
     "“We went to the park.” is a complete past-tense sentence: subject we + verb went + a full thought."),
    (("which sentence uses “i” correctly",),
     "Use I as a subject: “I like apples.” Use me as an object: “She called me.”"),
    (("a metaphor",),
     "A metaphor compares by saying one thing is another: “The classroom was a zoo.” It does not use like or as."),
    (("a simile",),
     "A simile compares using like or as: “busy as a bee.” Both simile and metaphor are figurative language."),
    (("personification",),
     "Personification gives human qualities to nonhuman things: “The alarm clock screamed.” Clocks do not really scream."),
    (("hyperbole is",),
     "Hyperbole is extreme exaggeration for effect: “I’ve told you a million times.” Nobody counted to a million."),
    (("direct object in",),
     "The direct object receives the action. In “Mia kicked the ball,” ball is what got kicked."),
    (("direct object: maya kicked the ball",),
     "Ask “kicked what?” The answer, ball, is the direct object."),
    (("possessive example",),
     "An apostrophe + s shows belonging: the dog’s bone = the bone that belongs to the dog."),
    (("correct possession",),
     "The girl’s bike is red uses ’s to show the bike belongs to the girl. Girls (no apostrophe) would just be plural."),
    (("avoids double negative",),
     "English usually uses one negative: “I don’t have any pencils,” not “I don’t have no pencils.” Two negatives can flip the meaning."),
    (("which sentence avoids a double negative",),
     "“I don’t have any questions” has one negative (don’t). “Don’t have no” is a double negative."),
    (("supporting details",),
     "Supporting details explain or prove the main idea. A paragraph’s topic sentence states the idea; details back it up."),
    (("parallel structure means",),
     "Parallel structure means the same pattern in a list: hiking, swimming, and biking (all -ing), not hiking, to swim, and bikes."),
    (("which sentence uses parallel structure",),
     "Matching forms in a series is parallel structure. Readers trip when the pattern suddenly changes."),
    (("which sentence uses perfect parallel structure",),
     "Stretch, sprint, and cool down are all verb forms in the same pattern — that is parallel structure."),
    (("thesis statement is",),
     "A thesis is the main claim of an essay — one clear sentence that says what you will prove or explain."),
    (("choose the best thesis statement",),
     "A strong thesis takes a clear position and hints at why: later start times because teens need more sleep to learn."),
    (("plagiarism is",),
     "Plagiarism is using others’ words or ideas without credit. Always quote or paraphrase and name the source."),
    (("what is the best definition of plagiarism",),
     "If you use someone else’s words or ideas, you must give credit. Skipping that credit is plagiarism."),
    (("connotation is",),
     "Connotation is the emotional extra a word carries. Slim and scrawny can describe the same body; one feels kinder."),
    (("what is connotation",),
     "Connotation is the feeling attached to a word, beyond the dictionary meaning. Home feels warmer than house."),
    (("denotation is",),
     "Denotation is the dictionary meaning — the literal definition, without extra emotion."),
    (("formal tone example",),
     "Formal tone sounds polite and careful: “Please submit your homework.” Informal would be “Hey, turn that in.”"),
    (("which sentence is most formal",),
     "Formal writing avoids slang and extra casual words. “Students should revise their drafts carefully” is school-formal."),
    (("most formal sentence",),
     "Formal tone sounds polite and careful: “Please submit your homework tomorrow.” Casual talk uses slang or shortcuts."),
    (("main function of a conclusion",),
     "A conclusion paragraph pulls the essay’s ideas together and leaves a final insight. It should not dump a brand-new argument."),
    (("conclusion paragraph",),
     "The conclusion synthesizes what you already argued and leaves the reader with a last insight — a closing, not a new beginning."),
    (("which sentence uses a comma with a city and state",),
     "In U.S. style, put a comma between city and state and usually another after the state: Austin, Texas, last year."),
    (("paraphrase means",),
     "Paraphrase = restate in your own words. You still cite the source; you just do not copy the original phrasing."),
    (("colon often introduces",),
     "A colon often introduces a list or an explanation: Bring these: pencils, paper, and glue."),
    (("which sentence uses a colon correctly",),
     "Use a colon after a complete sentence that sets up a list: “Bring these items: a pencil, a notebook, and a ruler.”"),
    (("dangling modifier problem",),
     "A dangling modifier does not clearly attach to the right word. “Running to class, the bell rang” makes the bell sound like it was running."),
    (("correct modifier placement",),
     "Put the modifier next to what it describes: “Running quickly, the athlete won.” The athlete was running, not the race."),
    (("semicolon can join",),
     "A semicolon can join two closely related independent clauses: The storm passed; the sky cleared."),
    (("which sentence uses a semicolon correctly",),
     "Each side of a semicolon should be able to stand as a sentence. “The storm passed; the sky cleared quickly.”"),
    (("which sentence uses a semicolon and a conjunctive adverb",),
     "Pattern: sentence; however, sentence. “The plan looked solid; however, we still tested it.”"),
    (("which sentence uses “whom” correctly",),
     "Whom is an object: “To whom should I send the form?” If you could swap in him/her/them, whom is the traditional choice."),
    (("which sentence uses “who” correctly",),
     "Who is a subject: “The student who won is in sixth grade.” If you could swap in he/she/they, use who."),
    (("which sentence is written in passive voice",),
     "Passive voice puts the receiver first: “The announcement was made by the principal.” Active: “The principal made the announcement.”"),
    (("which sentence is written in active voice",),
     "Active voice puts the doer first: “The students solved the puzzle.” It is usually clearer and shorter."),
    (("which sentence correctly uses italics/quotes for a short story",),
     "Short stories and poems take quotation marks: “The Lottery.” Full books and movies are usually italicized."),
    (("which sentence correctly uses an ellipsis",),
     "An ellipsis (…) shows omitted words or a trailing-off pause. In school quotes it means “some words left out.”"),
    (("which sentence shows correct comparative form",),
     "Longer adjectives often use more: more interesting, not interestinger. Short ones use -er: taller."),
    (("which sentence shows correct superlative form",),
     "Long adjectives use most: the most challenging. Short ones use -est: tallest. Do not stack most + -est."),
    (("which sentence correctly uses the subjunctive",),
     "A common school subjunctive is “I wish I were…” (not was) for something not true right now."),
    (("choose the best transition to add an example",),
     "For instance and for example introduce an example. They tell the reader a specific case is coming."),
    (("choose the best transition to show cause/effect",),
     "Therefore, so, and as a result show cause and effect — this happened, therefore that followed."),
    (("which is the best revision for clarity",),
     "Clear sentences put the reason up front when it helps: “Because the instructions were unclear, several students restarted.”"),
    (("which choice best revises wordiness",),
     "Cut extra words. “Because rain delayed the game, we waited inside” says the same thing in fewer words."),
    (("which sentence uses a comma after an introductory phrase",),
     "After a long opener, use a comma: “After the assembly, we returned to class.” The comma marks where the main sentence starts."),
    (("which sentence uses a hyphen correctly",),
     "Hyphenate compound numbers from twenty-one to ninety-nine: twenty-one volunteers."),
    (("which sentence uses the past perfect correctly",),
     "Past perfect (had + past participle) shows the earlier of two past actions: she had finished before dinner."),
    (("which sentence shows ironic understatement",),
     "Understatement downplays something on purpose. Calling a flood “a bit damp” is irony — the words are far too small."),
    (("what is jargon",),
     "Jargon is specialized language of a field — “photosynthesis” in science, “dribble” in basketball. Fine with experts; confusing without a definition."),
    (("which is alphabetical order",),
     "Alphabetical order follows the alphabet: ant, bee, cat. Compare the first letter; if they match, use the next letter."),
    (("best combination: i wanted to play. it was raining",),
     "But shows contrast: I wanted to play, but it was raining. And would just add; but says the second idea blocks the first."),
    (("combine with “and”",),
     "And joins similar ideas: I like cats and dogs. You can often drop a repeated subject to make one smoother sentence."),
    (("which sentence uses a comma with a city",),
     "Write city, state, and usually another comma after the state when the sentence continues: Austin, Texas, last year."),
    (("choose the best describing sentence",),
     "A describing sentence uses adjectives (small) so the reader can picture the thing: The small dog barked."),
    (("a verb is",),
     "A verb shows an action or a state of being — run, jump, think, is, were. Every complete sentence needs a verb."),
    (("synonym for happy",),
     "Glad is a synonym of happy — a word with a similar meaning. Antonyms are opposites, like happy and sad."),
    (("which word is opposite of “big”",),
     "Small is the opposite (antonym) of big. Antonyms sit at opposite ends of a meaning scale."),
    (("which is a pronoun",),
     "They is a pronoun — it stands in for a noun so you do not repeat names. Other pronouns: I, you, he, she, it, we."),
    (("choose the pronoun: ___ is my sister",),
     "She is a subject pronoun. Use she for the person doing the action or being described: She is my sister."),
    (("what is the purpose of a transition word like “however”",),
     "However shows contrast between ideas: this is true; however, that is also true. Transitions glue sentences together."),
    (("evidence should be",),
     "Evidence should be relevant and specific — facts, quotes, or examples that actually support the claim, not a random detail."),
    (("an adverb often",),
     "An adverb often describes a verb (ran quickly), an adjective (very tall), or another adverb (too slowly). Many end in -ly."),
    (("i can ___ the ball",),
     "Throw is the present-tense verb: I can throw the ball. Throwed is not a word; the past tense is threw."),
    (("put it over ___",),
     "There names a place: put it over there. Their shows belonging; they’re means they are."),
    (("___ coats are warm",),
     "Their shows belonging — their coats. There is a place; they’re means they are."),
    (("___ going to the store",),
     "They’re is they + are. Their shows belonging; there is a place."),
    (("the cat ___ on the mat",),
     "Sat is the past tense of sit. The cat sat on the mat. Sit is present; sitted is not a word."),
    (("the bird flew ___ the tree",),
     "Over is a preposition that tells where: the bird flew over the tree. It names a path above something."),
    (("they ___ soccer",),
     "With they, use the base verb play: they play soccer. Plays is for he/she/it."),
    (("she ___ soccer",),
     "With she, add -s: she plays soccer. Play is for I/you/we/they."),
    (("superlative: the ___ runner",),
     "Superlative compares three or more: the fastest runner on the team. Fast is the base; faster compares two."),
    (("this book is ___ than",),
     "Comparative compares two things: this book is longer than that one. Do not stack more + -er."),
    (("your or you’re",),
     "You’re is you + are: you’re invited. Your shows belonging: your backpack."),
    (("is this ___ backpack",),
     "Your shows belonging: is this your backpack? You’re means you are."),
]

ENGLISH_A = [
    (("a",),
     "“A” is the indefinite article before a consonant sound — a dog, a unicorn (yoo-sound). It means one, not a specific one."),
    (("an",),
     "“An” is the indefinite article before a vowel sound — an apple, an hour. Use it so the words are easier to say."),
    (("the",),
     "“The” is the definite article. It points to a specific noun the reader already knows: the dog (that one), not just any dog."),
    (("they are",),
     "They’re is they + are smashed together. The apostrophe takes the place of the missing letter a."),
    (("hat",),
     "Hat rhymes with cat. Words rhyme when their ending sounds match, which is why poets line them up."),
]


# ---------------------------------------------------------------------------
# Math
# ---------------------------------------------------------------------------
# Do not treat the slash in 1/2 as an operator. Fractions are handled first.
ARITH_RE = re.compile(
    r"What is\s+(?P<a>-?\d+)(?!/)\s*(?P<op>[+\-−×*÷xX])\s*(?P<b>-?\d+)(?!/)\s*\??",
    re.I,
)
FRAC_DIV_RE = re.compile(
    r"What is\s+(\d+)/(\d+)\s*÷\s*(\d+)/(\d+)",
    re.I,
)
FRAC_SUB_RE = re.compile(
    r"What is\s+(\d+)/(\d+)\s*[−\-]\s*(\d+)/(\d+)",
    re.I,
)
BEFORE_RE = re.compile(r"What number comes before\s+(-?\d+)", re.I)
AFTER_RE = re.compile(r"What number comes after\s+(-?\d+)", re.I)
RATIO_RE = re.compile(r"ratio\s+(\d+)\s*:\s*(\d+)\s+in simplest", re.I)
PERCENT_OF_RE = re.compile(r"What is\s+(\d+(?:\.\d+)?)%\s+of\s+(\d+(?:\.\d+)?)", re.I)
IS_WHAT_PERCENT_RE = re.compile(r"(\d+(?:\.\d+)?)\s+is what percent of\s+(\d+(?:\.\d+)?)", re.I)
FRAC_TO_PCT_RE = re.compile(r"What is\s+(\d+)/(\d+)\s+as a percent", re.I)
DEC_TO_PCT_RE = re.compile(r"What is\s+(0\.\d+)\s+as a percent", re.I)
POWER_RE = re.compile(r"value of\s+(\d+)\s*[³3]|(\d+)\s*\^\s*3|(\d+)\s+cubed", re.I)
EVAL_RE = re.compile(r"Evaluate\s+2\(x\s*[-−]\s*1\)\s+when\s+x\s*=\s*(\d+)", re.I)
SIMP_LIKE_RE = re.compile(r"Simplify\s+(\d+)x\s*\+\s*(\d+)x", re.I)
Y_COORD_RE = re.compile(r"point\s+\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\).*y-coordinate", re.I)
FRAC_ADD_RE = re.compile(r"Add the fractions\s+(\d+)/(\d+)\s+and\s+(\d+)/(\d+)", re.I)
FRAC_MUL_RE = re.compile(r"What is\s+(\d+)/(\d+)\s*[×x]\s*(\d+)/(\d+)", re.I)
INT_ADD_RE = re.compile(r"Add the integers\s+(-?\d+)\s+and\s+(-?\d+)", re.I)
UNIT_RATE_RE = re.compile(r"(\d+)\s+\w+ in\s+(\d+)\s+minutes", re.I)
DISCOUNT_RE = re.compile(r"discounts a \$?(\d+(?:\.\d+)?)\s+item by\s+(\d+)%", re.I)
HOURS_DAY_RE = re.compile(r"How many hours in 1 day", re.I)
MIN_HOUR_RE = re.compile(r"How many minutes in 1 hour", re.I)
HUNDREDS_RE = re.compile(r"How many hundreds in\s+(\d+)", re.I)
EQUAL_RE = re.compile(r"Which is true about\s+(\d+)\s+and\s+(\d+)", re.I)
BIGGER_RE = re.compile(
    r"Which is (bigger|larger|smaller|greater|less):\s*(-?\d+)\s+or\s*(-?\d+)",
    re.I,
)
SIDES_RE = re.compile(r"How many sides does a (\w+) have", re.I)
CORNERS_RE = re.compile(r"Which shape has (\d+) corners", re.I)


def _gcd(a: int, b: int) -> int:
    a, b = abs(a), abs(b)
    while b:
        a, b = b, a % b
    return a or 1


def math_fact(question: str, correct: str) -> str | None:
    q = (question or "").replace("−", "-").replace("–", "-").replace("×", "×")
    q = q.replace("²", "^2").replace("³", "^3")
    c = str(correct).strip()
    ql = q.lower()

    m = re.search(r"What is\s+(-?\d+)\s*\^\s*2\b", q)
    if m and c:
        base = int(m.group(1))
        return f"{base}² means {base} × {base} = {c}. An exponent of 2 is a square: the base used as a factor twice."
    m = re.search(r"What is\s+(-?\d+)\s*\^\s*3\b", q)
    if m and c:
        base = int(m.group(1))
        return f"{base}³ means {base} × {base} × {base} = {c}. An exponent of 3 is a cube: the base used as a factor three times."

    m = FRAC_DIV_RE.search(q)
    if m:
        a, b, c1, d = map(int, m.groups())
        return (
            f"{a}/{b} ÷ {c1}/{d} = {c}. Keep-change-flip: multiply {a}/{b} by the reciprocal {d}/{c1}. "
            f"Division asks how many groups of {c1}/{d} fit into {a}/{b}."
        )
    m = FRAC_SUB_RE.search(q)
    if m:
        a, b, c1, d = map(int, m.groups())
        return (
            f"{a}/{b} − {c1}/{d} = {c}. Find a common denominator, rewrite both fractions, then subtract the numerators."
        )
    m = FRAC_ADD_RE.search(q)
    if m:
        a, b, c1, d = map(int, m.groups())
        return (
            f"{a}/{b} + {c1}/{d} = {c}. Find a common denominator, rewrite both fractions, then add the numerators. "
            f"Never add the denominators."
        )
    m = FRAC_MUL_RE.search(q)
    if m:
        a, b, c1, d = map(int, m.groups())
        return f"Multiply fractions straight across: numerators {a}×{c1} and denominators {b}×{d}, then simplify to {c}."

    m = ARITH_RE.search(q)
    if m:
        a, op, b = int(m.group("a")), m.group("op"), int(m.group("b"))
        if op == "+":
            if a < 0 or b < 0:
                return f"{a} + ({b}) = {c}. Adding a negative number is the same as subtracting its absolute value."
            if b == 0 or a == 0:
                return f"{a} + {b} = {c}. Adding zero does not change a number — it is the identity for addition."
            if a == b:
                return f"{a} + {b} = {c}. A double is two of the same number added together."
            if b == 10 or a == 10:
                return f"{a} + {b} = {c}. Adding 10 increases the tens digit by 1 and leaves the ones digit the same."
            return f"{a} + {b} = {c}. Addition puts two amounts together: start at {a} and count on {abs(b)} more."
        if op in ("-", "−"):
            if b == 0:
                return f"{a} − 0 = {c}. Subtracting zero leaves the number unchanged."
            return f"{a} − {b} = {c}. Subtraction takes away: start with {a} and remove {b}."
        if op in ("×", "*", "x", "X"):
            if a < 0 or b < 0:
                sign = "negative" if (a < 0) ^ (b < 0) else "positive"
                return (
                    f"{a} × {b} = {c}. A negative times a positive is negative; two negatives make a positive. "
                    f"Here the product is {sign}."
                )
            if a == 1 or b == 1:
                return f"{a} × {b} = {c}. Multiplying by 1 leaves a number the same — 1 is the identity for multiplication."
            if a == 0 or b == 0:
                return f"{a} × {b} = {c}. Multiplying by zero always gives zero."
            if a == 10 or b == 10:
                return f"{a} × {b} = {c}. Multiplying by 10 tacks on a zero (for whole numbers): it shifts every digit one place left."
            return f"{a} × {b} = {c}. Multiplication is repeated addition: {a} groups of {b} (or {b} groups of {a})."
        if op in ("÷", "/"):
            if a < 0 or b < 0:
                return f"{a} ÷ {b} = {c}. Division with one negative gives a negative quotient; two negatives would be positive."
            if b == 1:
                return f"{a} ÷ 1 = {c}. Dividing by 1 leaves the number unchanged."
            return f"{a} ÷ {b} = {c}. Division asks how many groups of {b} fit into {a} — here exactly {c} times."

    m = BEFORE_RE.search(q)
    if m:
        n = int(m.group(1))
        return f"Numbers go in order on a number line. The number before {n} is {n - 1}, which is 1 less than {n}."
    m = AFTER_RE.search(q)
    if m:
        n = int(m.group(1))
        return f"When you count up by 1, the next number after {n} is {n + 1}. Each step to the right on a number line adds 1."

    m = RATIO_RE.search(q)
    if m:
        a, b = int(m.group(1)), int(m.group(2))
        g = _gcd(a, b)
        if g == 1:
            return (
                f"{a}:{b} is already in simplest form because {a} and {b} share no common factor except 1. "
                f"You only divide a ratio when both parts have a common factor."
            )
        return (
            f"To simplify {a}:{b}, divide both parts by their greatest common factor, {g}. "
            f"{a}÷{g} = {a // g} and {b}÷{g} = {b // g}, so the ratio is {c}."
        )

    m = PERCENT_OF_RE.search(q)
    if m:
        p, n = float(m.group(1)), float(m.group(2))
        return (
            f"{p:g}% means {p:g}/100. Multiply: ({p:g}/100) × {n:g} = {c}. "
            f"Percent of a number = (percent ÷ 100) × the number."
        )
    m = IS_WHAT_PERCENT_RE.search(q)
    if m:
        part, whole = float(m.group(1)), float(m.group(2))
        return (
            f"“What percent” means part ÷ whole × 100. "
            f"{part:g} ÷ {whole:g} = {part / whole:g}, and that decimal × 100 = {c}."
        )
    m = FRAC_TO_PCT_RE.search(q)
    if m:
        num, den = int(m.group(1)), int(m.group(2))
        return f"A fraction becomes a percent by dividing, then multiplying by 100: {num}÷{den} = {num / den:g}, × 100 = {c}."
    m = DEC_TO_PCT_RE.search(q)
    if m:
        d = m.group(1)
        return f"Move the decimal point two places to the right (× 100) to turn a decimal into a percent: {d} = {c}."

    m = EVAL_RE.search(q)
    if m:
        x = int(m.group(1))
        return f"Substitute x = {x}: 2({x} − 1) = 2({x - 1}) = {c}. Parentheses first, then multiply."
    m = SIMP_LIKE_RE.search(q)
    if m:
        a, b = int(m.group(1)), int(m.group(2))
        return f"{a}x + {b}x = {a + b}x. Like terms have the same variable; add the coefficients and keep the x."
    m = Y_COORD_RE.search(q)
    if m:
        x, y = m.group(1), m.group(2)
        return f"In an ordered pair (x, y), the first number is x and the second is y. In ({x}, {y}), the y-coordinate is {y}."
    if "2³" in q or "2^3" in q.lower() or "value of 2" in ql and "3" in q:
        if c in {"8", "8.0"}:
            return "2³ means 2 × 2 × 2 = 8. An exponent tells how many times to use the base as a factor."

    m = INT_ADD_RE.search(q)
    if m:
        a, b = int(m.group(1)), int(m.group(2))
        return f"{a} + ({b}) = {c}. On a number line, start at {a} and move {abs(b)} {'left' if b < 0 else 'right'}."

    m = DISCOUNT_RE.search(q)
    if m:
        price, pct = float(m.group(1)), float(m.group(2))
        return f"A {pct:g}% discount is {pct:g}/100 of the price: ({pct:g}/100) × {price:g} = {c}. That is the amount off, not the sale price."

    m = UNIT_RATE_RE.search(q)
    if m and "per minute" in ql:
        parts, mins = int(m.group(1)), int(m.group(2))
        return f"Unit rate = total ÷ time. {parts} parts in {mins} minutes is {parts}÷{mins} = {c} parts per minute."

    if HOURS_DAY_RE.search(q):
        return "A day is 24 hours — one full spin of Earth. Clocks count 12 hours twice (a.m. and p.m.) to make those 24."
    if MIN_HOUR_RE.search(q):
        return "One hour is 60 minutes. That 60 comes from old number systems that liked counting by 60."
    m = HUNDREDS_RE.search(q)
    if m:
        n = int(m.group(1))
        return f"{n} is {n // 100} hundreds because each hundred is 100. {c} × 100 = {n}."
    m = EQUAL_RE.search(q)
    if m:
        a, b = m.group(1), m.group(2)
        return f"{a} and {b} are the same amount, so they are equal. The equal sign = means “is the same as.”"
    m = BIGGER_RE.search(q)
    if m:
        kind, a, b = m.group(1).lower(), int(m.group(2)), int(m.group(3))
        if kind in ("bigger", "larger", "greater"):
            return f"{c} is farther to the right on the number line than the other number, so it is greater."
        return f"{c} is farther to the left on the number line, so it is smaller."
    m = SIDES_RE.search(q)
    if m:
        shape = m.group(1).lower()
        if shape == "triangle":
            return "A triangle has 3 sides and 3 corners. The prefix tri- means three (tricycle, triceratops)."
        if shape == "circle":
            return "A circle is a round curve — it has 0 straight sides and 0 corners. Every point on it is the same distance from the center."
        if shape == "square":
            return "A square has 4 equal sides and 4 right-angle corners."
        if shape == "rectangle":
            return "A rectangle has 4 sides and 4 right angles. Opposite sides are equal."
        return f"Count the straight edges of a {shape}: that count is {c}."
    m = CORNERS_RE.search(q)
    if m:
        return f"A triangle has 3 corners (vertices) and 3 sides. If a shape has {m.group(1)} corners, look for the matching name — here, {c}."
    if "looks most like a ball" in ql:
        return "A circle is the flat shape of a ball. A sphere is the 3-D ball itself; a circle is the round face you draw on paper."
    if "how many sides does a triangle" in ql:
        return "A triangle has 3 sides. Tri- means three."

    return None


# ---------------------------------------------------------------------------
# Fallbacks that still teach
# ---------------------------------------------------------------------------
def _topic_from_question(q: str) -> str | None:
    q = (q or "").strip()
    patterns = [
        r"^(?:What is|What's|What was|What are|What does|What do|What can|What did)\s+(?:a |an |the )?(.+?)\??$",
        r"^(.+?)\s+is[.…:]",
        r"^(.+?)\s+means[.…:]",
        r"^(.+?)\s+was[.…:]",
        r"^(?:Who is|Who was|Who were)\s+(.+?)\??$",
        r"^(?:Which amendment)\s+(.+?)\??$",
    ]
    for p in patterns:
        m = re.match(p, q, re.I)
        if m:
            topic = re.sub(r"\s+", " ", m.group(1)).strip(" .…:?")
            if 2 <= len(topic) <= 60:
                return topic
    return None


def _fallback(subject: str, question: str, correct: str) -> str:
    c = (correct or "").strip().rstrip(".")
    topic = _topic_from_question(question)
    ql = (question or "").lower()
    label = (topic[0].upper() + topic[1:]) if topic else ""

    if subject == "history":
        if topic:
            return f"{label} means {c}. Keep that definition handy when you see the term in a civics or history lesson."
        return f"{c}. That name or idea is a real part of history or government — a person, place, document, or rule."

    if subject == "science":
        if topic:
            return f"{label}: {c}. That is how this part of the living world, matter, energy, or Earth systems works."
        return f"{c} is the science idea here — something you could observe, measure, or test in the real world."

    if subject == "reading":
        if topic:
            return f"{label} means {c}. Readers use that idea to understand stories and informational text."
        return f"{c}. That reading skill helps you understand what a text is doing, not just say the words."

    if subject == "english":
        if "article" in ql:
            return f"Articles are a, an, and the. Here the correct article is “{c}.” A/an = general; the = specific."
        if topic:
            return f"{label}: {c}. That spelling, grammar, or word-meaning rule is what this sentence is testing."
        return f"“{c}” is the form that follows the English spelling, grammar, or meaning rule in this sentence."

    return f"{c} is the value you get when you follow the math in the question one step at a time."


def best_teaching_fact(subject: str, question: str, correct: str) -> str:
    """Return a kid-facing teaching fact for this item."""
    subject = (subject or "").lower().strip()
    q = question or ""
    c = str(correct or "").strip()

    if subject == "math":
        mf = math_fact(q, c)
        if mf:
            return mf

    tables_q = {
        "history": HISTORY_Q,
        "science": SCIENCE_Q,
        "reading": READING_Q,
        "english": ENGLISH_Q,
    }
    tables_a = {
        "history": HISTORY_A,
        "science": SCIENCE_A,
        "reading": READING_A,
        "english": ENGLISH_A,
    }
    hit = _match(q, tables_q.get(subject, []))
    if hit:
        return hit
    # Answer tables: only longer keys so "a" / "50" do not hijack unrelated facts
    a_table = []
    for needles, fact in tables_a.get(subject, []):
        if min(len(n) for n in needles) >= 4:
            a_table.append((needles, fact))
    hit = _match(c, a_table)
    if hit:
        return hit

    # Reuse curated answer lookups (word-boundary safe) without short-key hijacks
    try:
        from answer_facts import lookup_answer_fact

        # Answer only — question matching here used to steal facts
        # (Congress meet → Congress; duck/truck → “the”).
        lf = lookup_answer_fact(subject, c, "")
        if lf and not is_weak_fact(lf):
            # reject figurative-language hijack on short answers
            if len(norm(c)) <= 3 and "figurative" in lf.lower():
                lf = None
            if lf:
                return lf
    except Exception:
        pass

    return _fallback(subject, q, c)
