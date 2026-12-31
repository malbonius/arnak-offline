# Arnak Offline · 1.9.0

Play two to four expeditions on the same device, using standard boards or the six Expedition Leaders. Choose Bird or Snake island, the printed research track, Monkey Temple or Lizard Temple, and either moon staff. The game runs locally after the first online visit.

## Update from 1.8.0

1. Extract **Arnak-Offline-1.9.0-update.zip** over the existing GitHub Pages folder. Replace matching files, add the new files and keep everything else. The earlier roadmap update is included. No build step is required.
2. Publish the merged app at the same HTTPS address. Keep all scans and artwork packs private. Open the game online in the same browser profile. Allow the new files to download, close all Arnak tabs and installed app windows, then reopen. Check for **1.9.0** and **Offline ready** before disconnecting.
3. Open **Artwork** or **Menu → Artwork** on a phone. Under **The Missing Expedition**, choose **Import pack** and select **Arnak-Artwork-Missing-Expedition-v1.zip** without extracting it. Look for **Complete · 160 / 160 images**. Existing saves and both earlier packs carry over.

## What changed in 1.9.0

- Browse both new leader boards, their aids and components, cards, sites and research tracks. Choose **Enlarge** to read small print. Use the other side button to inspect paired faces. Encounter cards stay hidden until you choose **Reveal card**.
- A partial import lists outstanding files under **Missing artwork**. You can fill each gap separately. For the original scans, select all five numbered ZIPs together in the same section. The prepared pack uses less memory and is recommended on phones.
- This release adds artwork only. The new components do not enter a game or change a saved position. The [standard play roadmap](MISSING-EXPEDITION.md) starts gameplay integration with the common supply in 1.10.0. Campaign, solo play and strategy tools remain deferred.

See the [Expedition Leaders review](EXPEDITION-LEADERS.md#180--release-review) for coverage of the playable options and the [roadmap](ROADMAP.md) for what follows.

### Lizard Temple reference

Choose **New setup → Research track → Lizard Temple**. The app enables the expanded supply automatically. To assign leaders, choose **Expedition Leaders** under **Game content**. Both island sides and both moon staffs work with this track. Selecting **Base game** restores the printed track.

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
| The Missing Expedition | Arnak-Artwork-Missing-Expedition-v1.zip | 160 images |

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

Run `node --test` in the merged folder with Node 22 or later. The suite includes the [component audit](COMPONENTS.md), the 75 base and 31 expansion market faces on both boards, five-round simulations, save validation during play, damaged files, interrupted choices, storage failures, offline file coverage and final scoring.

The 1.9.0 suite includes 320 tests covering the previous game, the ZIP splitter, the simple leaders’ setup rules and the new inventory. The [1.8.0 review](EXPEDITION-LEADERS.md#180--release-review) records the full-game checks.

Chromium checks covered an offline restart after upgrading from 1.8.0, an unfinished choice, all three packs, partial and interrupted imports, invalid files, paired images and encounter reveals at simulated phone, tablet and desktop sizes. Physical Android Brave and Windows Firefox checks remain outstanding.

## Release history

| Version | Summary | Compatibility |
| --- | --- | --- |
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
