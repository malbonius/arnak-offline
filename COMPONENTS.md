# Base game inventory · Both temples

Checked against the supplied English rulebook, pp. 2, 4–7 and 19, and the base scans. The owner confirmed both repeated tile distributions. File counts represent distinct images, so a single face can be used several times.

| Component | Physical count | Setup implementation |
| --- | ---: | --- |
| Starting cards | 16 | Four colours with car and ship versions of Funding and Exploration |
| Fear | 19 | Two per expedition. The remainder form a face-up pile. |
| Items / artefacts | 40 / 35 | Separate shuffled decks. Five items and one artefact in the row, with the staff at I. |
| Idols | 16 | Three each of coin, compass, tablet and exile. Two each of upgrade and refresh. Fear + arrowhead is excluded from base setup. See the [expansion inventory](EXPEDITION-LEADERS.md) for the four confirmed additions. |
| Research bonuses | 18 | Three each of exile, compass, draw, resource upgrade, coin and tablet |
| Temple tiles | 24 | One 11-point stack, two 6-point stacks and three 2-point stacks. Each has one tile per player. |
| Assistants | 12 | Bird uses three stacks of four. See below for Snake. The 1605 × 1506 gold assistant sheet contains the 12 reverse faces in the same order as the silver sides, four per row. Each pair represents one tile. |
| Level I / II site tiles | 10 / 6 | Two shuffled stacks. The island has eight level I and four level II discovery positions. |
| Guardians | 15 | One shuffled stack. Back images on the source sheets do not count as extra faces. |
| Blocking tiles | 5 | Each corresponds to one camp. Only the wave side is displayed. |
| Coins / compasses | 27 / 27 | Deduct starting resources in seat order, respectively 2/0, 1/1, 2/1, 1/2. |
| Tablets / arrowheads / jewels | 16 / 12 / 9 | All begin in the supply. |
| Player boards / research pairs / archaeologists | 4 / 4 / 8 | Two workers per selected colour. Glass above notebook. Worker silhouettes are drawn in CSS, as the scans contain no individual worker images. |
| Moon staff / first player marker | 1 / 1 | Round I and seat one |
| Reserve tiles | 10 | Multipliers for resource shortages and Fear tiles when the Fear deck runs out. |

## Bird Temple

| Players | Blocked double boots | Face-up research bonuses | Lost Temple pile | Bonuses returned | Fear left |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 5 | 7 | 2 | 9 | 15 |
| 3 | 3 random | 9 | 3 | 6 | 13 |
| 4 | 0 | 11 | 4 | 3 | 11 |

All 12 discovery positions receive a visible idol. Each level II position also receives one hidden idol. Research row one has no bonus. The two spaces marked 3+ and two marked 4 follow the printed track. On both sides, the Lost Temple stack uses the separately supplied square token back in JPEG or WebP format. The count remains visible, and the faces can be examined when choosing the bonus on arrival. The back is shared by all tiles and adds no tiles to the inventory.

## Printed market prices

The 1.0.4 audit compared the symbols at the bottom left of each card with the purchase price in the catalogue. Of 40 items and 35 artefacts, 73 matched. Hot Air Balloon changed from 3 coins to 2 and Pathfinder’s Sandals from 2 compasses to 3. The tests check the printed prices in scan order and verify the affordability thresholds for both corrections.

## Snake Temple

| Seats | Supply stacks | Rescue stack | Face-up bonuses | Row seven (included) | Lost Temple pile | Returned to box |
| ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 2 | 3 / 3 / 4 | 2 | 8 | 2 | 2 | 8 |
| 3 | 3 / 3 / 3 | 3 | 10 | 3 | 3 | 5 |
| 4 | 3 / 3 / 2 | 4 | 12 | 3 | 4 | 2 |

The centre squares of rows two and seven take bonuses with three or four expeditions. Both squares on row five take bonuses only with four. Row seven is a single shared space. Assistants on row four are separate from the supply. Only the top one is visible until a glass arrives.

Count travel icons from left to right, starting with the lowest band of undiscovered sites. Discovery adds three compasses for level I and six for level II.

| Sites | Bird Temple | Snake Temple |
| --- | --- | --- |
| 1–4 | Car, car, ship, ship | Car, car, ship, ship |
| 5–8 | Car, car, ship, ship | Car, two boots, plane, ship |
| 9–12 | Two cars, two cars, two ships, two ships | Two cars, boot + plane, car + ship, two ships |

| Snake row | Glass effect | Glass VP | Notebook effect | Notebook VP |
| ---: | --- | ---: | --- | ---: |
| 1 | Coin | 1 | Recruit | 0 |
| 2 | Two coins | 2 | Exile | 3 |
| 3 | Draw | 3 | Upgrade and refresh | 4 |
| 4 | Rescue an exhausted assistant | 4 | Free artefact | 5 |
| 5 | Upgrade and refresh | 5 | Refresh | 8 |
| 6 | Gain Fear | 10 | Draw | 12 |
| 7 | Gain Fear | 15 | Jewel | 15 |
| 8 | Choose a hidden bonus | 23 / 21 / 20 / 19 | Inaccessible | — |

The three Snake Temple tile prices along the bottom are a compass and two tablets, a jewel, and a coin and an arrowhead. The higher stacks combine adjacent costs. Scoring uses each player’s current positions, excludes idols returned to the box and includes all temple tiles purchased.

## Artwork and audit

The base v3 ZIP combines all 177 original v2 images, the Snake board, the research token back and the 12 gold assistant faces. Earlier imports are recognised in IndexedDB. No game scans belong in the repository.

The v0.8 review checked the two board scans, cards, sites and guardian tiles against the engine, alongside the assistant faces and owner-confirmed distribution. Checks cover all 75 market cards on both sides, the 16 site effects, 15 guardians, assistant levels, both research tracks, discounted travel, rescue and the order of bonus effects. A passing test for an individual component does not exercise every possible sequence of nested effects.


## Expedition Leaders shared supply · 1.2.0

For the expanded pool, use the [expanded inventory](EXPEDITION-LEADERS.md). The 31 market faces in the scan audit include the revised Stone Key. The expanded market therefore has 105 distinct cards. The red staff can be used with either supply. Its first change exiles only the one available artefact and two items. The staff stays at round V for scoring.
