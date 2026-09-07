#!/usr/bin/env python3
"""Hand-reviewed Grade 5 history polish: replace K stems, enrich thin facts."""
from __future__ import annotations

import json
from pathlib import Path

PATH = Path(__file__).resolve().parents[1] / "data" / "grade5" / "history.json"

# Too young for 5th — replace the whole item
REPLACE = {
    "g5-hist-037": {
        "question": "The First Continental Congress (1774) met to…",
        "options": [
            "Plan a protest of British laws and taxes",
            "Write the U.S. Constitution",
            "Declare war on France",
            "Elect the first President",
        ],
        "correct": "Plan a protest of British laws and taxes",
        "fact": "In 1774, delegates from 12 colonies met in Philadelphia. They wanted Britain to change unfair laws — a step toward independence two years later.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g5-hist-050": {
        "question": "The Oregon Trail was mainly used by…",
        "options": [
            "Wagon families heading west in the 1840s",
            "Civil War armies only",
            "Pilgrims in 1620",
            "Astronauts in the 1960s",
        ],
        "correct": "Wagon families heading west in the 1840s",
        "fact": "The Oregon Trail was a 2,000-mile wagon route from Missouri toward Oregon. Tens of thousands used it in the mid-1800s, facing rivers, weather, and disease.",
        "difficulty": 2,
        "tier": "onlevel",
    },
    "g5-hist-063": {
        "question": "The Underground Railroad was…",
        "options": [
            "A secret network that helped enslaved people escape",
            "A real train company owned by the government",
            "A Civil War battle plan",
            "A subway under Washington, D.C.",
        ],
        "correct": "A secret network that helped enslaved people escape",
        "fact": "The Underground Railroad was not a real railroad. It was people, safe houses, and secret routes that helped enslaved people reach freedom, often in the North or Canada.",
        "difficulty": 2,
        "tier": "onlevel",
    },
    "g5-hist-072": {
        "question": "Valley Forge is remembered because…",
        "options": [
            "Washington’s army survived a brutal winter and trained",
            "The Constitution was signed there",
            "The Civil War ended there",
            "Pilgrims landed there",
        ],
        "correct": "Washington’s army survived a brutal winter and trained",
        "fact": "At Valley Forge (1777–1778) the Continental Army suffered cold and hunger, then trained into a stronger force. It became a symbol of perseverance in the Revolution.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g5-hist-089": {
        "question": "The Trail of Tears refers to…",
        "options": [
            "Forced removal of Cherokee and other nations from their lands",
            "A pioneer wagon shortcut to Oregon",
            "A Civil War retreat",
            "The path to Independence Hall",
        ],
        "correct": "Forced removal of Cherokee and other nations from their lands",
        "fact": "In the 1830s the U.S. forced Cherokee and other nations west after the Indian Removal Act (1830). Thousands died on the journey later called the Trail of Tears.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g5-hist-112": {
        "question": "The Bill of Rights was added to the Constitution in…",
        "options": [
            "1791",
            "1776",
            "1865",
            "1781",
        ],
        "correct": "1791",
        "fact": "The first ten amendments — the Bill of Rights — were ratified in 1791 after Antifederalists demanded written protections for speech, religion, and fair trials.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g5-hist-117": {
        "question": "The 15th Amendment (1870) says states cannot deny the vote because of…",
        "options": [
            "Race",
            "Age under 18",
            "Gender",
            "Which state you live in",
        ],
        "correct": "Race",
        "fact": "The 15th Amendment says the right to vote cannot be denied because of race. Later Jim Crow laws still blocked many Black voters until the Voting Rights Act of 1965.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g5-hist-123": {
        "question": "Ellis Island is famous as…",
        "options": [
            "A main U.S. immigrant inspection station (1892–1954)",
            "The first English colony",
            "A Civil War prison",
            "The U.N. headquarters",
        ],
        "correct": "A main U.S. immigrant inspection station (1892–1954)",
        "fact": "Millions of immigrants were processed at Ellis Island in New York Harbor. Nearby, the Statue of Liberty became a symbol of arrival and hope.",
        "difficulty": 2,
        "tier": "onlevel",
    },
    "g5-hist-127": {
        "question": "Lincoln’s Gettysburg Address (1863) is best known for…",
        "options": [
            "Saying the nation should have a “new birth of freedom”",
            "Declaring war on Britain",
            "Buying the Louisiana Territory",
            "Ending World War I",
        ],
        "correct": "Saying the nation should have a “new birth of freedom”",
        "fact": "After the Battle of Gettysburg, Lincoln’s short speech said the Civil War tested whether a nation “conceived in liberty” could last — and called for a new birth of freedom.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g5-hist-132": {
        "question": "The 14th Amendment (1868) is most famous for…",
        "options": [
            "Citizenship and equal protection under the law",
            "Abolishing slavery by itself",
            "Giving women the vote",
            "Creating the Electoral College",
        ],
        "correct": "Citizenship and equal protection under the law",
        "fact": "The 14th Amendment made formerly enslaved people citizens and promised “equal protection of the laws.” Courts still use it in civil-rights cases.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g5-hist-137": {
        "question": "The Homestead Act (1862) offered…",
        "options": [
            "Free or cheap western land if settlers farmed it",
            "Free passage on the Mayflower",
            "A job in a New Deal program",
            "A seat in the Senate",
        ],
        "correct": "Free or cheap western land if settlers farmed it",
        "fact": "The Homestead Act let citizens claim 160 acres if they lived on and improved the land. It sped western settlement and pushed Native nations off more territory.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g5-hist-140": {
        "question": "Eli Whitney’s cotton gin (1793) made it faster to…",
        "options": [
            "Clean seeds from cotton",
            "Spin wool into cloth",
            "Build steam engines",
            "Print newspapers",
        ],
        "correct": "Clean seeds from cotton",
        "fact": "The cotton gin pulled seeds from cotton much faster. Cotton profits soared in the South — and so did the demand for enslaved labor.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g5-hist-146": {
        "question": "Sacagawea is best known for…",
        "options": [
            "Guiding and interpreting for Lewis and Clark",
            "Writing the Declaration of Independence",
            "Leading the Montgomery Bus Boycott",
            "Founding Jamestown",
        ],
        "correct": "Guiding and interpreting for Lewis and Clark",
        "fact": "Sacagawea, a Lemhi Shoshone woman, traveled with the Corps of Discovery (1805–1806). Her knowledge of languages and land helped the expedition reach the Pacific.",
        "difficulty": 2,
        "tier": "onlevel",
    },
    "g5-hist-150": {
        "question": "Jamestown (1607) is important because it was…",
        "options": [
            "The first permanent English settlement in America",
            "The first Spanish mission in California",
            "The Pilgrims’ landing place",
            "The U.S. capital during the Revolution",
        ],
        "correct": "The first permanent English settlement in America",
        "fact": "English colonists founded Jamestown, Virginia, in 1607. They struggled with hunger and conflict with the Powhatan, then grew tobacco as a cash crop.",
        "difficulty": 2,
        "tier": "onlevel",
    },
    "g5-hist-155": {
        "question": "The Seneca Falls Convention (1848) is remembered for…",
        "options": [
            "Launching an organized U.S. women’s rights movement",
            "Ending the Civil War",
            "Writing the Bill of Rights",
            "Founding the United Nations",
        ],
        "correct": "Launching an organized U.S. women’s rights movement",
        "fact": "At Seneca Falls, New York, organizers including Elizabeth Cady Stanton issued the Declaration of Sentiments, demanding equal rights — including the vote.",
        "difficulty": 3,
        "tier": "onlevel",
    },
    "g5-hist-164": {
        "question": "The 26th Amendment (1971) set the national voting age at…",
        "options": [
            "18",
            "21",
            "16",
            "25",
        ],
        "correct": "18",
        "fact": "During the Vietnam War, people argued that if 18-year-olds could be drafted, they should vote. The 26th Amendment lowered the voting age from 21 to 18.",
        "difficulty": 3,
        "tier": "onlevel",
    },
}

# Extra teaching detail — keep the item, upgrade the fact
FACTS = {
    "g5-hist-001": "The Electoral College formally elects the President. Most states give all their electors to the statewide popular-vote winner; 270 electoral votes wins.",
    "g5-hist-006": "Thomas Jefferson drafted most of the Declaration of Independence in 1776. He later served as the third U.S. President and bought the Louisiana Territory.",
    "g5-hist-020": "July 4, 1776 is the date Congress adopted the Declaration of Independence. That is why Americans call it Independence Day.",
    "g5-hist-021": "There are 50 stars, one per state. The 50-star flag dates from 1960, after Hawaii became a state in 1959.",
    "g5-hist-031": "July 4 fireworks mark Independence Day — Congress adopted the Declaration of Independence on July 4, 1776.",
    "g5-hist-032": "France gave the Statue of Liberty to the United States. It was dedicated in New York Harbor in 1886 as a symbol of freedom and friendship.",
    "g5-hist-045": "Goods are things you can touch and sell — a shirt, a loaf of bread. A haircut is not a good; it is a service.",
    "g5-hist-051": "A tradition is a practice passed down, like a holiday meal or a graduation ceremony. Traditions help a culture remember what it values.",
    "g5-hist-053": "A mayor is usually the elected leader of a city. The job is local — not the same as a governor (state) or the President (nation).",
    "g5-hist-065": "A timeline puts events in order so you can see what came first and what followed. Historians use that order to think about causes and effects.",
    "g5-hist-077": "Services are work people do for others — teaching, nursing, or repairing a car. You cannot put a service on a store shelf the way you can a good.",
    "g5-hist-078": "In U.S. elections, voting is how citizens 18 and older choose leaders. The 26th Amendment set that national voting age in 1971.",
    "g5-hist-091": "Mount Rushmore in South Dakota shows Washington, Jefferson, Theodore Roosevelt, and Lincoln — four presidents carved into the Black Hills.",
    "g5-hist-093": "Freedom of speech is protected by the First Amendment. It means the government cannot punish you just for an opinion — it does not mean you can shout threats.",
    "g5-hist-102": "A monument, like the Lincoln Memorial or a local war memorial, is built so people remember a person or event long after it happened.",
    "g5-hist-116": "The Atlantic Ocean is east of the United States. Colonial ships from Europe crossed it; the East Coast still faces that ocean.",
    "g5-hist-124": "Indigenous nations lived across North America for thousands of years before the United States existed. Hundreds of tribal nations are still here today.",
    "g5-hist-136": "Traditions are practices a group passes down — songs, holidays, foods. They change slowly, but they are not accidents; people keep them on purpose.",
    "g5-hist-141": "The Pledge of Allegiance is a promise of loyalty to the flag and the republic. It was written in 1892; the words “under God” were added in 1954.",
    "g5-hist-149": "Monuments mark people or events so later generations remember — the Washington Monument, a battlefield marker, or a local statue.",
    "g5-hist-159": "Japan attacked the U.S. fleet at Pearl Harbor, Hawaii, on December 7, 1941. The next day Congress declared war and the U.S. entered World War II.",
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
