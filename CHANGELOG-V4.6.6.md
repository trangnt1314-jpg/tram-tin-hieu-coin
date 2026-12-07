# V4.6.6 Preview — Trend Runner
- Hull entry unchanged. Default full runner: initial TP is reference, not a closing order. No 30-bar time exit for runner; historical fold end closes at market for research.
- Closed-bar profit lock at 1R (net breakeven), 2R (.75R), 3R+ (50% of current profit); 2 ATR trail from 1.5R. Stop never widens. Hull reversal exits next open.
- Correct loss stop labels; funding by elapsed periods in Hull backtest. Gate 3 no longer vetoes based on cumulative historical strategy R drawdown; portfolio checks remain.
- Matched fixed TP vs runner summary on available OOS entries, independent overlapping simulations, not portfolio equity. Fixed comparison uses static initial SL/TP, not exact V4.6.5.
- Paper and forward respect noTP; full parity and browser tests pending. Existing saved positions not migrated. Partial exits, full missed-profit analysis and complete gate ablation pending. Parameters experimental; no real BTC OHLCV replay performed.
