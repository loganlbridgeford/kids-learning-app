# _incoming/lot (Clip Studio Lot drop, QC'd Dec 3 2026)
Draft drop. Not wired in. Safe to ignore until the cloud agent merges it.

Decode (any git-capable shell):
    for f in *.webp.b64; do base64 -d "$f" > "${f%.b64}"; done

Actors: abram and lot (rig v4), spearman, shieldman, elder, shadow (shadow downscaled 50% for size).
Slot map: the /lot/ level binds only 'knight' and 'lot'. Use lot_loader for the 'lot' slot; the other actors have no slot yet.
Background: back/middle/front at half size (2280x1080). back opaque, middle and front alpha. Layer geometry copied from noah-v3: re-tune.
Every sprite faces RIGHT. Sheets are 8x4: rows 0 idle, 1 walk, 2 attack, 3 hit; 8 cells each. Cell anchor (ground pivot) sits a few px above the cell bottom.
worldHeight = cell height in game units; scale is uniform with knight head top (361 px) = 1.46. windupFrames is a guess (2): tune in code.
