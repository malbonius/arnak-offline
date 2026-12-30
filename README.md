# Arnak Offline · 0.3.0

One person controls two to four expeditions. This release sets up the Bird Temple and lets you inspect the table before the first turn. Travel, digging, buying and other actions start in later releases. See the [roadmap](ROADMAP.md) and [component inventory](COMPONENTS.md).

## Install or update

1. Extract this complete ZIP. Put its contents directly in the folder served by GitHub Pages, with index.html at the top. Keep the artwork JSON and your scans outside the repository. The suggested Git tag is v0.3.0.
2. Open the published HTTPS address while online. If v0.2.0 is already installed, allow time for the update to download, close every window and tab for this app, wait a few seconds and reopen. Check for 0.3.0 in the header. Keep the same URL and browser profile to preserve the deal.
3. Choose **Artwork** and import **Arnak-Artwork-Base-v2.json**. This standalone pack replaces v1. A successful import reports 177 images. The browser checks the IDs, dimensions, format and decoding before replacing stored artwork. A failed import keeps the previous pack. Reimport after clearing site data or changing browser profiles.
4. Use the browser's install or add-to-home-screen command where available. Wait for **Offline ready** and check that the board is visible before disconnecting. Local testing also works via `python -m http.server 8000` from the extracted directory at http://localhost:8000/. Opening index.html directly cannot install the app.

## Inspect a setup

- **New setup** lets you select two to four seats, their clockwise colour order and a seed. Selecting a colour already in use swaps the seats. The first colour starts. Use **Random seed** then **Deal** for a fresh table. Reusing the same seed, player count and colour order reproduces the setup in this release.
- **Board** shows the main scan. **Market**, **Island**, **Research** and **Supply** give closer views. Tap a piece for details or use Tab and Enter. Tap **Zoom in** and scroll the board for small areas. Hidden identities stay concealed.
- **Hand** enlarges the selected expedition. Switching colours inspects another hand without changing the starting player. Your last setup, selected expedition and view are remembered. Storage is local to this browser and site.
- The v0.2.0 opening deal is retained by seat. The new pack fixes the green and yellow Exploration assignments and includes all base market cards. The app can show a text summary before import.

## Verification

Run `node --test` with Node 22 or later. No build or package installation is required. Tests cover 600 seeded board setups, opening hands, artwork identifiers, pack rejection and the offline file list. For a browser check, import v2, try an invalid pack, close the app and reopen offline. Verify the same seed, colour order and artwork. For a future deployment update the cache version and dependency list in sw.js.

## Release history

| Version | Summary | Compatibility |
| --- | --- | --- |
| 0.2.0 | First delivered release. Installable shell, seeded hands and artwork import | Opening deal retained. Import v2 once. |
| 0.1.0 | Internal deal prototype only | No installation or saves |
