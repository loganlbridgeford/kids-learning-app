"""Answer- and stem-specific teaching facts (non-math)."""
from __future__ import annotations

import re

# Substrings of normalized correct answers → teaching fact (longest match wins)
HISTORY_ANSWER_FACTS: dict[str, str] = {
    "washington, d.c.": "Washington, D.C. is the U.S. capital where Congress meets and the president lives — it is a federal district, not a state.",
    "washington d c": "Washington, D.C. is the U.S. capital where Congress meets and the president lives — it is a federal district, not a state.",
    "george washington": "George Washington was the first U.S. president and led the Continental Army during the American Revolution.",
    "thomas jefferson": "Thomas Jefferson wrote much of the Declaration of Independence and later served as the third U.S. president.",
    "abraham lincoln": "Abraham Lincoln led the nation during the Civil War and worked to end slavery in the United States.",
    "bald eagle": "The bald eagle is the national bird of the United States and appears on the Great Seal.",
    "liberty bell": "The Liberty Bell in Philadelphia became a symbol of American freedom and independence.",
    "white house": "The White House in Washington, D.C. is where the U.S. president lives and works.",
    "capitol": "The U.S. Capitol building is where Congress makes federal laws.",
    "supreme court": "The Supreme Court is the highest court in the United States and interprets the Constitution.",
    "congress": "Congress is the lawmaking branch of the U.S. government, made up of the Senate and House of Representatives.",
    "senate": "The Senate is one part of Congress; each state sends two senators.",
    "house of representatives": "The House of Representatives is part of Congress; states send representatives based on population.",
    "executive": "The executive branch carries out laws — the president leads this branch.",
    "legislative": "The legislative branch makes laws — Congress is the legislative branch.",
    "judicial": "The judicial branch interprets laws — the Supreme Court heads this branch.",
    "three": "The U.S. government has three branches — legislative, executive, and judicial — so power is shared.",
    "50": "The United States has 50 states; each has its own government and capital city.",
    "13 original colonies": "The 13 original colonies declared independence from Britain in 1776 and later became the first U.S. states.",
    "original colonies": "The 13 original colonies along the East Coast were the first British settlements that became the United States.",
    "1776": "In 1776 the colonies declared independence from Britain with the Declaration of Independence.",
    "1787": "In 1787 leaders met in Philadelphia to write the U.S. Constitution.",
    "constitution": "The U.S. Constitution is the supreme law that sets up the government and protects citizens' rights.",
    "bill of rights": "The Bill of Rights is the first ten amendments — it protects freedoms like speech, religion, and fair trials.",
    "amendment": "An amendment is a change or addition to the Constitution; the U.S. has 27 amendments.",
    "atlantic": "The Atlantic Ocean borders the East Coast of the United States.",
    "atlantic ocean": "The Atlantic Ocean borders the East Coast of the United States.",
    "pacific": "The Pacific Ocean is the largest ocean and borders the West Coast of the United States.",
    "pacific ocean": "The Pacific Ocean is the largest ocean and borders the West Coast of the United States.",
    "mississippi": "The Mississippi River is one of the longest rivers in North America and flows south to the Gulf of Mexico.",
    "rocky mountains": "The Rocky Mountains stretch from Canada to New Mexico along the western United States.",
    "appalachian": "The Appalachian Mountains run along the eastern United States and are among the oldest mountains on Earth.",
    "democracy": "A democracy is a system where citizens have a voice in choosing leaders and making decisions.",
    "citizen": "A citizen is a legal member of a country with rights and responsibilities like voting and following laws.",
    "vote": "Voting lets citizens choose leaders and decide on laws in a democracy.",
    "veterans day": "Veterans Day honors people who served in the U.S. military.",
    "memorial day": "Memorial Day honors Americans who died while serving in the military.",
    "independence day": "Independence Day on July 4 celebrates the 1776 Declaration of Independence from Britain.",
    "thanksgiving": "Thanksgiving is a U.S. holiday for giving thanks, linked to early harvest celebrations with Native Americans and colonists.",
    "martin luther king": "Martin Luther King Jr. led the civil rights movement using peaceful protests to fight for equal rights.",
    "rosa parks": "Rosa Parks refused to give up her bus seat in 1955, helping spark the Montgomery Bus Boycott for civil rights.",
    "harriet tubman": "Harriet Tubman escaped slavery and helped many others reach freedom on the Underground Railroad.",
    "susan b. anthony": "Susan B. Anthony fought for women's right to vote in the United States.",
    "sacagawea": "Sacagawea helped Lewis and Clark explore the Louisiana Territory as a guide and interpreter.",
    "lewis and clark": "Lewis and Clark explored the Louisiana Purchase lands from 1804 to 1806.",
    "louisiana purchase": "The Louisiana Purchase in 1803 doubled the size of the United States when Jefferson bought land from France.",
    "civil war": "The Civil War (1861–1865) was fought over slavery and whether states could leave the Union.",
    "revolutionary war": "The Revolutionary War (1775–1783) won American independence from Britain.",
    "world war ii": "The United States fought in World War II (1941–1945) against Axis powers like Germany and Japan.",
    "industrial revolution": "The Industrial Revolution brought machines, factories, and new ways of making goods in the 1800s.",
    "great depression": "The Great Depression was a severe economic downturn in the 1930s when many people lost jobs and savings.",
    "emancipation proclamation": "Lincoln's Emancipation Proclamation (1863) declared enslaved people in rebel states free.",
    "abolished slavery": "The 13th Amendment abolished slavery in the United States after the Civil War.",
    "federalism": "Federalism means power is shared between the national government and state governments.",
    "monarchy": "A monarchy is ruled by a king or queen who inherits power.",
    "republic": "A republic is a government where citizens elect representatives to make decisions.",
    "dictatorship": "A dictatorship is ruled by one person with total control and no free elections.",
    "supply and demand": "Supply and demand help set prices — scarce items often cost more when many people want them.",
    "barter": "Barter means trading goods or services directly without using money.",
    "tax": "Taxes are money citizens pay to the government to fund schools, roads, and other public services.",
    "budget": "A budget is a plan for how to spend and save money over a period of time.",
    "natural resource": "Natural resources like water, trees, and minerals come from nature and people use them to meet needs.",
    "human resource": "Human resources are people's skills, knowledge, and labor used to produce goods and services.",
    "capital resource": "Capital resources are tools, machines, and buildings used to make products.",
    "recycle": "Recycling turns used materials into new products so less waste goes to landfills.",
    "map key": "A map key (legend) explains what symbols and colors on a map mean.",
    "legend": "A map legend explains symbols — like stars for capitals or lines for borders.",
    "compass rose": "A compass rose shows directions — north, south, east, and west — on a map.",
    "scale": "A map scale shows how map distance relates to real distance on Earth.",
    "equator": "The equator is an imaginary line around Earth's middle where climates are often warmest.",
    "continent": "A continent is a large landmass — Earth has seven continents including North America.",
    "state": "A U.S. state has its own government and capital city but is part of the United States.",
    "large bodies of salt water": "Oceans are vast bodies of salty water — the Atlantic and Pacific are the two that border the United States.",
    "cardinal directions": "Cardinal directions — north, south, east, and west — help you find locations on a map.",
    "respect": "Showing respect for the flag and national symbols honors the country and people who serve it.",
    "freedom": "Freedom means having rights and liberties protected by laws and the Constitution.",
    "liberty": "Liberty means freedom from unfair control — a core idea in American history.",
    "diffusion of ideas": "Cultural diffusion is how ideas, foods, and inventions spread from one group of people to another.",
    "cultural diffusion": "Cultural diffusion is the spread of ideas, languages, and customs when groups meet and trade.",
    "justice": "Justice means people are treated fairly under the law.",
    "equality": "Equality means all people should have the same rights and fair treatment under the law.",
    "immigrant": "An immigrant is someone who moves to a new country to live permanently.",
    "pioneer": "Pioneers were early settlers who traveled west to build new communities on the frontier.",
    "native american": "Native Americans lived in North America for thousands of years before European settlers arrived.",
    "colonist": "Colonists were people who settled in the American colonies under British rule before independence.",
    "patriot": "Patriots supported American independence from Britain during the Revolutionary War.",
    "loyalist": "Loyalists remained loyal to the British king during the American Revolution.",
    "abolitionist": "Abolitionists worked to end slavery in the United States before and during the Civil War.",
    "underground railroad": "The Underground Railroad was a secret network that helped enslaved people escape to freedom.",
    "gettysburg": "The Battle of Gettysburg in 1863 was a major turning point in the Civil War.",
    "pearl harbor": "Japan attacked Pearl Harbor in 1941, bringing the United States into World War II.",
    "declaration of independence": "The Declaration of Independence announced that the colonies were free from British rule in 1776.",
    "preamble": "The Preamble to the Constitution states the goals of the U.S. government, including justice and liberty.",
    "stars and stripes": "The U.S. flag's stars stand for the 50 states and the stripes recall the original 13 colonies.",
    "red, white, and blue": "Red, white, and blue are the colors of the U.S. flag — red for valor, white for purity, blue for justice.",
}

SCIENCE_ANSWER_FACTS: dict[str, str] = {
    "winter": "Winter is usually the coldest season because sunlight hits our part of Earth more weakly and days are shorter.",
    "summer": "Summer usually has the longest days and warmest average temperatures in many places.",
    "spring": "In spring, warmer weather and more sunlight help many plants grow new leaves and flowers.",
    "fall": "Fall (autumn) often brings cooler air and leaves changing color on deciduous trees.",
    "oxygen": "People and animals need oxygen from the air for their cells to release energy.",
    "carbon dioxide": "Plants use carbon dioxide from the air during photosynthesis and release oxygen.",
    "water": "Water is essential for all living things — it dissolves nutrients and carries them through bodies.",
    "sun": "The sun is a star that gives Earth light and heat; almost all food chains start with its energy.",
    "moon": "The moon orbits Earth and reflects sunlight, which is why we see it shine at night.",
    "gravity": "Gravity is the force that pulls objects toward Earth's center.",
    "magnet": "Magnets attract certain metals like iron because of an invisible magnetic field.",
    "solid": "Solids keep a definite shape because their particles are packed closely together.",
    "liquid": "Liquids take the shape of their container because their particles can slide past each other.",
    "gas": "Gases spread out to fill their container because their particles move freely.",
    "herbivore": "Herbivores eat plants — cows, deer, and rabbits are herbivores, unlike meat-eating carnivores.",
    "carnivore": "Carnivores eat other animals — lions and hawks are carnivores.",
    "omnivore": "Omnivores eat both plants and animals — bears and humans are omnivores.",
    "photosynthesis": "Photosynthesis is how green plants use sunlight to make sugar food and release oxygen.",
    "habitat": "A habitat is the place where an animal or plant lives and finds food, water, and shelter.",
    "ecosystem": "An ecosystem includes all the living things and nonliving parts of an environment working together.",
    "food chain": "A food chain shows how energy passes from plants to herbivores to carnivores.",
    "decomposer": "Decomposers like fungi and bacteria break down dead plants and animals, returning nutrients to soil.",
    "camouflage": "Camouflage helps animals blend into their surroundings so predators or prey do not spot them easily.",
    "hibernate": "Hibernating animals slow their bodies way down to save energy when food is scarce in winter.",
    "nocturnal": "Nocturnal animals are active at night and often have senses adapted for low light.",
    "mammal": "Mammals have hair or fur and feed milk to their young.",
    "reptile": "Reptiles have dry scales and most lay eggs on land.",
    "amphibian": "Amphibians live part of their life in water and part on land — frogs are amphibians.",
    "insect": "Insects have six legs and three body parts: head, thorax, and abdomen.",
    "bird": "Birds have feathers and wings; most birds can fly.",
    "fish": "Fish live in water, breathe with gills, and use fins to swim.",
    "rain": "Rain is water falling from clouds once droplets get heavy enough. It started as evaporated water from lakes, oceans, and plants.",
    "snow": "Snow forms when water vapor freezes into ice crystals in clouds before falling.",
    "evaporation": "Evaporation is when liquid water warms up and turns into invisible water vapor in the air.",
    "condensation": "Condensation is when water vapor cools and turns back into liquid droplets.",
    "diffusion": "Diffusion is when particles spread from where they are crowded to where they are less crowded — like perfume filling a room.",
    "osmosis": "Osmosis is water moving across a membrane toward the side with more dissolved stuff.",
    "precipitation": "Precipitation is water falling from clouds as rain, snow, sleet, or hail.",
    "thermometer": "A thermometer measures how hot or cold something is using a scale like Fahrenheit or Celsius.",
    "heart": "The heart pumps blood through your body, delivering oxygen and nutrients to cells.",
    "lungs": "Lungs take in oxygen from air and release carbon dioxide when you breathe out.",
    "brain": "The brain controls thinking, memory, movement, and the senses.",
    "skeleton": "Bones form your skeleton, which supports your body and protects organs.",
    "muscle": "Muscles pull on bones to help you move, lift, and stay upright.",
    "skin": "Skin is your body's largest organ; it protects you and helps control temperature.",
    "atom": "Atoms are tiny building blocks of matter; everything around you is made of atoms.",
    "molecule": "Molecules are groups of atoms bonded together — water is one molecule made of hydrogen and oxygen.",
    "cell": "Cells are the smallest units of life; all living things are made of one or more cells.",
    "energy": "Energy is the ability to do work — like moving, heating, or lighting something.",
    "force": "A force is a push or a pull that can change how an object moves.",
    "circuit": "An electric circuit is a closed path that lets electricity flow from a source through wires.",
    "conductor": "Conductors are materials like metal that let electricity flow through them easily.",
    "insulator": "Insulators like rubber or plastic block electricity from flowing where it should not go.",
    "revolves": "Earth revolves around the sun once a year, which helps create seasons.",
    "rotates": "Earth spins once about every 24 hours, causing day and night as different parts face the sun.",
    "spins": "Earth spins once about every 24 hours, causing day and night as different parts face the sun.",
}

READING_ANSWER_FACTS: dict[str, str] = {
    "fiction": "Fiction is made-up storytelling — novels and fairy tales are fiction even when they feel realistic.",
    "nonfiction": "Nonfiction shares real facts and information — textbooks and biographies are nonfiction.",
    "character": "Characters are the people or animals who act in a story.",
    "setting": "The setting is when and where a story takes place.",
    "plot": "The plot is the sequence of events that make up a story.",
    "theme": "The theme is the big idea or message the author wants readers to think about.",
    "conflict": "Conflict is the struggle between opposing forces that drives the story forward.",
    "climax": "The climax is the most exciting or turning-point moment in a story.",
    "resolution": "The resolution is how the story's problems are solved at the end.",
    "narrator": "The narrator is the voice telling the story — it may be a character or an outside storyteller.",
    "first person": "First-person narration uses “I” or “we” — the narrator is part of the story.",
    "third person": "Third-person narration uses “he,” “she,” or “they” — the narrator is outside the story.",
    "third-person": "Third-person point of view (POV) uses he/she/they. The storyteller is not a character in the story.",
    "point of view": "Point of view is who is telling the story — first person (I) or third person (he/she).",
    "pov": "POV means point of view — whose eyes we see the story through.",
    "infer": "Inferring means using clues in the text plus what you already know to figure out meaning.",
    "predict": "Predicting means guessing what may happen next based on clues in the story.",
    "summarize": "Summarizing means telling the main ideas of a text in your own shorter words.",
    "retell": "Retelling means saying the important parts of a story again in order.",
    "main idea": "The main idea is the most important point the author wants you to understand.",
    "detail": "Supporting details give examples or facts that back up the main idea.",
    "author's purpose": "Authors write to inform, persuade, or entertain — sometimes more than one.",
    "persuade": "When an author persuades, they try to change your mind or get you to act.",
    "inform": "When an author informs, they teach facts or explain how something works.",
    "entertain": "When an author entertains, they tell an enjoyable story or use humor.",
    "simile": "A simile compares two things using “like” or “as” — “brave as a lion.”",
    "metaphor": "A metaphor compares by saying one thing is another — “time is money.”",
    "personification": "Personification gives human traits to nonhuman things — “the wind whispered.”",
    "alliteration": "Alliteration repeats the same starting sound in nearby words — “silly snake.”",
    "rhyme": "Rhyming words end with the same sound — “cat” and “hat” rhyme.",
    "stanza": "A stanza is a grouped set of lines in a poem, like a paragraph in prose.",
    "prefix": "A prefix is added to the beginning of a word and can change its meaning — “un-” means not.",
    "suffix": "A suffix is added to the end of a word — “-ful” means full of.",
    "root word": "A root word is the base meaning before prefixes and suffixes are added.",
    "context clue": "Context clues are hints in nearby words that help you figure out an unknown word's meaning.",
    "glossary": "A glossary is a list at the back of a book that defines important words.",
    "index": "An index lists topics alphabetically so you can find pages quickly in nonfiction.",
    "table of contents": "The table of contents lists chapters or sections in order with page numbers.",
    "caption": "A caption is the short text under a picture that explains what it shows.",
    "heading": "Headings break nonfiction into sections so readers can scan for information.",
    "diagram": "A diagram is a labeled picture that shows how parts of something fit together.",
    "compare and contrast": "Comparing shows how things are alike; contrasting shows how they differ.",
    "cause and effect": "Cause is why something happens; effect is what happens as a result.",
    "sequence": "Sequence order tells events in the order they happened — first, next, last.",
    "fact": "A fact can be proven true with evidence; an opinion is what someone thinks or feels.",
    "opinion": "An opinion is what someone believes or feels — it cannot always be proven true.",
}

ENGLISH_ANSWER_FACTS: dict[str, str] = {
    "noun": "A noun names a person, place, thing, or idea — “dog,” “school,” and “freedom” are nouns.",
    "verb": "A verb shows an action or state of being — “run,” “is,” and “think” are verbs.",
    "adjective": "An adjective describes a noun — “blue sky” uses the adjective “blue.”",
    "adverb": "An adverb often describes a verb, adjective, or other adverb — “quickly ran” uses the adverb “quickly.”",
    "pronoun": "A pronoun replaces a noun — “she” can replace “Mia” so you do not repeat the name.",
    "preposition": "A preposition shows position or relationship — “under,” “between,” and “with” are prepositions.",
    "conjunction": "A conjunction (and, but, or) glues words or ideas together so you do not need two tiny sentences.",
    "interjection": "An interjection shows strong feeling — “Wow!” and “Ouch!” are interjections.",
    "subject": "The subject of a sentence tells who or what the sentence is about.",
    "predicate": "The predicate tells what the subject does or is.",
    "sentence": "A complete sentence has a subject and predicate and expresses a full thought.",
    "fragment": "A fragment is an incomplete sentence missing a subject, verb, or complete thought.",
    "run-on": "A run-on sentence joins two complete thoughts incorrectly without proper punctuation.",
    "comma": "Commas separate items in a list, set off extra information, and help readers follow long sentences.",
    "apostrophe": "An apostrophe shows possession (“girl's”) or forms contractions (“don't”).",
    "capital letter": "Sentences and proper nouns like names and places start with capital letters.",
    "plural": "A plural noun names more than one — “cats” is the plural of “cat.”",
    "singular": "A singular noun names one person, place, or thing.",
    "past tense": "Past tense verbs tell about actions that already happened — “walked” is past tense.",
    "present tense": "Present tense verbs tell about actions happening now — “walks” is present tense.",
    "future tense": "Future tense verbs tell about actions that will happen — “will walk” is future tense.",
    "synonym": "Synonyms are words with similar meanings — “happy” and “glad” are synonyms.",
    "antonym": "Antonyms are words with opposite meanings — “hot” and “cold” are antonyms.",
    "homophone": "Homophones sound alike but differ in spelling and meaning — “their,” “there,” and “they're.”",
    "contraction": "A contraction shortens two words — “do not” becomes “don't.”",
    "prefix un-": "The prefix un- often means “not” — “unhappy” means not happy.",
    "prefix re-": "The prefix re- often means “again” — “rewrite” means write again.",
    "suffix -ly": "The suffix -ly often turns an adjective into an adverb — “quick” becomes “quickly.”",
    "article": "Articles “a,” “an,” and “the” come before nouns — use “an” before vowel sounds.",
    "the": "“The” is the definite article. It points to a specific noun — the dog, not just any dog. “A” and “an” are indefinite.",
    "a": "“A” is an indefinite article used before a consonant sound — a book, a unicorn (starts with a yoo sound).",
    "an": "“An” is an indefinite article used before a vowel sound — an apple, an hour (silent h).",
    "definite article": "The definite article is “the.” It names something specific the reader already knows.",
    "indefinite article": "Indefinite articles are “a” and “an.” They name something general, not one specific thing.",
    "proper noun": "A proper noun is a specific name and is capitalized — “Texas” and “Monday” are proper nouns.",
    "common noun": "A common noun names a general person, place, or thing — “city” and “teacher.”",
    "punctuation": "Punctuation marks like periods, commas, and question marks help readers understand sentences.",
    "paragraph": "A paragraph groups sentences about one main idea, often starting with a topic sentence.",
    "topic sentence": "A topic sentence states the main idea of a paragraph.",
    "transition word": "Transition words like “however” and “therefore” connect ideas between sentences.",
    "active voice": "Active voice puts the doer first — “The team won the game.”",
    "passive voice": "Passive voice emphasizes what happened — “The game was won by the team.”",
    "idiom": "An idiom is a phrase whose meaning is not literal — “break a leg” means good luck.",
    "figurative language": "Figurative language uses comparisons and imagery beyond literal meaning.",
    "literal": "Literal language means exactly what the words say — “the sky is blue” is literal.",
}

GENERIC_BODY_RE = re.compile(
    r"Geography helps explain history|"
    r"Matter can change form — ice, water, and steam|"
    r"Verbs show actions or states of being|"
    r"Nouns name people, places, things, or ideas — the who/what|"
    r"Flag symbols tell a story|"
    r"George Washington was the first U\.S\. president and appears o|"
    r"Fiction is invented storytelling, even when it feels realist|"
    r"Forces and energy explain motion|"
    r"Word parts are clues — prefixes|"
    r"Separated powers help keep any one part|"
    r"In 1776 the colonies declared independence from Britain — a |"
    r"Conjunctions like and, but, and or join words|"
    r"National symbols \(like the bald eagle\)|"
    r"Reading lets you learn new information from nonfiction|"
    r"Living things depend on each other|"
    r"In a democracy, people have a voice|"
    r"Amendments change the Constitution|"
    r"Retelling or summarizing restates|"
    r"Adjectives describe nouns|"
    r"Inferring means using text clues plus what you know — readin|"
    r"Commas separate items, set off extras|"
    r"Predicting is guessing what may happen next|"
    r"Conflict is the struggle that keeps readers|"
    r"Needs are required to live; resources help people meet needs|"
    r"Many Americans worked for equal rights|"
    r"Figurative language paints a picture|"
    r"Holidays and memorials help communities remember|"
    r"The narrator's point of view controls|"
    r"Authors write to inform, persuade, or entertain|"
    r"is the answer because it matches the people|"
    r"matches the people, places, or events|"
    r"answers this science question about how living|"
    r"fits the reading idea asked about|"
    r"is the correct English choice for this grammar|"
    r"is the correct word or sentence for this English question|"
    r"best matches what the question is asking|"
    r"because the question asks about|"
    r"that matches this question|"
    r"is the answer because|"
    r"is the history or civics answer|"
    r"is the reading answer for|"
    r"is the reading answer that matches|"
    r"matches the book or story skill|"
    r"follows the spelling, grammar, or meaning rule|"
    r"is the English term or example|"
    r"is the best English choice for|"
    r"answers “|"
    r"Connect the science idea|"
    r"Yes — \d+\. (Division|Subtraction|Multiplication|Addition) asks|"
    r"^The answer is \d+ for this math question|"
    r"answers this history question about people, places, rules, or events|"
    r"is the right answer — it explains how this part of nature works|"
    r"is the community helper or historical figure|"
    r"is the correct English choice\.|"
    r"is the reading answer\.|"
    r"is the science answer\.|"
    r"is the history answer\.|"
    r"Use the words in the question as clues|"
    r"follows the grammar or word rule this sentence is testing|"
    r"what this reading term means in books and stories|"
    r"is what this history or civics term means|"
    r"The answer is .+ for this math question|"
    r"Divide both parts of .+ by 1 to simplify",
    re.I,
)


def _norm(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").lower().strip())


def _whole_phrase(needle: str, haystack: str) -> bool:
    if not needle or not haystack:
        return False
    if len(needle) <= 3:
        return haystack == needle or re.search(rf"(?<![a-z0-9]){re.escape(needle)}(?![a-z0-9])", haystack)
    return needle in haystack


def lookup_answer_fact(subject: str, correct: str, question: str = "") -> str | None:
    c = _norm(correct)
    q = _norm(question)
    table = {
        "history": HISTORY_ANSWER_FACTS,
        "science": SCIENCE_ANSWER_FACTS,
        "reading": READING_ANSWER_FACTS,
        "english": ENGLISH_ANSWER_FACTS,
    }.get(subject)
    if not table:
        return None
    # Exact answer first (handles "the" / "a" / "an" without hijacking longer keys)
    if c in table:
        return table[c]
    for key in sorted(table.keys(), key=len, reverse=True):
        if len(key) <= 3:
            continue
        if len(c) <= 3:
            # Short answers ("A", "An", "The") only match exact keys.
            continue
        if key in c or (len(c) >= 6 and c in key):
            return table[key]
        if q and len(key) >= 5 and _whole_phrase(key, q) and key not in {
            "sentence", "water", "three", "state", "force", "energy", "right",
        }:
            return table[key]
    return None


def contextual_fact(q: str, c: str, subject: str) -> str:
    """Question-specific fallback when no curated fact exists."""
    ql = q.lower()
    q_short = q.rstrip("?").strip()
    if len(q_short) > 72:
        q_short = q_short[:69] + "…"
    c = c.strip()

    if subject == "history":
        if "ocean" in ql:
            return f"Oceans are {c.lower()} — the Atlantic and Pacific border the United States on east and west."
        if "direction" in ql or "compass" in ql:
            return f"“{c}” is a cardinal direction — north, south, east, and west help you locate places on a map."
        if "citizen" in ql:
            return f"A citizen ({c.lower()}) belongs to a country and has rights and responsibilities like voting and obeying laws."
        if "veterans" in ql:
            return f"Veterans Day honors {c.lower()}."
        if "memorial" in ql:
            return f"Memorial Day honors {c.lower()}."
        if "flag" in ql or "symbol" in ql:
            return f"“{c}” connects to U.S. symbols — flags and national symbols represent shared history and values."
        if "president" in ql:
            return f"The president {c.lower()} — the executive branch leader elected to serve the country."
        if "branch" in ql or "government" in ql:
            return f"“{c}” describes part of the U.S. government — power is divided so no one branch controls everything."
        if "map" in ql or "legend" in ql or "key" in ql:
            return f"“{c}” helps you read a map — maps show where places and historical events happened."
        if "colony" in ql or "colonies" in ql:
            return f"“{c}” relates to the 13 colonies that declared independence from Britain in 1776."
        if "revolution" in ql or "independence" in ql:
            return f"“{c}” connects to the American Revolution — when colonies won independence from Britain."
        if "resource" in ql or "need" in ql or "want" in ql:
            return f"“{c}” is an economics idea — people use resources to meet needs and wants."
        if ql.startswith("who "):
            return f"{c} is the historical figure or community helper this question names."
        if "holiday" in ql or "day honors" in ql or "day is" in ql:
            return f"“{c}” — a U.S. holiday or observance that helps people remember important history."
        return (
            f"{c} is the history answer. "
            f"It names the person, place, rule, or event this question is about — "
            f"a real detail from the past, not a guess."
        )

    if subject == "english":
        if "verb" in ql or "action word" in ql or "past-tense" in ql or "past tense" in ql:
            return f"“{c}” is the verb — it shows the action or state in “{q_short}?”"
        if "noun" in ql or "proper noun" in ql:
            return f"“{c}” is the noun — it names a person, place, thing, or idea in this sentence."
        if "adjective" in ql or "describing word" in ql:
            return f"“{c}” is the adjective — it describes a noun in “{q_short}?”"
        if "adverb" in ql:
            return f"“{c}” is the adverb — it tells how, when, or where an action happens."
        if "comma" in ql or "list" in ql:
            return f"“{c}” shows list punctuation — put a comma between each item, including one before the final “and.”"
        if "contraction" in ql:
            return f"“{c}” is the contraction that shortens two words correctly."
        if "prefix" in ql or "suffix" in ql or "root" in ql:
            return f"“{c}” fits the word-part rule — prefixes, suffixes, and roots change word meanings."
        if "synonym" in ql or "antonym" in ql or "opposite" in ql:
            return f"“{c}” matches the vocabulary relationship asked about in “{q_short}?”"
        if "article" in ql or " a " in ql or " an " in ql:
            return f"Use “{c}” as the article — “a” before consonant sounds, “an” before vowel sounds."
        if "capital" in ql:
            return f"“{c}” uses capital letters correctly — sentences and proper nouns start with capitals."
        if "?" in q and ("sentence" in ql or "punctuation" in ql or "mark" in ql):
            return f"“{c}” is the correct punctuation or sentence fix for “{q_short}?”"
        if "pronoun" in ql:
            return f"“{c}” is the pronoun that correctly replaces the noun in this sentence."
        if "conjunction" in ql:
            return f"“{c}” is the conjunction — it joins words or parts of a sentence."
        if "plural" in ql:
            return f"“{c}” is the plural form — English plurals follow patterns but some words change spelling."
        return (
            f"“{c}” is the correct English choice. "
            f"It follows the grammar or word rule this sentence is testing."
        )

    if subject == "reading":
        if "fiction" in ql or "nonfiction" in ql:
            return f"“{c}” fits the fiction vs. nonfiction idea in “{q_short}?”"
        if "character" in ql or "setting" in ql or "plot" in ql:
            return f"“{c}” names a story element — characters, setting, and plot build every narrative."
        if "infer" in ql or "predict" in ql or "summar" in ql or "retell" in ql:
            return f"“{c}” describes the reading strategy asked about in “{q_short}?”"
        if "author" in ql or "purpose" in ql:
            return f"“{c}” fits the author’s purpose — writers inform, persuade, or entertain readers."
        return (
            f"“{c}” is the reading answer. "
            f"Use the words in the question as clues — story parts, author’s purpose, or what the text is mostly about."
        )

    if subject == "science":
        return (
            f"“{c}” is the science answer. "
            f"It describes how living things, matter, or Earth actually work — not a made-up explanation."
        )

    return f"{c} is the answer to “{q_short}?”"


def is_generic_fact(fact: str) -> bool:
    f = (fact or "").strip()
    if not f:
        return True
    if GENERIC_BODY_RE.search(f):
        return True
    if re.match(r"^Yes[!.]?\s", f, re.I):
        body = re.sub(r"^Yes[!.]?\s*(—\s*[^.]+\.\s*)?", "", f, flags=re.I).strip()
        if len(body) < 35 or GENERIC_BODY_RE.search(body):
            return True
    if re.match(r"^Remember:\s*[^.]+\.\s*$", f, re.I):
        return True
    return False
