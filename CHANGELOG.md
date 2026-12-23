# V5.0.7 – Giám sát hiệu suất Hull Swing

- Nền V5.0.6.1. Engine Hull A/B/C V5.0.4, tiêu chí Multi-Coin, lựa chọn riêng SW01–06, Forward replay và Bridge giữ nguyên.
- Forward / Demo → Giám sát chiến lược Swing: mỗi phiên Hull Futures 4H Entry flip có trạng thái riêng. Đọc dữ liệu mô phỏng đã lưu, không thay đổi phiên, không tự mở/dừng/đổi lệnh. Các phiên Intraday và legacy không tham gia giám sát này.
- Net/PF/R trung bình/Win theo 30/90/180 ngày đã đủ độ dài và tối thiểu 5/10/20 lệnh; theo 20/50 lệnh gần nhất nếu đủ mẫu. MTM DD toàn phiên theo Engine, không phải DD cuốn chiếu. Cửa sổ lấy mốc nến đóng cuối cùng đã kiểm chứng, có thể chồng lấp. Cảnh báo dữ liệu cũ nếu chậm hơn một nến so với mốc hiện tại. Thiếu dữ liệu hiển thị rõ, không coi là 0.
- Đề nghị tạm dừng/rà soát nếu MTM DD toàn phiên >15%, hoặc 90 ngày và 20 lệnh cùng suy giảm. Suy giảm nếu Net âm, PF <1, hoặc R/lệnh âm; các ngưỡng chỉ là giả thuyết nghiên cứu. Không tự dừng. Nút Dừng cũ vẫn đóng băng toàn phiên và Tiếp tục tải bù; không phải chặn lệnh mới trong khi giữ quản trị vị thế. Nếu còn vị thế mô phỏng, theo dõi đến khi đóng trước khi dừng/chuyển phương án.
- Rà soát mỗi 30 ngày tính từ lúc tạo phiên hoặc lần ghi nhận rà soát gần nhất; nhắc trong web khi mở. Lịch sử rà soát và lưu ứng viên ở kho riêng swingReview507 (tối đa 1000 bản ghi, không tự xóa); xuất JSON. Không đồng bộ cloud.
- Muốn chọn lại: chạy Multi-Coin với ngày kết thúc mới hơn cấu hình cũ. Chỉ đề xuất ứng viên chính/dự phòng khác SW hiện tại, đủ Train/Test/Toàn kỳ từ batch hoàn tất, cùng Coin. Cần xác nhận thủ công để lưu DRAFT Paper, không tự tạo phiên hay sửa phiên cũ; dữ liệu Test có thể trùng các giai đoạn đã nghiên cứu, không bảo đảm ngoài mẫu độc lập. Duy trì giới hạn 10 phiên Forward và kho nháp hiện tại.
- Chưa có tự động chuyển phương án, VPS/24h, lệnh Binance Demo, funding/slippage thực tế. Không đổi API Key, không xóa localStorage. Kiểm thử bằng nến/dữ liệu giả lập, chưa xác minh Binance trực tiếp.

# V5.0.6.1 – Hotfix chọn phương án Swing

- Chọn đúng một dòng SW01–SW06 cho Coin đang xem; mặc định ứng viên chính nếu có. Lưu từng phương án, không lưu cả sáu. Phương án ngoài ứng viên chính/dự phòng cần xác nhận chỉ thử Paper, không được coi là đạt sàng lọc.
- Phản hồi thành công/trùng/lỗi ngay dưới nút; mở Forward chọn đúng nháp vừa lưu. Không tự tạo phiên, không tự thay chiến lược, không mở Demo.
- Giữ dữ liệu `swingResearch506`, kho `intraday500drafts`, lịch sử Paper, Engine V5.0.4 và tiêu chí sàng lọc V5.0.6. Upload Web Lite giữ cấu trúc, Ctrl+F5; không xóa localStorage. Có thể dùng bảng Multi-Coin đã lưu.

# V5.0.6 – Hull Swing Multi-Coin Research

- Nền V5.0.4, không dùng Pine V5.0.5. Giữ nguyên `js/intraday500.js`, `js/forward504.js`, Bridge, biểu đồ và lịch sử cũ.
- Backtest → Multi-Coin · Hull Swing 4H. Tối đa 12 Coin USDT Futures, chạy tuần tự, cùng UTC cutoff 720 hoặc 1080 ngày; tự đối chiếu A/B/C gốc và A/B/C + Hull 1D (SW01–SW06). Không đổi thuật toán, chỉ Entry flip. Thiếu/xung đột nến ở 4H hoặc 1D: không công bố kết quả Coin đó. Dừng giữ các Coin đã hoàn tất.
- Mỗi phương án: toàn kỳ, Train (360 hoặc 720 ngày), Test 360 ngày cuối. Mỗi lượt vốn độc lập 100 USDT, không mang vị thế từ Train sang Test. Xếp hạng trên Train theo MTM Net / max(DD, 0.1), sau đó Net đóng và mã SW. Chỉ hai phương án đã chọn được xét chính/dự phòng; nếu chính không đạt, không tự chọn lại theo Test. Dự phòng chỉ xuất hiện khi cả chính và dự phòng đạt. Ngưỡng Train/Full PF >=1.3, Test PF >=1; MTM DD <=15%, Net đóng/MTM dương, R/lệnh dương; min lệnh Train 30/60, Full 60, Test 30. PF vô hạn được ghi riêng; đây là tiêu chí sàng lọc ban đầu, không tối ưu hóa ngưỡng hay bảo đảm lợi nhuận.
- Bảng đổi chỉ tiêu Net/DD/PF/Win/Số lệnh; chi tiết LONG/SHORT, lý do không đạt, từng giai đoạn. Xuất summary CSV (18 dòng/Coin đủ dữ liệu) và toàn bộ SUMMARY/TRADE của sáu phương án toàn kỳ. Bảng gần nhất lưu localStorage riêng `swingResearch506`; nhật ký đầy đủ chỉ giữ trong RAM, xuất trước khi reload. Chạy mới yêu cầu xác nhận thay bảng, không xóa Forward.
- Lưu ứng viên chính/dự phòng vào kho DRAFT V5.0.4 (không tự tạo Forward, không tự thay chiến lược, không gửi lệnh). Forward Paper hoạt động như cũ; Demo A/B/C vẫn khóa. Không triển khai giám sát tự động/chọn lại, Intraday I01, VPS trong bản này.
- Chưa stress funding/slippage, chưa walk-forward cuốn chiếu, chưa dữ liệu ngoài mẫu độc lập hoặc xác minh live Binance. MTM DD tính theo giá đóng nến như Engine gốc, không phải worst intrabar DD. Kết quả browser test là nến giả lập.

# V5.0.4 – Hull Research & Paper Forward

- Giữ nguyên công thức Hull, Entry, A/B/C, SL, phí, khung lớn và các kết quả Backtest V5.0.3. Chỉ mở rộng kiểm tra phạm vi nến cho Forward.
- Xuất tất cả CSV theo một lượt chạy (3 hoặc 6 cấu hình), recordType SUMMARY/TRADE, kể cả cấu hình không có lệnh. Giữ xuất riêng dòng chọn. Bảng so sánh gốc/MTF có Δ Net, MTM DD, PF, số lệnh.
- Phân biệt Swing 4H và Intraday khung nhỏ (không ép đóng cuối ngày).
- Tạo phiên Paper từ draft A/B/C 5.0.1/5.0.3 chính xác. Dữ liệu từ mốc nến kế tiếp sau khi tạo, warm-up trước mốc chỉ để tính chỉ báo. Mô phỏng lại cùng Engine trên nến đã đóng; không giả định khớp lệnh thật. Giữ mốc bắt đầu cố định, kiểm tra SHA-256 dữ liệu đã sử dụng, từ chối dữ liệu thay đổi hoặc thiếu. Phiên được lưu localStorage riêng (hullPaper504), tối đa 10 phiên, không ghi đè Forward cũ. Dừng đóng băng; tiếp tục mô phỏng bù cả khoảng dừng. Xóa chỉ khi đã dừng và không còn vị thế. Có sao lưu JSON, chưa có chức năng nhập lại phiên Paper. API Key không nằm trong cấu hình.
- Cập nhật thủ công hoặc mỗi phút khi trang hiển thị. Đóng web/tắt máy thì ngừng, mở lại tải bù; không chạy 24/7. Khớp mô phỏng chỉ được ghi sau khi nến đóng. Forward không phải holdout độc lập tự động; Demo execution vẫn khóa. Không đổi Bridge hoặc Scanner legacy.
- 237/237 Node, 45/45 Python; Chromium ngoại tuyến kiểm thử xuất CSV, chuyển cấu hình, Paper replay, dừng và legacy controls. Dùng nến giả lập; chưa kiểm tra Binance live, TradingView parity, Windows hoặc online browser.

---

# V5.0.3 – Hull Multi-Timeframe Comparison

- Một checkbox **So sánh thêm Hull khung lớn**, mặc định tắt. Tắt: 3 lượt A/B/C gốc; bật: 6 lượt đối chứng trên cùng bộ nến khung Entry, vốn và chi phí. Không thêm chỉ báo, không thay đổi cách thoát lệnh A/B/C.
- Khung Entry → Hull xu hướng: 5m→1h; 15m/30m/1h→4h; 4h→1d. HMA55 so với HULL[2], chỉ dùng nến lớn có close timestamp <= thời điểm đóng nến tín hiệu. LONG cần hướng tăng, SHORT cần hướng giảm; bằng nhau thì loại. Chỉ lọc Entry, không chặn Exit/SL/TP; không tự chờ lại tín hiệu bị loại.
- Dùng DataCenter strictHistory với 240 nến warm-up khung lớn ngoài phạm vi nến khung nhỏ. Nếu thiếu, lỗi hoặc xung đột dữ liệu khung nào khi bật đối chứng, dừng cả phép so sánh. Không xuất kết quả một phần, không tự rút ngắn phạm vi.
- Kết quả có cột xu hướng lớn, thống kê Entry bị lọc, CSV có metadata filter/khung lớn/phạm vi/engine. Kho cấu hình giữ nháp 501 không lọc, thêm schema 503 cho cấu hình MTF; JSON phải khớp cấu hình chuẩn. Nhập JSON không xác nhận các chỉ số bên ngoài. Không tự đổi/xóa lịch sử Forward/Demo, không mở khóa thực thi.
- Kiểm thử: 234 Node, 45 Python; đối chiếu toàn bộ output A/B/C không lọc với V5.0.2 trên fixture; Chromium kiểm tra luồng cơ sở, MTF, nhập JSON và quản lý phiên. Dữ liệu kiểm thử giả lập, không phải kết quả Binance. Chưa đối chiếu TradingView, chưa holdout, funding/slippage vẫn giả định 0; SL ATR14 SMA ×1,5 giữ nguyên. Không cam kết bộ lọc có lãi.

# V5.0.2 – Forward / Demo Workspace

- Tách màn hình Forward Test và Binance Demo; kho Hull A/B/C nằm trên, M1–M5/Registry cũ nằm trong mục mở rộng. Giữ dữ liệu localStorage và vault, không tự di chuyển hoặc xóa lịch sử.
- Phiên Forward cũ: Dừng (đánh dấu paused, không đóng vị thế), xuất từng phiên hoặc toàn bộ JSON, xóa có xác nhận chỉ khi đã dừng và không có vị thế/tín hiệu chờ. Kiểm tra dữ liệu thay đổi ở tab khác trước khi sửa. Lỗi lưu không thay đổi danh sách trong bộ nhớ. Cấu hình nháp Hull/M1–M5 có nút xóa riêng, không xóa phiên/journal.
- Demo: Đồng bộ, Dừng mở lệnh, Đóng vị thế được quản lý (nếu Bridge cho phép), Xóa khỏi phiên hiện tại bằng lưu trữ. Archive cho phiên ACTIVE đã STOPPED, không có vị thế local; Bridge còn phải xác minh tài khoản không có vị thế hoặc lệnh chờ, giữ checkpoint lưu trữ và journal. Không xóa lệnh trên sàn. Preview/Start/Resume từ UI bị khóa như giai đoạn nghiên cứu.
- Không thay đổi Hull, Entry, A/B/C, phí, Data Center hoặc chart. Không bật Forward/Demo A/B/C. Không phải bản Stable; chưa kiểm thử Binance/Windows thực tế. Hai CSV ARB cho thấy 4h A +21,39 USDT, 30m B -51,30 USDT (lệnh đóng); không dùng để tự chọn chiến lược.

# V5.0.1 – Hull Intraday Exit Comparison

- Một lần tải nến, ba danh mục độc lập A/B/C. Cùng HMA55, tín hiệu nến đóng, Open nến sau, SL ban đầu ATR14 SMA × 1,5, 100 USDT, 1% rủi ro dự kiến gồm phí, 1x, 0,05% mỗi chiều. Funding/slippage = 0 giả định.
- A: TP cố định 1,5R; B: không TP cố định, thoát tại Open sau khi Hull đổi hướng; C: như B, thêm stop bảo vệ. Stop đang có hiệu lực được ưu tiên khi gap. B/C có thể đảo vị thế tại Open nếu Entry đối hướng hợp lệ. Không bắt buộc đóng cuối ngày; vị thế cuối kỳ không ép đóng.
- C: ngưỡng R gộp theo close đã xác nhận 0,5/0,75/1/1,5/2/3/4/5+; khóa R ròng dự kiến sau phí tương ứng 0/0,25/0,5/1/1,5/2/2,75/70% R gộp. Stop chỉ siết, áp dụng từ nến kế, không đặt vượt giá đóng, gap có thể khớp xấu hơn. Không dùng high/low để giả định đã dời SL trong nến.
- Bảng, thanh lợi nhuận âm/dương, KPI và chi tiết theo dòng chọn. Avg R/lệnh sau phí, thời gian giữ ước tính theo nến, số lệnh từng đóng nến đạt 0,5R gộp nhưng cuối cùng lỗ ròng. B/C RR thực tế biến động, không có TP cố định. Chỉ tiêu lệnh đóng riêng với vốn MTM theo close; không dùng mark price hoặc intrabar DD.
- Lưu đúng phương pháp vào cùng kho draft Intraday, giữ V5.0.0 cũ, xuất/nhập JSON V5.0.1; import kiểm tra cấu hình, bỏ chỉ số chưa xác minh. Không kích hoạt Forward/Demo. Không đổi chart, Data Center, Bridge hoặc M1–M5 cũ. Chưa kiểm chứng trực tiếp Binance/TradingView, chưa holdout độc lập.

# V5.0.0 – Hull Intraday Pilot

- New default Intraday research: HMA 55 close / HULL[2], flip-only; optional state-entry comparison while flat. Both are fixed-bracket extensions, not exact Pine reversal strategy.
- Provisional SL = 1.5 × SMA of 14 true ranges at signal; TP = 1.5 × SL distance from next-open fill, 0.05% fee each side, capital 100, max planned risk 1% incl fees, exposure 1x. No trailing, BE, legacy filters or forced day-end exit; final open positions marked separately. Gaps may exceed planned risk.
- Strict V4.9.6 candle service preserved; full calendar range, 240 warm-up candles, no invented candles. No parameter fitting or independent holdout.
- Intraday draft saved separately, export JSON only; Forward / Demo execution remains disabled. Legacy M1–M5 and old history preserved.
- Tests: 223 Node tests, 44 Python tests, new Chromium flow offline with synthetic candles. No live Binance, TradingView parity or Windows tests.

## V4.9.6.1 — Bàn giao cấu hình nghiên cứu

Chọn một dòng M1–M5 trong kết quả Backtest V4.9.6 đã hoàn tất, có lệnh và đủ nến chính/khung lớn. Bấm **Lưu cấu hình Forward / Demo** dưới chi tiết. Mở Forward / Demo để xem kho cấu hình chờ kiểm định; có thể xuất JSON từ Web và nhập vào Local. Không ghi đè bản lưu cùng phạm vi nếu kết quả khác. Không nhập vào Strategy Registry legacy. Không tạo phiên Forward, không bật Demo execution. Cấu hình cũ trước V4.9.6 cần chạy lại. Dữ liệu nhập JSON không được xem là đã kiểm chứng độc lập. Không thay đổi Engine, API Key hoặc lịch sử Forward.

# V4.9.6 — Data & Backtest Reliability (giai đoạn 1)

- Baseline V4.9.5.2: 207/207 Node tests. Giữ M1–M5 và cấu hình nền, khóa Forward/Demo; không di chuyển/xóa kho kết quả và Registry cũ.
- Crypto history dùng namespace `verified496|market|symbol|tf`, giữ cache legacy riêng; kiểm tra raw OHLCV và timestamp trước Map, đối chiếu trùng giữa API/cache, transaction read/validate/write cho cache strict. Conflict lưu mẫu hai bản ghi và cách ly tại timestamp; không dùng lại khi còn xung đột. Xóa cache chỉ sau khi xác minh nguồn dữ liệu; cache không chứa Forward/Registry.
- Data Quality: số nến cache/API, số trang, lỗi tải, thiếu/trùng/conflict, OHLCV, thời điểm; lưu báo cáo gần nhất tối đa 60 series trên trình duyệt. Không phải lịch sử nguồn theo từng nến hoặc cross-provider audit; cache hit chưa tái đối chiếu trực tiếp Binance.
- M1–M5 có MTM DD theo giá đóng nến và chi phí thoát giả định; thiếu dữ liệu mark thì hiển thị —. Closed DD vẫn giữ riêng. Không phải mark price sàn, không phải intrabar max DD, chưa dùng MTM để điều khiển risk gate.
- Stress tùy chọn: rerun đầy đủ danh mục với slippage 0,02%, 0,05%, 0,10% mỗi chiều riêng biệt, Futures thêm kịch bản funding debit 0,01%/8h giả định (giá trị danh nghĩa tại entry, không phải lịch sử). Baseline phí 0,05% mỗi chiều; slippage/funding 0. Funding lịch sử, spread, thanh khoản thực tế chưa hoàn thành.
- Nếu SL/TP cùng chạm trong nến và open nằm giữa hai mức: ưu tiên SL. Nếu open vượt TP: TP tại mức mục tiêu (không nhận giá tốt hơn), trừ khi pending exit đã ưu tiên tại open. Gap SL khớp open. Không dùng dữ liệu tương lai.
- Chưa có independent holdout, Scanner vẫn legacy; chưa hợp nhất Engine Forward/Demo. Không kết luận chiến lược sinh lời hoặc đủ điều kiện giao dịch. Không chạy live Binance.

# V4.9.5.2 — Workspace linkage and data diagnostics (stabilization step 1)

- Simple Backtest now reads the chart symbol/market when opened; supported changed chart timeframes are inherited. Default 1H+4H comparison is explicit. A verified Backtest symbol updates chart context; a saved historical run retains its own context. No chart drawing or indicator logic changes.
- Research header includes Scanner, Forward/Demo, Positions, Data Center; Data Center has an explicit use-chart-context button, blocked while daily sync or batch sync is active. Scanner labels its legacy rules as distinct from M1–M5. Reopening the same chart context preserves completed results.
- Forward still intentionally frozen. Show saved state as historical, disable start/update/resume controls for paper sessions. Keep existing storage keys, registry and journal; no conversion of M1–M5 to old frozen strategy schema. Demo execution remains on research hold; use read-only Bridge. No cross-device sync, no automatic migration.
- Public Binance preflight, HTTP diagnostics, per-page data counts and worker progress. No silent shortening, synthetic candles or BTC fallback. ONDO 1080-day history may be impossible because its Futures listing is 2024-01-20; 720 days is an explicit retry, subject to audit including warm-up.
- Tests: 207 JS, 44 Python, Chromium offline simple UI, symbol/API fixtures, cross-tab ETH/SOL, scanner label, Data Center context, old Forward storage unchanged. No live exchange or actual profitability verification; no full engine parity or live scanner validation. This is a stabilization patch, not a complete all-tab rewrite.

# V4.9.5.1 — Symbol Input Hotfix

- Simple Backtest normalizes a base token or USDT pair (ONDO, ONDOUSDT, ONDO/USDT, ONDO-USDT) to the canonical symbol. No BTC fallback. Invalid syntax rejected; exchange/data errors surfaced with the selected symbol.
- Input shows the normalized pair on run. For unavailable/insufficient history, keep strict data audit and suggest explicit shorter range; never silently shorten or synthesize candles. Existing M1–M5, fees, data loader and Demo hold unchanged. Browser archive preserved; CSV records original run version.
- 206 Node tests, 44 Python tests, offline Chromium symbol propagation / 10 runs / data failure test. No live Binance availability or profitability verification.

# V4.9.5 — Simple Backtest / Five Methods

- Default dedicated Backtest workspace has only market, USDT symbol, timeframe and UTC days; 1H+4H is default. Five predeclared, independent portfolio variants M1–M5 run on the same verified candles. No mutable chart or manual strategy settings are inherited. Original research workspace and archives remain under Nghiên cứu nâng cao.
- M1 uses existing Hull HMA55 Flip/Continuation with fixed structural/Bollinger SL/TP (P6); M2 requires alignment with closed higher-timeframe Supertrend; M3 rejects COMPRESSION and projected entry/exit costs greater than 20% of the reference TP distance; M4 uses P4 on the original Entry; M5 combines M2/M3/P4. The 20% cost threshold is a predeclared research hypothesis, not calibrated or proven. Existing Risk State, candle-close/next-open entry, fold boundary exits and common cost settings remain. No live execution.
- In the simplified research presets, remove premature same-direction simulated-trade exclusion before the portfolio Risk Gate; actual portfolio replay still enforces one position. Advanced/legacy runs retain old candidate behavior. This change does not fully unify Forward/Demo engines.
- Both requested timeframes must pass the strict data audit before the first method runs; pinned UTC cutoff, worker revalidation, no partial results, no fake candles. Each completed group has 5 or 10 rows; charts, selected-row KPIs and direction split, closed-trade equity, CSV with full configuration, 20-run local browser archive. No independent holdout selection, automatic promotion or trading.
- Tests: 205 Node, 44 Python, Chromium simple workspace/advanced regression using mocked network/workers, plus real engine synthetic candle tests. Actual Binance history, profitability, Windows and full Demo lifecycle not verified.

# V4.9.3 — Visual Backtest Research

- Dedicated dark Backtest workspace: left filters, six KPI cards, signed comparison bars, LONG/SHORT donut, sortable comparison table, actual equity curve and Data Quality.
- Select Gate, P0–P6 portfolio, S0–S7/Exit portfolio, Entry portfolio or current account. Clicking a result row synchronizes KPIs and direction chart. Gate uses R; independent portfolio comparisons use USDT and percent DD; no aggregation across alternatives.
- Actual results only. Empty/failed/unverified data remains blank (—); no synthetic candles or backtest figures. Missing ratios remain missing even when count is zero.
- CSV comparison export includes version, symbol, timeframe, market, UTC range and metric units. Detailed historical research, trade CSV and validation ZIP remain available under expandable section.
- Fix visible app release label. Core engine, data center, Demo Bridge, Windows key vault and research hold unchanged. No newly authorized Forward/Demo execution.
- Offline browser testing with synthetic fixture isolated from delivered app; live Binance historical data and Windows operations not revalidated.

# V4.9.2 – Data Integrity / Calendar Backtest

- Crypto Backtest, Scanner and Workbench now use UTC calendar ranges of 360/720/1080/1800 days, ending at the latest completed UTC day, plus 240 main warm-up candles and HTF warm-up. Walk-forward train 180 days / test 90 days.
- Strict loader validates OHLCV, alignment, complete first/interior/last candles; identical duplicates are deduplicated, conflicts rejected; attempts API repair of cache holes; never synthesizes bars. Worker independently checks declared range. Max 200,000 candles per series; larger requests fail. Cache cap increased to 200,000. Non-crypto calendar research blocked until session calendar is implemented.
- Data coverage progress bars and LONG/SHORT Flip/Continuation Net R visual. CSV includes calendar/engine/config metadata and active-vs-fixed difference separately from P0.
- New Forward runs and Demo execution UI paused for research; saved Forward state retained. Local START_DEMO_ORDERS.bat is disabled; use START_DEMO.bat. Existing exchange positions must be checked and managed before replacing the old app. Bridge remains V4.9.1.
- Scope: first data integrity phase, not unified execution engine or E0–E8 optimization. 189 JS and 44 Python tests pass locally. No live Binance historical coverage, actual browser/Windows or profitability validation.

# V4.9.1 – Auto Connect & Session Recovery

- Baseline V4.9.0; update directly from V4.8.7.5, no intermediate install.
- Windows DPAPI per-user opt-in vault after authenticated preflight; no plaintext credentials in package or repository.
- One-click preview/order launchers, key reset/forget, safe stop-new-entries helper, optional preview-only Windows Startup shortcut.
- Durable atomic session checkpoint, account-key hash binding, journal tail/count validation, explicit resume only after read-only exchange reconciliation. No auto-adoption of old sessions, no automatic replay of stale signals. Mismatch or uncertain state fails closed; flat-account archive preserves previous checkpoint and journal.
- UI recovery status, reconnect status polling, explicit Resume, archive action. Temporary read failures retry; no trading request retry.
- Same trading logic as V4.9.0; all js modules unchanged. No newly executed Binance orders, Windows DPAPI runtime test or full browser UI verification.
- Verification: 177/177 Node tests and 44/44 Python tests; native Windows credential encryption tested with mock only.

---

# V4.8.7 – Unified Strategy Registry & Validation (Research Preview)

Baseline frozen: V4.8.6 Web Lite / Validation. Hull, default P0, Risk State and entry/exit selection unchanged. Keep the previous ZIP for rollback.

## Implemented
- Save completed chart Backtest directly into Strategy Registry; save a completed P0–P6 portfolio variant with exact options and baseline account metrics, no re-run of Fixed required. Each registry entry includes symbol, timeframe, candles, historical dates, side, options, capital/risk/leverage, label, and ID. Futures portfolio sessions support both directions in a single paper account; Spot long only.
- Launch frozen registry strategy as a separate Forward paper session, linked to registry ID; no automatic promotion. Preserve legacy monitors and history; actual side recorded in new closed trades; CSV includes strategy ID. Export/import strategy registry JSON for transfer to local Demo Bridge; existing Forward history exported separately. Original one-direction Workbench route still exists.
- P0–P6 paired research: LONG/SHORT x Flip/Continuation, MFE capture and giveback. Candle-close equity drawdown (estimated exit cost, not exchange mark price, not intrabar drawdown). Reports do not change Risk State. Slippage stress: 0, 0.02, 0.05, 0.10% per side; baseline fees and assumed funding unchanged. Export stress result in verification ZIP.
- Local Binance USD-M Demo read-only bridge (Python standard library): signed account snapshot, wallet, available balance, unrealized PnL and positions. No API credentials in browser or repository, fixed demo endpoint, loopback only. No order placement, no automated demo execution or production endpoints. Local browser origin separate from GitHub Pages.

## Verification
- 171/171 Node tests, 2/2 Python mock tests. Inline scripts and JS syntax checked. No live API key, no end-to-end browser or exchange test.
- Replay BTCUSDT 4h, same 15,887 closed candles from V4.8.1.1 verify package and P0/S0 settings: 253 trades, equity 132.99292974345332 USDT, PF 1.3205049491986554, closed DD 10.456331681681974%, candle-close DD 12.098443003645418%, 4,860 equity marks, 0 missing samples. MFE capture 21.470559% aggregate across 236 eligible trades, average giveback 1.293182R. This is a previously used historical dataset, not new OOS.
- Changed version assertion in lifecycle test from 4.8.6 to 4.8.7; added 5 registry/metrics/UI-presence tests. No claim of full parity.

## Remaining limitations
- Actual partial TP 30/70 and 50/50 execution is still not implemented; existing partial reference is independent research only. No live order execution, order reconciliation, broker SL/TP, demo execution bridge, exchange mark-price/funding feed, independent holdout, full multi-asset test, or full scanner/forward/backtest parity. Stress UI not tested end-to-end or all historical scenarios replayed this release. Forward requires browser open; gaps and fold boundaries still differ. Strategy import transfers registry only, not existing localStorage history. Close-marked DD is diagnostic only, excludes intrabar excursions. No strategy declared Stable.

## V4.9.0 – Demo Execution Pilot
- Giữ thuật toán Backtest, Hull, Forward và dữ liệu Registry V4.8.7. Thêm lựa chọn Preview và thực thi Demo từ một chiến lược đã khóa, chung Q.candidate/plan/manage. Không thay đổi chiến lược giao dịch đã lưu.
- Bridge chỉ host demo-fapi.binance.com, localhost, Origin + token, mặc định Preview, quyền thực thi phải bật bằng CLI và xác nhận riêng. Không nhận lệnh generic. Một chiến lược / một vị thế / 1x, tài khoản Demo riêng, one-way. Kiểm tra precision, minNotional, chênh giá, duplicate và không retry khi chưa rõ trạng thái.
- Lệnh market, test order, SL/TP algo closePosition, thay stop xác nhận trước khi hủy stop cũ; đóng reduce-only khi đủ điều kiện, dừng nếu có sai lệch. Nhật ký sự kiện server, xuất JSON, so sánh tham chiếu Backtest/Forward/Demo.
- Risk Pilot không hoàn toàn parity với Risk State 4.8: dùng delta ví Demo theo vốn phân bổ, 6% giảm risk, 12% dừng; không Shadow Recovery/MTM gate. Giá close nến từ nguồn public hiện có, lệnh gửi trễ hơn open giả định. Chưa có WebSocket user data, funding phân bổ từng lệnh, Partial TP, tự tiếp quản vị thế sau restart, đa tài sản, 24/7, OOS mới.
- CẢNH BÁO: chưa chạy lệnh thực tế trên Binance Demo, chưa kiểm thử trực tiếp browser/GitHub. STOP/TP có thể không được endpoint Demo chấp nhận; nếu xảy ra, kiểm tra Binance ngay. Không tuyên bố Stable hay hoàn tất P0 toàn bộ.

## V4.9.4 — Strategy Research Center
- Gom cài đặt Backtest vào workspace; lựa chọn tự động hoặc thủ công. Đổi Gate thành kiểm định chất lượng; sửa S2 = dùng 25% rủi ro cơ sở.
- Kế hoạch nghiên cứu tuần tự cố định 21 biến thể Futures / 19 Spot, cùng nến xác minh và cấu hình nền; không tự áp dụng chiến lược. Kết quả Auto chỉ tự lưu/xuất sau hoàn tất. Không có holdout độc lập sau lựa chọn.
- Kho kết quả localStorage tối đa 40 lần, xuất JSON và xóa từng lần; đối chiếu 1H/4H khi UTC, nhóm, phiên bản và cấu hình tương thích. Chưa hỗ trợ import hoặc Cloud.
- Giữ nguyên Engine và Bridge; giữ Data Integrity và research hold V4.9.2. Không tuyên bố hiệu quả giao dịch mới.
- Test: 200 Node, 44 Python, hai Chromium fixture ngoại tuyến (worker/storage giả lập cho chuỗi Auto).
