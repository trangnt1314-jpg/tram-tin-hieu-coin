# V4.0.0 — Direction First (research preview)
- Default opt-in Direction First checkbox; uncheck and Apply for V3.1 entry baseline.
- Closed candle routing: Supertrend + structure + directional score; range uses Bollinger; mixed/shock waits. Direction health is experimental ROC/Kalman score.
- Symmetric pullback, breakout, continuation, retest triggers; raw technical candidates retained separately from routed candidates. Retest uses prior closed breakout within 8 bars.
- Existing exit lab, cost gate, portfolio accounting, follow-signal UI and walk-forward retained. No new automated execution.
- Limitations: entry thresholds are hypotheses, not calibrated; no new entry optimization grid, gate ablation, registry, historical funding, or five-way matched exit modes. Existing exit lab changes SL as well as exit. Preview signals disabled for V4. No browser or market-data validation. Existing portfolio is single-symbol, realized equity only.
- Tests: node --test tests/*.test.js.
