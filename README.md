# Arnak Offline · 0.7.0

## Update an existing v0.6.0 installation

Extract **Arnak-Offline-0.7.0-update.zip** over the folder served by GitHub Pages. Replace matching files, add the new files and leave everything else in place. There is no build step. Suggested tag — v0.7.0.

Open the same published URL online so the update can download. Close all tabs and installed app windows for the game, wait a few seconds and reopen. Check for **0.7.0** and **Offline ready**. Keep the existing private v2 artwork installed.

The first launch copies your v0.6.0 position into a new save slot, leaving the previous save intact. Select **Resolve** for an unfinished choice or **Results** for an already completed game. A finished game is scored from its existing position without repeating the final returns. New setup replaces the current game. Use one window at a time.

## Finishing the Bird Temple game

Pass when you have finished playing for the round. The confirmation shows any guardian penalties currently facing your expedition. Once everyone passes in round V, archaeologists return and guardian Fear is applied. Play ends without shuffling, refreshing assistants, moving the moon staff or drawing another hand.

The score sheet opens automatically. Choose **Results** to reopen it. Each column gives an expedition’s place, score by category and total. Open an expedition below the table to see how its points were calculated. Tap a card or guardian to enlarge the scan.

| Category | Victory points |
| --- | --- |
| Glass and notebook | Each token’s final row. At the Lost Temple the glass takes 23, 21, 20 or 19 in arrival order. |
| Temple tiles | Sum of all purchased tiles |
| Idols | 3 each, including slotted idols |
| Empty idol slots | Sum of the values still visible, including any slot reopened by Stone Key |
| Guardians | 5 each, including those with spent boons |
| Items and artefacts | Printed points across hand, deck and play area. Exiled cards score nothing. |
| Fear | −1 per card and −2 per reserve tile |

Among expeditions tied for the highest total, the earliest Lost Temple arrival wins. If none of those expeditions reached it, compare their combined glass and notebook scores. Any remaining tie is shared. Seat order never breaks a tie.

**Simultaneous Fear shortage.** The rules describe simultaneous returns without specifying who takes the last cards. If the remaining supply would give different penalties to different expeditions, the app asks which expedition takes the next card. It assigns any unambiguous penalties automatically. War Mask prevents guardian Fear for the round. The log distinguishes cards, reserve tiles and protection.

## Card corrections

| Card | Correct value from the supplied scan |
| --- | --- |
| Theodolite | 1 VP |
| Ritual Dagger | 4 compasses and 2 VP |
| Coconut Flask | 2 VP |

The corrected points also apply to existing games. Earlier purchases retain the resources already spent.

## Quick check with seed 42

Start with Blue and Red. Buy Axe for two coins with Blue and end the turn. Pass with Red, then Blue. Discard all remaining cards for both expeditions. Pass with both in all four subsequent rounds, discarding hands whenever prompted. Blue wins 10–8. Each expedition has ten points in empty idol slots and two Fear cards. Open Blue’s breakdown to find the extra two points from Axe.

## Verification and scope

Run `node --test` in the merged folder with Node 22 or later. Checks cover all 75 printed market prices and scores, the five-round cycle, each scoring category, simultaneous returns, tie-breaks, game completion and save migration. The offline upgrade was tested in Chromium at simulated phone, tablet and desktop widths. Physical device checks and the full interaction audit remain on [the roadmap](ROADMAP.md).

References include the supplied base rulebook pp. 11, 14 and 17–18, reserve tiles on p. 23, the player boards, the Bird Temple track and the card scans. See [the inventory](COMPONENTS.md) for confirmed component counts.

## Release history

| Version | Summary | Compatibility |
| --- | --- | --- |
| 0.6.0 | Bird Temple research, assistants, bonuses and temple purchases | Required baseline for this update. V2 artwork retained. |
| 0.5.0 | Market purchases, card effects, travel, exile, nested choices and refills | Update over 0.4.0 |
| 0.4.0 | Island actions, guardians, idols, passing, round changes and local saves | Update over 0.3.0 |
| 0.3.0 | Bird Temple setup for two to four seats and board inspection | Introduced v2 artwork |
| 0.2.0 | First delivered release. Offline shell and seeded hands | Opening pack superseded by v2 |
| 0.1.0 | Internal deal prototype | No installation or saves |
