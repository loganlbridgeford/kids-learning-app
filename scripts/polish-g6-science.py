#!/usr/bin/env python3
"""Grade 6 science: replace too-easy stems; fix off-topic facts."""
from __future__ import annotations

import json
from pathlib import Path

PATH = Path(__file__).resolve().parents[1] / "data" / "grade6" / "science.json"

REPLACE = {
    "g6-sci-022": (
        "Newton’s 3rd law says…",
        ["For every action there is an equal and opposite reaction", "Objects stop unless you keep watching them", "Heavier objects fall much faster in airless space", "Energy can be created in a closed system"],
        "For every action there is an equal and opposite reaction",
        "Push on a wall and the wall pushes back with the same force. A rocket moves forward because exhaust gas is pushed backward.",
    ),
    "g6-sci-031": (
        "Osmosis is mainly…",
        ["Water moving across a membrane toward more dissolved stuff", "Oil mixing with water", "Light bending in glass", "Sound echoing in a canyon"],
        "Water moving across a membrane toward more dissolved stuff",
        "In osmosis, water slips through a membrane toward the saltier side. That is why a raisin swells in water and a salad wilts with dressing.",
    ),
    "g6-sci-037": (
        "Mitosis is the process that…",
        ["Makes two cells with the same DNA for growth and repair", "Makes sex cells with half the chromosomes", "Turns food into rock", "Splits atoms in the sun"],
        "Makes two cells with the same DNA for growth and repair",
        "Mitosis copies a cell’s chromosomes and splits into two identical body cells. You use it to grow and heal a cut — not to make eggs or sperm (that’s meiosis).",
    ),
    "g6-sci-042": (
        "The sun is a star because it…",
        ["Makes its own light by fusing hydrogen into helium", "Only reflects light from Earth", "Is a hot planet", "Is a burning lump of coal"],
        "Makes its own light by fusing hydrogen into helium",
        "Stars shine from nuclear fusion in their cores. The sun is an average star — it looks huge only because it is so much closer than the others.",
    ),
    "g6-sci-051": (
        "An unbalanced force…",
        ["Changes an object’s motion", "Never exists on Earth", "Only pulls, never pushes", "Means two forces are exactly equal"],
        "Changes an object’s motion",
        "If forces on an object don’t cancel, it speeds up, slows down, or turns. Balanced forces keep motion steady (or keep it still).",
    ),
    "g6-sci-073": (
        "Homeostasis means a living thing…",
        ["Keeps internal conditions (like temperature) in a safe range", "Never changes at all", "Only lives in one habitat", "Stops using energy"],
        "Keeps internal conditions (like temperature) in a safe range",
        "Your body sweats to cool down and shivers to warm up. That balancing act is homeostasis — staying stable while the outside world changes.",
    ),
    "g6-sci-075": (
        "A keystone species is one that…",
        ["Has an outsized effect on its whole ecosystem", "Is always the biggest animal", "Never gets eaten", "Lives only in zoos"],
        "Has an outsized effect on its whole ecosystem",
        "Remove a keystone (like sea otters in a kelp forest) and the whole web can crash. The name means the species holds the arch together.",
    ),
    "g6-sci-086": (
        "Atomic number is the number of…",
        ["Protons in an atom’s nucleus", "Neutrons only", "Electrons in the outer ring only", "Molecules in a drop of water"],
        "Protons in an atom’s nucleus",
        "The atomic number identifies the element: 1 is hydrogen, 6 is carbon, 8 is oxygen. Change the proton count and you change the element.",
    ),
    "g6-sci-098": (
        "Convection moves heat by…",
        ["Currents in a fluid (liquid or gas)", "Direct touch only", "Empty-space radiation only", "Sound waves"],
        "Currents in a fluid (liquid or gas)",
        "Warm air rises, cool air sinks — a convection current. The same idea stirs soup on a stove and helps drive weather.",
    ),
    "g6-sci-099": (
        "Earth takes about one year to…",
        ["Revolve (orbit) once around the sun", "Rotate once on its axis", "Travel to Mars", "Complete one moon phase"],
        "Revolve (orbit) once around the sun",
        "Revolution around the sun takes about 365 days. Rotation (the daily spin) is what makes day and night.",
    ),
    "g6-sci-103": (
        "Metamorphic rocks form when…",
        ["Heat and pressure change existing rock", "Lava cools in the ocean only", "Sediment is first laid down", "Water freezes in a cloud"],
        "Heat and pressure change existing rock",
        "Marble comes from limestone squeezed and heated deep underground. The rock doesn’t melt all the way — it transforms.",
    ),
    "g6-sci-105": (
        "In a chemical equation, reactants are…",
        ["The starting substances on the left", "The leftovers only", "Always gases", "The arrow itself"],
        "The starting substances on the left",
        "Reactants → products. In 2H₂ + O₂ → 2H₂O, hydrogen and oxygen are the reactants; water is the product.",
    ),
    "g6-sci-112": (
        "The greenhouse effect is…",
        ["Some gases trapping heat in the atmosphere", "Greenhouses blocking all sunlight", "Plants turning into glass", "Winter frost on windows"],
        "Some gases trapping heat in the atmosphere",
        "Gases like carbon dioxide let sunlight in but hold some heat. Earth needs some of that blanket; extra gases can overheat the climate.",
    ),
    "g6-sci-113": (
        "A parasite…",
        ["Lives on or in a host and harms it", "Makes food from sunlight", "Breaks down dead logs only", "Always kills its host immediately"],
        "Lives on or in a host and harms it",
        "Ticks, tapeworms, and mistletoe take resources from a host. A good parasite usually keeps the host alive long enough to spread.",
    ),
    "g6-sci-117": (
        "Series vs parallel: in a series circuit…",
        ["There is one path; one break stops all bulbs", "Every bulb has its own path to the battery", "Electricity does not need a loop", "Bulbs cannot exist"],
        "There is one path; one break stops all bulbs",
        "Holiday lights on one wire go dark if one bulb fails. Parallel circuits give each bulb its own path, so the others can stay on.",
    ),
    "g6-sci-138": (
        "Meiosis produces…",
        ["Sex cells with half the usual chromosome number", "Two identical body cells", "Only plant cells", "Atoms of oxygen"],
        "Sex cells with half the usual chromosome number",
        "Meiosis makes sperm or eggs with 23 chromosomes in humans (not 46). Fertilization puts the full set back together.",
    ),
}

FACTS = {
    "g6-sci-004": "A hypothesis is a testable “if… then…” idea. Scientists change one variable, measure what happens, and keep everything else the same.",
    "g6-sci-008": "Protons have a positive charge and live in the nucleus. The number of protons is the atomic number — it names the element.",
    "g6-sci-017": "A cell is the smallest unit of life. Animals and plants are made of many cells; bacteria are often just one.",
    "g6-sci-025": "Photosynthesis uses light, water, and carbon dioxide to make sugar. Oxygen is the leftover gas animals breathe.",
    "g6-sci-044": "Soil anchors roots and stores water and minerals. Healthy soil is full of decomposers, not just “dirt.”",
    "g6-sci-094": "Photosynthesis happens in chloroplasts. The green pigment chlorophyll catches sunlight so the plant can make sugar.",
    "g6-sci-120": "Electrons are negative and move around the nucleus. Their flow in a wire is electric current.",
    "g6-sci-145": "In physics, work = force × distance in the direction of the force. Holding a heavy box still is tiring, but that formula counts it as zero work.",
    "g6-sci-012": "A dominant allele can hide a recessive one. Brown-eye alleles often mask blue — you still carry the hidden gene.",
    "g6-sci-034": "pH 7 is neutral (pure water). Below 7 is acidic — lemon juice is around 2. The scale is upside-down for “stronger acid.”",
    "g6-sci-132": "Bases are above pH 7. Soap and baking soda are everyday bases; they feel slippery and can neutralize acids.",
}


def main() -> int:
    data = json.loads(PATH.read_text(encoding="utf-8"))
    nr = nf = 0
    for it in data:
        iid = it["id"]
        if iid in REPLACE:
            q, opts, c, fact = REPLACE[iid]
            it.update(question=q, options=opts, correct=c, fact=fact, type="multiple",
                      difficulty=3, tier="onlevel")
            nr += 1
        elif iid in FACTS:
            it["fact"] = FACTS[iid]
            nf += 1
    PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"g6 science: replaced {nr}, facts {nf}, n={len(data)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
