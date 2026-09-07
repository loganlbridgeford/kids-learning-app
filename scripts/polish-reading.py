#!/usr/bin/env python3
"""Reading 6→K polish: replace leftover K stems in 2–6; enrich facts."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# id -> (question, options, correct, fact) or None to skip replace
G6_REP = {
    "g6-read-153": (
        "Satire is writing that…",
        ["Uses humor or exaggeration to criticize something", "Only lists facts with no opinion", "Is always a love poem", "Retells a fable for toddlers"],
        "Uses humor or exaggeration to criticize something",
        "Satire pokes fun at a problem so readers notice it — think a cartoon that exaggerates a rule until it looks silly. The joke has a point.",
    ),
}
G6_FACTS = {
    "g6-read-007": "Theme is the big life idea a story explores — courage, friendship, justice — not just “what happened.” You infer it from what characters do.",
    "g6-read-046": "Mood is the feeling you get while reading — tense, cozy, gloomy. Authors build it with setting, weather, and word choice.",
    "g6-read-050": "Tone is the author’s attitude: sarcastic, serious, hopeful. Mood is how you feel; tone is how the writer sounds.",
    "g6-read-115": "Strong evidence is on-topic, specific, and from a trustworthy place. A quoted line beats “I just feel like it.”",
}

G5_REP = {
    "g5-read-134": (
        "A memoir is…",
        ["A true story a person writes about their own life", "A made-up fairy tale", "A list of chapter titles", "A poem that must rhyme"],
        "A true story a person writes about their own life",
        "A memoir is nonfiction from memory — one person’s real experiences. A biography is someone else writing that life story.",
    ),
}

G4_REP = {
    "g4-read-038": (
        "A glossary is found…",
        ["In the back of a book, defining important words", "On the front cover only", "In the middle of a poem", "Instead of a title"],
        "In the back of a book, defining important words",
        "A glossary is a mini-dictionary for that book. Nonfiction uses it so you can check a word without leaving the topic.",
    ),
}

G3_REP = {
    "g3-read-112": (
        "The difference between the author and the narrator is…",
        ["The author writes the book; the narrator tells the story", "They are always the same person", "The narrator prints the pages", "The author only draws pictures"],
        "The author writes the book; the narrator tells the story",
        "The author is the real writer. The narrator is the voice inside the story — sometimes a character (“I”), sometimes an outsider (“he/she”).",
    ),
}

# Grade 2: pull print-skill K items; keep retell/fiction as 1–2 blend
G2_REP = {
    "g2-read-010": (
        "An illustrator’s pictures can…",
        ["Show setting and feelings the words skip", "Replace the need to read any words", "Only decorate the cover", "Change the author’s name"],
        "Show setting and feelings the words skip",
        "Illustrators tell part of the story. Faces, weather, and background details are clues — not just pretty extras.",
    ),
    "g2-read-014": (
        "A table of contents helps you…",
        ["Find chapters and page numbers in order", "Define every hard word", "See who drew the pictures", "Retell the ending first"],
        "Find chapters and page numbers in order",
        "The contents list is the book’s map: chapter titles plus the page each one starts on.",
    ),
    "g2-read-016": (
        "A fact is different from an opinion because a fact…",
        ["Can be checked as true", "Is what someone likes best", "Must use the word “I”", "Can never be in a book"],
        "Can be checked as true",
        "“Water freezes at 0°C” is a fact. “Ice cream is the best” is an opinion. Good readers know which is which.",
    ),
    "g2-read-030": (
        "Sequence in a story means…",
        ["The order events happen", "How many pictures there are", "The author’s last name", "Whether the book is thick"],
        "The order events happen",
        "Sequence is first, next, then, last. Words like after and finally are sequence clues.",
    ),
    "g2-read-033": (
        "The problem in a story is…",
        ["What goes wrong for the characters", "Always the last page", "The same as the setting", "Who printed the book"],
        "What goes wrong for the characters",
        "Stories need a problem (conflict). The plot is how characters try to fix it until the ending.",
    ),
    "g2-read-041": (
        "A heading in nonfiction…",
        ["Names what a section is about", "Tells the whole story ending", "Is only on the back cover", "Must be a complete paragraph"],
        "Names what a section is about",
        "Headings split a nonfiction book into chunks so you can scan for the part you need.",
    ),
    "g2-read-050": (
        "When you infer, you…",
        ["Use clues plus what you know to figure something out", "Only copy the first sentence", "Skip the hard parts", "Read every word backward"],
        "Use clues plus what you know to figure something out",
        "The author may not say “she is angry.” Crossed arms + a slammed door + what you know = you infer she is angry.",
    ),
    "g2-read-054": (
        "A caption is…",
        ["The words under a picture that explain it", "The author’s birthday", "A type of chapter", "The last line of a poem only"],
        "The words under a picture that explain it",
        "Captions tell what a photo or diagram shows. In science and history books they are as important as the paragraph.",
    ),
    "g2-read-060": (
        "Context clues are…",
        ["Hints in nearby words that unlock a new word", "Pictures only on the cover", "The page number", "A list of rhyming words"],
        "Hints in nearby words that unlock a new word",
        "If you don’t know “enormous,” the next words “as big as a bus” are context clues. Try those before giving up.",
    ),
    "g2-read-075": (
        "Compare and contrast means you look for…",
        ["How things are alike and how they are different", "Only the first letter", "Who is louder", "The newest copyright date"],
        "How things are alike and how they are different",
        "Compare = alike. Contrast = different. A Venn diagram is built for this job.",
    ),
    "g2-read-078": (
        "A fable usually teaches…",
        ["A moral or lesson", "Only how to cook", "The names of all 50 states", "How to hold a pencil"],
        "A moral or lesson",
        "Fables are short stories, often with animal characters, that teach a lesson — like “slow and steady wins.”",
    ),
    "g2-read-089": (
        "The setting of a story is…",
        ["Where and when it happens", "The author’s real address", "Always a school", "The last word on the page"],
        "Where and when it happens",
        "Setting is time + place: a forest at night, a classroom on Monday. It changes what characters can do.",
    ),
}

G2_KEEP_FACTS = {
    "g2-read-005": "If a word is new, use nearby words and pictures, then sound it out. That’s using context — not guessing from thin air.",
    "g2-read-055": "A book of real farm-animal facts is nonfiction. Talking dragons are fiction, even if the pictures look real.",
    "g2-read-063": "People read to learn (directions, science, news) and to enjoy stories. Both count as real reading.",
    "g2-read-070": "The beginning introduces characters and setting. That’s how you know where you are before the problem starts.",
    "g2-read-074": "To retell is to say the important parts again, in order, in your own words — beginning, middle, and end.",
    "g2-read-093": "A talking-dragon story is make-believe (fiction). Nonfiction would give facts about real animals.",
}

G1_FACTS = {
    "g1-read-001": "Letters are the building blocks (A, B, C). Put letters together and you get a word, like C-A-T.",
    "g1-read-002": "A book of facts about real farm animals is nonfiction. A talking-animal story is fiction even if it feels true.",
    "g1-read-004": "Retell means say the story again in order: who, what happened first, next, and how it ended.",
    "g1-read-007": "Stuck on a word? Look at the picture, think about the story, and try the sounds. That’s how readers figure words out.",
    "g1-read-013": "A nursery rhyme is a short rhyming poem for kids, like “Twinkle, Twinkle.” The beat helps you remember it.",
    "g1-read-026": "The beginning is how the story starts — you meet the characters and see where they are.",
    "g1-read-027": "We read to learn new things and to enjoy stories. Both are good reasons to open a book.",
    "g1-read-029": "English pages start at the top left, then you move right along the line, then down to the next line.",
    "g1-read-031": "The title is usually on the front cover (and often the spine). It names the book.",
    "g1-read-032": "The illustrator draws the pictures. The author writes the words; sometimes one person does both.",
    "g1-read-033": "A talking-dragon story is make-believe. Real-life facts belong in nonfiction.",
    "g1-read-038": "We read English left to right. That’s why your finger starts on the left side of the line.",
    "g1-read-039": "Hold the book right side up with the front cover facing you. The spine is usually on the left.",
    "g1-read-044": "The cover protects the pages and shows the title and art so you know which book it is.",
    "g1-read-048": "Mood is the feeling you get — scary, happy, calm. If a character is scared, the mood might feel tense.",
    "g1-read-053": "A good reading friend listens when someone reads aloud and waits their turn. That helps everyone enjoy the story.",
    "g1-read-056": "Page numbers help you find your place if you stop and come back later.",
    "g1-read-060": "Theme is the big lesson, like “be kind” or “try again.” It is more than just what happened.",
    "g1-read-062": "A library is a place to borrow and read books. You take them home, then bring them back so others can read them too.",
    "g1-read-069": "Pictures show faces, places, and actions. They help you understand the story, especially if a word is new.",
    "g1-read-074": "Setting is when and where — a castle long ago, or a school today. It shapes what can happen.",
}

PREK_FACTS = {
    "prek-read-001": "Retell means tell the story again — who was in it and what happened, from start to finish.",
    "prek-read-003": "People read to learn and to enjoy stories. Both reasons are why we open books.",
    "prek-read-004": "Letters like A and B build words. The word cat is three letters put together.",
    "prek-read-005": "A book of real animal facts is true information. A talking-dragon book is a made-up story.",
    "prek-read-006": "If you don’t know a word, look at the picture and think about the story. Then try the first sound.",
    "prek-read-017": "Pictures help you see what is happening — smiles, rain, or a big surprise.",
    "prek-read-018": "Page numbers tell you which page you’re on, like a trail of numbers through the book.",
    "prek-read-034": "The cover is the outside of the book. It shows the name and a picture so you can pick it out.",
    "prek-read-038": "We read English words from left to right, the same way we write them.",
    "prek-read-043": "The illustrator is the person who draws the pictures. The author writes the words.",
    "prek-read-044": "A nursery rhyme is a short poem that rhymes, like “Humpty Dumpty.” Kids learn them by heart.",
    "prek-read-051": "The beginning is the start of the story — the first thing that happens.",
    "prek-read-054": "Start at the top left of the page, then go across, then down to the next line.",
    "prek-read-060": "A library is a place full of books you can borrow. Librarians help you find a good one.",
    "prek-read-069": "A talking-dragon story is make-believe. It is fun, but it did not really happen.",
    "prek-read-071": "Hold the book so the picture on the front is right side up and facing you.",
    "prek-read-074": "The title — the name of the book — is usually on the front cover.",
    "prek-read-075": "A good reading friend listens and doesn’t cover the pictures. Taking turns makes reading more fun.",
}


def apply_rep(path: Path, reps: dict, facts: dict) -> tuple[int, int]:
    data = json.loads(path.read_text(encoding="utf-8"))
    nr = nf = 0
    for it in data:
        iid = it["id"]
        if iid in reps:
            q, opts, c, fact = reps[iid]
            it.update(question=q, options=opts, correct=c, fact=fact, type="multiple",
                      difficulty=max(2, int(it.get("difficulty") or 2)), tier="onlevel")
            nr += 1
        elif iid in facts:
            it["fact"] = facts[iid]
            nf += 1
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return nr, nf, len(data)


def main() -> int:
    jobs = [
        ("grade6/reading.json", G6_REP, G6_FACTS),
        ("grade5/reading.json", G5_REP, {}),
        ("grade4/reading.json", G4_REP, {}),
        ("grade3/reading.json", G3_REP, {}),
        ("grade2/reading.json", G2_REP, G2_KEEP_FACTS),
        ("grade1/reading.json", {}, G1_FACTS),
        ("prek/reading.json", {}, PREK_FACTS),
    ]
    for rel, reps, facts in jobs:
        nr, nf, n = apply_rep(ROOT / "data" / rel, reps, facts)
        print(f"{rel}: replaced {nr}, facts {nf}, n={n}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
