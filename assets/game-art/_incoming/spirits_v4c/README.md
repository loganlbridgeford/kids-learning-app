# _incoming/spirits_v4c (Clip Studio, QC'd Dec 4 2026)

Sidecar: snake (new, head-in-frame rear_strike), wisp (grey head-patch removed) and club (walk legs fixed). Fear, archer, sword and spear are NOT in this folder (see _incoming/spirits). Snake cell is now [458,467] / [229,460]; worldHeight 1.889 / pixelHeight 153.

Decode:
    for f in *.webp.b64; do base64 -d "$f" > "${f%.b64}"; done
