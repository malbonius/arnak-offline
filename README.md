# Arnak Offline · 0.6.0

## Update an existing v0.5.0 installation

Extract **Arnak-Offline-0.6.0-update.zip** over the folder served by GitHub Pages. Replace matching files, add the new test file and keep everything else. There is no build step. Suggested tag — v0.6.0.

Open the same published URL online so the update can download. Close all tabs and installed app windows for this game, allow a few seconds for the update to activate, then reopen. Check for **0.6.0** and **Offline ready**. Keep the existing private v2 artwork installed.

The first launch copies your v0.5.0 game into a separate save slot. It retains the original, including any outstanding choice. Use one window at a time. New setup replaces the current game in the v0.6.0 slot. Clearing site data removes local games and artwork.

## Research at the Bird Temple

- Open **Research** to focus on the active expedition’s routes. Solid gold outlines show affordable destinations. A dashed outline means you are short of resources. Tap a space on the track or the full board to inspect it. Use **View routes** or **Actions → Research** for a list.
- Check the payment, row reward and any bonus. Choosing the payment commits the move. You can close the preview without spending anything. Research normally takes your main action. Journal, Inscribed Blade and Idol of Ara-Anu use the same paths with their printed benefits.
- The notebook can catch up with the glass. It stops at row seven. Any number of tokens can share a space. The first arrival takes its face-up bonus and chooses the order of the two rewards. Select **Resolve** to reopen an unfinished choice.
- Recruit from the top of an assistant stack. Inspect the thumbnail to see the artwork, or close the choice and tap a stack on **Supply**. Tap a recruited assistant in the expedition panel to inspect or use it. The card discount takes your main action. All other assistants provide free actions. A sideways tile means the assistant is exhausted. An upgrade refreshes it immediately. Gold powers use the strip on the supplied scan.
- At the Lost Temple the glass claims the best remaining footprint and you choose one of the hidden bonuses. On a later turn, tap a stack to buy one tile. Each stack shows its remaining stock. Research VP include both current rows and purchased tiles. Earlier rows do not accumulate.
- This release also fixes the fifth notebook row’s three-compass reward, including when you take a bonus before or after it.

## Try seed 42

Start with two expeditions, Blue then Red. Send Blue to the arrowhead camp with a Fear card. Play Exploration for a compass and end the turn. Have Red pass. Move Blue’s glass to the left space on row one. Blue should now have three coins. End the turn, visit the jewel camp with the second Fear and discard a Funding card. End the turn and move the notebook to the right space on row one. Recruit the first assistant and use it to gain a tablet.

## Checks and scope

Run `node --test` in the merged repository with Node 22 or later. The research tests cover each bridge, the notebook limit, contested spaces, reward order, assistants, card discounts, temple stock and save recovery. Existing checks cover setup, travel, the market, field actions and five-round play.

The base rulebook on pp. 14–16, 22 and 24 and the supplied Bird Temple and assistant scans are the references for this update. See [the opening inventory](COMPONENTS.md) for the confirmed component counts.

The game still ends with a partial summary. Full scoring and the tie-break are scheduled for v0.7. See [the roadmap](ROADMAP.md).

## Release history

| Version | Summary | Compatibility |
| --- | --- | --- |
| 0.5.0 | Market purchases, card effects, travel, exile, nested choices and refills | Required baseline for this update. V2 artwork retained. |
| 0.4.0 | Island actions, guardians, idols, passing, round changes and local saves | Update over 0.3.0 |
| 0.3.0 | Bird Temple setup for two to four seats and board inspection | Introduced v2 artwork |
| 0.2.0 | First delivered release. Offline shell and seeded hands | Opening pack superseded by v2 |
| 0.1.0 | Internal deal prototype | No installation or saves |
