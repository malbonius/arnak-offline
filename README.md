# Arnak Offline · 0.5.0

## Update an existing v0.4.0 installation

Extract **Arnak-Offline-0.5.0-update.zip** over the folder that GitHub Pages serves. Replace matching files, add the new files, and leave the other files in place. No build step is required. Suggested tag — v0.5.0.

Open the same published URL online so the update can download. Close all tabs and installed app windows for this game, allow a few seconds for the update to activate, then reopen. Check for **0.5.0** and **Offline ready**. Keep the existing private v2 artwork pack. Reimport it only if you change browser profile or lose site data.

The first launch copies your v0.4.0 position into the new save format and keeps the original. This includes seat order, hidden decks and any outstanding field choice. Further play saves locally to the v0.5.0 slot. New setup replaces the current game. Use one window at a time.

## Playing the market

- Tap a card on the **Board** or in **Market** to see its cost, points and destination. Gold outlines in Market mark the cards the active player can buy now. **Actions → Buy a card** provides a list. A purchase uses the main action.
- Items cost coins and normally go to the bottom of the deck. Artefacts cost compasses and go into play. Choose whether to resolve a new artefact without spending a tablet. Other costs printed in its effect still apply. Later plays from hand cost one tablet.
- Tap a card in **Hand** to play its effect. For travel, select the destination and choose the payment there. Travel puts the card in play without firing its effect or charging a tablet. Free effects remain available before and after the main action and during eligible choices.
- Tap a thumbnail beside a choice to enlarge the scan. Use the adjacent button to commit. **Resolve** reopens the outstanding choice. Drawn cards, revealed tiles and unfinished effects survive a reload.
- Purchases leave spaces until the turn ends. The two sides of the row slide towards the moon staff and refill from their own decks. **Market → View exile** shows exiled cards. Exiled Fear returns to its supply.
- Card effects cover the 40 items and 35 artefacts, including discounts, passes, guardian movement, temporary travel changes, assistant effects and card-granted research. Assistant upgrades use the gold effect strip on the supplied face.
- Standalone research and its full board controls remain the next milestone. The five-round game ends with a summary. Full scoring and the tie-break remain part of v0.7. See [the roadmap](ROADMAP.md).

## Try seed 42

Start with two expeditions, Blue then Red. Buy Axe for two coins and end Blue’s turn. Have Red pass. Spend a Fear card on the two-compass camp, then use an Exploration card for a third compass. End the turn. Buy Guiding Stone. Close and reopen the app before deciding whether to use it. Choose Resolve, use it for free and activate the revealed site. End the turn, pass and discard remaining cards at round end. Axe should be in Blue’s next hand.

## Checks

Run `node --test` in the merged repository with Node 22 or later. The suite exercises purchases and hand effects for every market card, nested decisions, travel, field actions, card destinations and component conservation during five-round simulations. These checks do not exhaust all combinations. The detailed interaction audit is scheduled for v0.8.

Rules reference — supplied base rulebook pp. 8–17 and 22–24, together with the original component scans. Review [the opening inventory](COMPONENTS.md) for the owner-confirmed idol and bonus distributions.

## Release history

| Version | Summary | Compatibility |
| --- | --- | --- |
| 0.4.0 | Island actions, guardians, idols, passing, round changes and local saves | Required baseline. V2 artwork retained. |
| 0.3.0 | Bird Temple setup for two to four seats and board inspection | Introduced v2 artwork |
| 0.2.0 | First delivered release. Offline shell and seeded hands | Opening pack superseded by v2 |
| 0.1.0 | Internal deal prototype | No installation or saves |
