# V4.1.1
- Visible version in sidebar.
- Switching workspace tabs no longer cancels scan or resets chart feed/backtest; explicit stop, market changes and page exit still cancel jobs as applicable.
- Workbench snapshot replay of selected strategy from original portfolio results, separate from isolated Auto/fixed reruns. Reference Lab R displayed separately from qualified portfolio R. Snapshot is in memory only; saved configurations do not include original data.
- Workbench capital, risk and leverage configurable; account model remains closed-trade equity, no liquidation model. Costs inherited from source options.
- Existing 81 unit tests passed; inline JS syntax checked. Browser integration and live market not tested.
