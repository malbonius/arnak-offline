# Arnak Offline 1.25.0 review

2 January 2027 · Update over 1.24.0

## What changed in play

| Situation | Result |
| --- | --- |
| Surveyor’s Set on Snake, Owl or Spider | Remove up to two compasses. Keep the printed travel and any coins. Spider site 12 still costs four compasses, a boot, a car and a ship. |
| Tool Box copies Metal Detector | Choose three coins or an artefact purchase at a discount of two. Grand Tribute Altar then offers two coins, one of each or two compasses if affordable. |
| Tool Box copies Watch or Chronometer | Choose the ordinary reward or the larger reward that passes for the round. The turn still ends explicitly. |
| Soothsayer’s Runes copy Tool Box | If a copied item requires its own exile, exile the Runes. Keep the market item and put Tool Box on top of its owner’s deck. Preserve the remaining order. |
| A silver assistant draws before a compulsory discard | A free action can still exile a card from play. It cannot consume the last hand card owed to the pending discard, even after saving and restoring. |
| Two guardians supply the same travel | Both are selectable. Only the chosen boon is spent. The guardian number follows its position among the expedition’s defeated guardians. |
| Part of a travel payment changes | Tap a selected source to remove just that source. The other selections remain. Pilots are renumbered so another pilot can still be hired. |
| An extra main action is available | The turn panel shows spare travel. **End turn** declines the extra action and keeps the expedition in the round. |
| Missing scans | The banner lists the affected packs and opens the first relevant import section. Shipment and promos no longer point to Expedition Leaders. |

## Hidden information and cancellation

- **Shipping Crate.** After a visible purchase, drawing that same item immediately from the bottom leaves undo available. Leaving it there with Landing Net works too. Skipping the purchase or moving the item to the top with a different card underneath protects the unknown draw. Without a continuous record of the purchase, including after a reload, the app keeps the warning.
- **Soothsayer’s Runes.** Looking at the other player’s deck closes the earlier undo window. Choosing another card within the same inspection does not expose a new deck. Leaving without copying still returns the chosen card to the top.
- **Discovery.** Existing tests check that a revealed site cannot be hidden again by cancelling a later decision. The guard also covers replacement assistants, new market cards, hidden research bonuses and the Lizard guardian.

## Rules kept in place

I would keep the existing Journalist ruling. The row 4 instruction in the supplied *Expedition Leaders* rulebook, page 20, specifies the first magnifying glass. The Journalist’s exception in *The Missing Expedition*, page 6, concerns how far the notebook can advance. I found no instruction transferring the reveal to the notebook. The notebook stops and risks Fear. Once a glass reveals the guardian, a notebook there can help overcome it. This is an interpretation of the supplied rules, not a publisher clarification.

Crossbow still allows a different choice for each qualifying guardian. A copied starter uses the effects available on the copying player’s board. These are the agreed table rulings. The earlier provisional Bow and Arrows and Explorer snack cases remain documented in [Expedition Leaders](EXPEDITION-LEADERS.md#170--lizard-temple-delivered).

## Test coverage

The merged release passed 2,615 automated tests. The total counts test cases. Some run several games.

| New checks | Coverage |
| --- | --- |
| 144 complete-supply games | All six sets, including encounter sites, with two different line-ups per layout, seat count and staff |
| 144 custom-supply games | Two asymmetric mixes, including restricted standalone line-ups, ordinary boards and independently selected leaders |
| Eight focused tests | Travel discount, copied purchase, copied pass, chained exile, suspended discard, duplicate boons, payment editing and Shipping Crate undo |

All 288 new games completed five rounds. The 12 layouts cover four printed tracks and four overlays on both Bird and Snake. Each ran at two, three and four seats with both moon staffs. The runner sometimes takes a free action during an unresolved choice. It checks component counts, resources, handovers, selected mid-game saves, final score breakdowns and restored results. These games sample the possible interactions. They cannot establish every card ruling.

Run from the merged repository with Node 22 or later. Seeds 250000 to 250287 are fixed in the mixed-game test.

```sh
node --test tests/shipment.test.mjs tests/turn-review.test.mjs tests/payments.test.mjs
node --test tests/mixed-rounds.test.mjs
node --test
```

## Browser and offline review

Chromium with touch emulation covered 320 × 640, 360 × 800, 800 × 360, 768 × 1024, 1024 × 768 and 1366 × 768. Checks included Spider site 12, changing one of three payment sources, switching player aids and looking for horizontal overflow. Additional checks covered board pinch and pan, extra actions, the deck viewer, missing artwork and stale tabs. A browser check bought Llama with Shipping Crate, drew it, undid both steps, skipped the purchase and confirmed that the hidden draw still waited for permission.

The upgrade started with a 1.24.0 game paused at round upkeep and six imported packs containing 573 images. After closing the old tab, the new version reopened offline at the same decision. A backup restored the same position after a move. The update ZIP contains no artwork.

### Remaining device checks

Physical Android Brave and Windows Firefox have not been tested. On an installed copy, the most useful checks are to reopen offline after closing all windows, change a payment in landscape with the browser controls visible, confirm board pinching leaves the surrounding page still, and locate and restore an exported backup. Use a disposable game for the restore check.
