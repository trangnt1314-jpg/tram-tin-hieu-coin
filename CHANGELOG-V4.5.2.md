# V4.5.2 – Research Preview
- Explicit BOS/structure/Supertrend conflict; no directional entry on conflict.
- Deterministic price-history lifecycle transitions reconstructed within supplied window, not persistent state.
- Higher timeframe Supertrend context, rejects future snapshots; countertrend gate for new trend setups except structure reversal. Full three-timeframe hierarchy not implemented.
- Unknown barrier is UNKNOWN and cannot pass the new setup location check. This may suppress breakouts at new extremes; no alternative target model yet. Legacy Bollinger path remains separate.
- Vietnamese context labels; no Gate 1 or exit changes.
- 95 Node tests passed, including four new regression tests. No browser or real market backtest performed. Unified core, scenario store, replay and OOS remain pending.
