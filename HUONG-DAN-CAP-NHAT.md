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

# Cập nhật V5.0.4

1. Sao lưu JSON cấu hình, Forward và dữ liệu cần giữ. Upload Web Lite vào GitHub giữ đúng cây thư mục; không upload bản Local Validation. Ctrl+F5.
2. Backtest chọn token, khung, phạm vi và tùy chọn so sánh Hull lớn. Bấm Xuất tất cả CSV để lấy cả SUMMARY và TRADE trong một file; có thể chọn dòng rồi xuất riêng như cũ.
3. Chọn dòng đúng token/khung/Exit A/B/C/MTF, lưu cấu hình, mở Forward/Demo, chọn cấu hình trong kho rồi bấm Tạo Forward. Chờ nến đầu đóng hoặc bấm Cập nhật. Chỉ mô phỏng nến mới kể từ mốc bắt đầu, không tính lịch sử Backtest vào phiên. Không bật Demo.
4. Phiên Paper lưu cùng origin/hồ sơ trình duyệt. Dừng là đóng băng mô phỏng; Tiếp tục tải bù cả thời gian dừng. Xóa chỉ khi dừng và không còn vị thế; xuất JSON trước. JSON sao lưu phiên mới chưa hỗ trợ nhập lại. Giữ Forward cũ trong mục thu gọn. Không xóa cache khi chưa sao lưu.
5. Dữ liệu thiếu/xung đột hoặc thay đổi từ lần cập nhật trước: báo lỗi, giữ kết quả cũ, không tự bỏ nến. Chạy trên HTTPS hoặc localhost để dùng SHA-256.

# Cập nhật V5.0.3 – Hull đa khung

1. Sao lưu các cấu hình JSON và phiên Forward/Demo quan trọng; giữ bản V5.0.2. Nếu còn vị thế Demo, kiểm tra và quản lý trên sàn trước khi dừng Bridge. Không xóa cache/localStorage.
2. Giải nén Web Lite, upload toàn bộ file và thư mục js vào repository như cũ; không upload Local & Validation. Sau khi GitHub Pages cập nhật, Ctrl+F5, kiểm tra tiêu đề V5.0.3. Local dùng ZIP Local & Validation, không thay đổi API Key DPAPI đã lưu.
3. Vào Backtest, nhập ARB (ARBUSDT), Futures, 1H, chọn đúng số ngày đã chạy trước. Tích **So sánh thêm Hull khung lớn** và chạy. Bảng 6 dòng A/B/C gốc và A/B/C lọc Hull 4H. Đổi 15m/30m để đối chứng, cùng phạm vi ngày nếu đủ lịch sử. 4H dùng Hull 1D.
4. So sánh lợi nhuận ròng, MTM DD, PF, số lệnh, phí và thời gian giữ; chọn dòng cụ thể để xem số Entry bị lọc và xuất CSV. Không coi lãi lịch sử là bằng chứng đủ cho giao dịch.
5. Lưu cấu hình của dòng đã chọn, mở Forward/Demo để xuất JSON. Cấu hình MTF có schema 503; nháp 501 được giữ nguyên. Forward/Demo vẫn khóa.
6. Thiếu dữ liệu chính/khung lớn phải dừng, không tự điền. Nếu muốn thử khoảng ngắn hơn, chọn lại một cách chủ động. Khi bỏ checkbox, chỉ chạy ba phương pháp gốc.

# V5.0.2 – Cập nhật

1. Sao lưu Forward JSON, các cấu hình quan trọng và journal Demo; nếu có vị thế cũ, đối chiếu sàn trước khi dừng Bridge. Không xóa storage/vault. Giữ phiên bản V5.0.1 dự phòng.
2. WEB LITE: upload đúng ZIP giải nén lên GitHub, giữ cấu trúc js/, không xóa data/. Ctrl+F5. LOCAL & VALIDATION: giải nén riêng, dùng START_DEMO.bat; không upload Local. Cập nhật cả Local để có sửa archive phiên Demo đã dừng. Không chạy chế độ ORDERS.
3. Mở Forward/Demo → chọn Forward Test hoặc Binance Demo. Xóa cấu hình chỉ xóa nháp đã chọn. Dừng phiên Forward → xuất JSON nếu cần → Xóa phiên (chỉ phiên trống). Demo → đồng bộ → dừng mở lệnh → khi tài khoản trống mới lưu trữ phiên. Không xóa nhật ký Demo. Khi không xác minh được tài khoản, thao tác bị chặn.
4. Backtest không đổi thuật toán. A/B/C vẫn chưa nối Forward/Demo; nút tạo phiên mới chưa mở khóa.

# V5.0.1 – Hướng dẫn

1. Sao lưu dữ liệu và giữ V5.0.0 dự phòng. Upload Web Lite lên GitHub, giữ nguyên cấu trúc js/, Ctrl+F5. Local Validation giải nén riêng.
2. Backtest → chọn mã/khung (ưu tiên nghiên cứu 15m, 30m, 1h), 360 ngày → Chạy Backtest. Tự chạy A/B/C lần lượt trên cùng nến. Thiếu nến dừng cả lượt. Dừng có hiệu lực ở ranh giới giữa các phép tính; không hủy giữa vòng tính JS đồng bộ.
3. Chọn dòng A/B/C để xem đường vốn, nhật ký, phí, DD và xuất CSV lệnh riêng. Phương pháp C dùng các bậc khóa ghi trong CHANGELOG, không cần chỉnh thêm.
4. Lưu cấu hình Forward/Demo → mở tab Forward/Demo → xuất JSON; ở Local nhập JSON V5.0.1. Cấu hình nhập là bản nháp chưa kiểm chứng, không dùng chỉ số do JSON khai báo. Không thay thế kho phiên cũ. Forward/Demo vẫn khóa, chỉ chạy START_DEMO.bat nếu cần đọc tài khoản.

# V5.0.0 Intraday Pilot

Back up legacy browser data first. Upload WEB LITE only to GitHub; LOCAL package only on PC. Hard refresh. Backtest → Hull Intraday → choose coin/timeframe (15m or 30m suggested for research), 360 days → run. SL is provisional; 1:1.5 is gross price distance, not guaranteed after costs. 4H remains selectable and follows chart context. Use Nghiên cứu M1–M5 cũ for prior workflows. Saving creates a research draft, not an executable strategy. No auto execution; do not use orders mode.

## V4.9.6.1 — Bàn giao cấu hình nghiên cứu

Chọn một dòng M1–M5 trong kết quả Backtest V4.9.6 đã hoàn tất, có lệnh và đủ nến chính/khung lớn. Bấm **Lưu cấu hình Forward / Demo** dưới chi tiết. Mở Forward / Demo để xem kho cấu hình chờ kiểm định; có thể xuất JSON từ Web và nhập vào Local. Không ghi đè bản lưu cùng phạm vi nếu kết quả khác. Không nhập vào Strategy Registry legacy. Không tạo phiên Forward, không bật Demo execution. Cấu hình cũ trước V4.9.6 cần chạy lại. Dữ liệu nhập JSON không được xem là đã kiểm chứng độc lập. Không thay đổi Engine, API Key hoặc lịch sử Forward.

# V4.9.6 — Hướng dẫn cập nhật và kiểm chứng

1. Sao lưu kết quả Backtest, Forward JSON, Registry, dữ liệu cá nhân. Giữ bản 4.9.5.2 làm dự phòng.
2. Chỉ upload Web Lite lên GitHub; Local Demo giải nén riêng trên máy. Ctrl+F5. Không upload key hoặc dữ liệu cá nhân.
3. Vào Biểu đồ chọn mã, mở Backtest: kiểm tra mã đã đồng bộ. Chọn BTCUSDT Futures 1H + 4H, 1080 ngày. Chạy baseline M1–M5 trước. Cache strict mới sẽ tải lại nến lần đầu, cache cũ vẫn giữ.
4. Nếu dữ liệu không đạt, đọc Chất lượng dữ liệu. Không giảm phạm vi tự động. Nếu conflict: kiểm tra nguồn, sau khi sao lưu/đối chiếu mới dùng Xóa toàn bộ kho nến để xóa cache và cách ly, tải lại. Không xóa dữ liệu trình duyệt toàn bộ.
5. Bấm dòng kết quả xem MTM DD (theo giá đóng nến), khác DD đóng lệnh. Có thể bật Stress chi phí và chạy lại; Futures 25 lượt mỗi khung (5 baseline + 20 stress), Spot 20 lượt mỗi khung. Stress funding giả định, không phải funding lịch sử. Xuất CSV có MTM và stress JSON. Bản lưu cũ thiếu chỉ số mới sẽ hiện —.
6. Giữ Forward/Demo tạm khóa; chưa đưa chiến lược vào giao dịch. Bộ lọc chưa đồng nhất M1–M5.

# V4.9.5.2 — Ổn định liên kết tab và báo lỗi dữ liệu

- Trước khi cập nhật: xuất registry JSON, toàn bộ Forward JSON, CSV Backtest quan trọng. Giữ cùng tên miền/địa chỉ local và cùng hồ sơ trình duyệt; không xóa dữ liệu trang. Chưa có nhập lại toàn bộ nhật ký Forward hoặc đồng bộ cloud.
- Upload Web Lite lên GitHub, giữ cấu trúc js/, không xóa data/ hoặc .github/. Kiểm tra Actions thành công, Ctrl+F5. Local Demo là gói riêng; giữ Bridge chỉ đọc, kiểm tra vị thế cũ trực tiếp trên Binance.
- Mở Biểu đồ ETHUSDT 1h rồi Backtest: mã/thị trường được nhận; nếu đổi khung biểu đồ thì khung nghiên cứu tương ứng được nhận. Có thể chọn 1H+4H rõ ràng. Khi chạy mã khác và API xác minh thành công, chart đổi sang mã đó. Mở kết quả lưu là xem lịch sử, không đổi ngầm chart.
- ONDO Futures: thử 720 ngày (1080 ngày bắt đầu trước niêm yết), không tự đổi phạm vi. Quan sát dòng trạng thái dưới mã và trong kết quả. Thiếu nến/HTTP lỗi: không chạy worker; gửi nội dung lỗi nếu vẫn không đạt.
- Forward lịch sử chỉ xem/xuất; scanner vẫn là nghiên cứu legacy, chưa lấy M1–M5. Không dùng chúng để xác nhận chiến lược M1–M5. Data Center có nút Dùng mã / khung trên biểu đồ, không đổi phạm vi khi đồng bộ đang chạy.

# Hotfix V4.9.5.1

Cap nhat Web Lite len GitHub, giu nguyen cau truc thu muc. Ctrl+F5. Nhap ONDO, ETH, SOL, hoac cap USDT; app tu chuan hoa khi chay. Khong du nen: chon pham vi ngan hon neu muon, khong tu rut ngan. Local Demo chi dung tren may tinh; Forward/Demo van khoa.

# V4.9.5 — Backtest đơn giản

## Cập nhật
- Web Lite: giải nén và upload toàn bộ nội dung vào GitHub, giữ cấu trúc `js/`, không xóa `data/` hoặc `.github/` hiện có. Commit `MIN Trading Coin V4.9.5 Simple Backtest`; kiểm tra Actions, sau deploy nhấn Ctrl+F5. Không upload gói Local Demo.
- Local Demo: sao lưu; kiểm tra vị thế/SL trên Binance trước khi dừng Bridge cũ. Giải nén vào thư mục local, bấm START_DEMO.bat. Key mã hóa Windows vẫn do Bridge V4.9.1 quản lý. Forward/Demo thực thi mới vẫn khóa, không chạy START_DEMO_ORDERS.bat.

## Cách dùng
1. Vào **02 · Backtest** trong sidebar (không phải phần nghiên cứu phụ trên Biểu đồ).
2. Chọn BTCUSDT, Futures, 1H + 4H, 1080 ngày. Chỉ một nút **Chạy Backtest**. Có thể chọn 15m, 1H hoặc 4H riêng.
3. Engine kiểm tra cả hai bộ nến trước khi chạy; thiếu nến, API lỗi hoặc phạm vi khác nhau thì dừng. Không hiển thị/xuất kết quả một phần. Dữ liệu đã kiểm tra cũng được kiểm tra lại trong worker.
4. Năm phương pháp: M1 Hull cơ bản (P6 SL/TP cố định theo cấu trúc/Bollinger), M2 M1 + cùng hướng Supertrend khung lớn, M3 M1 + không COMPRESSION + phí dự kiến không quá 20% khoảng giá từ Entry tới TP, M4 Entry M1 + P4 bảo vệ lãi, M5 M2 + M3 + P4. Hull HMA55, 100 USDT, risk 1%, đòn bẩy 1x, phí mỗi chiều 0,05%, slippage/funding giả định 0. Train 180 ngày, Test 90 ngày; 240 nến warm-up. Risk State chung, Entry nến kế tiếp. Đóng lệnh cuối cửa sổ nghiên cứu vẫn áp dụng theo Engine. Ngưỡng M3 là giả thuyết chưa tối ưu. Spot chỉ LONG.
5. Bấm dòng kết quả để xem KPI/đường vốn/lý do phương pháp. Bảng theo khung, không cộng lãi các phương án. Drawdown theo lệnh đóng, không phải MTM. Net cao nhất chỉ là thống kê trong mẫu nghiên cứu, không phải khuyến nghị hoặc đạt Forward.
6. Lưu tối đa 20 nhóm hoàn thành trong browser, mở lại trong Kho kết quả đã hoàn thành, xuất CSV kèm cấu hình. Chưa đồng bộ giữa thiết bị; xóa dữ liệu trình duyệt có thể mất kho. Các kết quả V4.9.4 vẫn ở Nghiên cứu nâng cao; không ghép với M1–M5.
7. Nghiên cứu nâng cao giữ nhóm S0–S7, P0–P6, Gate và cấu hình cũ. Chế độ chính không sử dụng các cài đặt này. Chỉ mở khi cần đối chứng chi tiết.

## Giới hạn
Chưa chạy Binance thực tế, chưa chứng minh lợi nhuận, chưa có holdout độc lập, chưa hợp nhất hoàn toàn Engine Forward/Demo. Kiểm thử trên nến tổng hợp và Chromium với dữ liệu/worker giả lập, không phải kết quả giao dịch. Chưa xác minh Windows trực tiếp.
