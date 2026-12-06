# V4.6.0 Research Preview
- Entry comparison uses QualityEngine.candidate/plan/simulate, fixed ATR 1.5 and 2R, static exit, nonoverlapping positions, last 30% of loaded closed candles (warmup minimum 200), no Gate fitting. Direction replacement applies to local MarketBehavior votes only; higher timeframe and legacy scoring remain unchanged.
- Optional experimental Bollinger recovery replaces the range-only branch in the comparison variant; four-bar touch, Stoch cross, relative volume >=1, band reentry, net room >=1. Band middle is a location target, not executed TP in the fixed-exit comparison. Funding is not included in recovery location estimate; normal plan costs still apply.
- Chart groups consecutive rejected setup marks; raw CSV unchanged. Main trading configuration unchanged. No automatic selection, independent walk-forward, browser test or real-market validation. Comparison runs synchronously on loaded chart data and may be slow.
- 102 node tests passed; JS syntax checked.
