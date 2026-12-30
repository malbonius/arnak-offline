# Arnak Offline · 0.2.0

## Opening hands
Extract the ZIP into the GitHub Pages publishing directory. Keep the artwork JSON private and outside GitHub. Open the HTTPS project URL, install via the browser menu where supported and launch the app. Under Artwork and installation select Arnak-Artwork-Base-v1.json once per browser profile and device. Clearing site data removes it.

Choose 2–4 expeditions and deal with a seed from 0 to 4294967295 or use Random deal. Switch colours and tap cards to enlarge them. The last deal and selected colour are restored from local storage. The separate IndexedDB pack covers 16 coloured starters and one shared Fear face. No playable turns or board yet. See [roadmap](ROADMAP.md).

## Checks
Run node --test with Node 22+. For local testing serve this directory with python -m http.server 8000 and open http://localhost:8000/. Check all four hands, try importing an invalid file, confirm the previous pictures remain, wait for Offline ready and reopen offline. For updates bump the cache version in sw.js, publish to the same path and close all app windows after the new worker downloads. Reopen and verify the same artwork and seed. Browser installation and offline tests pending.

## Release history

| Version | Summary | Save compatibility |
| --- | --- | --- |
| 0.1.0 | Seeded opening hands and automated tests | No saves yet |
