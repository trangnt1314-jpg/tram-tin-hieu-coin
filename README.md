# Trạm tín hiệu — Intraday Engine V2.2 – Dashboard & Quality Gate

Full source kế thừa Dark Dashboard V1.2. Nền đen, WebSocket, Trend, Reversal, Entry, Risk, Backtest, biểu đồ tương tác, lịch sử cũ và quản trị vốn thủ công. Không tự đặt lệnh; bot Telegram vẫn tạm dừng.

## Chạy / cập nhật GitHub

Giải nén ZIP vào root repo, giữ `.github`, `js`, `tools`, `tests` và `index.html`. Sao lưu/giữ lại `data` và `bot/config.json` nếu đã tùy chỉnh, kiểm tra dữ liệu cá nhân trước khi public repo. GitHub Pages dùng nhánh main/root; không cần build. Chạy local bằng `python -m http.server 8000`, mở `http://localhost:8000` (không dùng file://). `python tools/bundle.py` là tùy chọn; nếu dùng bản bundle phải deploy cả thư mục dist vì Worker cần JS.

## Data và tín hiệu

Binance Spot (chỉ LONG/Mua), Binance Futures, Bybit TradFi/FX (phái sinh). Khung 5m, 15m, 30m, 1h, 4h, 1d tùy nguồn; xác nhận bằng khung kế tiếp, nến lớn đã đóng. Trọng số Trend đa khung 5/10/10/25/30/20%. WebSocket giá/nến; REST tải lịch sử, reconnect và dự phòng khi mất stream. CVD dựa trên taker volume thực; Bybit không dùng CVD trong Entry/backtest do không có lịch sử tương đương, nhưng Trend/Reversal hiển thị vẫn có thể dùng CVD realtime. Không dùng dữ liệu demo để phát tín hiệu. Cửa sổ engine 200 nến; tín hiệu xác nhận chỉ dùng nến đã đóng. Điểm trên nến đang chạy chỉ là preview.

### Năm chiến lược độc lập

Mọi setup dùng nến đúng hướng, đóng ít nhất nửa biên độ theo hướng lệnh, thân không vượt 1.5 ATR; Trend có coverage tối thiểu 60%. Các ngưỡng đối xứng cho SHORT. Stoch RSI 14/14/3/3, BB 20/2 dùng chung công thức hiển thị. Vùng Stoch kích hoạt pullback và Bollinger sử dụng 25/75 để giảm độ khắt khe so với 20/80 (ngưỡng khởi tạo, không được tối ưu).

- Trend Pullback: Trend theo hướng >=25, khung lớn >=-10, không có cảnh báo đảo chiều mạnh ngược; hồi về BB giữa hoặc Kalman; Stoch RSI cắt theo hướng lệnh từ vùng thấp/cao.
- Bollinger Reversal: chạm biên dưới/trên trong 2 nến, đóng trong dải, Stoch RSI cắt từ vùng thấp/cao, Trend >=-30 và khung lớn >=-40 theo hướng lệnh.
- Momentum Entry: ROC(10) đổi dấu, Kalman đồng hướng, Stoch RSI đồng hướng và tăng/giảm tương ứng, CVD hoặc volume >=1.05 MA20. Trend >=10, khung lớn >=-15 và không có đảo chiều mạnh ngược.
- Structure Reversal: cảnh báo đảo chiều cùng hướng điểm >=35, coverage >=50%, phá swing đã xác nhận 2+2, phân kỳ RSI/CVD đủ điểm, Stoch RSI đồng thuận. Trend >=-25 và khung lớn >=-35.
- Breakout: phá vùng 3/5/10 nến (mặc định 5), volume >=1.15 MA20, Bollinger mở rộng, không vượt vùng quá 1.5 ATR, Trend >=25 và khung lớn >=0, không có đảo chiều mạnh ngược.

## Risk / Walk-forward

- R:R ròng 1:0.5 đến 1:5; mặc định thủ công SL 1.5 ATR, RR 0.75; chọn SL % nếu muốn. Auto thử 24 cấu hình: SL 1/1.5/2 ATR x RR 0.5/0.75/1/1.5/2/3/4/5. Chỉ SL/TP được tối ưu; số nến breakout do người dùng chọn. Thay đổi phải bấm áp dụng.
- Mặc định 20.000 nến (tùy chọn 8.000–50.000), lịch sử khung lớn đủ warmup. Walk-forward: cửa sổ train tối đa 3.000 nến, test 1.000 nến; bắt đầu tại 3.000 hoặc một nửa dữ liệu nếu ngắn hơn, tối thiểu 300. Auto chọn cấu hình trên các lệnh train đã đóng trước fold (>=15 lệnh, expectancy >0, PF >=1.1, DD <= ngưỡng đã cấu hình, mặc định 12R), xếp hạng E * sqrt(N); áp dụng cấu hình đó cho fold OOS kế tiếp. Không dùng kết quả fold để chọn tham số cho chính fold đó. Không mở ứng viên trong 20 nến cuối mỗi fold để đủ quan sát. Các chiến lược/config có mô phỏng độc lập và không chồng lệnh nội bộ, nhưng các ứng viên khác nhóm có thể trùng thời gian.
- Gate live: tối thiểu 30 giao dịch OOS cùng mã/khung/hướng/chiến lược/cấu hình SL-TP, kỳ vọng ròng >=0.05R, PF >=1.3, max drawdown <=12R, RR ròng >=0.5. Không còn win rate cố định. Auto chọn cấu hình từ cửa sổ train mới nhất rồi chỉ xét OOS đã được chọn đúng cấu hình ấy; thiếu mẫu thì WAIT. Khi nhiều ứng viên cùng hướng đạt Gate, ưu tiên expectancy và mẫu; xung đột hai hướng thì WAIT. Giá live phải còn hợp lệ (trade mới <=90s, 5 phút đầu nến tiếp theo hoặc ngắn hơn, lệch <=0.25 ATR so với giá tín hiệu và mở nến).
- Gate lịch sử chỉ xét các lệnh OOS cùng nhóm/cấu hình đã đóng trước ứng viên, không nhìn kết quả lệnh đang xét; mô phỏng danh mục một vị thế mỗi lần. Nếu đồng thời nhiều hướng đủ Gate thì bỏ qua. Lệnh được chọn hiển thị tam giác đặc; ứng viên OOS tam giác rỗng. Tổng lợi nhuận/curve/drawdown danh mục chỉ tính lệnh qua Gate lịch sử, không cộng chồng các ứng viên. Nhật ký xem mọi ứng viên hoặc lọc Gate, loại chiến lược, hướng, thắng/thua; bấm lệnh xem Entry/SL/TP/exit, giá khớp, kết quả, lý do và fold. Xuất CSV.
- Vào giả định tại mở nến sau; giữ tối đa 20 nến (không nhất thiết đóng trong ngày với khung lớn). SL trước nếu chạm SL/TP cùng nến; SL gap theo giá mở bất lợi; không giả định khớp tốt hơn TP. Phí hai chiều giả định Spot 0.2%, Futures 0.1%, Bybit FX 0.06%, TradFi 0.12%; trượt giá 0.05% mỗi chiều; dự phòng funding 0.01%/8h tối đa thời gian giữ. Không mô phỏng sổ lệnh, tick/lot, liquidation, funding thật, khớp thực tế. Spot kiểm tra nến liên tục; nguồn có phiên đóng cửa có thể có gap. OOS và Gate không bảo đảm lợi nhuận, chưa có holdout hoàn toàn độc lập với quá trình thiết kế. Không ép ra tín hiệu khi thiếu mẫu.

## Kiểm thử và giới hạn

`node --test tests/*.test.js` với Node 18+; kiểm thử engine bằng dữ liệu giả lập, không phải hiệu quả thị trường. Chromium kiểm tra UI bằng REST/WebSocket và kết quả Worker mô phỏng; chưa xác minh live exchange, GitHub Pages thật, win rate hoặc lợi nhuận thực tế. Scanner quét theo yêu cầu tối đa 100 mã trong danh sách thanh khoản của thị trường đang chọn (nếu API danh sách lỗi, dùng danh sách dự phòng và ghi rõ). Không đặt lệnh. Các ngưỡng là giả định thiết kế cần kiểm chứng thêm.

## V2.1 – Coin Futures và Market Scanner

- Chọn Coin Futures (Binance USDT-M perpetual) cho LONG và SHORT; Coin Spot chỉ LONG. Khung 5m/15m/30m/1h/4h/1d, nút khung luôn hiện. Phiên bản V2.2 trên header.
- Tab Bộ lọc: chọn 10/25/50/100 mã, khung, hướng, chiến lược, trạng thái, win rate, PF, expectancy, RR và drawdown. Quét nến vừa đóng, tải số nến backtest đã cấu hình (mặc định 20.000) cho mã có ứng viên. Dùng cấu hình SL/TP đang áp dụng ở tab Biểu đồ. Bộ lọc hiển thị không thay đổi Quality Gate.
- Trạng thái LIVE lúc quét là ảnh chụp tại thời điểm kiểm tra, không phải xác nhận còn hiệu lực sau khi quét xong; bấm mã để kiểm tra lại trên biểu đồ. Mỗi mã quét tuần tự; có thể dừng. Không chạy nền 24/7. Nếu thiếu dữ liệu hoặc không đạt chuẩn, hiển thị WAIT khi chọn Tất cả mã.
- Scanner và Futures chưa được xác minh kết nối sàn thật; không đảm bảo có SHORT hay LONG ở bất kỳ thời điểm cụ thể nào.

## V2.2 – Dashboard, Quality Gate tùy chỉnh và chẩn đoán backtest

- Mặc định **20.000 nến**, Auto SL/TP bật (24 cấu hình), N OOS >=30 cùng hướng/chiến lược/cấu hình, PF >=1.3, expectancy >=0.05R và luôn dương, DD <=12R, R:R ròng >=1:0.5. Không cố định win rate.
- Trên Biểu đồ, mở “Chỉnh Quality Gate / SL / TP” và bấm Áp dụng & backtest lại. Cấu hình dùng chung cho biểu đồ, worker và scanner trong phiên mở app. Reload trả về mặc định. Các bộ lọc hiển thị của scanner có thể chặt hơn Gate, không thể biến lệnh không đạt Gate thành đạt.
- Dashboard 4 cột phía trên, 9 ô tín hiệu, Entry và Backtest nhanh, nút đến nhật ký/quét mã. Chi tiết chỉ báo có thể mở rộng, biểu đồ và nhật ký full width, giao diện tối responsive.
- Thống kê tách ứng viên OOS và lệnh qua Gate. Ứng viên có thể chồng lệnh; tổng R và DD ứng viên chỉ là mô tả, DD theo thứ tự đóng. Không phải hiệu suất danh mục. Auto chỉ có ứng viên OOS cho các nhóm/fold chọn được cấu hình trên train, không phải toàn bộ mọi setup kỹ thuật.
- Xếp hạng nhóm chiến lược/hướng: ưu tiên đạt Gate hiện tại rồi E*sqrt(N) của cấu hình hiện tại; hiện cả số ứng viên mọi cấu hình, số mẫu cùng cấu hình và số fold không chọn. Không dùng xếp hạng OOS để thay đổi lựa chọn train cho chính fold đó.
- Lý do loại từng lệnh (số mẫu, E, PF, DD, đang có lệnh, xung đột hoặc ưu tiên ứng viên khác) tại thời điểm phát sinh, tổng lượt lý do, thông tin prior N/E/PF/DD trong ticket và CSV. Nhóm không có cấu hình train đạt chuẩn báo riêng. Một lệnh có thể có nhiều lý do.
- Tải lịch sử theo trang, dùng lại cache trong phiên khi cùng cutoff và đủ số nến yêu cầu. Sàn/mã mới có thể cung cấp ít hơn số nến mục tiêu; app hiển thị số nến thực tế. Với crypto kiểm tra nến liên tục. 20.000 nến không đảm bảo đủ 30 lệnh cùng cấu hình. Quét nhiều mã/50.000 nến có thể tốn nhiều API và thời gian; không quét 24/7 khi tắt trình duyệt.
- Kiểm thử: `node --test tests/*.test.js` (31 bài), chạy engine Auto với 20.000 nến tổng hợp, kiểm thử giao diện Chromium với fetch/WebSocket/Worker mô phỏng (tải 20.000 nến, đổi Gate, nhật ký, scanner nhận cấu hình, responsive). Chưa kiểm thử API sàn thật, chưa xác nhận lợi nhuận/độ tin cậy thống kê trên dữ liệu thật. Bot Telegram vẫn tạm dừng.
