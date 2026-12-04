# _incoming/intro-v2 (Clip Studio drop 3, QC'd Dec 3 2026)
Draft drop. Not wired in. Safe to ignore until the cloud agent merges it.

Decode (any git-capable shell):
    for f in *.webp.b64; do base64 -d "$f" > "${f%.b64}"; done

Actors: adam, cain, abel, cherub, serpent. HELD for a Clip Studio fix, not included: eve (walk head bob sawtooth).
No backgrounds in this drop (manifest backgrounds is empty, replace false).
Every sprite faces RIGHT. Sheets are 8x4: rows 0 idle, 1 walk, 2 attack, 3 hit; 8 cells each; short clips retimed by held frames. Cell anchor (ground pivot) sits a few px above the cell bottom.
worldHeight = cell height in game units; scale is uniform with knight head top (361 px) = 1.46. windupFrames is a guess (2): tune in code.
