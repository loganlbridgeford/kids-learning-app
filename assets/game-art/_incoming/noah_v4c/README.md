# _incoming/noah_v4c (Clip Studio, QC'd Dec 4 2026)

Ground-clamp walk sidecar: elephant, lioness, sheep. Backgrounds, props, and actors not listed above are NOT in this folder.

Level /noah/. replace: true.

Elephant cell [1190, 654] → [1190, 644]; worldHeight 2.645 → 2.605; pixelHeight 214 → 211. Lioness and sheep cells unchanged. Lioness walk stride 0.321 → 0.322 (scale speed 9.93 → 9.94).

The elephant's 10 px head step between walk frames 8 and 1 is the approved nod and is unchanged.

Decode:
    for f in *.webp.b64; do base64 -d "$f" > "${f%.b64}"; done

