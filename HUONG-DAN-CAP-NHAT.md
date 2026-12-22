# V5.0.5 – Hull Suite Strategy (Pine v4)

- Backtest mặc định thay A/B/C bằng điều kiện HULL[0] > HULL[2] / < HULL[2] trên mọi nến đóng. HMA 55, Close, mặc định LONG; Futures chọn SHORT hoặc cả hai. Pyramiding 1; đối hướng đóng/đảo tại Open nến sau. Bằng nhau: không lệnh mới. Không SL/TP, RR, ATR, MTF, trailing hoặc risk gate trong Engine mới.
- Vốn mô phỏng 100 USDT (giữ quy ước app), 100% equity danh nghĩa, fractional quantity, không leverage bổ sung. Phí mặc định 0 theo Pine, tùy chọn 0,05% mỗi chiều. Không funding/slippage/margin/liquidation. Không khẳng định kết quả trùng TradingView; cần cùng nguồn nến, warm-up, date range và broker settings. Source Close; Length 10–200, warm-up 1.000 nến; phạm vi 360/720/1080/1800 ngày UTC, không dùng ngày tùy chỉnh của Pine.
- Giữ nguyên biểu đồ, cùng công thức Hull trong overlay mới và Backtest; Scanner và tín hiệu phân tích nâng cao vẫn legacy, chưa đồng bộ. Không sử dụng chúng làm tín hiệu Pine. A/B/C và lịch sử giữ riêng; truy cập từ Nghiên cứu A/B/C cũ.
- Forward Paper mới sử dụng cùng Engine, kho riêng hullPineDrafts505 / hullPaper505. Các phiên cũ giữ nguyên Engine; không tự migrate. Tạo phiên từ cấu hình đã lưu, chỉ nến đóng, tải bù khi mở lại; không chạy khi tắt máy. Không gửi lệnh Binance. Demo mới vẫn khóa.
- Dữ liệu thiếu/xung đột: dừng. Vị thế mở không ép đóng cuối kỳ; MTM và lãi đóng tách riêng. Mô hình không thanh lý, dừng nếu equity không dương. Không dùng kết quả phí 0 để kết luận khả năng sinh lời thực tế.
- Kiểm thử: Node 244/244; Python 45/45; Chromium ngoại tuyến: Pine Backtest/CSV/Forward, A/B/C 503, Forward 504 PASS. Không kiểm thử Binance trực tiếp, TradingView parity hoặc Windows.

Cập nhật: chỉ upload Web Lite lên GitHub; Local & Validation giải nén vào thư mục riêng trên máy. Sao lưu dữ liệu/JSON trước khi cập nhật; không xóa cache/localStorage. Chạy lại Backtest với ARBUSDT 4H, chọn LONG (Pine gốc) hoặc LONG + SHORT và cùng 720 ngày để đối chiếu. Chạy thêm phí 0,05% mỗi chiều để đánh giá sau chi phí. Không so trực tiếp với A/B/C cũ vì sizing và quy tắc thoát khác.

---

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
