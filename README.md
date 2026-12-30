# Arnak Offline · 1.0.1

Play the base game on either temple with two, three or four expeditions. One person controls every seat on the same device. The game runs locally after the first online visit.

## Update from 1.0.0

1. Extract **Arnak-Offline-1.0.1-update.zip** over the existing GitHub Pages folder. Replace matching files, add the new files and keep everything else. No build step is required. Suggested tag — v1.0.1.
2. Publish the merged folder at the same HTTPS address. Open the game online in the same browser profile. Allow the new files to download, close all Arnak tabs and installed app windows, then reopen. Check for **1.0.1** and **Offline ready** before disconnecting.
3. Check the temple, round and active expedition. If a choice was pending, select **Resolve**. This version uses the same save format and artwork as 1.0.0. No reimport is needed.

For a new installation, open the merged site online and use the browser’s install or home screen command where supported. On browsers without an install option, use the same address in a normal tab. Do not open index.html directly from the file system. A different browser, profile or site path has its own save and artwork.

## Playing on different screens

- **Phone.** Open **Menu** for Saves, Artwork or New setup. The turn strip shows the active colour, resources, unslotted idols and archaeologists in camp when artwork is installed. **Hand** puts cards before the player board. Turn the phone sideways to see card details beside the artwork.
- **Tablet.** From 740 pixels wide, the expedition sits beside the board in portrait and landscape. Use **Hand** for larger cards. The turn strip continues to show the active expedition when inspecting another colour. Use **Back to** followed by the active colour to return.
- **Desktop.** Scroll the board and expedition independently. **Fit all** shows a whole board region. **Zoom in** keeps the centre of the current view where possible. Switching to another tab within the game and back preserves your position. Select the current view again to reset it.
- **Actions.** Open **Free actions** directly from the turn strip when available. The destination groups show how many locations you can pay for now. You can still inspect the others. **Close** remains visible in long action lists, and you can end your turn from the free actions panel after taking a main action.
- **Upkeep.** Keep or discard all remaining cards from the top of the panel, or discard individual cards first. Closing a pending choice leaves it available under **Resolve**.
- **Fixes.** If an idol needs a decision before the site is revealed, the island shows **Resolve** in its place. Reloading during the choice is supported. A guardian moved to camp now opens the matching camp from the action list.

## Back up and restore

- **Saves → Export save** downloads a private JSON file. It includes every expedition, the log, shuffled decks, unfinished effects, current view and inspected seat. It excludes artwork. Keep it out of the public repository. You can close a choice panel and export before resolving it.
- **Saves → Restore from a backup** checks the file and previews the board, player count, round, turn or outstanding choice and seed. Choose **Restore game** to replace the current position. Closing the preview or choosing a damaged file leaves the current game untouched.
- The app saves committed moves locally and keeps a second copy of the latest position. If the main copy is unreadable, it tries the second copy. If neither opens, the temporary deal cannot overwrite them automatically. Restore a backup or choose **New setup → Deal** to start again.
- If another window changes the save, export any progress you want to keep before reloading. If the browser blocks storage or runs out of space, export before closing the app. Clearing site data removes both local copies and artwork.
- After round five, reopen **Results** to check the winner, tie-breaks and each expedition’s score breakdown. A finished game can also be exported and restored.

## Artwork on a new device

1. Keep the existing **Arnak-Artwork-Base-v2.json** installation. It contains the shared pieces and Bird board.
2. Open **Artwork**. Under **Snake Temple board**, select the original private **base.zip**. The app reads only the board image. If the browser cannot unpack it, extract **base/snake temple.jpg** and select that original JPEG instead. Keep both files out of the GitHub repository.
3. Check that the board is stored on the device. It will remain available offline in the same browser profile. A failed import keeps your current artwork intact.
4. To change temples, use **New setup → Temple**. Dealing replaces the current game. Export your game first if you want to keep it. The list controls also work without the reverse scan.

## Release checks

Run `node --test` in the merged folder with Node 22 or later. The suite includes the [component audit](COMPONENTS.md), all 75 market cards on both sides, five-round simulations, save validation during play, damaged files, interrupted choices, storage failures, offline file coverage and final scoring.

Chromium checks covered screen widths from 320 to 1920 pixels, desktop mouse and keyboard interaction, emulated touch, an offline update from 1.0.0 and a restart during an idol choice. Both temples reached final scoring with two, three and four expeditions using a purchase and passes. The automated rules suite also plays mixed actions. Physical devices remain on the [roadmap](ROADMAP.md).

## Release history

| Version | Summary | Compatibility |
| --- | --- | --- |
| 1.0.0 | Base release, save recovery, backup export and restore | Required baseline for 1.0.1 |
| 0.8.0 | Snake Temple, component audit, mixed travel and relocation fixes | Update over 0.7.0 |
| 0.7.0 | Bird Temple final scoring, tie-breaks and score breakdown | Update over 0.6.0 |
| 0.6.0 | Bird Temple research, assistants, bonuses and temple purchases | Update over 0.5.0 |
| 0.5.0 | Market purchases, card effects, travel, exile, nested choices and refills | Update over 0.4.0 |
| 0.4.0 | Island actions, guardians, idols, passing, round changes and local saves | Update over 0.3.0 |
| 0.3.0 | Bird Temple setup for two to four seats and board inspection | Introduced v2 artwork |
| 0.2.0 | First delivered release. Offline shell and seeded hands | Opening pack superseded by v2 |
| 0.1.0 | Internal deal prototype | No installation or saves |
