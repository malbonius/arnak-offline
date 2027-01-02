# Solo · Rival expedition

## First game

1. Open **New setup → Play mode → Solo · Rival expedition**. For a first game, try Bird Temple, difficulty 0 and objectives off.
2. Choose your expedition, colour, name and components. Use a standard board, a full leader or a simple leader. The Prospector and Traveller are available through **Choose from all leaders**.
3. Choose **Deal**. The rival starts every round. Tap **Reveal rival tile**, review what changed, then tap **Your turn**. You start with a coin and a compass.
4. After passing, step through each remaining action or use **Resolve remaining tiles**. The last result stays open until you choose **Finish round**. Open the rival’s board to inspect purchases, guardians, idols, objectives and action history.
5. Play five rounds. **Results** includes a breakdown for both expeditions. **Saves** works during play and after scoring. Revealing a rival tile clears undo history.

## Private artwork

Select **Artwork → Solo rival → Import pack** and choose **rival.zip**. Its 27 images cover the base actions, the decision back, Purple Actions and Rival Objectives. The right back uses a horizontal reflection of LeftBack.png, keeping the dark edge at the bottom.

For all 29 images, select the original **Twisted Paths.zip** alongside **rival.zip**. The prepared Twisted Paths v1 pack contains only the 40 standard images. You can add the two temple actions later with **Add files**. Without these scans the game displays the action names and uses available icons. Keep the ZIPs out of the public repository.

## Decision arrows

| Back | Actions in rival.zip |
| --- | --- |
| Left | Compass, arrowhead, discovery, guardian, artefact |
| Right | Coin, tablet, jewel, research, item |

The action colours share the same backs. The visible back belongs to the tile about to be revealed. Once revealed, ties on that action use the **next** back. The final action uses the back of the first tile played that round.

Spider and Owl add an eleventh action. The physical backs are confirmed. **Spider points left** and **Owl points right**. Games started before 1.27.0 retain their saved arrow.

## Difficulty and objectives

Choose how many green, red and purple actions you want. Setup keeps five actions in total and shows the resulting level. Add one point per red and two per purple. Two green, two red and one purple give level 4.

Open **Choose specific actions** to fix any of the five colours. For example, set Research to purple and leave the other four random. Choosing a colour reserves a slot, increasing its count if needed. The count controls respect fixed choices. **Set all to random** releases the fixed choices and keeps the totals. Change the seed for another deal. **Reset** returns to five green actions.

The booklet describes green with red and red with purple. Mixing green and purple is a custom option. To reproduce the usual levels, use this table.

| Level | Five special actions |
| --- | --- |
| 0 | All green |
| 1–4 | One red per level, the rest green |
| 5 | All red |
| 6–9 | One purple per level above five, the rest red |
| 10 | All purple |

The seed determines which actions change colour and the shuffled order each round. The setup preview shows the selected actions. The five dig actions are always present.

**Rival Objectives** can be used at any difficulty. Choose two, three or four objectives per round. After the opening move, the game excludes objectives already achieved. If a double purchase leaves only three eligible objectives, the game deals those three. Finishing an objective first denies the rival its points. Only the rival earns points, usually two per objective. The first can be worth four. The app records the points directly without taking tiles from a temple.

## Rules and combinations

The base solo rules on pages 20–21, the supplied Solo Mini-Expansions booklet, expansion rules and printed action faces govern the rival. These are the details most likely to affect a decision.

- The rival has six archaeologists. It occupies the highest available matching row when digging and discovers in the lowest available row of the required level. It takes no Fear. A duplicate idol or hidden idol scores two points and a distinct face-up idol scores three. Purple discovery adds one point per idol.
- On Snake, the rival removes a rescue assistant. On Lizard it can advance past the hidden guardian. When overcoming on row four it takes the temple guardian first. On Waterfall it removes the top hidden site.
- On Spider the rival uses the highest occupied altar before adding a new artefact where eligible. On Owl it can enter a passage and continue with the lantern. It marks a 10-point tile before taking it on a later action.
- Soothsayer’s Runes offers up to three cards from the rival’s purchases. The rival has no starter deck.

**Interpretations for combined play.** On Tree, a purple notebook takes the hidden idol face down. On Owl, lantern advances count towards the research objective once the glass is parked. Equal final totals use the existing game tie-breaks. Campaign and co-operative rules are outside this release.

## Checks

Run `node --test tests/solo.test.mjs tests/solo-rounds.test.mjs` from the merged repository. The 15 focused checks include all 20 standard action faces and the last-tile tie-break. The 132 complete games cover 12 island and track combinations at each of 11 levels, both staffs, all eight leaders and a standard expedition. They exercise 6,710 rival reveals, validate positions throughout and restore saves during each round and after scoring.

Chromium checks covered touch and desktop layouts from 320 × 640 to 1366 × 768, offline play, both arrow directions, artwork imports, a mid-game upgrade from 1.25.0 and protection against overwriting a newer save in another window. Physical Windows and Android installations still need checking.
