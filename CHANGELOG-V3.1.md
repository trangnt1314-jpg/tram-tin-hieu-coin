# V3.1.0 – Research diagnostics
- Independent reference simulations for raw candidates, including overlapping candidates, separate from portfolio equity.
- OOS watch/ready rows and failed-condition counts by side/setup, regime and policy outcomes; CSV export.
- Removed blanket 32-bar exclusion in research-enabled walk-forward; only completed outcomes inside each fold are included. Runner remains closed at fold end.
- Existing entry rules and portfolio gate remain unchanged. New retest setup, registry, paper trading, chart markers and market-data validation are not implemented in this build.
- Existing 77 unit tests pass; browser and market backtests not performed.
