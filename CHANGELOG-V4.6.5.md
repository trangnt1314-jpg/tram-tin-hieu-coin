# V4.6.5 Research Preview
- Hull flip markers on closed signal candles; simulated fill remains next open.
- Hull continuation candidate: four-bar consolidation, counter candle and close beyond range. Re-entry possible after previous trade closes; no dedicated re-entry state machine.
- Adaptive band zones at fill: outer quarters and middle half. Recovery targets middle or opposite band; breakout projects ATR/risk target. Swing stop with ATR buffer. Existing gap and cost checks remain.
- Trailing stop monotonic, fee-aware break-even, limited target extensions on closed candles.
- Main trend summary uses higher/local Supertrend, Hull separately, candle, Stoch RSI and relative volume.
- Fixed undefined paper context variables for Hull management.
- Limitations: raw markers do not have clickable rejection reasons; no partial exits; legacy code retained; no browser or real market validation; forward saved settings not migrated; no full parity proof.
