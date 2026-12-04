# _incoming/jordan_v4b (Clip Studio, QC'd Dec 4 2026)

priesta-only sidecar. Not a full Jordan pack: priestb, the ark props and the background are NOT in this folder (see _incoming/jordan). NOTE new cell size [290,376] / anchor [145,368]; worldHeight 1.521 / pixelHeight 123.

Decode:
    for f in *.webp.b64; do base64 -d "$f" > "${f%.b64}"; done
