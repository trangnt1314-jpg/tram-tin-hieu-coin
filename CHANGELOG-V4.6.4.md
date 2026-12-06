# V4.6.4 – Simplified Hull Core (preview)
- Main quality candidate path uses closed-bar Hull direction flips only (HMA/EHMA/THMA, default 55). Spot remains long-only. Legacy entry modules retained for regression and old research.
- Bollinger outer-band stop plus 0.25 ATR, opposite band target, minimum net RR 0.5; monotonic band trailing, opposite Hull exit next open, 30-bar limit. Existing gap and cost checks remain. No dynamic TP extension or partial exits yet.
- Main backtest uses fixed Hull groups, no old Auto selection, G1/G2 bypassed, G3 retained. OOS evidence remains descriptive. Forward context supports Hull for new Hull configurations; old saved monitors are not migrated.
- Hull settings moved after trend summary; old reversal card and strategy switches hidden. Legacy diagnostics and some research controls remain.
- Synthetic tests only; browser and real market validation pending. Keep V4.6.3 ZIP for rollback.
