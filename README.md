# Arnak Offline · 1.0.4

Play the base game on either temple with two, three or four expeditions. One person controls every seat on the same device. The game runs locally after the first online visit.

## Update from 1.0.2 or 1.0.3

1. Extract **Arnak-Offline-1.0.4-update.zip** over the existing GitHub Pages folder. Replace matching files, add the new files and keep everything else. No build step is required. Suggested tag — v1.0.4.
2. Publish the merged folder at the same HTTPS address. Open the game online in the same browser profile. Allow the new files to download, close all Arnak tabs and installed app windows, then reopen. Check for **1.0.4** and **Offline ready** before disconnecting.
3. Check the temple, round and active expedition. If a choice was pending, select **Resolve**. Saves and previously imported artwork are retained.
4. Open **Artwork → Lost Temple bonus stack** and select **researchTokenBack.jpg** once. On phones, start with **Menu → Artwork**. If the token back is already installed, you can skip this step.
5. This update includes 1.0.3. If you have yet to import the gold assistant sheet, select it under **Artwork → Gold assistants**. Keep the private images out of the public GitHub repository.

For a new installation, open the merged site online and use the browser’s install or home screen command where supported. On browsers without an install option, use the same address in a normal tab. Do not open index.html directly from the file system. A different browser, profile or site path has its own save and artwork.

## What changed in 1.0.4

- All 75 market prices were checked against the scans. Hot Air Balloon now costs 2 coins and Pathfinder’s Sandals costs 3 compasses. These prices apply to future purchases, including in existing games. Previously completed turns are unchanged.
- Choose a destination, then tap a pictured card, guardian boon, spare travel icon or pilot. When two sources are needed, only compatible choices remain after the first selection. A double travel card can cover both icons. Review the selected cards, resources and spare travel before choosing **Confirm payment**. Use **Cancel** to start again. Discounted journeys show each destination once.
- Small numbers show how many of each resource and how many unused idols are on the player board. Tap the highlighted idol to see the available benefits. Choosing a benefit fills the leftmost open slot.

- The research token back and gold assistant sheet accept JPG, JPEG and WebP files directly. The app checks the actual image data. No renaming or conversion is needed.
- The token back can be a square scan from 64 to 2048 pixels per side, up to 4 MB. The gold sheet needs the original 1605 × 1506 layout, up to 8 MB.
- The same token back appears on both temples. Choose each image once per device and browser profile.

## Back up and restore

- **Saves → Export save** downloads a private JSON file. It includes every expedition, the log, shuffled decks, unfinished effects, current view and inspected seat. It excludes artwork. Keep it out of the public repository. You can close a choice panel and export before resolving it.
- **Saves → Restore from a backup** checks the file and previews the board, player count, round, turn or outstanding choice and seed. Choose **Restore game** to replace the current position. Closing the preview or choosing a damaged file leaves the current game untouched.
- The app saves committed moves locally and keeps a second copy of the latest position. If the main copy is unreadable, it tries the second copy. If neither opens, the temporary deal cannot overwrite them automatically. Restore a backup or choose **New setup → Deal** to start again.
- If another window changes the save, export any progress you want to keep before reloading. If the browser blocks storage or runs out of space, export before closing the app. Clearing site data removes both local copies and artwork.
- After round five, reopen **Results** to check the winner, tie-breaks and each expedition’s score breakdown. A finished game can also be exported and restored.

## Artwork on a new device

1. Keep the existing **Arnak-Artwork-Base-v2.json** installation. It contains the shared pieces and Bird board.
2. Open **Artwork**. Under **Snake Temple board**, select the original private **base.zip**. The app reads only the board image. If the browser cannot unpack it, extract **base/snake temple.jpg** and select that original JPEG instead. Keep both files out of the GitHub repository.
3. Select the square **researchTokenBack** image under **Lost Temple bonus stack**. Check that the artwork is stored on the device. It will remain available offline in the same browser profile. A failed import keeps your current artwork intact.
4. Choose the **assistantsGold** image under **Gold assistants**. Use the complete 1605 × 1506 sheet.
5. To change temples, use **New setup → Temple**. Dealing replaces the current game. Export your game first if you want to keep it. The list controls also work without the reverse scan.

## Release checks

Run `node --test` in the merged folder with Node 22 or later. The suite includes the [component audit](COMPONENTS.md), all 75 market cards on both sides, five-round simulations, save validation during play, damaged files, interrupted choices, storage failures, offline file coverage and final scoring.

Chromium checks covered upgrades from 1.0.2 and 1.0.3, JPEG test images, the supplied WebP scans, a failed replacement import and offline display of the token back on both temples. The payment and idol controls were checked at simulated phone, tablet and desktop sizes. Physical devices remain on the [roadmap](ROADMAP.md).

## Release history

| Version | Summary | Compatibility |
| --- | --- | --- |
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
