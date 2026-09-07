#!/usr/bin/env python3
"""Replace leftover K/2 civics in Grade 3–4 history with on-level items."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

G4 = {
    "g4-hist-018": ("What was a main cause of the American Revolution?",
        ["Colonists wanted a say in laws and taxes", "They wanted to join France", "They opposed the Constitution", "They wanted a king in America"],
        "Colonists wanted a say in laws and taxes",
        "Britain taxed the colonies without giving them votes in Parliament. “No taxation without representation” became a Revolutionary slogan."),
    "g4-hist-023": ("The Declaration of Independence was adopted in…",
        ["1776", "1787", "1861", "1492"],
        "1776",
        "On July 4, 1776, Congress adopted the Declaration. It said the 13 colonies were a new nation, free from Britain."),
    "g4-hist-026": ("The Preamble to the Constitution begins with…",
        ["We the People", "Four score and seven years", "I have a dream", "Give me liberty"],
        "We the People",
        "“We the People” means the government’s power comes from citizens, not a king. It opens the Constitution written in 1787."),
    "g4-hist-034": ("Which branch of government makes federal laws?",
        ["Legislative (Congress)", "Executive (President)", "Judicial (courts)", "The military"],
        "Legislative (Congress)",
        "Congress — the Senate and House — writes and votes on federal laws. The President can sign or veto them."),
    "g4-hist-036": ("A region on a map is…",
        ["An area that shares features like climate or culture", "Always one city block", "The same as a continent", "A kind of river"],
        "An area that shares features like climate or culture",
        "Geographers group places into regions — the Southwest, New England — so they can study what those places have in common."),
    "g4-hist-037": ("The Bill of Rights is…",
        ["The first ten amendments protecting freedoms", "The Declaration of Independence", "A map of the 13 colonies", "A list of presidents"],
        "The first ten amendments protecting freedoms",
        "Added in 1791, the Bill of Rights protects speech, religion, the press, and fair trials so the new government could not take those away."),
    "g4-hist-045": ("A map scale helps you…",
        ["Compare map distance to real distance", "Name the capital city", "Color the oceans", "Find the author’s name"],
        "Compare map distance to real distance",
        "If one inch equals 100 miles, you can measure the map and estimate real-world distance. Scale turns a drawing into a measuring tool."),
    "g4-hist-046": ("The Revolutionary War ended with…",
        ["The Treaty of Paris (1783)", "The Civil War", "Pearl Harbor", "The Louisiana Purchase"],
        "The Treaty of Paris (1783)",
        "Britain recognized U.S. independence in 1783. The new nation then stretched roughly to the Mississippi River."),
    "g4-hist-056": ("The Louisiana Purchase (1803)…",
        ["Doubled U.S. land when Jefferson bought it from France", "Ended the Revolution", "Freed enslaved people", "Created the United Nations"],
        "Doubled U.S. land when Jefferson bought it from France",
        "For about $15 million the U.S. bought a huge territory from France. Lewis and Clark were soon sent to explore it."),
    "g4-hist-063": ("A primary source is…",
        ["Something made at the time, like a letter or photo", "A textbook written later", "A made-up story", "A map with no labels"],
        "Something made at the time, like a letter or photo",
        "A diary, speech, or photograph from the event is primary. A chapter in today’s textbook is usually secondary."),
    "g4-hist-067": ("Longitude lines measure…",
        ["East and west of the Prime Meridian", "North and south of the equator", "How tall a mountain is", "Ocean depth"],
        "East and west of the Prime Meridian",
        "Longitude lines run from pole to pole. 0° is the Prime Meridian in Greenwich, England."),
    "g4-hist-075": ("Scarcity in economics means…",
        ["There is not enough for everyone who wants it", "Prices are always zero", "Nobody wants anything", "Stores never close"],
        "There is not enough for everyone who wants it",
        "Because resources are limited, people and governments have to choose. That choice is the heart of economics."),
    "g4-hist-076": ("Federalism means power is…",
        ["Shared between the national government and the states", "Held by one king", "Only in city halls", "Only in the Supreme Court"],
        "Shared between the national government and the states",
        "Washington, D.C. handles war and money; states handle most schools and driver’s licenses. Both levels have real power."),
    "g4-hist-079": ("A compass rose on a map shows…",
        ["North, south, east, and west", "How many people live there", "The date it was drawn", "The price of the land"],
        "North, south, east, and west",
        "The compass rose is the direction finder. Most maps put north at the top, but the rose tells you for sure."),
    "g4-hist-085": ("The Industrial Revolution is known for…",
        ["Machines and factories changing how people worked", "The first Thanksgiving", "Ending World War II", "Writing the Constitution"],
        "Machines and factories changing how people worked",
        "In the 1800s, machines and factories replaced a lot of hand work. Cities grew as people left farms for mill and factory jobs."),
    "g4-hist-093": ("Checks and balances exist so that…",
        ["No branch of government gets too powerful", "Elections happen every month", "States cannot have governors", "The President writes all laws"],
        "No branch of government gets too powerful",
        "The President can veto a bill; Congress can override; courts can strike down an unconstitutional law. Each branch can check the others."),
    "g4-hist-102": ("Harriet Tubman is best known for…",
        ["Guiding people to freedom on the Underground Railroad", "Writing the Constitution", "Leading the Boston Tea Party", "Inventing the telephone"],
        "Guiding people to freedom on the Underground Railroad",
        "Tubman escaped slavery, then returned south many times to lead others north. The Underground Railroad was people and safe houses, not a real train."),
    "g4-hist-103": ("The 13th Amendment (1865)…",
        ["Abolished slavery in the United States", "Gave women the vote", "Created Congress", "Started the Revolution"],
        "Abolished slavery in the United States",
        "After the Civil War, the 13th Amendment made slavery illegal nationwide — stronger than Lincoln’s Emancipation Proclamation alone."),
    "g4-hist-108": ("Immigration in U.S. history means…",
        ["Moving to the United States to live", "Visiting for one weekend", "A type of tax", "A Civil War battle"],
        "Moving to the United States to live",
        "Wave after wave of immigrants built farms, cities, and factories. Ellis Island (1892–1954) processed millions arriving in New York."),
    "g4-hist-113": ("The Civil War (1861–1865) was fought mainly over…",
        ["Slavery and whether states could leave the Union", "Independence from Britain", "Who owned California gold", "World War I alliances"],
        "Slavery and whether states could leave the Union",
        "Eleven Southern states seceded. The Union fought to keep the nation together; slavery was the core conflict underneath."),
    "g4-hist-117": ("A secondary source is usually…",
        ["A later book or documentary about the past", "A letter written during the event", "A photo from that day", "A battlefield artifact"],
        "A later book or documentary about the past",
        "Your textbook is a secondary source: someone later explains what happened. Use it with primary sources, not instead of them."),
    "g4-hist-121": ("Memorial Day honors…",
        ["Americans who died in military service", "Everyone who ever voted", "The first President only", "Inventors of machines"],
        "Americans who died in military service",
        "Memorial Day is the last Monday in May. It is different from Veterans Day, which thanks all who served, living and dead."),
    "g4-hist-126": ("The equator is…",
        ["0° latitude around Earth’s middle", "0° longitude through England", "The North Pole", "A river in Africa"],
        "0° latitude around Earth’s middle",
        "Latitude 0° is the equator. Places near it are usually warm; the poles sit at 90° north and south."),
    "g4-hist-129": ("Congress is made of…",
        ["The Senate and the House of Representatives", "The President and Vice President", "Nine Supreme Court justices", "The 50 governors"],
        "The Senate and the House of Representatives",
        "Two senators come from each state. House seats depend on population. Together they are the legislative branch."),
    "g4-hist-130": ("Rosa Parks is remembered for…",
        ["A 1955 bus protest that helped start a boycott", "Writing the Bill of Rights", "Exploring the Louisiana Territory", "Signing the Declaration"],
        "A 1955 bus protest that helped start a boycott",
        "In Montgomery, Alabama, Parks refused to give up her seat. Her arrest helped launch a year-long bus boycott for equal rights."),
    "g4-hist-135": ("The executive branch’s main job is to…",
        ["Carry out and enforce laws", "Write all federal laws", "Decide if laws are constitutional", "Print textbooks"],
        "Carry out and enforce laws",
        "The President leads the executive branch. Cabinet departments (like Defense or Education) help put laws into action."),
    "g4-hist-142": ("A natural resource comes from…",
        ["Nature, like water, trees, soil, or oil", "A factory only", "A bank vault", "A classroom"],
        "Nature, like water, trees, soil, or oil",
        "People use natural resources to meet needs. Once some (like oil) are used up, they take millions of years to form again."),
    "g4-hist-053": None,  # keep stripes but enrich below
    "g4-hist-100": None,
}

G4_FACTS = {
    "g4-hist-053": "The 13 stripes stand for the original colonies. Stars were added later as new states joined — now 50 stars, still 13 stripes.",
    "g4-hist-100": "Each star is one state. Hawaii’s star made 50 in 1960. The stripes stay at 13 so we remember the first colonies.",
}

G3 = {
    "g3-hist-026": ("The three branches of the U.S. government are…",
        ["Legislative, executive, and judicial", "Army, navy, and air force", "Cities, towns, and farms", "Kings, queens, and knights"],
        "Legislative, executive, and judicial",
        "Congress makes laws, the President carries them out, and the courts interpret them. Splitting the jobs keeps any one group from doing everything."),
    "g3-hist-044": ("A citizen’s responsibilities can include…",
        ["Following laws and helping the community", "Ignoring rules", "Never voting when grown", "Hiding from neighbors"],
        "Following laws and helping the community",
        "Rights (like free speech) come with duties: obey laws, be honest, and look out for others. Older citizens also vote."),
    "g3-hist-049": ("The President lives and works in…",
        ["The White House in Washington, D.C.", "The U.S. Capitol only", "Mount Rushmore", "Independence Hall"],
        "The White House in Washington, D.C.",
        "Every President since John Adams has lived at 1600 Pennsylvania Avenue. The Capitol, nearby, is where Congress meets."),
    "g3-hist-070": ("Independence Day on July 4 celebrates…",
        ["The 1776 Declaration of Independence", "The end of the Civil War", "The first Thanksgiving", "Hawaii becoming a state"],
        "The 1776 Declaration of Independence",
        "Congress adopted the Declaration on July 4, 1776. That is why fireworks and parades happen on that date."),
    "g3-hist-079": ("In economics, a want is different from a need because…",
        ["You would like it, but you can live without it", "It is required to stay alive", "It is always free", "Only governments have wants"],
        "You would like it, but you can live without it",
        "Food and shelter are needs. A new video game is a want. Families budget because they cannot buy every want."),
    "g3-hist-122": ("A map legend (key) tells you…",
        ["What the symbols and colors mean", "Who the President is", "How to cook dinner", "The date of Independence Day"],
        "What the symbols and colors mean",
        "A star might mean a capital; blue might mean water. Without the legend you are only guessing."),
    "g3-hist-129": ("The United States is a country made of…",
        ["50 states plus a national government", "One giant city", "13 colonies that never changed", "Only Washington, D.C."],
        "50 states plus a national government",
        "Each state has its own capital and laws, but all share one Constitution and one President. That mix is called federalism."),
}


def apply(path: Path, replace: dict, facts: dict) -> tuple[int, int]:
    data = json.loads(path.read_text(encoding="utf-8"))
    nr = nf = 0
    for it in data:
        iid = it["id"]
        if iid in replace and replace[iid]:
            q, opts, c, fact = replace[iid]
            it.update({
                "question": q, "options": opts, "correct": c, "fact": fact,
                "type": "multiple", "difficulty": max(2, int(it.get("difficulty") or 2)),
                "tier": "onlevel",
            })
            nr += 1
        elif iid in facts:
            it["fact"] = facts[iid]
            nf += 1
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return nr, nf, len(data)


def main() -> int:
    # drop Nones from G4 replace
    g4 = {k: v for k, v in G4.items() if v}
    p4 = ROOT / "data/grade4/history.json"
    p3 = ROOT / "data/grade3/history.json"
    r4, f4, n4 = apply(p4, g4, G4_FACTS)
    r3, f3, n3 = apply(p3, G3, {})
    print(f"grade4: replaced {r4}, facts {f4}, n={n4}")
    print(f"grade3: replaced {r3}, facts {f3}, n={n3}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
