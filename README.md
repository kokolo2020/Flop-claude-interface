# FLOP miner live

Read-only public dashboard for Koko's FLOP testnet miner: https://flop-miner-live.netlify.app

- `index.html` is the calibration record: both miners now, every settings test with its result, and every card measurement. Finished tests, live test definitions and card measurements are in `calibration.json`; when a test ends, move it from `live` to `ended` with its results and add the new one.
- The status line at the top (online or not, last job, jobs settled and G_n in the last hour) is read live from the FLOPScan explorer through `/fs/*`, which Netlify forwards to `testnet.flopscan.io/api/*`. It needs no Mac.
- `status.json` on the `data` branch holds what only the miner machine knows (slots busy, disk, stuck signatures) and the history for the charts, plus costs and open points. Koko's Mac reads the machine over SSH and pushes a new one every 3 minutes; the copy on `main` is only a fallback.
- Wallet, vouchers and FLOPScan job counts are read live through `/fi/*`, which Netlify forwards to `flop-interface.netlify.app/api/*`.

Nothing here can change the miner: the page only reads.
