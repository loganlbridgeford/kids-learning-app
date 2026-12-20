# Knights Learning Quest: Bible game roadmap

One place for what exists, what plays, and what is left. Everything below lives on
`cursor/bible-integration`. Character model work has not started. This file only
organizes it.

## How to run and check

- Serve the repo root (`python3 -m http.server`). Asset paths are absolute.
- Levels: `/<level>/`. Add `?short=1` for a 10 second fight, `?skip=1` to jump past the opening.
- Daniel: `/index.html` (story, call, den). `/hybrid/` is the den alone.
- Daniel 3D test room: `/den3d.html` (GLB models). `/den3d.html?room=2d` is the painted 2D den.
- Sprite viewer: `/art-stage/`.
- Gameplay lock: `node --test bible/gameplay-baseline.test.mjs`. After an intended gameplay
  change, run `node bible/gameplay-baseline.mjs --write` and commit the JSON with it.

## Levels and scenes

"Plays" means a headless phone-size run (390x844) went through the scene and reached
an end card with no console errors and no failed asset requests.
Drawing methods:
**2D** canvas painting, **sprite** painted sheet from `assets/game-art`,
**proc** procedural three.js meshes in the level, **cast** `cast.js` figure,
**KayKit/Kenney** stand-in GLB via `pack.js`, **GLB** bespoke model.

| # | Scene | Plays | Cutscenes | On screen and how drawn | Gaps and bugs |
|---|---|---|---|---|---|
| 0 | Outside Eden intro | Yes | 21 cues, 2D | Adam, Eve, Cain, Abel, crowd, Noah as 2D people. Serpent line art. Knight rigged 2D. | Story only. Hands off to Noah. |
| 1 | Noah | Yes | 3D, 6 open and 6 victory | Noah cast to KayKit Barbarian. Lion, elephant, giraffe, parrot Kenney. Sheep cast. Ark, dove, rainbow proc. Archer KayKit Rogue. Wisps proc. Melee spirits KayKit skeletons. | Noah's wife and sons absent. Sheep has no GLB. |
| 2 | Lot | Yes | 3D, 8 open and 4 victory | Lot and allies KayKit. Abram Daniel-base GLB. Melchizedek KayKit Mage. Horses Kenney. Babel boxes. | Abram is a visual skin only. |
| 3 | Sodom | Yes | 3D, 5 open and 5 victory | Lot's family KayKit (wife is Mage). Angels tinted KayKit. Salt pillar is a dungeon column. Meteors spheres. | Mob absent. Pillar is a stand-in. |
| 4 | Hagar | Yes | 2D, open and victory | Hagar and Ishmael proc wanderers. Sarah Daniel-base GLB at camp edge. Archer and wisps proc. Melee spirits raw, no dress. | No pack or cast use. Angel absent. |
| 5 | Joseph | Yes | 2D, 6 open and 4 victory | Joseph, brothers, traders all proc. | Jacob absent. No cast or pack. |
| 6 | Baby Moses | Yes | 2D, 4 open and 6 victory | Miriam proc. Basket and baby primitives. Spirits proc. | Pharaoh's daughter is 2D only. |
| 7 | Darkness | Yes | 3D, 4 open and 1 victory | Families capsule to KayKit. Foes spheres to KayKit skeletons. | Moses absent. Own melee code, not `shadow-melee.js`. |
| 8 | Red Sea | Yes | 3D, 3 open and 2 victory, boss card | Israelites, Moses, drivers cast to KayKit. Horses Kenney. Spirit of Fear proc plus tinted skeleton. | Chariots are stand-ins. |
| 9 | Amalek | Yes | 2D, sprite | Moses, Aaron, Hur painted sprites. | Joshua absent. |
| 10 | Serpents | Yes | 2D, sprite | Moses, elder, camp man, jar girl sprites. Snake sheet. Bronze serpent prop. | Snake `rear_strike` frames are headless. |
| 11 | Rahab | Yes | 2D, sprite | Rahab, two spies sprites. Spirits fall back to the `shadow` sheet. | Scarlet cord art is drawn as a line. Cord props unwired. |
| 12 | Jordan | Yes | 2D, sprite | Two priest sprites, two each. Ark prop. | Joshua absent. |
| 13 | Jericho | Yes | No opening, starts on a card. 3 victory cues. | Joshua sprite. Four shofar priests. Pride boss proc mapped to the golem sheet. | No opening cutscene. Last level, no Next link. |
| D | Daniel (`index.html`) | Yes | Story key art, call card | Den in 3D: knight rig, Daniel proc, 3 lions proc, spirits and wisps proc, archer KayKit. | `den-anim.js` has no importers. Den floor loads `/assets/concept/parts/flagstone.jpg`. |
| D | Daniel den only (`hybrid/`) | Yes | None | Same den as above. | Orphan page. |
| D | Daniel 3D test room (`den3d.html`) | Yes | Story screen blank in 3D mode | GLB knight, Daniel, lion, lioness, wisp, archer, arrow. Spear and club shades proc. | Test page. Not linked from any level. |
| D | Daniel 2D den (`den3d.html?room=2d`) | Yes | Painted story | Painted sprite parts. Lion reuses Noah's sheet. | Test page. The headless watch lost. Shadows reached Daniel. The 3D room won the same night. |
| — | Sprite viewer (`art-stage/`) | Yes | None | Painted sheets for the sprite levels. | Viewer only. Not a level. |

Unused code to note: `spawnBoss` in `shadow-melee.js` and `den-anim.js` have no callers.

## Characters

### One shared humanoid body

One body, one size. Men and women differ by head and clothing. Women wear a head
covering. Children use the same body at child scale, `KID_HEAD = ADULT_HEAD * 0.78`
(`cast-scale.js`, adult head top 1.46). Names follow the Bible Game 3D Reuse Plan canvas.

| Tier | Character | Levels | Today |
|---|---|---|---|
| A hero | Noah | 0, 1 | 2D, cast to KayKit |
| A hero | Abram | 2 | absent |
| A hero | Moses | 6 (2D only), 7 (absent), 8, 9, 10 | cast to KayKit, sprite |
| A hero | Joseph | 5 | proc |
| A hero | Rahab | 11 | sprite |
| A hero | Joshua | 9, 12 (absent), 13 | sprite |
| B named | Lot | 2, 3 | KayKit |
| B named | Lot's wife | 3 | KayKit Mage |
| B named | Lot's two daughters | 3 | KayKit |
| B named | Hagar | 4 | proc |
| B named | Ishmael (child scale) | 4 | proc |
| B named | Miriam (child scale) | 6, 8 | proc |
| B named | Aaron, Hur | 9 | sprite |
| B named | Melchizedek | 2 | KayKit Mage |
| B named | Adam, Eve, Cain, Abel | 0 | 2D only |
| C crowd | Soldier kit: spearman, shieldman, elder | 2, 9, 10 | KayKit, sprite |
| C crowd | Joseph's brothers A, B, C, trader | 5 | proc |
| C crowd | Family kit: father, mother, child, girl, old woman, man | 7, 8, 10 | KayKit, sprite |
| C crowd | Two spies | 11 | sprite |
| C crowd | Priest (two Levites, four shofar priests) | 12, 13 | sprite |
| C crowd | Angels | 3 | tinted KayKit |

### Own rig

| Character | Levels | Today |
|---|---|---|
| Knight | all | bespoke `knight-rig.js`, GLB in den3d. Stays bespoke. |
| Daniel | D | proc, GLB in den3d. Stays bespoke. |
| Lion, lioness | 1, D | Kenney, proc, GLB in den3d |
| Sheep | 1 | cast only |
| Elephant, giraffe | 1 | Kenney |
| Parrot, dove | 1 | Kenney, proc. Dove is a flapping prop. |
| Horse, chariot team | 2, 8 | Kenney |
| Serpent and fiery serpents | 0, 10 | line art, sprite sheet |
| Shadow wisp, spear spirit, club spirit | all | proc, KayKit skeletons, GLB wisp in den3d. Spear and club are wisp reskins. |
| Shadow archer | all | KayKit Rogue, GLB in den3d |
| Spirit of Fear (boss) | 8 | proc plus tinted skeleton |
| Wall golem, Pride (boss) | 13 | proc mapped to golem sheet |

The canvas counts eight full new models: the body, sheep, elephant, giraffe, horse,
serpent, Spirit of Fear and golem. Everything else is the body plus parts, or a reskin.

## Suggested order of work

1. Decide sword reach. Levels 1 to 8 and Daniel use 3.6. Levels 9 to 13 were authored at 2.2.
2. Decide whether levels 1 to 8 move to painted sprites, the 3D body, or stay as is.
   `bible-all-13` rewired them to sprites. That rewiring was not merged.
3. Fill the empty roles with what exists today: Abram, Joshua in Amalek and Jordan,
   Moses in Darkness, Jacob, Noah's family.
4. Fix the two art bugs: headless snake `rear_strike` frames and Rahab's cord props.
5. Give Jericho an opening cutscene. The chain runs intro to Jericho by Next links, but
   no level links to Daniel. Decide where Daniel sits.
6. Start the canvas build order: S1 body kit, then Sodom, Lot, Hagar, Joseph, Noah,
   Jordan, Amalek, levels 6 and 7 with Miriam and the family kit, Serpents, Rahab,
   Red Sea, Jericho.
7. Settle Daniel: the `index.html` den, the 3D test room or the 2D den. Retire the others
   and `hybrid/`.

## Merge record

Merged into this branch: #51 intro polish, #52 Noah, Lot and Sodom polish, #53 Daniel polish,
#54 Red Sea polish, #62 Hagar, Joseph and Moses polish. `daniel-animated-455a` is fully
inside #53. `game/base` matches the base branch.

Brought in part: #55 `bible-all-13` gave levels 9 to 13, `art-stage`, the painted sprites,
`game-art.js`, `side-stage.js`, `sprite-clip.js`, `cast-scale.js`, `keyboard-move.js`.
#58 Daniel 3D test room is `den3d.html`, plus `den/`, `den3d/` and their assets.
#57 Daniel angled rework is reachable through `den3d.html?room=2d`, which carries its later `den/`.

Shared file picks:

- `cast.js`: #53's version. Noah's file plus brow, beard and lion torso fixes. Red Sea has the same file.
- `pack.js`: #52's version. #53's file plus the zero-fade clip switch fix.
- `den-scene.js`: #53's version (Dec 12) over `daniel-animated-455a`'s older one.

Not merged, and why:

- `bible-all-13` sprite rewiring of levels 1 to 8, intro, `hybrid/` and `index.html`. That is art work.
- `bible-all-13` HUD restyle, control dock, ground clamp and Daniel foot tweak. Art and feel changes.
- `bible-all-13` global sword reach 2.2. Gameplay change. Kept per level instead.
- `lock-view.js` pinch and zoom lock. It sets `touch-action: none` on everything. Needs a call.
- `meleeSpawnRadius` in `shadow-melee.js`. Nothing on this branch uses it.
- #57 replacing `index.html` and `hybrid/`. The den rework is kept as a test page only.

Fixed on the way: Rahab's opening threw `cordImg is not defined` every frame on `bible-all-13`.
