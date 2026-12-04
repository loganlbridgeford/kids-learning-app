# _incoming/rahab_bg_v4b (Clip Studio, QC'd Dec 4 2026)

Mid-layer-only sidecar (torch fix). Not a full Rahab pack: back, front, spies and props are NOT in this folder (see _incoming/rahab).

Decode:
    for f in *.webp.b64; do base64 -d "$f" > "${f%.b64}"; done
