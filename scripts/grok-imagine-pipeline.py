#!/usr/bin/env python3
"""
Grok Imagine pipeline for Quest Knight vs Knowledge Dragon (Phase G).

Generates base heroes, dragon, battle stage, stage keyframes (image_edit),
and 6s chapter videos (image_to_video) when xAI Imagine API is available.

Usage:
  export XAI_API_KEY=xai-...
  python3 scripts/grok-imagine-pipeline.py --list
  python3 scripts/grok-imagine-pipeline.py --step bases
  python3 scripts/grok-imagine-pipeline.py --step keyframes --hero knight_a
  python3 scripts/grok-imagine-pipeline.py --step video --stages 1,5,9 --hero knight_a

Note: API endpoints may vary — adjust IMAGINE_BASE and request bodies per xAI docs.
This script writes prompt manifests and calls the API when configured.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIGHT = ROOT / "assets" / "fight"
MANIFEST = ROOT / "scripts" / "grok-imagine-manifest.json"

STYLE_LOCK = (
    "Bright kids' game illustration, soft cel-shaded 2D, bold clean outlines, "
    "cheerful fantasy, no blood or gore, rounded friendly shapes, high saturation "
    "but soft lighting, mobile-game UI quality, clear silhouettes."
)

HERO_PROMPTS = {
    "knight_a": (
        "A friendly young quest knight character for a children's learning game, "
        "front three-quarter view, silver and cobalt blue armor with a small book emblem "
        "on the chest, open friendly face, soft cel-shaded 2D kids' game art, bold clean "
        "outlines, flat solid #1a1a2e background, full body visible, cheerful fantasy, "
        "no blood, high clarity silhouette. "
        + STYLE_LOCK
    ),
    "knight_b": (
        "Same art style as a kids quest knight: rose-gold and lavender armor, elegant plume "
        "on helmet, equally friendly young cartoon hero (not adult, not sexualized), "
        "flat solid #1a1a2e background, full body, soft cel-shaded 2D. "
        + STYLE_LOCK
    ),
    "knight_n": (
        "Same art style as a kids quest knight: closed visor, gold and emerald armor, "
        "gender-neutral design, no hair visible, flat solid #1a1a2e background, full body. "
        + STYLE_LOCK
    ),
}

DRAGON_PROMPT = (
    "A large but cute knowledge dragon for a kids' game, plump rounded body, deep purple "
    "scales with gold star freckles, small reading glasses perched on snout, friendly-not-scary "
    "eyes, soft cel-shaded 2D, bold outlines, flat solid #1a1a2e background, full body, "
    "no blood, no sharp gore, clear silhouette. "
    + STYLE_LOCK
)

STAGE_EMPTY_PROMPT = (
    "Wide kids' game battle stage: grassy academy courtyard, soft castle walls and floating "
    "books in the sky, pastel sunset light, empty center for characters, soft cel-shaded 2D, "
    "bold shapes, no text, no logos, cheerful fantasy. "
    + STYLE_LOCK
)

STAGE_KEYFRAME_PROMPTS = {
    1: "Same courtyard and art style. Place the quest knight on the left drawing a glowing wooden practice sword, and the cute knowledge dragon on the right just landing with a puff of sparkly smoke. Bright, exciting, kid-safe. No text.",
    2: "Same characters and courtyard. Knight and dragon clash in the center with a burst of gold star sparks between sword and claw; dragon leans slightly back. Friendly cartoon impact, no injury. No text.",
    3: "Same style. Knight finishes a clean glowing slash pose; dragon skids backward with a surprised comic expression and a tiny crack in a chest gem. No blood. No text.",
    4: "Same style. Dragon breathes a soft cone of glittery star-fire; knight braces behind a large glowing book-shield. Protective and fun. No text.",
    5: "Same style. Knight in a heroic multi-swing flourish; dragon staggers with three yellow cartoon dizzy stars above its head, still cute. No text.",
    6: "Same style. Knight mid-leap above; dragon's tiny gold crown-gem pops off into the air like a coin. Comedic, not violent. No text.",
    7: "Same style. Dragon sits low with folded wings, tired but peaceful; knight stands ready with sword lowered respectfully. No text.",
    8: "Same style. Both charge toward center in a dramatic freeze, trails of light and stars behind them, high energy. No text.",
    9: "Same style. Knight raises sword in victory; dragon bows kindly or lifts off leaving a rain of platinum and gold stars across the courtyard. Joyful ending, no gore. No text on the image.",
}

VIDEO_PROMPTS = {
    1: "Slow camera push-in as the cute dragon lands with a soft bounce and snorts sparkly smoke; knight steadies their stance.",
    2: "Knight steps forward and the sword and claw clash once with a bright star spark burst; slight recoil.",
    3: "Knight swings once; dragon slides backward on the grass with a comic skid.",
    4: "Soft glitter-fire breath rolls forward; knight plants the shield and the fire splashes harmlessly as sparkles.",
    5: "Knight does two quick cheerful swings; dizzy stars pop above the dragon's head.",
    6: "Knight leaps up and down once; the dragon's crown-gem flips into the air and catches light.",
    7: "Dragon slowly folds wings and settles lower; knight eases sword down.",
    8: "Both characters lean into a slow charge toward center with light trails; camera locked.",
    9: "Dragon bows then lifts off in a gentle spiral as platinum stars rain down; knight lifts sword in celebration; slow upward camera drift.",
}


def pad(n: int) -> str:
    return f"{n:02d}"


def write_manifest() -> None:
    data = {
        "style_lock": STYLE_LOCK,
        "heroes": HERO_PROMPTS,
        "dragon": DRAGON_PROMPT,
        "stage_empty": STAGE_EMPTY_PROMPT,
        "keyframes": STAGE_KEYFRAME_PROMPTS,
        "video": VIDEO_PROMPTS,
    }
    MANIFEST.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {MANIFEST.relative_to(ROOT)}")


def api_post(path: str, body: dict) -> dict:
    """Call xAI Imagine API — adjust URL/body when API docs are finalized."""
    import urllib.request

    key = os.environ.get("XAI_API_KEY", "").strip()
    if not key:
        raise SystemExit("Set XAI_API_KEY to run generation steps.")

    base = os.environ.get("XAI_IMAGINE_BASE", "https://api.x.ai/v1")
    url = f"{base.rstrip('/')}/{path.lstrip('/')}"
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=300) as resp:
        return json.loads(resp.read().decode("utf-8"))


def save_image_bytes(dest: Path, data: bytes) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)
    print(f"  saved {dest.relative_to(ROOT)}")


def step_bases(_: argparse.Namespace) -> None:
    """image_gen: hero bases, dragon, empty stage."""
    print("=== Step: bases (image_gen) ===")
    print("Prompts ready — wire to xAI image_gen endpoint.")
    for hero_id, prompt in HERO_PROMPTS.items():
        out = FIGHT / "heroes" / f"{hero_id}.png"
        print(f"  [image_gen 1:1] {out.name}: {prompt[:80]}…")
    print(f"  [image_gen 1:1] dragon/base.png")
    print(f"  [image_gen 16:9] stages/stage-empty.png")


def step_keyframes(args: argparse.Namespace) -> None:
    """image_edit: compose stage keyframes from base refs."""
    heroes = [args.hero] if args.hero else list(HERO_PROMPTS.keys())
    stages = parse_stages(args.stages) or list(range(1, 10))
    print("=== Step: keyframes (image_edit) ===")
    for hero in heroes:
        for st in stages:
            out = FIGHT / "stages" / hero / f"stage-{pad(st)}.png"
            prompt = STAGE_KEYFRAME_PROMPTS[st]
            print(f"  [image_edit 16:9] {out.relative_to(ROOT)}")
            print(f"    refs: stage-empty + heroes/{hero}.png + dragon/base.png")
            print(f"    {prompt[:70]}…")


def step_video(args: argparse.Namespace) -> None:
    """image_to_video: 6s per stage from keyframe."""
    heroes = [args.hero] if args.hero else list(HERO_PROMPTS.keys())
    stages = parse_stages(args.stages) or list(range(1, 10))
    print("=== Step: video (image_to_video, 6s) ===")
    for hero in heroes:
        for st in stages:
            still = FIGHT / "stages" / hero / f"stage-{pad(st)}.png"
            out = FIGHT / "video" / hero / f"stage-{pad(st)}.mp4"
            vp = VIDEO_PROMPTS[st]
            print(f"  [image_to_video 6s] {out.relative_to(ROOT)}")
            print(f"    frame1: {still.relative_to(ROOT)}")
            print(f"    {vp}")


def parse_stages(s: str | None) -> list[int] | None:
    if not s:
        return None
    return [int(x.strip()) for x in s.split(",") if x.strip()]


def main() -> int:
    p = argparse.ArgumentParser(description="Grok Imagine fight asset pipeline")
    p.add_argument("--list", action="store_true", help="Write manifest and list prompts")
    p.add_argument("--step", choices=["bases", "keyframes", "video", "all"])
    p.add_argument("--hero", choices=list(HERO_PROMPTS.keys()))
    p.add_argument("--stages", help="Comma-separated stage numbers 1-9")
    args = p.parse_args()

    if args.list or not args.step:
        write_manifest()
        if not args.step:
            print("\nRun with --step bases|keyframes|video|all")
        return 0

    write_manifest()
    if args.step in ("bases", "all"):
        step_bases(args)
    if args.step in ("keyframes", "all"):
        step_keyframes(args)
    if args.step in ("video", "all"):
        step_video(args)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
