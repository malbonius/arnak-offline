# Arnak Offline · 1.12.0

Play two to four expeditions on the same device. The app runs locally after the first online visit.

## Update from 1.11.0

1. Extract **Arnak-Offline-1.12.0-update.zip** over the existing GitHub Pages folder. Replace matching files, add new files and keep everything else. Publish at the same HTTPS address. Keep all private artwork and backups outside the repository.
2. Open the game online in the same browser profile. Allow the files to download, close all Arnak tabs and installed app windows, then reopen. Check for **1.12.0** and **Offline ready**. Existing games retain their original settings and components.
3. If **Artwork → The Missing Expedition** shows **162 / 162 images**, your existing v2 pack is complete. There is no new artwork to install. If you have v1, add **encounters6.png**, **missing-expedition-04-of-05.zip** or the full v2 pack to complete Chapter Four.

## Play as the Journalist

In **New setup**, select **Expedition Leaders with roles** under **Game content**, tick **The Missing Expedition**, assign **Journalist** to one seat and select **Deal**. Encounter sites are optional. Export a save before dealing if you want to keep your current game.

- **Write at a site.** Tap its article marker while one of your archaeologists is there. Pay one printed travel symbol as a free action. You can spend spare travel from the dig before ending your turn. Camps have no articles.
- **Write a feature.** Play Investigation to gain a compass. You may then pay one plane for a feature. You have three features in a two-player game and two otherwise.
- **Publish.** Tap either newspaper on your board or open **Articles**. Select a space to review the cost and confirm. Use each space once. Fill each paper from the top down. The two papers progress independently. Lightning actions are free. Other spaces take your main action.
- **Unlock blue slots.** The third idol slot is blue and available immediately. Publish all four top spaces to unlock the fourth slot and all four middle spaces to unlock the fifth. The special effect grants a tablet and a plane for the current turn. You can also use an ordinary idol effect.
- **Play Reporting.** Count every article written, including published ones. With zero or one, take a coin. With two to four, choose a coin or a tablet. With five or more, gain both. Interview gives a coin and lets you move one top supply assistant to the bottom without using it. Exploration gives a compass.
- **Research.** Your notebook may move one printed row ahead of your glass. Both steps on Monkey Temple row 4 count as one row. On Lizard Temple, a notebook arriving first stops on row 4 and risks Fear at round end. The guardian stays face down until a glass arrives. Once revealed, you may challenge it from that notebook space.

## Play with encounters

Open **New setup**, tick **Encounter sites** and select **Deal**. The switch works independently of **The Missing Expedition**, which adds the common supply. Choose either island, either staff and any supported line-up. Export a save first if you want to keep your current game.

- Four level I sites and one level II site join the shuffled stacks. Their appearance depends on the deal. Each has a separate deck. The number on a revealed site shows how many cards remain.
- Tap the encounter picture to inspect it. Choose **Left · Now** to take the immediate effect or **Right · Keep** to save only the right-hand effect. A lightning symbol means a free action, available immediately if its cost can be paid. Other kept encounters take a later main action.
- Tap a kept card on the player board or open **Actions** or **Free actions**. Kept encounters stay outside the hand, survive round changes and score no points. The game discards each resolved card once. Empty decks stay empty.
- See the [standard play roadmap](MISSING-EXPEDITION.md) for the corrected inventory, card rulings and future releases. The Mechanic and the two new temples are still available only in the artwork viewer. Campaign, solo play and strategy tools remain deferred.

### Lizard Temple reference

Choose **New setup → Research track → Lizard Temple**. The app enables the expanded supply automatically. To assign leaders, choose **Expedition Leaders with roles** under **Game content**. Both island sides and both moon staffs work with this track. Selecting **Base game** restores the printed track.

- The opening bridges require a boot and resources. Tap a destination, pick a travel source and confirm. The first two glass rewards each offer a coin or compass. The third notebook reward allows an artefact purchase for two compasses less.
- The first glass to reach row 4 reveals a guardian. Tap it to inspect the cost and boon. A research token on the row lets you challenge it as your main action. The notebook can catch up while the guardian remains. Nobody can move past it until someone defeats it.
- War Club, Revolver, Bear Trap and the Mystic’s four-Fear ritual can defeat the guardian under their normal conditions. Guardian’s Crown cannot move it. At round end each token on that row costs its owner one Fear if the guardian remains. War Mask prevents this penalty.
- Rows 5 and 7 each have a shared set of face-up bonuses. Take one while any remain. At row 7 the glass immediately gains two Fear, even if the bonus supply is empty.
- On row 6, the left bridge costs two tablets and an unslotted idol. The right bridge costs a boot, a coin and a jewel. The notebook activates an unoccupied level I site. Finish its reward, then the eruption removes the site and any guardian. A spare idol appears there for a fresh discovery. With no eligible site, nothing is removed.
- The glass unlocks 2-point tiles on row 6, 6-point tiles on row 7 and 11-point tiles at the temple. Each purchase is a separate research action. Arrival scores are 28, 26, 25 and 24.

### Two provisional rulings

Bow and Arrows counts the temple guardian only after you defeat it. A spent Explorer snack continues to mark the same location after an eruption until the round ends. These interactions are covered by tests and can be revised if clarified.

## Private artwork packs

Only publish the app update on GitHub. Keep the following three files private. Select each ZIP directly in the app, without extracting it. Import once per browser profile and device. Closing and reopening the app offline should show the same counts.

| Artwork section | File | Complete |
| --- | --- | ---: |
| Base game | Arnak-Artwork-Base-v3.zip | 191 images |
| Expedition Leaders | Arnak-Artwork-Expedition-Leaders-v1.zip | 123 images |
| The Missing Expedition | Arnak-Artwork-Missing-Expedition-v2.zip | 162 images |

These are image counts. A two-sided tile has two images. Identical repeated components can use the same picture. The Expedition Leaders pack includes the new day tents, the extra idol faces and the six portraits. No extra import is needed.

### Filling gaps

- Choose **Add files** to merge a pack, an artwork JSON or several named images. Open **Missing artwork** to see the outstanding source files. The **Add** button beside a source accepts it even if it has been renamed. Use the complete sheet when the entry covers multiple tiles. A recognised damaged file cancels that import before artwork is written.
- The original **Arnak-Artwork-Base-v2.json** still supplies the 177 shared images. The remaining files are **snake temple.jpg**, **researchTokenBack.jpg** and **assistantsGold.webp**. The token back and gold sheet accept JPEG and WebP. The original **base.zip** includes the Snake board and the shared sheets. Existing artwork can also be completed by selecting the full v3 ZIP.
- For manual reconstruction of Expedition Leaders, select **Expedition Leaders.zip**, **missing EL art.zip** and the original **idols.png** from the base scans together in the Expedition Leaders section. The prepared expansion pack avoids decoding the very large leader sheet on a phone.
- The app reads standard unencrypted ZIPs with stored or deflated entries, recognised artwork JSON files and named component images. Add the source files directly or in folders within a ZIP. A game backup belongs under **Saves**. Clearing site data removes local artwork.

## Back up and restore

- **Saves → Export save** downloads a private JSON file. It includes every expedition, the log, shuffled decks, unfinished effects, current view and inspected seat. It excludes artwork. Keep it out of the public repository. You can close a choice panel and export before resolving it.
- **Saves → Restore from a backup** checks the file and previews the board, player count, round, turn or outstanding choice and seed. Choose **Restore game** to replace the current position. Closing the preview or choosing a damaged file leaves the current game untouched.
- The app saves committed moves locally and keeps a second copy of the latest position. If the main copy is unreadable, it tries the second copy. If neither opens, the temporary deal cannot overwrite them automatically. Restore a backup or choose **New setup → Deal** to start again.
- If another window changes the save, export any progress you want to keep before reloading. If the browser blocks storage or runs out of space, export before closing the app. Clearing site data removes both local copies and artwork.
- After round five, reopen **Results** to check the winner, tie-breaks and each expedition’s score breakdown. A finished game can also be exported and restored.

## Release checks

Run `node --test` in the merged folder with Node 22 or later. The 563 tests include 50 focused Journalist checks and 36 Journalist configurations with three seeds each. These 108 five-round games cover two to four seats, both islands, both staffs, the printed tracks, Monkey Temple and Lizard Temple. The suite also checks previous leaders, encounter choices, the shared supply, save recovery, offline file coverage and final scoring.

Chromium checks covered the upgrade from 1.11.0 with a choice pending, all three artwork packs, an offline reload during Investigation, payment, publishing, site articles and the player aid. The newspaper panel was checked at 320 × 640, 360 × 800, 800 × 360, 768 × 1024 and 1366 × 800. Physical Android Brave and Windows Firefox checks remain outstanding.

## Release history

| Version | Summary | Compatibility |
| --- | --- | --- |
| 1.11.0 | Five encounter sites, 48 standard encounters and the corrected private artwork pack | Required baseline for 1.12.0 |
| 1.10.0 | The Missing Expedition shared supply, including 34 cards, four assistants, three guardians and eight idols | Required baseline for 1.11.0 |
| 1.9.0 | The Missing Expedition artwork import, repairs and offline gallery | Required baseline for 1.10.0 |
| 1.8.0 | Setup review, save checks, multiple windows and Expedition Leaders compatibility | Required baseline for 1.9.0 |
| 1.7.0 | Lizard Temple, the guardian on row 4, eruptions and rediscovery | Required baseline for 1.8.0 |
| 1.6.0 | Monkey Temple, hidden bonuses, the fixed artefact and early temple tiles | Required baseline for 1.7.0 |
| 1.5.0 | Explorer and Mystic, snacks, rituals and all six leaders | Required baseline for 1.6.0 |
| 1.4.0 | Baroness and Professor, Special Delivery, archive, suitcase and two to four leader seats | Required baseline for 1.5.0 |
| 1.3.0 | Captain and Falconer, leader boards, starting decks, tents and individual idol slots | Required baseline for 1.4.0 |
| 1.2.0 | Expanded supply, optional red staff and corrected board crops | Required baseline for 1.3.0 |
| 1.1.0 | One artwork pack per set, gallery, missing file repairs and saved rules | Required baseline for 1.2.0 |
| 1.0.4 | Correct market prices, visual payments, direct idol use, token counts and JPEG support | Required baseline for 1.1.0 |
| 1.0.3 | Gold assistant artwork and reverse previews | Included in 1.0.4 |
| 1.0.2 | Optional names, pinch zoom, research token back, archaeologist figures, assistant slots and idol artwork | Earliest baseline for 1.0.4 |
| 1.0.1 | Responsive play controls, hand access, zoom, idol and camp fixes | Update over 1.0.0 |
| 1.0.0 | Base release, save recovery, backup export and restore | Update over 0.8.0 |
| 0.8.0 | Snake Temple, component audit, mixed travel and relocation fixes | Update over 0.7.0 |
| 0.7.0 | Bird Temple final scoring, tie-breaks and score breakdown | Update over 0.6.0 |
| 0.6.0 | Bird Temple research, assistants, bonuses and temple purchases | Update over 0.5.0 |
| 0.5.0 | Market purchases, card effects, travel, exile, nested choices and refills | Update over 0.4.0 |
| 0.4.0 | Island actions, guardians, idols, passing, round changes and local saves | Update over 0.3.0 |
| 0.3.0 | Bird Temple setup for two to four seats and board inspection | Introduced v2 artwork |
| 0.2.0 | First delivered release. Offline shell and seeded hands | Opening pack superseded by v2 |
| 0.1.0 | Internal deal prototype | No installation or saves |
