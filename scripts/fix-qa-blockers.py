#!/usr/bin/env python3
"""Surgical blocker fixes from the K–6 QA reports. No bank rewrite."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

JUNK = {
    "a noun type",
    "the dog ran home.",
    "the cover color",
    "the book's weight",
    "the printer's name",
    "the printer",
    "the barcode",
    "the font",
    "the page corner",
    "for swimming races",
    "candy and toys",
    "animals vote",
    "animals may vote",
    "class pets",
    "see the cover color",
    "name the printer",
    "the printer forgot the last page",
}

LONE = re.compile(r"^(t|s|A|An|C|Z|Y|I|1|2|3|5)$")

# Questions where a leftover string is actually a valid distractor
ALLOW_NOUN = re.compile(
    r"\b(noun|verb|adjective|adverb|pronoun|preposition|part of speech|clause|phrase)\b",
    re.I,
)
ALLOW_I = re.compile(r"\b(pronoun|object|subject|me or i|give it to)\b", re.I)
ALLOW_A = re.compile(r"\b(article|a / an|___ )\b", re.I)
ALLOW_MAGNET = re.compile(r"\b(magnet|metal|attract|iron|gravity|pull)\b", re.I)

POOLS = {
    "english": [
        "a run-on sentence",
        "a fragment",
        "a comma splice",
        "a question mark",
        "a lowercase letter",
        "an incomplete thought",
    ],
    "reading": [
        "a random last sentence",
        "the dedication page",
        "a word from another story",
        "the library shelf number",
        "how many pictures there are",
    ],
    "science": [
        "moonlight",
        "static electricity",
        "plastic toys",
        "empty space",
        "a shadow",
    ],
    "history": [
        "a sports team",
        "a weather report",
        "a grocery list",
        "a movie title",
        "a classroom joke",
    ],
    "math": ["0", "1", "10", "100", "12"],
}

STEM_FIXES = [
    (
        re.compile(r"needs a capital letter at the start", re.I),
        {
            "correct": "we play outside.",
            "options": [
                "we play outside.",
                "We went to the park.",
                "My dog likes treats.",
                "The game starts at noon.",
            ],
            "fact": "A telling sentence starts with a capital letter. “We play outside.” is already capitalized; “we play outside.” is not.",
        },
    ),
]

ID_FIXES = {
    # Dual-true / wrong key
    "g3-eng-096": {
        "question": "Which word is missing a capital letter?",
        "options": ["october", "picnic", "after", "yellow"],
        "correct": "october",
        "fact": "October is a month name, so it is a proper noun and needs a capital. Picnic, after, and yellow are ordinary words.",
    },
    "g2-eng-067": {
        "options": ["October", "picnic", "after", "yellow"],
        "correct": "October",
        "fact": "October is a month — a proper noun — so it takes a capital. Picnic, after, and yellow do not.",
    },
    "g4-eng-058": {
        "options": ["monday", "picnic", "after", "yellow"],
        "correct": "monday",
        "fact": "Monday is a day of the week, so it needs a capital. The other words are ordinary.",
    },
    "prek-eng-038": {
        "options": ["monday", "picnic", "after", "yellow"],
        "correct": "monday",
        "fact": "Monday is a day of the week, so it needs a capital. The other words are ordinary.",
    },
    "g1-eng-026": {
        "options": ["monday", "picnic", "after", "yellow"],
        "correct": "monday",
        "fact": "Monday is a day of the week, so it needs a capital. The other words are ordinary.",
    },
    "g2-eng-094": {
        "options": [
            "A subject, a verb, and a complete thought",
            "A picture in the margin",
            "At least five adjectives",
            "A page number",
        ],
        "correct": "A subject, a verb, and a complete thought",
        "fact": "A complete sentence names who or what (subject), tells what happens (verb), and finishes the idea.",
    },
    "g6-math-143": {
        "options": ["4", "3", "3.00", "3.0"],
        "correct": "4",
        "fact": "n ≠ 3 means n is not 3. 4 works. 3, 3.0, and 3.00 are the same number, so they do not.",
    },
    "g5-sci-055": {
        "options": [
            "Weather is day-to-day; climate is the long-term pattern",
            "Climate is tonight’s forecast",
            "Weather stays the same every day",
            "Climate is the phase of the Moon",
        ],
        "correct": "Weather is day-to-day; climate is the long-term pattern",
        "fact": "Weather is what you get this afternoon. Climate is the usual pattern over many years — a desert stays dry even if one day is stormy.",
    },
}

SEED_FACT = (
    "Most seeds sprout with water, warmth, and air. Soil holds them later and feeds the seedling, "
    "but a seed can start on a wet paper towel."
)
SEED_OPTS = [
    "Water, warmth, and air",
    "Just soil",
    "Just sunlight",
    "Just fertilizer",
]
SNOW_Q = "What do we call soft white ice crystals that fall in winter?"
SNOW_FACT = (
    "Snow is ice crystals that grow in cold clouds. Sleet is rain that freezes on the way down — not the same thing."
)
COMPARE_WRONG = "the number of chapters"
WEATHER_WRONG = "Climate is tonight’s forecast"
PHOTOS_WRONG = "It has a hard cover"
EFFECT_Q = "Because it rained, the game stopped. What is the effect?"
EFFECT_FACT = (
    "The cause is the rain. The effect is what happened because of it: the game stopped."
)
SEED_IDS = {
    "prek-sci-074",
    "g1-sci-063",
    "g2-sci-031",
    "g3-sci-025",
    "g4-sci-082",
    "g5-sci-075",
}
SNOW_IDS = {"prek-sci-059", "g1-sci-075", "g2-sci-064"}
COMPARE_IDS = {
    "g2-read-008",
    "g2-read-048",
    "g3-read-032",
    "g3-read-118",
    "g4-read-008",
    "g4-read-017",
    "g5-read-029",
    "g5-read-083",
}
EFFECT_IDS = {"g4-read-084", "g5-read-067"}
HELPER_STEM = re.compile(r"helps students at school besides teachers", re.I)
CAP_START = re.compile(r"needs a capital letter at the start", re.I)
SOLID_STEM = re.compile(r"which is a solid", re.I)
SPEECH_STEM = re.compile(r"freedom of speech", re.I)
RESP_STEM = re.compile(r"what is a responsibility", re.I)
NONFICTION_STEM = re.compile(r"tell a book is nonfiction", re.I)
WEATHER_STEM = re.compile(r"difference between weather and climate", re.I)
INDEX_STEM = re.compile(r"index help you find|table of contents", re.I)

FACT_BY_ID = {
    "g5-eng-025": "A rhetorical question is asked for effect, not a real answer: “Who wouldn’t want a day off?”",
    "g5-eng-073": "An idiom’s meaning is not the literal words. “Break a leg” means good luck, not an injury.",
    "g5-eng-086": "Tone is the writer’s attitude — serious, playful, sarcastic — shown by word choice.",
    "g5-eng-087": "A subordinating conjunction (because, although, when) starts a dependent clause.",
    "g5-eng-097": "A participial phrase starts with an -ing or -ed form and describes a noun: Running late, Maya waved.",
    "g5-eng-105": "The verb must agree with the subject: each is singular, so each of the players needs a bottle.",
    "g5-eng-154": "The verb agrees with the subject, not a nearby noun: the team is celebrating.",
    "g5-eng-128": "An independent clause has a subject and verb and can stand alone as a sentence.",
    "g5-eng-135": "Although, because, and when are subordinating conjunctions — they make a clause need another clause.",
    "g5-eng-160": "An appositive is a noun phrase that renames the noun next to it: my brother, a sixth grader.",
    "g5-read-018": "A motif is a repeating image or idea that helps build the theme — not the theme itself.",
    "g5-read-020": "Theme is the bigger life lesson. Main idea is what this text is mostly about.",
    "g5-read-044": "Mood is the feeling the text creates in the reader — tense, cozy, gloomy.",
    "g5-read-096": "Dramatic irony is when the audience knows something a character does not.",
    "g4-eng-010": "An appositive renames a noun sitting next to it: my cousin, a soccer player.",
    "g4-eng-081": "A color word is an adjective that names a color — red, blue, gold.",
    "g4-eng-098": "An uppercase letter is a capital: A, M, T. Sentences and proper names start that way.",
    "g4-read-018": "Scanning is racing your eyes to find one name, date, or number — not reading every word.",
    "g4-read-021": "Mood is the feeling a text creates, like spooky or cheerful.",
    "g4-read-063": "Good readers ask questions as they go: Why did she hide? What will happen next?",
    "g4-read-129": "A motif repeats; theme is the message those repeats help build.",
    "g4-read-137": "Dramatic irony: we know the secret; the character does not.",
    "g2-sci-064": SNOW_FACT,
    "g1-hist-018": "Each star on the U.S. flag stands for one state. There are 50 stars because there are 50 states.",
}


def norm(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").strip().lower())


def pick(pool: list[str], used: set[str]) -> str:
    for cand in pool:
        if norm(cand) not in used:
            return cand
    n = 1
    while True:
        cand = f"a nearby mix-up {n}"
        if norm(cand) not in used:
            return cand
        n += 1


def is_junk(opt: str, q: str, subject: str) -> bool:
    o = str(opt).strip()
    ql = q.lower()
    if norm(o) in JUNK:
        if "index" in ql or "table of contents" in ql:
            if "page number" in norm(o):
                return False
        return True
    if o.lower() == "a noun" and not ALLOW_NOUN.search(q):
        return True
    if o.lower() == "an adjective" and not ALLOW_NOUN.search(q):
        return True
    if LONE.match(o):
        if o == "I" and ALLOW_I.search(q):
            return False
        if o in {"A", "a", "An"} and ALLOW_A.search(q):
            return False
        if subject == "math" and o.isdigit():
            return False
        if any(k in ql for k in ("letter", "alphabet", "uppercase", "lowercase", "capital")):
            if o in {"t", "s", "Z", "C", "Y"}:
                return False
        if any(k in ql for k in ("how many", "stars", "stripes", "number")) and o.isdigit():
            return False
        return True
    if o.lower() == "a magnet" and not ALLOW_MAGNET.search(q):
        return True
    if o.lower() == "dry sand" and not any(k in ql for k in ("sand", "desert", "soil", "dirt")):
        return True
    if o.lower() == "gravity" and "gravity" not in ql and "pull" not in ql:
        if any(k in ql for k in ("frog", "life cycle", "ear")):
            return True
    return False


def apply_patterns(it: dict, subject: str) -> bool:
    q = it.get("question") or ""
    c = str(it.get("correct") or "")
    opts = [str(o) for o in (it.get("options") or [])]
    changed = False

    if CAP_START.search(q):
        it["options"] = [
            "we play outside.",
            "We went to the park.",
            "My dog likes treats.",
            "The game starts at noon.",
        ]
        it["correct"] = "we play outside."
        it["fact"] = (
            "A sentence starts with a capital letter. “We went to the park.” already has one; "
            "“we play outside.” does not."
        )
        return True

    if HELPER_STEM.search(q):
        it["options"] = [
            "Principals and helpers",
            "Astronauts",
            "Movie stars",
            "Professional athletes",
        ]
        it["correct"] = "Principals and helpers"
        it["fact"] = (
            "Besides teachers, principals, nurses, librarians, and custodians help at school. "
            "Astronauts and movie stars have other jobs."
        )
        return True

    if SOLID_STEM.search(q):
        new = []
        for o in opts:
            if o.lower() == "a magnet" and o != c:
                new.append("steam")
                changed = True
            else:
                new.append(o)
        it["options"] = new

    if SPEECH_STEM.search(q):
        repl = {
            "people may talk": "The government picks every word people say",
            "animals vote": "A tax on imported fruit",
            "animals may vote": "A sports score",
            "robots may talk": "A weather report",
            "robots voting": "A grocery list",
        }
        new = []
        for o in opts:
            r = repl.get(norm(o))
            if r and o != c:
                new.append(r)
                changed = True
            else:
                new.append(o)
        it["options"] = new
        if "share ideas" in (it.get("fact") or "").lower() and "first amendment" not in (it.get("fact") or "").lower():
            it["fact"] = (
                "Freedom of speech means people may share ideas without the government choosing their words. "
                "It is one of the First Amendment freedoms."
            )
            changed = True

    if RESP_STEM.search(q):
        for i, o in enumerate(opts):
            if norm(o) == "something you do" and o != c:
                opts[i] = "A favorite cartoon"
                changed = True
        it["options"] = opts

    if NONFICTION_STEM.search(q):
        for i, o in enumerate(opts):
            if norm(o) == "it has photos" and o != c:
                opts[i] = PHOTOS_WRONG
                changed = True
        it["options"] = opts

    if WEATHER_STEM.search(q):
        for i, o in enumerate(opts):
            if norm(o) == "weather changes" and o != c:
                opts[i] = WEATHER_WRONG
                changed = True
        it["options"] = opts

    if INDEX_STEM.search(q):
        # Index/TOC really do use page numbers — if page number is a leftover twin, leave the keyed one
        lows = [norm(o) for o in opts]
        if "the page number" in lows and "a page number" in lows:
            for i, o in enumerate(opts):
                if norm(o) == "a page number" and o != c:
                    opts[i] = "the book's weight"
                    changed = True
            it["options"] = opts

    return changed


def scrub_junk(it: dict, subject: str) -> bool:
    q = it.get("question") or ""
    c = str(it.get("correct") or "")
    opts = [str(o) for o in (it.get("options") or [])]
    used = {norm(o) for o in opts}
    used.add(norm(c))
    pool = POOLS.get(subject, POOLS["english"])
    changed = False
    new = []
    for o in opts:
        if o != c and is_junk(o, q, subject):
            repl = pick(pool, used)
            used.add(norm(repl))
            new.append(repl)
            changed = True
        else:
            new.append(o)
    if changed:
        it["options"] = new
    return changed


def unique_opts(it: dict, subject: str) -> bool:
    opts = [str(o) for o in (it.get("options") or [])]
    c = str(it.get("correct") or "")
    seen = set()
    new = []
    changed = False
    pool = POOLS.get(subject, POOLS["english"])
    used = {norm(o) for o in opts}
    for o in opts:
        k = norm(o)
        if k in seen:
            repl = pick(pool, used)
            used.add(norm(repl))
            new.append(repl)
            changed = True
        else:
            seen.add(k)
            new.append(o)
    if c not in new:
        new.append(c)
    if changed:
        it["options"] = new
    return changed


def main() -> int:
    n_items = 0
    n_files = 0
    for path in sorted(DATA.rglob("*.json")):
        subject = path.stem
        data = json.loads(path.read_text(encoding="utf-8"))
        file_n = 0
        for it in data:
            qid = it.get("id")
            touched = False
            if qid in ID_FIXES:
                it.update(ID_FIXES[qid])
                touched = True
            if qid in SEED_IDS:
                it["options"] = list(SEED_OPTS)
                it["correct"] = "Water, warmth, and air"
                it["fact"] = SEED_FACT
                touched = True
            if qid in SNOW_IDS:
                it["question"] = SNOW_Q
                it["fact"] = SNOW_FACT
                touched = True
            if qid in COMPARE_IDS:
                opts = [str(o) for o in it.get("options") or []]
                c = str(it.get("correct") or "")
                it["options"] = [COMPARE_WRONG if norm(o) == "differences" and o != c else o for o in opts]
                touched = True
            if qid in EFFECT_IDS:
                it["question"] = EFFECT_Q
                it["fact"] = EFFECT_FACT
                touched = True
            if qid in FACT_BY_ID:
                it["fact"] = FACT_BY_ID[qid]
                touched = True
            if apply_patterns(it, subject):
                touched = True
            if scrub_junk(it, subject):
                touched = True
            if unique_opts(it, subject):
                touched = True
            # keep correct in options
            opts = [str(o) for o in (it.get("options") or [])]
            c = str(it.get("correct") or "")
            if c and c not in opts:
                opts[-1] = c
                it["options"] = opts
                touched = True
            if touched:
                file_n += 1
                n_items += 1
        if file_n:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"{path.relative_to(ROOT)}: {file_n}")
            n_files += 1
    print(f"Updated {n_items} items in {n_files} files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
