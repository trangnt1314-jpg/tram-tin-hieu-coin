# V4.5.8 Research Preview (partial roadmap)
- Volume panel uses candle volume, shares chart viewport; toggle enabled by default.
- Opportunity detection: impulse, causal eight-bar break, post-break retest, compressed continuation, measured range projection when no observed barrier. Projection is not a verified target. Existing shock and risk gates remain.
- New behavior enabled with Direction First in current UI; legacy callers without opportunity458 retain baseline behavior. Shared QualityEngine.candidate used by existing adapters; full execution parity not certified.
- OOS trace records detected setups and failed entry checks, CSV and optional chart crosses. MFE/MAE over 12 subsequent candles within fold is descriptive, not simulated profit. Does not include all downstream Gate rejections. No persistent scenario event store or independent replay/ablation implemented.
- Existing walk-forward and Gate unchanged. No market data validation, browser test, or independent holdout run. Not Stable.
- 98 Node tests pass, including three new synthetic opportunity tests.
