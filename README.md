# Arnak Offline · 0.4.0

## Installing the update

Extract the update into your existing **v0.3.0** GitHub Pages folder. Replace matching files, add the new files and leave everything else in place. There is no build step. Publish the changed files, open the same URL while online, then close all its tabs and app windows. Allow a few seconds for the update to activate and reopen. Check for 0.4.0 and Offline ready. Suggested tag — v0.4.0.

Keep the existing **Arnak-Artwork-Base-v2.json** installation. No new artwork is needed. If you have cleared site data or changed browser profiles, use Artwork to import your existing pack again. Keep scans, artwork and personal saves out of the repository.

## First playable turns

One person controls two to four expeditions. The app carries forward the v0.3.0 seed and colour order. Use New setup to replace the current game. The active colour stays in the top bar while you inspect other expeditions.

- Tap **Island**, then tap a camp or an idol. Alternatively open **Actions** to find every space and its cost. Select a payment, review it and confirm. Cancel leaves the proposed payment untouched. Free actions are separate commitments.
- Play Funding or Exploration for its free effect from your hand or the action list. Cards used this way lose their travel value. A pilot costs two coins per plane. A double travel card pays one or two matching symbols in one action.
- When you discover a site, resolve its visible idol first. Level II gives a second idol without its effect. Resolve the site before revealing the guardian. Use **Resolve** to resume a pending choice. Tap a revealed tile to enlarge it.
- On a later turn, select your occupied site to overcome its guardian. Use travel boons through a payment screen. Other boons appear under Free actions. All guardians retain their five points. Idols can occupy the four slots from left to right. Each slot removes its printed end-game bonus.
- After one main action, take any remaining free actions and end the turn. **Pass** ends that expedition’s participation in the round. After everyone passes, workers return, undefeated guardians give Fear and players can keep or discard remaining cards. The game recycles played cards beneath the existing deck, shifts the market and rotates the starter. At the end of round V it returns workers, applies Fear and stops.
- **Log** shows the seed and recent events. Each committed choice is saved locally, including incomplete effects. Reloading never redraws a revealed tile. Browser storage is the only save location in this version.

## Try seed 42

Start with two expeditions, Blue then Red. Send Blue to the two-compass camp with a Fear card. End the turn and have Red pass. Play Blue’s Exploration for a compass and discover site 1 (lower left) using Funding with a car. The refresh idol has no eligible assistant. The site gives a compass and an arrowhead. End the turn. Blue can now overcome the guardian by paying those two resources and discarding a card. Use the guardian’s draw boon.

## Scope and tests

This is a five-round test of island actions. Buying cards, playing item effects, research, assistant recruitment and final scoring remain on the [roadmap](ROADMAP.md). The free-item site is supported, including deck placement, travel icons and market refill. An assistant refresh currently has no target. The end screen counts guardians and idols without declaring a winner. See [the inventory](COMPONENTS.md).

Run `node --test` from the merged repository with Node 22 or later. The rules reference is the supplied base rulebook, pp. 8–13, 17 and 23–24. The Bird Temple scan supplies travel requirements. The v2 pack supplies site and guardian faces.

## Release history

| Version | Summary | Compatibility |
| --- | --- | --- |
| 0.3.0 | Bird Temple setup for two to four seats, board inspection and v2 artwork | Required baseline for the 0.4.0 update |
| 0.2.0 | First delivered release. Offline shell and seeded hands | Opening pack superseded by v2 |
| 0.1.0 | Internal deal prototype | No installation or saves |
