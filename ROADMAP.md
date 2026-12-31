# Arnak Offline · Base game roadmap

## What counts as complete

One person can set up either temple, play every seat, finish five rounds and verify the result without a connection or a manual rules workaround. Expansion content comes next. Dedicated strategy tools follow the expansions. Rival mode remains a separate decision.

| Target | Progress | Work | Acceptance check |
| --- | --- | --- | --- |
| 0.1 | Internal prototype | Opening deal | Repeat the same hands for 2, 3 and 4 seats. |
| 0.2 | Delivered | Installable shell and art import | Install from HTTPS under a GitHub Pages project path. Import once, close, launch offline and inspect hands. Test an engine update with the same art. |
| 0.3 | Delivered | Bird Temple setup | Check blocking tiles, starting resources by seat, idols, research bonuses, assistants, temple stacks, decks and moon staff against pp. 4–7 for every player count. |
| 0.4 | Delivered | First playable turns | Pay travel, dig, discover both site levels, resolve idols, reveal and overcome guardians, use boons. Cancel before a reveal without spending anything. |
| 0.5 | Delivered | Deck building | Buy items and artefacts, handle first use and later costs, refill the row, play for travel or effects, exile and resolve nested choices. Verify the destination of every card. |
| 0.6 | Delivered | Research | Enforce paths and notebook limits, resolve bonuses, recruit and upgrade assistants, spend idols and buy temple tiles. Verify contested rewards. |
| 0.7 | Delivered | Full Bird Temple game | Pass, resolve Fear, return workers, recycle cards, refresh assistants, shift the market and rotate the starting player. End after round five. Audit each scoring category and tie-break. |
| 0.8 | Delivered | Component audit and Snake Temple | Test every distinct effect and interaction. Verify the reverse board’s setup, costs and research rules independently. |
| 1.0 | Delivered | Base release and save recovery | Finish all six combinations offline. Check a fresh cache, an upgrade with a choice pending, touch controls and recovery on simulated screen sizes. |
| 1.0.1 | Delivered | Phone, tablet and desktop interface review | Keep the active resources visible with artwork. Check hand access, zoom, touch targets, interrupted idol choices and final scoring. |
| 1.0.2 | Delivered | Names, board gestures and component artwork | Check both temple stacks, assistant slots, deployed archaeologists, combined idol reward and names through final scoring. |
| 1.0.3 | Delivered | Gold assistant artwork and reverse previews | Match all 12 pairs and verify the correct side for upgrades, copying, exchanges, refresh and rescue. |
| 1.0.4 | Delivered | Artwork imports, market prices, travel payments and player board controls | Check JPEG and WebP support, 75 prices, both upgrade paths, legal travel combinations and idol use. |
| Expedition Leaders | Awaiting assets | Check the supplied leader scans against the rulebook before implementation | Confirm uncertain quantities with the owner. |
| Other expansions | Planned | Add the remaining expansion content in stages | Check each component list, keep artwork separate, make content selectable and rerun base game tests. |
| Strategy tools | Deferred until expansion content is complete | Checkpoints, branching, replay and score comparisons | Restore a position with its chosen modules and compare alternative lines of play. |

## Current position · 1.0.4

Apply 1.0.4 to 1.0.2 or 1.0.3. Load the research token back and gold assistant sheet in JPEG or WebP format once per device and browser profile. Existing saves and artwork are retained. Expedition Leaders will follow once the owner supplies the scans. Strategy features remain deferred until after the expansion content.

| Release check | Evidence |
| --- | --- |
| Bird and Snake, two to four seats | All six reached final scoring offline in Chromium. The engine suite also checks mixed actions over five rounds. |
| Installation and update | A fresh cache reopened offline under a project path. Chromium reported no manifest or installability errors. Upgrading 0.8.0 retained both boards and an unfinished keep-or-discard choice. |
| Recovery | JSON export, preview, cancellation, restore, damaged input, a corrupted local save, storage errors, a stale window and finished games covered. |
| Responsive controls | Chromium checks at 15 viewport sizes from 320 to 1920 pixels, including emulated touch, landscape phones and both tablet orientations. The 360 × 800 Hand view shows all five starting cards before the player board. |
| Physical devices | Still to verify on Android Brave, tablet and Windows Firefox. Open offline after closing all windows, resolve an unfinished action and check the exported file in Downloads. Test standalone launch where supported. |

## Expansion work

Start with an inventory of the expansion scans against the supplied rulebooks. Confirm any unclear counts with the owner before adding them. Keep expansion identifiers and artwork packs separate from the base inventory. The supplied rules cover Expedition Leaders, The Missing Expedition, Twisted Paths and smaller modules. Decide separately which campaign and solo rules apply to multi-handed play.

## Artwork and interaction

See [the checked inventory](COMPONENTS.md) for both boards. The v2 pack supersedes the opening pack. Reconcile both board faces, supply and player boards, 40 items, 35 artefacts, starting and Fear cards, 16 sites, 15 guardians, 12 assistants and their upgraded faces, idols, bonuses, temple tiles, markers and resource icons against page 2. Record missing or illegible faces explicitly.

Use a separate Arnak-Artwork-Base-v2.json containing a format version, pack ID and images indexed by stable component ID, with dimensions, MIME type and base64 data. No executable content or rules in the pack. Check size on a phone before committing to JSON for the full set. Validate IDs, dimensions, duplicates and decoding before switching packs. Store decoded blobs in IndexedDB separately from saves. Keep the previous pack if import fails. Import once per browser profile and device. Clearing site data can require another import.

Keep normalised hit areas in versioned layout files. Tap the printed site, research space or card to see legal choices, cost and outcome. Provide a separate inspect control. On phones use zoomable board regions, a fixed active-seat strip and a bottom sheet with enlarged targets. On wider screens show the board beside the active expedition. Always show whose turn it is when inspecting another seat. Offer equivalent labelled controls for keyboard access.

## Engine and updates

Use independent modules for setup, actions, effect resolution, scoring, persistence and display. The rules engine validates each command before committing. Save pending choices, hidden deck order, random stream states and the active seat after every committed step. After expansion work, record the seed, rules version, selected modules and parent checkpoint for comparisons. A different draw sequence may change later outcomes.

Use relative URLs and local dependencies. Cache the complete application shell with a service worker. Offer updates between decisions after saving. Version engine, saves and artwork independently. Migrate a copy and retain the original if validation fails. Export saves without images. Test offline reloads, interrupted imports and upgrades on Android Brave, tablet portrait and landscape, and Windows browsers. Check standalone installation separately from browser play.
