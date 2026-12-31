# The Missing Expedition · Standard play

[Release roadmap](ROADMAP.md) · [Installation](README.md)

**1.10.0 delivered.** Enable **The Missing Expedition** in **New setup** for the shared supply. Import the [private artwork pack](README.md#private-artwork-packs) once on each device. Use **Artwork → The Missing Expedition → Browse** to inspect the collection. All five source ZIPs passed integrity checks. Of 114 source files, 82 supply the 160 images needed for standard play. The other 32 belong to the deferred campaign.

## Checked artwork inventory

Physical counts come from pages 2–3 of the expansion rulebook and the supplied scans. The image total counts a shared face once and both sides of reversible components separately.

| Group | Images | Included |
| --- | ---: | --- |
| Market | 34 | 21 items and 13 artefacts |
| Starting cards | 8 | Four per new leader |
| Assistants | 8 | Four matched silver and gold pairs |
| Guardians and sites | 8 | Three guardians, four level I sites and one level II site |
| Idols | 4 | Two copies of each face in the physical supply, eight idols in total |
| Encounters | 51 | 46 fronts and five shared chapter backs |
| Research | 4 | Tree and Waterfall Temple boards, waterfall tile face and back |
| Leaders | 8 | Two boards, four player aid sides and two role portraits from the fronts of the aids |
| Journalist | 23 | Four newspapers with both sides and 15 articles |
| Mechanic | 12 | Machine wheel, eight gold widgets, their common back and both sides of Rusty |
| **Total** | **160** | **No outstanding standard game images** |

The owner confirmed two each of draw a card, take a 2-point temple tile, refresh a guardian boon, and gain Fear and two tablets. The two physical waterfall tiles share artwork.

The level I sites in scan order use chapters 1, 4, 2 and 3. The level II site uses chapter 5. The five decks contain 8, 10, 10, 8 and 10 cards respectively. Ten further Chapter Six cards bring the printed total to 56 and stay with the campaign. Encounter titles and faces remain covered in the gallery until explicitly revealed.

## Shared supply in 1.10.0

The totals below include the market row and any cards or tiles reserved for a particular temple or leader.

| Content with The Missing Expedition | Items | Artefacts | Assistants | Guardians | Idols before setup |
| --- | ---: | ---: | ---: | ---: | ---: |
| Base game | 61 | 48 | 16 | 18 | 24 |
| Base game and Expedition Leaders | 79 | 60 | 19 | 23 | 28 |

The Expedition Leaders replacements for Stone Key and the starting coin assistant still apply. The game deals 16 idols to the island and keeps four random spares for Lizard Temple. The printed Snake track sets aside one rescue per player before forming the assistant stacks.

**Setup convention.** The supplied rulebook gives no exact split for uneven assistant stacks with this expansion. The game divides the shuffled assistants as evenly as possible, with extra tiles in the rightmost stacks. On Bird Temple this gives 5/5/6 or 6/6/7. Games without this expansion retain their previous deal.

### Release checks

All new market cards were checked for price, score and travel, then bought and played on both islands. Targeted tests cover mid-choice backups, the Captain’s Hidden Fear, free actions during Dark Statuette, spending and restoring boons, collecting multiple resources from a research token and the extra opening card after Stone Calendar. The engine played 168 five-round games with this expansion enabled. The [installation guide](README.md) lists the separate browser checks.

## Import checks

The prepared ZIP and a combined selection of the five original ZIPs both produced 160 images in the app. A partial import survived an interrupted update. A damaged image left the complete pack intact. After upgrading from 1.8.0 and reopening offline, the library showed 191 base images, 123 Expedition Leaders images and 160 for The Missing Expedition. An unfinished choice could be resumed. These checks used Chromium with simulated screen sizes.

For future large scan sets, open **tools/split-artwork.html** in a browser. Select a standard unencrypted ZIP under 4 GB, choose **Prepare ZIPs** and save each numbered part. The tool works locally and preserves the original compressed entries. Keep the sources and generated artwork outside the public repository.

## Release plan

| Version | Standard game milestone | Ready when |
| --- | --- | --- |
| 1.9.0 · Delivered | Artwork inventory and import | All 160 images available offline, with repair and upgrade checks complete. |
| 1.10.0 · Delivered | Common supply | All 34 market cards, both sides of four assistants, three guardians and four idol effects. |
| 1.11.0 · Next | Encounter sites and cards | Shuffle a chapter deck when first needed. Resolve the left choice now or keep the right choice for its printed timing. Discard once. Preserve unplayed encounters, deck order and pending choices on restore. |
| 1.12.0 | Journalist | Test the notebook’s one-row lead, site travel, feature articles, two random newspapers, publishing order, reporting thresholds and blue slot unlocks. |
| 1.13.0 | Mechanic and complete leader setups | Check the four widget pairs, round I, III and V choices, Teamwork, wheel rotation and effect order. Rusty joins in round III and cannot be exchanged. Enable eligible three- and four-seat simple leader line-ups. |
| 1.14.0 | Waterfall Temple | Test both island sides, moving cataract costs, the hidden level I sites, notebook detour, unused idol shortcut and bottom draws. Save during the hidden selection. |
| 1.15.0 | Tree Temple | Reserve two hidden idol stacks of one per player before dealing sites. Test chamber claims, occupied slots, notebook choices, the artefact gate and early temple tiles. |
| 1.16.0 | Combined release review | Recheck previous games, every supported module combination, legal leader line-ups, final scores, hidden information, backups, upgrades and touch controls. Record actual physical devices tested separately. |

Future milestones are provisional. Keep optional content unavailable until each rule and asset check passes. Preserve names, colours, active games and previous artwork across updates. Use the existing choice of island for travel and the chosen track for research. Keep the two expansions independently selectable wherever the rules allow.

## Simple leaders

Pages 3–5 and 10 describe the simple leaders as extra seats alongside the Journalist and Mechanic. In standard games, add either one at three seats or both at four. They use base boards and ordinary idol effects. They have no blue slots or special powers. Take their printed items out of the supply before shuffling it.

| Leader | Exploration | Funding | Starting items | Fear |
| --- | --- | --- | --- | ---: |
| Prospector | Ship | Car | Gold Pan and Hat | 2 |
| Traveller (printed “Traveler”) | Car | Ship | Sturdy Boots and Watch | 2 |

The preparation module checks all 36 seat orders and returns the ordinary cards and remaining item supply. The running game does not load it yet. The future setup must also test random assignments, item scoring and exile, choice of ordinary slot, mixed travel payment and recovery after an interrupted effect.

## Scope after standard play

Continue with the remaining expansion content, including Twisted Paths and the smaller modules. Revisit the campaign, solo play and automated rival only after that content is in place. Strategy tools, branching saves, replay and comparisons remain deferred. Encounter cards used by standard sites are part of this roadmap even though they also appear in the campaign.
