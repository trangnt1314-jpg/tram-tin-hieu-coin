# V4.8.1.1 – Fix verification export

- Fixed JavaScript scope: verification ZIP, Sideway comparison, regime settings and legacy indicator research handlers now run within the same private app scope as the Backtest state. V4.8.1 had registered these handlers outside that scope, where `$`, `quality`, and other private references were unavailable.
- ZIP export now reports missing data/errors inline, appends the download link to the document before clicking it, and delays object URL cleanup. It exports the complete Backtest snapshot regardless of table filters.
- ZIP optionally contains `sideway-comparison.json` with completed or partial comparison rows (explicit `complete` flag). Clears visible comparison/status on resetting Backtest.
- Cache-busting version updated to 4.8.1.1. No trading engine logic changed.
- 135 Node tests passed (including two export/UI-scope tests). ZIP integrity and candle counts checked with a synthetic 50,000 + 12,500 candle archive. Inline JS syntax checked. Browser end-to-end test could not run because local navigation was blocked by the environment; no live data or GitHub Pages test performed.
