# _incoming/noah-v3 (Clip Studio Noah v3, QC'd Dec 3 2026)
Draft drop. Not wired in. Safe to ignore until the cloud agent merges it into assets/game-art/noah.

Decode (any git-capable shell):
    for f in *.webp.b64; do base64 -d "$f" > "${f%.b64}"; done

Files
- manifest.json: loader-schema draft (actors knight, noah, lion, lioness, elephant, giraffe, sheep, dove; backgrounds back/middle/front). Every sprite faces RIGHT (loader flips for left).
- <actor>_loader.webp(.b64): 8x4 sheet. Rows 0 idle, 1 walk, 2 attack, 3 hit, 8 cells each. Short clips retimed by holding frames. Cell anchor (ground pivot) sits 7 to 9 px above the cell bottom.
- elephant and giraffe sheets are downscaled 50% for size (cells are half the Clip Studio size). Others are original.
- back/middle/front.webp(.b64): parallax layers at half the Clip Studio size (4560x2160 to 2280x1080). back is opaque, middle and front have alpha.
- worldHeight = cell height in game units, uniform scale where the knight head top (361 px) = 1.46. Lion head top 1.056, lion length only 1.45 (see QC: lion still short).
