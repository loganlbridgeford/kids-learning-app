#!/usr/bin/env python3
"""Grade 6 history polish: replace K stems, fix off-topic facts."""
from __future__ import annotations

import json
from pathlib import Path

PATH = Path(__file__).resolve().parents[1] / "data" / "grade6" / "history.json"

REPLACE = {
    "g6-hist-002": {
        "question": "Brown v. Board of Education (1954) said…",
        "options": [
            "Segregated public schools are unconstitutional",
            "Slavery is abolished",
            "Women can vote",
            "The President serves two terms",
        ],
        "correct": "Segregated public schools are unconstitutional",
        "fact": "The Supreme Court ruled that “separate but equal” schools were not equal. Brown helped dismantle legal school segregation.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-003": {
        "question": "The Dust Bowl of the 1930s was…",
        "options": [
            "Drought and dust storms that wrecked Great Plains farms",
            "A Civil War campaign",
            "A gold rush in California",
            "A hurricane on the East Coast",
        ],
        "correct": "Drought and dust storms that wrecked Great Plains farms",
        "fact": "In the 1930s, drought plus over-plowed soil sent dust storms across the Plains. Many farm families left for California during the Great Depression.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-005": {
        "question": "The Voting Rights Act of 1965 was meant to…",
        "options": [
            "Stop states from blocking people from voting because of race",
            "Lower the voting age to 16",
            "Create the Electoral College",
            "End the Civil War",
        ],
        "correct": "Stop states from blocking people from voting because of race",
        "fact": "After Selma and other protests, the 1965 law banned literacy tests and other tricks used to keep Black citizens from voting.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-008": {
        "question": "The 22nd Amendment limits a president to…",
        "options": [
            "Two elected terms",
            "One six-year term",
            "As many terms as they win",
            "Four two-year terms",
        ],
        "correct": "Two elected terms",
        "fact": "After Franklin D. Roosevelt won four times, the 22nd Amendment (1951) capped presidents at two elected terms — eight years in normal cases.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-027": {
        "question": "Shays’ Rebellion (1786–87) worried leaders because…",
        "options": [
            "It showed the national government under the Articles was too weak",
            "It started the Civil War",
            "It ended British rule",
            "It created the United Nations",
        ],
        "correct": "It showed the national government under the Articles was too weak",
        "fact": "Massachusetts farmers, many of them veterans, rebelled over debts and taxes. The weak national government could barely respond — a push toward the Constitution.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-030": {
        "question": "D-Day (June 6, 1944) was…",
        "options": [
            "The Allied invasion of Nazi-occupied France",
            "The attack on Pearl Harbor",
            "The end of the Civil War",
            "The signing of the Declaration",
        ],
        "correct": "The Allied invasion of Nazi-occupied France",
        "fact": "On D-Day, Allied troops landed in Normandy, France. It opened a western front against Nazi Germany and helped end World War II in Europe.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-049": {
        "question": "The 24th Amendment (1964) banned…",
        "options": [
            "Poll taxes in federal elections",
            "The military draft",
            "Presidential vetoes",
            "State governments",
        ],
        "correct": "Poll taxes in federal elections",
        "fact": "Some states charged a poll tax to vote, which blocked many poor and Black citizens. The 24th Amendment made that tax illegal in federal elections.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-052": {
        "question": "Japanese American internment in WWII means…",
        "options": [
            "The U.S. forced many Japanese Americans into camps",
            "Japan interned U.S. senators",
            "A volunteer work program",
            "A type of military medal",
        ],
        "correct": "The U.S. forced many Japanese Americans into camps",
        "fact": "After Pearl Harbor, about 120,000 Japanese Americans — most of them U.S. citizens — were forced from their homes into camps. The U.S. later apologized.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-054": {
        "question": "The Missouri Compromise (1820) tried to…",
        "options": [
            "Keep a balance of slave and free states",
            "End the Revolutionary War",
            "Create Social Security",
            "Buy Alaska",
        ],
        "correct": "Keep a balance of slave and free states",
        "fact": "Missouri entered as a slave state and Maine as a free state. Slavery was limited north of a line in the Louisiana Territory — a temporary fix that later fell apart.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-067": {
        "question": "The League of Nations after WWI is remembered because…",
        "options": [
            "The U.S. Senate refused to join it",
            "It won World War II",
            "It wrote the U.S. Constitution",
            "It ended slavery",
        ],
        "correct": "The U.S. Senate refused to join it",
        "fact": "President Wilson backed the League of Nations to keep peace after World War I, but the Senate rejected the treaty. The later United Nations tried a similar idea after WWII.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-079": {
        "question": "The First Amendment protects all of these EXCEPT…",
        "options": [
            "The right to a lawyer in a criminal trial",
            "Freedom of speech",
            "Freedom of religion",
            "Freedom of the press",
        ],
        "correct": "The right to a lawyer in a criminal trial",
        "fact": "The First Amendment covers speech, religion, press, assembly, and petition. The right to a lawyer is mainly the Sixth Amendment.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-083": {
        "question": "A U.S. census happens every…",
        "options": [
            "10 years",
            "4 years",
            "2 years",
            "50 years",
        ],
        "correct": "10 years",
        "fact": "The Constitution requires a count of the population every 10 years. The census decides how many House seats each state gets.",
        "difficulty": 2,
        "tier": "onlevel",
    },
    "g6-hist-087": {
        "question": "Impeachment in the U.S. means…",
        "options": [
            "The House accuses an official; the Senate holds a trial",
            "Voters immediately remove a president",
            "The Supreme Court fires a president",
            "A president resigns automatically",
        ],
        "correct": "The House accuses an official; the Senate holds a trial",
        "fact": "Impeachment is a charge, not an automatic removal. The House impeaches; the Senate tries the case and can convict and remove the official.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-089": {
        "question": "The Berlin Wall (1961–1989) became a symbol of…",
        "options": [
            "The Cold War split between East and West",
            "The American Revolution",
            "The Louisiana Purchase",
            "The Great Depression",
        ],
        "correct": "The Cold War split between East and West",
        "fact": "East Germany built the wall to stop people fleeing to West Berlin. When it fell in 1989, it marked the Cold War’s endgame in Europe.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-098": {
        "question": "The Spanish-American War (1898) made the U.S. a power in…",
        "options": [
            "The Caribbean and the Pacific (including the Philippines)",
            "Only the original 13 colonies",
            "Antarctica",
            "The Louisiana Territory",
        ],
        "correct": "The Caribbean and the Pacific (including the Philippines)",
        "fact": "After a short war with Spain, the U.S. took control of Puerto Rico, Guam, and the Philippines and became more of an overseas power.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-100": {
        "question": "The Little Rock Nine (1957) were…",
        "options": [
            "Black students who integrated Central High with federal help",
            "A Civil War cavalry unit",
            "The first U.S. astronauts",
            "Authors of the Federalist Papers",
        ],
        "correct": "Black students who integrated Central High with federal help",
        "fact": "Nine Black students entered Little Rock Central High after Brown v. Board. The president sent federal troops when the state tried to block them.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-111": {
        "question": "A filibuster in the U.S. Senate is…",
        "options": [
            "A long delay used to block a vote",
            "A type of tax on imports",
            "A presidential veto",
            "A census form",
        ],
        "correct": "A long delay used to block a vote",
        "fact": "A filibuster can stall Senate action by extending debate. Ending one usually takes a supermajority (cloture), so a minority can slow a bill.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-114": {
        "question": "The Federalist Papers were written to…",
        "options": [
            "Persuade people to ratify the Constitution",
            "Declare independence from Britain",
            "End the Civil War",
            "Create the New Deal",
        ],
        "correct": "Persuade people to ratify the Constitution",
        "fact": "Hamilton, Madison, and Jay wrote the Federalist Papers (1787–88) to explain the new Constitution and argue New York should ratify it.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-132": {
        "question": "NATO, formed in 1949, is…",
        "options": [
            "A military alliance of the U.S. and other democracies",
            "A Civil War peace treaty",
            "The U.S. tax agency",
            "A colonial trading company",
        ],
        "correct": "A military alliance of the U.S. and other democracies",
        "fact": "NATO (North Atlantic Treaty Organization) was a Cold War alliance: an attack on one member was treated as an attack on all.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-139": {
        "question": "The Great Migration (about 1910–1970) was…",
        "options": [
            "Millions of Black Americans moving from the South to northern cities",
            "Pilgrims sailing to Plymouth",
            "Settlers on the Oregon Trail",
            "Soldiers returning from World War I only",
        ],
        "correct": "Millions of Black Americans moving from the South to northern cities",
        "fact": "Seeking jobs and escaping Jim Crow, millions of Black families moved to cities like Chicago, Detroit, and New York. It reshaped U.S. culture and politics.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-143": {
        "question": "The 18th Amendment started Prohibition, which…",
        "options": [
            "Banned making and selling alcohol in the U.S.",
            "Gave women the vote",
            "Freed enslaved people",
            "Created Social Security",
        ],
        "correct": "Banned making and selling alcohol in the U.S.",
        "fact": "Prohibition (1920–1933) banned most alcohol. It boosted illegal speakeasies and was repealed by the 21st Amendment.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-151": {
        "question": "A tariff is…",
        "options": [
            "A tax on imported goods",
            "A type of river",
            "A Supreme Court justice",
            "A state capital",
        ],
        "correct": "A tax on imported goods",
        "fact": "Tariffs raise the price of foreign goods so homemade products can compete. They have been a U.S. political fight since Hamilton’s time.",
        "difficulty": 2,
        "tier": "onlevel",
    },
    "g6-hist-155": {
        "question": "The GI Bill after WWII mainly helped veterans…",
        "options": [
            "Pay for college and buy homes",
            "Declare war",
            "Join the Senate automatically",
            "Avoid the draft forever",
        ],
        "correct": "Pay for college and buy homes",
        "fact": "The 1944 GI Bill paid for education and backed home loans for millions of returning veterans. It grew the middle class — though not equally for all.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g6-hist-163": {
        "question": "The Cuban Missile Crisis (1962) was…",
        "options": [
            "A standoff when the Soviet Union placed missiles in Cuba",
            "The start of the Spanish-American War",
            "A Civil War naval battle",
            "The Boston Tea Party at sea",
        ],
        "correct": "A standoff when the Soviet Union placed missiles in Cuba",
        "fact": "For 13 days the U.S. and Soviet Union came close to nuclear war. The Soviets removed the missiles; the U.S. later removed some from Turkey.",
        "difficulty": 3,
        "tier": "onlevel",
    },
}

FACTS = {
    "g6-hist-001": "The United Nations was founded in 1945 after World War II so countries could talk, send peacekeepers, and try to prevent another world war.",
    "g6-hist-007": "Courts hear both sides and apply the law. The Supreme Court can also strike down a law that breaks the Constitution (judicial review).",
    "g6-hist-031": "A general election is the main vote that fills the office — not the party primary. In November, voters choose among the nominees (and sometimes independents).",
    "g6-hist-034": "The Mayflower brought the Pilgrims to Cape Cod in 1620. Before landing they signed the Mayflower Compact, an early written plan for self-government.",
    "g6-hist-038": "Article I of the Constitution gives Congress — not the President alone — the power to declare war, so that decision is shared.",
    "g6-hist-102": "Federalism splits power between the national government and the states. Only the federal government prints money; states run most schools.",
    "g6-hist-116": "Delegates wrote the Constitution in Philadelphia in 1787 to replace the weak Articles of Confederation. It is still the supreme law.",
    "g6-hist-138": "The Electoral College formally elects the President. Most states give all electors to the statewide winner; 270 electoral votes wins.",
    "g6-hist-146": "A primary is how a party picks its nominee before the general election. It is not the same as the Electoral College, which comes later.",
    "g6-hist-014": "The 13th Amendment (1865) abolished slavery after the Civil War. The 14th and 15th then addressed citizenship and voting.",
    "g6-hist-159": "Mount Rushmore shows Washington, Jefferson, Theodore Roosevelt, and Lincoln carved into the Black Hills of South Dakota.",
    "g6-hist-160": "Japan attacked Pearl Harbor, Hawaii, on December 7, 1941. Congress declared war the next day and the U.S. entered World War II.",
    "g6-hist-161": "France gave the Statue of Liberty; it was dedicated in New York Harbor in 1886 as a symbol of freedom and welcome.",
    "g6-hist-141": "George Washington was the first President (1789–1797). He had led the Continental Army and later set the two-term tradition others followed until FDR.",
}


def main() -> int:
    data = json.loads(PATH.read_text(encoding="utf-8"))
    n_rep = n_fact = 0
    for it in data:
        iid = it.get("id")
        if iid in REPLACE:
            it.update(REPLACE[iid])
            it["type"] = "multiple"
            n_rep += 1
        elif iid in FACTS:
            it["fact"] = FACTS[iid]
            n_fact += 1
    PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Replaced {n_rep} too-young items; enriched {n_fact} facts; bank {len(data)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
