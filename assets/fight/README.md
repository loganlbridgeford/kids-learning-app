# Quest Knight vs Knowledge Dragon — Fight Assets

Progressive rank-up celebrations (Phase G). The app plays **stage stills** (always) and **6s videos** when present.

## Layout

```
assets/fight/
  heroes/           knight_a.png, knight_b.png, knight_n.png  (1:1 bases)
  dragon/base.png   (1:1)
  stages/
    knight_a/stage-01.png … stage-09.png   (16:9 keyframes)
    knight_b/ …
    knight_n/ …
  video/
    shared/stage-01.mp4 … stage-09.mp4   (9 unique motions)
    knight_a|b|n/stage-01.mp4 …          (36 MP4s total)
  stages/stage-empty.png   (16:9 empty courtyard)
```

## Style lock (every Grok Imagine prompt)

> Bright kids' game illustration, soft cel-shaded 2D, bold clean outlines, cheerful fantasy, no blood or gore, rounded friendly shapes, high saturation but soft lighting, mobile-game UI quality, clear silhouettes.

## Generate full pipeline

Requires `XAI_API_KEY` and xAI Grok Imagine API access:

```bash
export XAI_API_KEY=xai-your-key
python3 scripts/grok-imagine-pipeline.py --list
python3 scripts/grok-imagine-pipeline.py --step keyframes --hero knight_a
python3 scripts/grok-imagine-pipeline.py --step video --stages 1,5,9 --hero knight_a
```

## App behavior

| Event | Stage |
|-------|-------|
| Spark (50★) | 1 |
| Rising Scholar | 2 |
| … | … |
| Legendary (900★) | 8 |
| Prestige (1000★) | 9 |

- Multiple rank-ups in one quiz → **highest stage only**
- Fights queue after **results dismiss** (Learn + Test)
- `prefers-reduced-motion` → 3-panel story stills, label “Animations simplified.”
- CSS multi-step fallback per stage if video fails (console warns path)
- Rebuild MP4s: `python3 scripts/build-fight-videos.py`
- **Test Lab → Preview fight stage 1–9**

## Knight styles (Manage learners → Quest knight look)

| id | Look |
|----|------|
| knight_a | Silver / blue armor |
| knight_b | Rose-gold / lavender |
| knight_n | Gold / emerald, closed visor (neutral) |
