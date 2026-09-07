#!/usr/bin/env python3
"""
Build 6s fight stage MP4s from stage PNG keyframes.

Stages 2, 3, 4, 6, 7, 8 use three action keyframes (a→b→c) with slide/crossfade
transitions — visible body motion, not zoom-only Ken Burns.

Stages 1, 5, 9 keep subtle hold motion on their poster art.

Run: python3 scripts/build-fight-videos.py
Requires: pip install pillow imageio imageio-ffmpeg
"""
from __future__ import annotations

import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STAGES_SRC = ROOT / "assets" / "fight" / "stages" / "knight_a"
KEYFRAMES_DIR = ROOT / "assets" / "fight" / "keyframes"
SHARED_OUT = ROOT / "assets" / "fight" / "video" / "shared"
KNIGHTS = ("knight_a", "knight_b", "knight_n")

FPS = 24
DURATION_S = 6
W, H = 1280, 720

# Stages rebuilt with multi-pose keyframe choreography
KEYFRAME_STAGES = {2, 3, 4, 6, 7, 8}

# Gentle hold motion for story beats (1, 5, 9) — not primary fight stages
HOLD_MOTIONS: dict[int, dict] = {
    1: {"zoom": 0.04, "pan_x": 0, "pan_y": 0.01, "rot": 0, "shake": 0},
    5: {"zoom": 0.05, "pan_x": -0.02, "pan_y": 0.02, "rot": 0.4, "shake": 2},
    9: {"zoom": 0.06, "pan_x": 0, "pan_y": -0.03, "rot": 0, "shake": 1},
}

# Per-stage slide direction during keyframe transitions (+1 = left, -1 = right)
KEYFRAME_SLIDE: dict[int, int] = {
    2: 1,
    3: -1,
    4: 1,
    6: -1,
    7: 1,
    8: 1,
}

# Impact shake on middle keyframe segment
KEYFRAME_SHAKE: dict[int, float] = {
    2: 4.0,
    3: 3.0,
    4: 2.0,
    6: 3.5,
    7: 0.0,
    8: 5.0,
}


def ease(t: float) -> float:
    return t * t * (3 - 2 * t)


def letterbox(img, width: int = W, height: int = H):
    from PIL import Image

    img = img.convert("RGBA")
    scale = min(width / img.width, height / img.height)
    nw = max(1, int(img.width * scale))
    nh = max(1, int(img.height * scale))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (width, height), (26, 26, 46, 255))
    ox = (width - nw) // 2
    oy = (height - nh) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def render_hold_frame(base, t: float, motion: dict):
    from PIL import Image

    prog = ease(min(1.0, max(0.0, t)))
    zoom = 1.0 + motion["zoom"] * prog
    shake = motion["shake"] * math.sin(t * math.pi * 8) * (1 - t * 0.3)
    pan_x = motion["pan_x"] * prog * base.width + shake
    pan_y = motion["pan_y"] * prog * base.height + shake * 0.5
    rot = motion["rot"] * prog

    bw, bh = base.size
    crop_w = int(bw / zoom)
    crop_h = int(bh / zoom)
    cx = bw / 2 + pan_x
    cy = bh / 2 + pan_y
    left = int(max(0, min(bw - crop_w, cx - crop_w / 2)))
    top = int(max(0, min(bh - crop_h, cy - crop_h / 2)))
    cropped = base.crop((left, top, left + crop_w, top + crop_h))
    frame = cropped.resize((W, H), Image.Resampling.LANCZOS)
    if abs(rot) > 0.01:
        frame = frame.rotate(rot, resample=Image.Resampling.BICUBIC, expand=False)
    return frame.convert("RGB")


def transition_frame(img_a, img_b, t: float, slide_dir: int = 1):
    from PIL import Image

    a = letterbox(img_a)
    b = letterbox(img_b)
    et = ease(t)
    slide = int(slide_dir * et * W * 0.14)
    canvas = Image.new("RGBA", (W, H), (26, 26, 46, 255))
    canvas.paste(a, (-slide, 0), a)
    canvas.paste(b, (W - slide, 0), b)
    if t > 0.05 and t < 0.95:
        blended = Image.blend(a, b, et)
        canvas = Image.blend(canvas, blended, min(1.0, et * 1.4))
    return canvas.convert("RGB")


def apply_shake(frame, amp: float, phase: float):
    from PIL import Image

    if amp <= 0:
        return frame
    dx = int(amp * math.sin(phase * math.pi * 14))
    dy = int(amp * 0.35 * math.cos(phase * math.pi * 10))
    shaken = Image.new("RGB", (W, H), (26, 26, 46))
    shaken.paste(frame, (dx, dy))
    return shaken


def load_keyframes(stage: int):
    from PIL import Image

    paths = [KEYFRAMES_DIR / f"stage-{stage:02d}-{s}.png" for s in ("a", "b", "c")]
    if not all(p.exists() for p in paths):
        return None
    return [Image.open(p) for p in paths]


def build_keyframe_frames(stage: int, keyframes) -> list:
    n = FPS * DURATION_S
    segments = len(keyframes)
    seg_len = n // segments
    crossfade = max(6, FPS // 3)
    slide_dir = KEYFRAME_SLIDE.get(stage, 1)
    shake_amp = KEYFRAME_SHAKE.get(stage, 0.0)
    frames: list = []

    for seg_i, kf in enumerate(keyframes):
        for j in range(seg_len):
            global_i = seg_i * seg_len + j
            t_global = global_i / max(1, n - 1)

            if seg_i > 0 and j < crossfade:
                t = j / crossfade
                frame = transition_frame(keyframes[seg_i - 1], kf, t, slide_dir)
            else:
                frame = letterbox(kf).convert("RGB")

            if seg_i == 1 and shake_amp > 0:
                phase = j / max(1, seg_len - 1)
                frame = apply_shake(frame, shake_amp * (1 - abs(phase - 0.5)), t_global * 6)

            frames.append(frame)

    while len(frames) < n:
        frames.append(frames[-1])
    return frames[:n]


def build_hold_frames(base, motion: dict) -> list:
    n = FPS * DURATION_S
    return [render_hold_frame(base, i / max(1, n - 1), motion) for i in range(n)]


def write_mp4(out_path: Path, frames) -> None:
    import imageio.v2 as imageio

    out_path.parent.mkdir(parents=True, exist_ok=True)
    imageio.mimsave(out_path, frames, fps=FPS, codec="libx264", quality=8, pixelformat="yuv420p")


def prepare_base(src: Path):
    from PIL import Image

    base = Image.open(src).convert("RGBA")
    canvas = Image.new("RGBA", (max(base.width, W), max(base.height, H)), (26, 26, 46, 255))
    ox = (canvas.width - base.width) // 2
    oy = (canvas.height - base.height) // 2
    canvas.paste(base, (ox, oy), base)
    return canvas


def build_stage(stage: int) -> None:
    keyframes = load_keyframes(stage) if stage in KEYFRAME_STAGES else None

    if keyframes:
        frames = build_keyframe_frames(stage, keyframes)
        mode = "keyframe"
    else:
        src = STAGES_SRC / f"stage-{stage:02d}.png"
        if not src.exists():
            raise FileNotFoundError(src)
        base = prepare_base(src)
        motion = HOLD_MOTIONS.get(stage, {"zoom": 0.03, "pan_x": 0, "pan_y": 0, "rot": 0, "shake": 0})
        frames = build_hold_frames(base, motion)
        mode = "hold"

    shared_mp4 = SHARED_OUT / f"stage-{stage:02d}.mp4"
    write_mp4(shared_mp4, frames)
    print(f"  shared ({mode}): {shared_mp4.relative_to(ROOT)}")

    for knight in KNIGHTS:
        dest = ROOT / "assets" / "fight" / "video" / knight / f"stage-{stage:02d}.mp4"
        dest.parent.mkdir(parents=True, exist_ok=True)
        if stage in KEYFRAME_STAGES:
            dest.write_bytes(shared_mp4.read_bytes())
            print(f"  {knight}: shared keyframe copy")
            continue

        knight_src = ROOT / "assets" / "fight" / "stages" / knight / f"stage-{stage:02d}.png"
        if knight == "knight_a" or not knight_src.exists():
            dest.write_bytes(shared_mp4.read_bytes())
            continue

        kb = prepare_base(knight_src)
        motion = HOLD_MOTIONS.get(stage, {"zoom": 0.03, "pan_x": 0, "pan_y": 0, "rot": 0, "shake": 0})
        kframes = build_hold_frames(kb, motion)
        write_mp4(dest, kframes)
        print(f"  {knight}: {dest.relative_to(ROOT)}")


def main() -> int:
    try:
        import PIL  # noqa: F401
        import imageio  # noqa: F401
    except ImportError:
        print("Install: pip install pillow imageio imageio-ffmpeg")
        return 1

    print("Building fight stage videos (6s each)...")
    print(f"  Keyframe motion: stages {sorted(KEYFRAME_STAGES)}")
    for st in range(1, 10):
        print(f"Stage {st}:")
        build_stage(st)
    print("Done.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
