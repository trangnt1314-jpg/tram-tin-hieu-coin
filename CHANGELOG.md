# V4.8.7 – Unified Strategy Registry & Validation (Research Preview)

Baseline frozen: V4.8.6 Web Lite / Validation. Hull, default P0, Risk State and entry/exit selection unchanged. Keep the previous ZIP for rollback.

## Implemented
- Save completed chart Backtest directly into Strategy Registry; save a completed P0–P6 portfolio variant with exact options and baseline account metrics, no re-run of Fixed required. Each registry entry includes symbol, timeframe, candles, historical dates, side, options, capital/risk/leverage, label, and ID. Futures portfolio sessions support both directions in a single paper account; Spot long only.
- Launch frozen registry strategy as a separate Forward paper session, linked to registry ID; no automatic promotion. Preserve legacy monitors and history; actual side recorded in new closed trades; CSV includes strategy ID. Export/import strategy registry JSON for transfer to local Demo Bridge; existing Forward history exported separately. Original one-direction Workbench route still exists.
- P0–P6 paired research: LONG/SHORT x Flip/Continuation, MFE capture and giveback. Candle-close equity drawdown (estimated exit cost, not exchange mark price, not intrabar drawdown). Reports do not change Risk State. Slippage stress: 0, 0.02, 0.05, 0.10% per side; baseline fees and assumed funding unchanged. Export stress result in verification ZIP.
- Local Binance USD-M Demo read-only bridge (Python standard library): signed account snapshot, wallet, available balance, unrealized PnL and positions. No API credentials in browser or repository, fixed demo endpoint, loopback only. No order placement, no automated demo execution or production endpoints. Local browser origin separate from GitHub Pages.

## Verification
- 171/171 Node tests, 2/2 Python mock tests. Inline scripts and JS syntax checked. No live API key, no end-to-end browser or exchange test.
- Replay BTCUSDT 4h, same 15,887 closed candles from V4.8.1.1 verify package and P0/S0 settings: 253 trades, equity 132.99292974345332 USDT, PF 1.3205049491986554, closed DD 10.456331681681974%, candle-close DD 12.098443003645418%, 4,860 equity marks, 0 missing samples. MFE capture 21.470559% aggregate across 236 eligible trades, average giveback 1.293182R. This is a previously used historical dataset, not new OOS.
- Changed version assertion in lifecycle test from 4.8.6 to 4.8.7; added 5 registry/metrics/UI-presence tests. No claim of full parity.

## Remaining limitations
- Actual partial TP 30/70 and 50/50 execution is still not implemented; existing partial reference is independent research only. No live order execution, order reconciliation, broker SL/TP, demo execution bridge, exchange mark-price/funding feed, independent holdout, full multi-asset test, or full scanner/forward/backtest parity. Stress UI not tested end-to-end or all historical scenarios replayed this release. Forward requires browser open; gaps and fold boundaries still differ. Strategy import transfers registry only, not existing localStorage history. Close-marked DD is diagnostic only, excludes intrabar excursions. No strategy declared Stable.
