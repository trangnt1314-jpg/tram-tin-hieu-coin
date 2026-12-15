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
