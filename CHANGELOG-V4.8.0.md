# V4.8.0 — Risk State & Adaptive Exit Research (Preview)

## Core
- Keep V4.6.7 Hull entry, Bollinger initial plans, timeframe profiles and Full Runner unchanged.
- Replace historical permanent DD-in-R lock with a closed-equity risk state measured in percent of actual simulated peak equity. Default research account: 100 USDT, 1% base risk, 1x. No reset of peak or loss history.
- NORMAL: risk x1 below 6%; CAUTIOUS: risk x0.5 from 6% to below 12%; PAUSED: from 12%, no new actual positions. Continue non-overlapping shadow trades. RECOVERY: after >=24 bars and last 6 closed shadow outcomes total >=2R and PF >=1.3, resume at x0.25 base risk; pause again after >=2% recovery-equity drawdown. Return to cautious/normal only after actual DD falls below 12%/6%. HALTED: >=18% DD or insolvent; no automatic restart. Stops and gaps can exceed thresholds; these are closed-equity triggers, not guaranteed maximum losses.
- Historical selection is causal at the signal candle close; a position exiting on that candle no longer blocks the next open. Matched new no-state comparison uses the same chronology and sizing, without state multiplier. The legacy replay is retained as an explicitly separate baseline. All trades remain simulated.
- Account calculations use the applied risk multiplier. Raw R/PF are unweighted strategy statistics; cash metrics account for reduced risk and capital limits.
- Separate OOS reference from technical signal/risk eligibility; negative OOS must not display as validated. Export risk state, multiplier, DD%, shadow flag, OOS validation, risk quantity, entry type and zone.
- New frozen Forward monitors use same risk-state transitions and shadow ledger on closed bars. Existing frozen monitors not migrated. Main manual paper/Scanner risk snapshot uses closed paper equity and reduced exposure; no automated shadow recovery in main paper account (fail closed when paused). Persist new paper capital settings; existing paper history must be checked against correct initial capital. Workbench fixed/auto uses chosen account settings; snapshot replay does not recalculate selection for changed capital.
- Matched-entry research adds partial 30/70 and 50/50: linear allocation of net R only when fixed TP was reached on an earlier candle than Runner exit, otherwise use full runner. Same-bar unknown ordering is not assumed. Remaining portion uses existing runner rules. Post-exit research measures additional favorable net R over next 12 bars within fold, not realized or executable profit.
- These new partial results are research only. No partial order execution, no new structure-trailing method, no automatic side-specific strategy selection. Existing research/bot modules are retained; not all legacy code removed.

## CSV replay check (not a new OHLCV backtest)
Exact supplied 381 candidate rows from backtest-BTCUSDT-4h(2).csv (V4.6.7), and 1919 rows from backtest-BTCUSDT-1h (1).csv (V4.6.6, same 1h runner profile), replay using exported timestamps, net per unit and risk reconstructed from CSV R/cost data. 100 USDT, base risk 1%, 1x, fee already embedded. No new entries or exit outcomes generated. Legacy reproduced 23 selected 4h and 318 selected 1h.

| Input | Mode | Selected | Raw R | Final USDT | Closed DD % |
|---|---|---:|---:|---:|---:|
| 4h | Legacy | 23 | -8.6262 | 91.6324 | 11.6592 |
| 4h | No risk state | 253 | 65.3385 | 138.4065 | 12.5971 |
| 4h | V4.8 | 253 | 65.3385 | 131.7191 | 10.4563 |
| 1h | Legacy | 318 | -0.2448 | 105.3212 | 9.8672 |
| 1h | No risk state | 1394 | -36.2277 | 73.9794 | 42.0410 |
| 1h | V4.8 | 460 | -33.7888 | 87.5034 | 18.1848 |

4h reaches last selected entry on 2026-12-01 UTC (legacy last 2023-08-02); 1h closes 112 shadow trades, then reaches HALTED. Parameters are research hypotheses not optimized on independent holdout. No claim of profitability.

## Verification
125 Node tests pass, including closed-equity transitions, no automatic reset, causal prefix, reduced exposure and forward shadow recovery; JavaScript syntax checked. Browser and full real OHLCV backtest not run. No out-of-sample validation of new risk thresholds; no real order routing.
