# _incoming/hagar-bg (Clip Studio, QC'd Dec 4 2026)

Draft drop. Not wired in. Safe to ignore until the cloud agent merges it.

Decode (any git-capable shell):
    for f in *.webp.b64; do base64 -d "$f" > "${f%.b64}"; done

Hagar well background v2 (final). Used by /hagar/. replace: true.
Layers back/middle/front at half size (2280x1080). back opaque, middle and front alpha. Front is the left desert bush and its ground shadow.
Clip Studio parallax 0.25 / 1.0 / 1.35. Manifest geometry copied from noah-v3: re-tune.
Source ground_y_range 1500-2160 px on the 4560x2160 art: the walkable sand in front of the well.
