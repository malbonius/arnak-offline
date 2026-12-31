# Arnak Offline · 1.3.0

Play as the Captain and Falconer with two seats, or use standard expeditions with two to four seats. Both temples and both moon staffs are available. One person controls every seat on the same device. The game runs locally after the first online visit.

## Update from 1.2.0

1. Extract **Arnak-Offline-1.3.0-update.zip** over the existing GitHub Pages folder. Replace matching files, add the new files and keep everything else. No build step is required. Suggested tag — v1.3.0.
2. Publish the merged folder at the same HTTPS address. Open the game online in the same browser profile. Allow the new files to download, close all Arnak tabs and installed app windows, then reopen. Check for **1.3.0** and **Offline ready** before disconnecting.
3. Check the temple, round and active expedition. If a choice was pending, select **Resolve**. Saves and previously imported artwork are retained.
4. Existing packs work as they are. If you have not installed the expansion artwork yet, open **Artwork** and choose the Expedition Leaders ZIP. On a phone, use **Menu → Artwork**.

## What changed in 1.3.0

Choose **New setup → Game content → Captain and Falconer**. This uses the expanded supply and two seats. Assign the roles yourself or choose **Randomise**. Swapping the leaders preserves the seat names and colours. Choose **Expanded supply** to play with the shared expansion components and ordinary player boards.

- **Captain** — The grey figure is your third archaeologist. Tap the specialist space or an available supply assistant to commit a worker for the round and use the assistant’s silver effect. That worker cannot move and does not count towards Transmission or Theodolite. Hidden Fear costs 2 VP if kept. Exiling it gives you a Fear and a compass.
- **Falconer** — Tap the eagle track to return for the current or any earlier reward. The coin and tablet-plus-plane rewards are free actions. Activating a discovered site takes your main action. The eagle advances at the start of each round, including round I. You can spend a guardian boon to advance it. Tracking lets you choose between two guardians on discovery.
- **Leader boards** — Tap an open slot or your reserve idol to choose where to place it. Slots 3 and 4 also offer a leader benefit. Empty slots score their printed values. The tent switches to night when you pass. **Player aid** and **Icons** open the reference cards without using an action.
- **Saves** — Existing deals keep their settings. A leader save includes the assigned roles, figure locations, eagle position and pending decisions. Export a backup before dealing if you want to keep a position.

The [roadmap](ROADMAP.md) places the Baroness and Professor in 1.4.0, followed by the Explorer and Mystic in 1.5.0.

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

Leader tests include 40 five-round simulations across Bird and Snake, with both staffs and both starting orders. Additional checks cover the specialist, grey figure movement, Hidden Fear, Tracking saves, eagle returns, slot scoring and role assignment. Browser checks used Chromium with emulated screen sizes. Physical Android Brave and Windows Firefox checks remain outstanding.

## Release history

| Version | Summary | Compatibility |
| --- | --- | --- |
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
