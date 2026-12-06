# V4.6.2 Research Preview
- Gate ablation: all eight subsets of G1/G2/G3, same OOS candidates, independent replay. No gate thresholds changed.
- Direction First selection462: Bollinger recovery uses signal stop anchor and frozen middle-band target, 12-bar timeout, no adaptive runner; rechecks net R:R >= 1 at actual entry including costs. One predeclared recovery config instead of redundant grid.
- Auto selection rank adds small-sample penalty 1/sqrt(n) to expectancy*sqrt(n)-standard deviation; training only. Research heuristic, not optimized.
- Existing trend runner and exit lab retained. No independent real market validation, browser test or full parity certification. Existing baseline exit lab may override recovery exit for sensitivity analysis.
