# Arnak Offline · 0.8.0

## Update an existing v0.7.0 installation

Extract **Arnak-Offline-0.8.0-update.zip** over the folder served by GitHub Pages. Replace matching files, add the new files and leave everything else in place. There is no build step. Suggested tag — v0.8.0.

Open the same published URL online so the update can download. Close all tabs and installed app windows for the game, wait a few seconds and reopen. Check for **0.8.0** and **Offline ready**. The first launch copies your existing game into the new save slot, preserving its Bird Temple board and outstanding choices. The v0.7.0 save remains untouched.

## Load the reverse side once

1. Keep the existing **Arnak-Artwork-Base-v2.json** installation. It contains the shared pieces and Bird board.
2. Open **Artwork**. Under **Snake Temple board**, select the original private **base.zip**. The app reads only the board image. If the browser cannot unpack it, extract **base/snake temple.jpg** and select that original JPEG instead. Keep both files out of the GitHub repository.
3. Check that the board is stored on the device. It will remain available offline in the same browser profile. A failed import keeps your current artwork intact.
4. To change temples, use **New setup → Temple**. Dealing replaces the current game. Finish a game you want to keep before dealing a new one. The list controls also work without the reverse scan.

## Playing the Snake Temple

- **Island.** Inspect the printed travel cost. Mixed routes require both symbols. A plane can replace either symbol, a car or ship can pay for a boot, and a pilot costs two coins. Spare symbols from double-icon cards remain available for the rest of the turn.
- **Research.** Tap a space to preview the cost and rewards. The reverse side has its own paths, point values, bridges and temple prices. Glass and notebook each pay an unslotted idol when crossing the row-four bridge normally. The spent idol goes back to the box and stops scoring. Journal can move the notebook for free.
- **Rescue.** Tap the assistant on the track to inspect the top face. When your glass reaches row four, look through the stack and take one exhausted silver assistant. The remaining order is preserved. Refresh the assistant, upgrade it or wait for the next round before using it. Supply-only effects cannot select the rescue stack.
- **Dreadful Tales.** The glass gains Fear on rows six and seven. On row seven either token can take one remaining bonus and resolve it before or after the row effect. The row effect still applies after the last bonus has gone.
- **Results.** Final scoring uses the selected board’s track. Open an expedition’s breakdown to check its scores and any idols returned to the box. If several expeditions compete for the last Fear cards during simultaneous returns, choose who receives the remaining cards.

## Other fixes and checks

Pathfinder’s Staff and Pathfinder’s Sandals can relocate to the open second space of a different camp. The whole site still needs to be empty for actions such as Dog and Guardian’s Crown. Travel payment now accounts for the individual symbols of mixed routes, including discounts.

Run `node --test` in the merged folder with Node 22 or later. Checks include seeded setup, both research tracks, all 75 market cards on each side, five-round simulations, component counts, save recovery and scoring. Browser checks use Chromium at simulated phone, tablet and desktop widths. Physical device verification remains on [the roadmap](ROADMAP.md).

See [the component audit](COMPONENTS.md) for the setup tables, travel requirements and research scores. The references are the supplied base rulebook, especially pp. 9, 14–19 and 22–24, and the original board and component scans.

## Release history

| Version | Summary | Compatibility |
| --- | --- | --- |
| 0.7.0 | Bird Temple final scoring, tie-breaks and score breakdown | Required baseline for this update |
| 0.6.0 | Bird Temple research, assistants, bonuses and temple purchases | Update over 0.5.0 |
| 0.5.0 | Market purchases, card effects, travel, exile, nested choices and refills | Update over 0.4.0 |
| 0.4.0 | Island actions, guardians, idols, passing, round changes and local saves | Update over 0.3.0 |
| 0.3.0 | Bird Temple setup for two to four seats and board inspection | Introduced v2 artwork |
| 0.2.0 | First delivered release. Offline shell and seeded hands | Opening pack superseded by v2 |
| 0.1.0 | Internal deal prototype | No installation or saves |
