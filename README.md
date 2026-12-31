# Arnak Offline · 1.5.0

Play two to four expeditions with standard boards or choose from all six Expedition Leaders. Both temples and both moon staffs are available. One person controls every seat on the same device. The game runs locally after the first online visit.

## Update from 1.4.0

1. Extract **Arnak-Offline-1.5.0-update.zip** over the existing GitHub Pages folder. Replace matching files, add the new files and keep everything else. No build step is required. Suggested tag — v1.5.0.
2. Publish the merged folder at the same HTTPS address. Open the game online in the same browser profile. Allow the new files to download, close all Arnak tabs and installed app windows, then reopen. Check for **1.5.0** and **Offline ready** before disconnecting.
3. Check the temple, round and active expedition. If a choice was pending, select **Resolve**. Saves and previously imported artwork are retained.
4. Existing packs work as they are. If you have not installed the expansion artwork yet, open **Artwork** and choose the Expedition Leaders ZIP. On a phone, use **Menu → Artwork**.

## What changed in 1.5.0

Choose **New setup → Game content → Expedition Leaders**. Assign any two to four different leaders or select **Randomise**. Base play and the expanded supply with ordinary player boards are still available.

### Explorer

- Send your one archaeologist from camp as usual. To move again, choose another destination, select a snack and confirm travel. The app checks both costs together. You start with the free and coin snacks. The compass snack arrives in round III.
- A snack marks the site you leave. You cannot move back there that round, even to a different space or by relocation. Other expeditions can still visit. Leaving a guardian this way gives no Fear. Returning or relocating an archaeologist does not spend a snack.
- Tap **Snacks** to review each token. Hike can spend a snack to activate a camp. Cartography can spend one to gain a tablet and copy a face-up idol. The token stays spent if you exile the card. Scouting offers a choice between two site tiles after collecting the idols.
- The blue slot benefit gives one coin, one compass and one boot for the turn.

### Mystic

- After drawing your opening hand each round, take a Fear card if one is available. Exiled Fear cards and tiles go into the ritual pile and cost no points there.
- Tap **Rituals** or the pile on the board. Exile a starting card for its ritual effect or choose the ritual benefit of a blue idol slot. Either uses your main action. Simply exiling a starter by another means never triggers a ritual.
- Spend two Fear for a coin and a compass, three to buy an artefact for three compasses less, or four to overcome a guardian at your location. When the pile contains cards and tiles, choose the mix to spend. Only cards replenish the Fear deck.
- The five empty slots score 1, 2, 2, 3 and 4 points. Slots 1 and 3 give Fear before the benefit, so you can immediately exile it. Blue slots also offer a free exile and an arrowhead. Blindsight lets you replace the face-up idol effect with exile while keeping the idols.

Next on the [roadmap](ROADMAP.md) is Monkey Temple in 1.6.0.

## Private artwork packs

Only publish the app update on GitHub. Keep the following two files private. Select each ZIP directly in the app, without extracting it. Import once per browser profile and device. Closing and reopening the app offline should show the same counts.

| Artwork section | File | Complete |
| --- | --- | ---: |
| Base game | Arnak-Artwork-Base-v3.zip | 191 images |
| Expedition Leaders | Arnak-Artwork-Expedition-Leaders-v1.zip | 123 images |

These are image counts. A two-sided tile has two images. Identical repeated components can use the same picture. A complete expansion pack includes the new day tents, the extra idol faces and the six portraits. No extra import is needed.

### Filling gaps

- Choose **Add files** to merge a pack, an artwork JSON or several named images. Open **Missing artwork** to see the outstanding source files. The **Add** button beside a source accepts it even if it has been renamed. Use the complete sheet when the entry covers multiple tiles. A recognised damaged file cancels that import before artwork is written.
- The original **Arnak-Artwork-Base-v2.json** still supplies the 177 shared images. The remaining files are **snake temple.jpg**, **researchTokenBack.jpg** and **assistantsGold.webp**. The token back and gold sheet accept JPEG and WebP. The original **base.zip** includes the Snake board and the shared sheets. Existing artwork can also be completed by selecting the full v3 ZIP.
- For manual reconstruction of the expansion, select **Expedition Leaders.zip**, **missing EL art.zip** and the original **idols.png** from the base scans together in the Expedition Leaders section. The prepared expansion pack avoids decoding the very large leader sheet on a phone.
- The app reads standard unencrypted ZIPs with stored or deflated entries, recognised artwork JSON files and named component images. Add the source files directly or in folders within a ZIP. A game backup belongs under **Saves**. Clearing site data removes local artwork.

## Back up and restore

- **Saves → Export save** downloads a private JSON file. It includes every expedition, the log, shuffled decks, unfinished effects, current view and inspected seat. It excludes artwork. Keep it out of the public repository. You can close a choice panel and export before resolving it.
- **Saves → Restore from a backup** checks the file and previews the board, player count, round, turn or outstanding choice and seed. Choose **Restore game** to replace the current position. Closing the preview or choosing a damaged file leaves the current game untouched.
- The app saves committed moves locally and keeps a second copy of the latest position. If the main copy is unreadable, it tries the second copy. If neither opens, the temporary deal cannot overwrite them automatically. Restore a backup or choose **New setup → Deal** to start again.
- If another window changes the save, export any progress you want to keep before reloading. If the browser blocks storage or runs out of space, export before closing the app. Clearing site data removes both local copies and artwork.
- After round five, reopen **Results** to check the winner, tie-breaks and each expedition’s score breakdown. A finished game can also be exported and restored.

## Release checks

Run `node --test` in the merged folder with Node 22 or later. The suite includes the [component audit](COMPONENTS.md), the 75 base and 31 expansion market faces on both boards, five-round simulations, save validation during play, damaged files, interrupted choices, storage failures, offline file coverage and final scoring.

Five-round simulations cover 432 leader games and 144 games with ordinary player boards. Each pairing runs in both orders on Bird and Snake with both staffs. All three- and four-leader groups appear, with additional orders for the first four leaders. The checks include resource conservation, card and tile ownership, save validation and final scoring. Separate tests cover all 32 ways to fill the Mystic’s slots, mixed Fear payments, snack costs, relocation and pending choices.

Browser checks used Chromium with emulated mobile, tablet and desktop screen sizes. They included updating from 1.4.0 with both artwork packs, playing a ritual across an offline reload and confirming a snack alongside travel. Physical Android Brave and Windows Firefox checks remain outstanding.

## Release history

| Version | Summary | Compatibility |
| --- | --- | --- |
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
