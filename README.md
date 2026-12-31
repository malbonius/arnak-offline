# Arnak Offline · 1.1.0

Play the base game on either temple with two, three or four expeditions. One person controls every seat on the same device. The game runs locally after the first online visit.

## Update from 1.0.4

1. Extract **Arnak-Offline-1.1.0-update.zip** over the existing GitHub Pages folder. Replace matching files, add the new files and keep everything else. No build step is required. Suggested tag — v1.1.0.
2. Publish the merged folder at the same HTTPS address. Open the game online in the same browser profile. Allow the new files to download, close all Arnak tabs and installed app windows, then reopen. Check for **1.1.0** and **Offline ready** before disconnecting.
3. Check the temple, round and active expedition. If a choice was pending, select **Resolve**. Saves and previously imported artwork are retained.
4. Open **Artwork** (on a phone, **Menu → Artwork**). If the base game shows **Complete**, leave it in place. Choose **Import pack** under Expedition Leaders for the new artwork. The earlier roadmap-only ZIP is optional and its notes are included here.

For a new installation, open the merged site online and use the browser’s install or home screen command where supported. On browsers without an install option, use the same address in a normal tab. Do not open index.html directly from the file system. A different browser, profile or site path has its own save and artwork.

## What changed in 1.1.0

- There is one artwork section per set. Import a complete pack in one go, view progress or add only the missing files. Existing 1.0.4 artwork is recognised automatically.
- **Browse** opens a gallery. Choose a group and tap a tile. Use **Enlarge** to read fine print and pan the image. Flip assistants, reference cards, tents and Special Delivery when both faces are installed.
- The six role tokens use the portraits from the first side of each leader aid. The [expansion inventory](EXPEDITION-LEADERS.md) includes the confirmed idol quantities.
- The game records the rules used by a save independently of artwork installed on this device. Existing games retain their board, seat names, seed, decks and pending choices. Base rules remain active in 1.1.0. The [roadmap](ROADMAP.md) places the expanded common supply in 1.2.0 and first playable leaders in 1.3.0.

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

Run `node --test` in the merged folder with Node 22 or later. The suite includes the [component audit](COMPONENTS.md), all 75 market cards on both sides, five-round simulations, save validation during play, damaged files, interrupted choices, storage failures, offline file coverage and final scoring.

Chromium checks covered a fresh installation, both complete ZIPs, the previous JSON, partial imports and repairs, a damaged replacement, browsing, offline restart, and updating 1.0.4 with a choice pending. Test physical devices separately.

## Release history

| Version | Summary | Compatibility |
| --- | --- | --- |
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
