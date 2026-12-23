# FLOP miner live

Read-only public dashboard for Koko's FLOP testnet miner: https://flop-miner-live.netlify.app

- `index.html` is the page (built from the Claude dashboard by `mksite.py` in the dashboard kit). `d3.min.js` and `land.json` are static.
- `status.json` on the `data` branch holds the miner numbers (work served, jobs, health, costs, open points). Koko's Mac pushes a new one every 15 minutes; the copy on `main` is only a fallback.
- Wallet, vouchers and FLOPScan job counts are read live through `/fi/*`, which Netlify forwards to `flop-interface.netlify.app/api/*`.

Nothing here can change the miner: the page only reads.
