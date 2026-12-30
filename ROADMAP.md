# Arnak Offline · Base game roadmap

## What counts as complete

One person can set up either temple, play every seat, finish five rounds and verify the result without a connection or a manual rules workaround. Rival mode and expansions are separate future decisions. Base rules contain no dice. Strategy testing starts with reproducible deals, then adds checkpoints for comparing alternative moves.

| Target | Progress | Work | Acceptance check |
| --- | --- | --- | --- |
| 0.1 | Internal prototype | Opening deal | Repeat the same hands for 2, 3 and 4 seats. |
| 0.2 | Delivered | Installable shell and art import | Install from HTTPS under a GitHub Pages project path. Import once, close, launch offline and inspect hands. Test an engine update with the same art. |
| 0.3 | Delivered | Bird Temple setup | Check blocking tiles, starting resources by seat, idols, research bonuses, assistants, temple stacks, decks and moon staff against pp. 4–7 for every player count. |
| 0.4 | Delivered | First playable turns | Pay travel, dig, discover both site levels, resolve idols, reveal and overcome guardians, use boons. Cancel before a reveal without spending anything. |
| 0.5 | Delivered | Deck building | Buy items and artefacts, handle first use and later costs, refill the row, play for travel or effects, exile and resolve nested choices. Verify the destination of every card. |
| 0.6 | Partly implemented | Research | Enforce paths and notebook limits, resolve bonuses, recruit and upgrade assistants, spend idols and buy temple tiles. Verify contested rewards. |
| 0.7 | Partly implemented | Full Bird Temple game | Pass, resolve Fear, return workers, recycle cards, refresh assistants, shift the market and rotate the starting player. End after round five. Audit each scoring category and tie-break. |
| 0.8 | Planned | Component audit and Snake Temple | Test every distinct effect and interaction. Verify the reverse board’s setup, costs and research rules independently. |
| 0.9 | Planned | Strategy tools and recovery | Branch a saved position, replay a log, compare score breakdowns and restore a mid-choice save after an update. |
| 1.0 | Planned | Base release | Finish all six board and seat combinations offline. Verify fresh install, upgrade, touch controls and save recovery across phone, tablet and desktop. No placeholder effects. |

## Current position · 0.5.0

The deck-building release covers purchases, travel, effect play, alternative costs, first-use artefacts, exile, market refills and nested choices for the 75 base market cards. Update packages contain changed and new files over the named baseline. Keep the separate v2 artwork installed.

- **0.6** will add standalone research and direct selection of legal paths, bonuses, assistant actions and temple stacks on the board. The card-granted research, assistant and idol effects already have engine support. Check contested spaces and each bridge against the board.
- **0.7** already includes passing, a five-round cycle, Fear and end-of-round market changes. Complete the scoring and tie-break, integrate all actions and verify end-of-game handling.
- **0.8** will check each component and effect interaction, including unusual combinations, before adding the Snake Temple.

## Artwork and interaction

See [the checked inventory](COMPONENTS.md) for v0.3. The v2 pack supersedes the opening pack. Reconcile both board faces, supply and player boards, 40 items, 35 artefacts, starting and Fear cards, 16 sites, 15 guardians, 12 assistants and their upgraded faces, idols, bonuses, temple tiles, markers and resource icons against page 2. Record missing or illegible faces explicitly.

Use a separate Arnak-Artwork-Base-v2.json containing a format version, pack ID and images indexed by stable component ID, with dimensions, MIME type and base64 data. No executable content or rules in the pack. Check size on a phone before committing to JSON for the full set. Validate IDs, dimensions, duplicates and decoding before switching packs. Store decoded blobs in IndexedDB separately from saves. Keep the previous pack if import fails. Import once per browser profile and device. Clearing site data can require another import.

Keep normalised hit areas in versioned layout files. Tap the printed site, research space or card to see legal choices, cost and outcome. Provide a separate inspect control. On phones use zoomable board regions, a fixed active-seat strip and a bottom sheet with enlarged targets. On wider screens show the board beside the active expedition. Always show whose turn it is when inspecting another seat. Offer equivalent labelled controls for keyboard access.

## Engine and updates

Use independent modules for setup, actions, effect resolution, scoring, persistence and display. The rules engine validates each command before committing. Save pending choices, hidden deck order, random stream states and the active seat after every committed step. Separate undo from deliberate branching after hidden information is revealed. Record seed, rules version and parent checkpoint for comparisons. A different draw sequence may change later outcomes.

Use relative URLs and local dependencies. Cache the complete application shell with a service worker. Offer updates between decisions after saving. Version engine, saves and artwork independently. Migrate a copy and retain the original if validation fails. Export saves without images. Test offline reloads, interrupted imports and upgrades on Android Brave, tablet portrait and landscape, and Windows browsers. Check standalone installation separately from browser play.
