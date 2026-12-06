# V2.9.1 – Cost & Dynamic Exit Research
- Retains V2.9 account defaults: 100 USDT, 0.05% per side, zero slippage, 1x, 1% risk.
- Signed configurable funding, approximate entry notional and fixed eight-hour settlement; conservative absolute reserve for planning. Historical funding not integrated.
- Adaptive ATR trailing multiplier 1.25–2.5 depending on health and trend.
- Matched OOS reference entry lab: three static variants and two no-fixed-TP runners, forced close at fold boundary. Main production walk-forward still uses existing holding limits to preserve embargo. Research trades may overlap; not portfolio returns.
- Post-exit diagnostics: next ten closed bars within fold; SL recovery means reaching original TP on close; post-TP continuation measured in initial risk units. Incomplete pairs excluded. Side/regime aggregates available in result object, not rendered separately.
- Existing entry signals and dashboard styling retained. No browser or market-data validation. No historical funding, structure-only exit, or equity chart added.
- Tests: node --test tests/*.test.js.
