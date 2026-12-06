# V3.0.0 — Unified Trading Terminal (research build)
- Based on V2.9.4, retains scanner/position cards and existing entry logic.
- Main adaptive backtest uses no fixed TP and no setup holding-time cap; closes at research fold boundary. Static mode retains old behavior. TP is a reference, not an executable target in runner mode.
- Position cards use actual entry/exit notional fee calculation, signed assumed funding and optional position notional; old positions without notional have no USD result. Refresh provides advisory SL/TP from shared manage engine for coin/futures; no automatic order execution. Advisory is a snapshot, not a persistent state replay.
- Exit lab adds structure-reference runner (ATR fallback if no valid level).
- Funding remains assumed fixed rate, not historical. Equity/drawdown based on closed trades. Existing gate and entry selection retained; no proof of improved returns. No browser or live-market validation. Manual position funding and fee are assumptions; non-USDT instruments need currency conversion not implemented.
- Run `node --test tests/*.test.js`; serve root with `python -m http.server 8000`.
