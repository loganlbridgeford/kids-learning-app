#!/usr/bin/env python3
"""Replace leftover K science stems in grades 3–5 with on-level items."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

G5 = {
    "g5-sci-035": (
        "Abiotic parts of an ecosystem are…",
        ["Nonliving things like water, soil, and sunlight", "Only the predators", "Only the plants", "Toys left in a park"],
        "Nonliving things like water, soil, and sunlight",
        "Abiotic means nonliving. Biotic means living. An ecosystem needs both — a pond is water and sunlight plus fish and plants.",
    ),
    "g5-sci-095": (
        "Mitochondria are called the cell’s powerhouses because they…",
        ["Release energy from food (cellular respiration)", "Store the cell’s DNA only", "Make the cell wall", "Catch sunlight like leaves"],
        "Release energy from food (cellular respiration)",
        "Mitochondria break down sugar with oxygen to make usable energy (ATP). Muscle cells are packed with them.",
    ),
    "g5-sci-096": (
        "Sound cannot travel through…",
        ["A vacuum (empty space)", "Air", "Water", "A wooden door"],
        "A vacuum (empty space)",
        "Sound needs a medium — air, water, or a solid — to carry vibrations. In space there is almost no air, so there is no sound to hear.",
    ),
    "g5-sci-101": (
        "A conductor of electricity is a material that…",
        ["Lets electric current flow easily, like copper", "Blocks current, like rubber", "Creates gravity", "Only works when frozen"],
        "Lets electric current flow easily, like copper",
        "Metals such as copper and aluminum are conductors. Wires are metal inside and plastic (an insulator) outside so the current stays in the wire.",
    ),
    "g5-sci-107": (
        "Volume is the amount of…",
        ["Space an object takes up", "Matter in an object (that’s mass)", "Heat in an object", "Light an object reflects"],
        "Space an object takes up",
        "Volume is space. You can measure a liquid in a graduated cylinder, or find a rock’s volume by how much water it displaces.",
    ),
    "g5-sci-116": (
        "A watershed is…",
        ["Land that drains into the same river or lake", "A building that stores rain barrels only", "The saltiest part of the ocean", "A type of cloud"],
        "Land that drains into the same river or lake",
        "Rain that hits your street may flow to a creek, then a river. Everyone in a watershed shares that water — and the pollution in it.",
    ),
    "g5-sci-132": (
        "An inherited trait is one you…",
        ["Get through genes from your parents", "Learn by practicing, like riding a bike", "Choose each morning", "Catch like a cold"],
        "Get through genes from your parents",
        "Eye color and dimples are inherited. Speaking English or playing piano is learned. Both shape who you are, but only one is in your DNA.",
    ),
    "g5-sci-153": (
        "Earth’s revolution around the sun takes about…",
        ["One year", "One day", "One month", "One hour"],
        "One year",
        "One trip around the sun is a year (~365 days). The daily spin (rotation) is what makes day and night.",
    ),
}

G4 = {
    "g4-sci-031": (
        "A magnet’s opposite poles…",
        ["Attract (north and south pull together)", "Always push apart", "Only work underwater", "Create sound"],
        "Attract (north and south pull together)",
        "Opposite poles attract; like poles (north-north or south-south) repel. The Earth itself is a giant magnet, which is why compasses work.",
    ),
    "g4-sci-041": (
        "Condensation is when…",
        ["Water vapor cools and becomes liquid", "Ice turns straight into gas", "Rocks melt into lava", "Sound turns into light"],
        "Water vapor cools and becomes liquid",
        "Dew on grass and fog on a mirror are condensation. It is the opposite of evaporation in the water cycle.",
    ),
    "g4-sci-067": (
        "The heart’s main job is to…",
        ["Pump blood through the body", "Digest food", "Make bones grow", "Filter air like a mask"],
        "Pump blood through the body",
        "The heart is a muscle that pushes blood in a loop. Blood carries oxygen and nutrients to cells and hauls carbon dioxide away.",
    ),
    "g4-sci-071": (
        "Friction usually…",
        ["Slows or resists sliding motion", "Makes objects float", "Turns night into day", "Creates new planets"],
        "Slows or resists sliding motion",
        "Rub your hands: friction makes heat. Sneaker treads use friction so you don’t slip. Ice has less friction, so you slide.",
    ),
    "g4-sci-084": (
        "Producers in a food chain are usually…",
        ["Plants that make their own food", "Lions", "Mushrooms only", "Rocks"],
        "Plants that make their own food",
        "Plants capture sunlight and make sugar. Every food chain starts with a producer; the rest are consumers or decomposers.",
    ),
    "g4-sci-113": (
        "Fossil fuels such as coal and oil…",
        ["Form over millions of years and are nonrenewable", "Grow back every spring", "Are made of pure oxygen", "Fall from clouds as rain"],
        "Form over millions of years and are nonrenewable",
        "Coal, oil, and natural gas stored ancient plant and plankton energy. Once we burn them, they are gone on a human timescale.",
    ),
    "g4-sci-118": (
        "Mass is different from weight because mass…",
        ["Stays the same; weight depends on gravity", "Changes every time you stand up", "Is measured in degrees", "Only liquids have mass"],
        "Stays the same; weight depends on gravity",
        "Your mass is the same on the moon, but you weigh less there because the moon’s gravity is weaker.",
    ),
    "g4-sci-132": (
        "Seasons happen mainly because…",
        ["Earth is tilted as it orbits the sun", "Earth gets much closer to the sun in summer", "The moon blocks the sun each winter", "Clouds turn off the sun"],
        "Earth is tilted as it orbits the sun",
        "Earth’s axis is tilted about 23.5°. The hemisphere tilted toward the sun gets more direct light — that’s summer.",
    ),
}

G3 = {
    "g3-sci-021": (
        "Winter is usually the coldest season because…",
        ["Sunlight hits at a weaker angle and days are shorter", "Earth turns off the sun", "The moon hides the sun all winter", "Oceans freeze solid everywhere"],
        "Sunlight hits at a weaker angle and days are shorter",
        "In winter your hemisphere leans away from the sun. The light is spread out and days are shorter, so less heat builds up.",
    ),
    "g3-sci-027": (
        "In spring, many trees grow new leaves because…",
        ["Days get longer and the air warms", "They eat snow", "Birds glue leaves on", "The moon pulls leaves out"],
        "Days get longer and the air warms",
        "Longer days and warmer soil wake trees from winter rest. Buds open so leaves can catch sunlight and make food again.",
    ),
    "g3-sci-034": (
        "You hear a sound because…",
        ["Vibrations travel to your ears", "Your eyes send a picture", "The sound sits still in the air", "Only magnets make noise"],
        "Vibrations travel to your ears",
        "A drumhead, a voice, or a guitar string shakes. Those vibrations move through air to your eardrum, and your brain hears them as sound.",
    ),
    "g3-sci-102": (
        "Day and night happen because Earth…",
        ["Spins (rotates) once about every 24 hours", "Stops facing the moon", "Moves closer to the sun each morning", "Turns off at night"],
        "Spins (rotates) once about every 24 hours",
        "The side of Earth facing the sun has day. As Earth spins, that side turns away and it becomes night.",
    ),
}


def apply(path: Path, table: dict) -> tuple[int, int]:
    data = json.loads(path.read_text(encoding="utf-8"))
    n = 0
    for it in data:
        if it["id"] in table:
            q, opts, c, fact = table[it["id"]]
            it.update(question=q, options=opts, correct=c, fact=fact, type="multiple",
                      difficulty=max(2, int(it.get("difficulty") or 2)), tier="onlevel")
            n += 1
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return n, len(data)


def main() -> int:
    for name, table in (("grade5", G5), ("grade4", G4), ("grade3", G3)):
        n, total = apply(ROOT / "data" / name / "science.json", table)
        print(f"{name}/science: replaced {n}, n={total}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
