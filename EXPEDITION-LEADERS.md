# Expedition Leaders · Inventory and test plan

[Return to the release roadmap](ROADMAP.md)

The supplied **Expedition Leaders.zip** passed its archive integrity check. It contains 43 image files. The five additional files in **missing EL art.zip** and the original base idol sheet complete the sources for the 123-image pack. This inventory compares them with **PDF/expedition leaders.PDF** in the supplied rulebook archive and the existing 1.0.4 game. Counts below describe components before dealing. A replacement takes the place of an existing component. The two sides of a card or tile count once.

## What is in the box

Rulebook pages 2–5 cover the common pool, replacements and player setup.

| Component | Base | Added | Expanded | Scan check |
| --- | ---: | ---: | ---: | --- |
| Items | 40 | 18 | 58 | Two rows of 10 and 8 faces in `itemsEL.jpg`. |
| Artefacts | 35 | 12 | 47 | `artifactsEL.jpg` contains 11 additions and the revised Stone Key. Stone Candleholder is a separate file. |
| Level I sites | 10 | 5 | 15 | Five occupied cells in `siteTileLevel1EL.png`. |
| Level II sites | 6 | 3 | 9 | Three occupied cells in `siteTileLevel2EL.png`. |
| Guardians | 15 | 5 | 20 | Five faces in `guardiansEL.png`. |
| Assistants | 12 | 3 | 15 | Four matched silver and gold pairs. The fourth pair replaces the miner. |
| Idols | 16 | 4 | 20 | Deal 16 to sites. Keep the four leftovers for Lizard only. See the confirmed distribution below. |

**Owner-confirmed idols.** Add one tablet, one exile and two Fear + arrowhead idols. The combined pool contains 3 coins, 3 compasses, 4 tablets, 4 exiles, 2 upgrades, 2 refreshes and 2 Fear + arrowheads. The three expansion faces were taken from the supplied base idol sheet. These additions are recorded in the artwork and inventory for 1.2.0. The playable base game keeps its original 16.

### The three files with long names

| Filename ending | Contents | Use |
| --- | --- | --- |
| `F7117135BA3.png` | Stone Candleholder | Twelfth new artefact, alongside Ruby Candleholder on the sheet |
| `85A9331876.png` | Parachute and crate | Reverse of Special Delivery |
| `50BE9FB11A6.png` | Special Delivery | Baroness starting card |

### Leader and reference artwork

- Six player boards, six pairs of leader aids and both sides of the common player aid are present. Keep the reference cards accessible during play without spending an action.
- `leaderCards.png` has 23 occupied cells. The top row starts with the Mystic, then Professor, then Captain. The second row continues the Captain, then Falconer and Explorer. The third row has three Baroness cards. Special Delivery brings the total to 24. Match the portraits as well as the titles because Funding occurs several times.
- Day and night artwork is present for all four seats. Pair **dayTentOrange.jpg** with the red night tent. The six circular role tokens use the top-right portraits on the front aids. **playerGrey.jpg** depicts a grey player board and is preserved under Reference cards. Use the existing archaeologist shape in grey for the Captain.
- The eagle, suitcase, three snack faces, red staff, Monkey and Lizard research boards are present. Show spent snacks distinctly on cards and vacated sites. Keep research bonuses face down using the existing token back.

### Printed market checklist

Use this list in sheet order when comparing the private import with the rules catalogue. Check cost, currency, points, travel, timing, destinations and any exile condition separately for each card. Compare the artwork with the test fixtures, including the two prices corrected in 1.0.4.

| Sheet | Faces from left to right |
| --- | --- |
| Items, row 1 | Tool Box, Cat, Army Belt, Shovel, Camera, Sieve, Coffee, Parachute, Landing Net, Crowbar |
| Items, row 2 | Iron Rations, Airship, Little Monkey, Hammock, First Aid Kit, Fountain Pen, Hand Lens, Goat |
| Artefacts, row 1 | Cape of Dawn, Friendship Medallion, Guardian’s Lute, Cursed Idol, Guardian’s Fang, Rod of Division, Divine Riders, Stone Key (replacement), Pedestal, One-Eyed Statue |
| Artefacts, row 2 | Pathfinder’s Hat, Ruby Candleholder |
| Separate artefact | Stone Candleholder |

## Implementation checks

### 1.1.0 · Delivered artwork and save preparation

- The private pack includes pre-split components, so a phone can avoid decoding the full 7400 × 7280 leader sheet. The earlier base pack, Snake board, token back and gold assistants remain usable.
- Each import is validated before merging it with installed images. Artwork remains outside saves and the public repository.
- Saves record the base pool, island side, research track, standard staff, empty role assignments and setup seed. Existing saves load as standard games.

### Engine changes as gameplay is introduced
- In `engine/setup.mjs`, `engine/deal.mjs` and `saves.mjs`, derive component totals, worker counts, starter identities and slot limits from the selected modules. Keep track of cards, idols and guardians removed from play so inventory checks can still detect duplication.
- Separate island travel from research in `engine/temples.mjs`, `engine/research.mjs` and board rendering. Use the chosen track’s paths, bonus placement, arrival points and research positions. Preserve the island artwork, travel and camp spaces underneath.

### 1.2.0 · Delivered shared content and red staff

In this version the expanded pool selects the revised pair automatically. All seats still use standard boards. Five leader scans have 290 transparent columns on the right, so the app displays the first 980 × 328 pixels. The Mystic retains all 1270 × 328 pixels. The same correction applies to earlier stored packs.

#### Regression checks

- Use the revised Stone Key and miner with leaders. Keep the original pair in base-only games. Never shuffle both versions of either into one game. The replacement miner’s silver face gives a coin and a boot. Its gold face gives three coins.
- Use three stacks of five assistants unless playing the Snake research track. With Snake, put one assistant per seat on the rescue space. The supply stacks are 4/4/5 at two seats, 4/4/4 at three and 4/4/3 at four. A Monkey or Lizard overlay on the Snake island has no rescue stack.
- Use a single purchase and effect system for old and new cards. In particular, test Tool Box copying self-exiling items, the order of Army Belt and Hand Lens choices, the First Aid Kit inspection window, Landing Net after exile, Camera’s site rows and Rod of Division’s discard. See pages 21 and 24.
- For the red staff (page 22), exile up to two nearest cards on each side before moving the staff. Follow the examples on page 22 when only one artefact is available in round I. Do not compensate by removing an extra item. Check depleted decks and final-round scoring.

### 1.3.0 · Captain and Falconer delivered

Use the expanded supply with one of each role. A leader deck contains four role cards and two ordinary Fear cards. Hidden Fear is a separate Captain card. The grey archaeologist is the last figure to leave the tent when all three are available. The specialist stays on the board until the round ends. The Falconer starts round I at eagle space 1. The eagle can return to any unlocked benefit, and spent guardian boons can be restored normally.

The leader boards use four slots worth 1, 2, 3 and 4 VP when empty. Slots 3 and 4 are blue. The Captain’s extra effect is a compass and a plane for the turn. The Falconer’s is a compass and one eagle advance. Both sides of the player aids and common reference are available while playing.

### 1.4.0 · Baroness and Professor delivered

Reserve income on the round track during setup. In rounds II–V the Baroness takes a coin and the Professor packs a compass, tablet, compass and tablet respectively. The third and fourth slots allow a coin and a draw for the Baroness, or a coin, resource upgrade and suitcase compass for the Professor.

Deal Special Delivery separately before shuffling the Baroness’s other five cards. It returns before the next deal even when spent for travel or exiled. Resourcefulness counts items in play. Connections offers the leftmost remaining item. Landing Net and Special Delivery share a single placement decision.

Deal the Professor’s archive after the opening market. The base rulebook’s final reference page treats the notebook reward as an artefact purchase with its cost waived. The archive is therefore eligible for that reward as well as paid and discounted purchases. Arnakology swaps cards in place. Unbought archive cards never count towards Linguistics or scoring. Suitcase tokens are spent first on eligible costs.

The test matrix covers 12 ordered pairs, 24 ordered triples and 24 four-seat orders on each temple with each staff. It also checks the inventory during play and reruns final scoring after a save round trip.

### 1.5.0 · Explorer and Mystic delivered

The Explorer uses one figure. Check snack and travel costs together before moving, including discounted actions. Mark the departed location for the rest of the round. Other players ignore the mark. Return and relocation effects use no snack. Scouting chooses a site after resolving the idol and before revealing a guardian. Hike and Cartography retain spent snacks through exile. The blue benefit gives a coin, a compass and a boot.

The Mystic gains an extra Fear card after the opening draw in each round when available. Fear cards and tiles in the ritual pile each count as one payment unit. The app tracks the two components separately and lets the player choose which to spend. Only cards return to the deck. Check slots 1 and 3 for Fear, all three blue slots for the free and main benefits, Cursed Idol for ritual access, and all 32 slot patterns for scoring.

For each temple and staff combination, five-round tests include 30 ordered pairs, 40 three-seat games and 38 four-seat games. Every group is included. Additional permutations for the original four leaders retain the earlier checks.

### Leader checks through 1.5.0

Use the leader’s four cards and two ordinary Fear cards instead of the standard starter deck. Apply individual setup rules. Any open slot can be chosen in leader games. Blue slots allow the unique effect as well as the five standard benefits. Score the actual printed values of empty slots. Keep the active player’s remaining resources, worker count and legal choices visible.

| Leader | Printed starting cards | Critical tests |
| --- | --- | --- |
| Captain, pp. 6–7 | Piloting, Transmission, Hidden Fear, Funding | Three workers. The specialist occupies a worker for the round without counting as placed. Check Transmission, the silver supply effect, Hidden Fear’s score and exile reward. |
| Falconer, pp. 8–9 | Funding, Tracking, Animal Bond, Falconry | Advance the eagle at the start of round I and later rounds. Preserve its position until used. Check earlier rewards, free versus main actions, boon substitution and returning an unchosen guardian to the bottom. |
| Baroness, pp. 10–11 | Resourcefulness, Research Notes, Connections, Special Delivery | Special Delivery is one of five opening cards and returns even from exile. Test income in rounds II–V, gaining an item directly into hand and interaction with Landing Net. |
| Professor, pp. 12–13 | Funding, Linguistics, Preservation, Arnakology | Three-card archive and one refill. Keep suitcase compasses for artefact purchases and suitcase tablets for playing artefacts from hand. Test swaps and exclude unbought archive cards from scoring. |
| Explorer, pp. 14–15 | Hike, Scouting, Cartography, Funding | One worker, two initial snacks and a third from round III. Charge the snack and travel correctly. Distinguish reuse from return and relocation. Other players may use sites she has marked. |
| Mystic, pp. 16–17 | Divine Guidance, Meditation, Worldly Goods, Blindsight | Five slots, additional Fear after drawing when available, ritual pile, exiled Fear tiles and main-action rituals costing two, three or four Fear. Do not penalise ritual-pile cards in scoring. |

### 1.6.0 · Monkey Temple delivered

Use the island for travel and the overlay for research and assistant setup. Rows 3, 5 and 8 have separate face-down stacks. The fixed three-compass artefact is set aside before dealing the market and archive. Its effect is optional and its points never belong to an expedition.

On the supplied Monkey board the two notebook spaces beside the artefact score 2 and 4 points. Both correspond to glass row 4, including for Hand Lens. The notebook then scores 7, 9 and 16. The row 5 icon matches the level I symbol on page 24. The left bridge into row 6 requires discarding a card and paying a jewel.

### 1.7.0 · Lizard Temple delivered

Pages 18 and 20–21 and the supplied Lizard board determine the setup, costs and rewards. The supply starts with three stacks of five assistants, 19 guardians and four spare idols. The twentieth guardian starts face down on row 4. The temple guardian can be overcome by ordinary payment or eligible effects but cannot be moved.

The shared bonuses on rows 5 and 7 each start with one tile per expedition. Row 7 grants the two Fear immediately. The notebook eruption on row 6 resolves the site before removing the tile and guardian. Each eruption consumes one spare idol. Save checks track the exact removed components and validate the replacement idol against the original shuffle.

Two provisional interpretations remain for review. Bow and Arrows counts the temple guardian only once defeated, because the rule for treating research tokens as archaeologists specifically covers overcoming a guardian. The Explorer’s spent snack continues to block that location for the Explorer alone until round end, even when the site erupts.

### Research track checks

Both overlays use the existing visual travel picker for travel costs. Two rows below the temple a player may buy a 2-point tile instead of advancing. One row below, 2- and 6-point tiles are available. Reserve the 11-point tile for the temple row. Check affordability and keep each purchase separate from movement. See pages 18–21.

| Track | Setup and play | End-of-game and recovery checks |
| --- | --- | --- |
| Monkey | Each hidden bonus stack starts with one tile per player. Place an artefact costing exactly three compasses on the track. The glass and notebook take different paths. The artefact cannot enter the market or the Professor’s archive. | Test a second visit by the notebook, returning unused bonuses face down, supply assistant rotation and two distinct refreshes. Arrival values are 23, 21, 20 and 19. |
| Lizard | Keep four spare idols and place a hidden guardian. Reveal it on the first glass arrival. Block progress until defeated. Test alternative ways to overcome it, restrictions on moving it, and one Fear per stranded research token at round end. | Resolve the volcanic site effect before removing the site and any guardian. Place a leftover idol and allow rediscovery. Test reload during that sequence, the unslotted idol cost and arrival values of 28, 26, 25 and 24. |

### 1.8.0 · Release review

The [completion checks](ROADMAP.md#completion-checks) cover both islands, all four tracks, both staffs, all six leaders and two to four seats. Run `node --test` from the merged repository with Node 22 or later. This review used Node 24 and Chromium 131.

| Five-round games | Standard expeditions | With leaders | Total |
| --- | ---: | ---: | ---: |
| Original supply, Bird and Snake | 84 | 0 | 84 |
| Expanded supply, printed tracks | 60 | 432 | 492 |
| Monkey Temple, both islands | 36 | 179 | 215 |
| Lizard Temple, both islands | 36 | 179 | 215 |
| Total | 216 | 790 | 1,006 |

**Base compatibility.** The six opening deals at seed 42 match the 1.0.4 game state byte for byte after excluding the newer setup options. Replaying the 116 original checks required one adjustment. The old site test derived the level from the fifth character of the ID. It now needs to limit its input to the original 16 sites. All 116 passed with that scope. The current suite also covers the expansion sites.

**Coverage.** The 922 expanded games span six island and track combinations, three seat counts, both staffs and ordinary or leader boards. Every island, track and staff combination includes all 30 ordered pairs of leaders. All 20 groups of three and 15 groups of four appear on each track. On the overlays, larger groups are distributed across the islands and staffs. Seat colours rotate. The tests sample legal actions and do not exhaust every move sequence or larger seating order.

**Scores and saves.** During each game the tests check active seats, starting player rotation, inventories and save validity. The first occurrence of each encountered decision type per track passes through JSON export and restore, with game state and legal actions compared afterwards. Separate cases exercise all 31 expansion market faces, leader decisions, hidden stacks and interrupted eruptions. Final scores are recomputed from board values, temple tiles, guardians, held cards, Fear, idols and unused slots. Separate ties on all four tracks cover arrival order, research points and shared victories.

**Offline upgrade.** Chromium reopened the cached 1.8.0 app without a network connection after closing 1.7.0. A base game retained its keep-or-discard choice and both artwork packs. A four-leader game retained the Monkey Temple artefact decision, the Professor’s archive and shuffled order through both local recovery and a 1.7.0 JSON export. Switching seats and views in a second tab allowed saving. Changing the game blocked an older tab from overwriting it.

**Artwork and controls.** Interrupting the expansion import left all 191 base images intact. Leader guidance was available with the expansion pack missing. Adding all 123 images restored the board without changing the game. Touch checks used 320 × 640, 360 × 800, 800 × 360, 768 × 1024, 1024 × 768 and 1366 × 768 viewports. They covered tapping the concealed guardian, both sides of all six leader aids, enlargement, board panning and two-finger zoom with the page scale unchanged.

**Open checks.** Physical Android Brave and Windows Firefox remain untested. Check installed launch where available, offline restart, backup location and touch or mouse scrolling. The supplied rules on pages 15 and 20–21 do not explicitly settle the two interactions in the Lizard Temple section. Both provisional rulings remain unchanged.
