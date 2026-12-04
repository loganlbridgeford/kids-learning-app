# _incoming/lions-long (Clip Studio drop 4, QC'd Dec 3 2026)

Draft fragment. Not wired in. Safe to ignore until the cloud agent merges it (replace the short v3 lion/lioness, or wire into the den level).

Decode (any git-capable shell):
    for f in *.webp.b64; do base64 -d "$f" > "${f%.b64}"; done

Actors: lion, lioness. Both face RIGHT. Sheets are 8x4: rows 0 idle, 1 walk, 2 attack, 3 hit; 8 cells each. Hit is idle frame 1 held x8. Attack is a gentle head nod.
Measured (200 px = 1 m): lion head top 1.30 m, nose-to-tail-tip horizontal 2.29 m (tail hanging); lioness head top 1.05 m, horizontal 2.10 m. Both clearly longer than the knight (1.80 m). worldHeight uses knight head top 361 px = 1.46.
