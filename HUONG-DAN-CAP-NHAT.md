# V4.9.3 — Hướng dẫn cập nhật

## Chọn đúng ZIP
- WEB LITE: chỉ upload nội dung gói Web Lite vào repository GitHub. Giữ cấu trúc `js/`, không xóa data/ hoặc .github/ đang có. Không upload Local Demo. Commit `MIN Trading Coin V4.9.3 Visual Backtest` rồi kiểm tra Actions; Ctrl+F5 khi đã deploy.
- LOCAL DEMO: sao lưu chiến lược và lịch sử, kiểm tra vị thế/SL trên Binance và dừng Bridge cũ an toàn. Giải nén vào thư mục Local V4.9.2 hoặc thư mục dự phòng, bấm START_DEMO.bat. Không upload GitHub. Key mã hóa Windows vẫn do Bridge cũ quản lý. Forward/Demo mới tiếp tục tạm khóa.

## Mở Backtest Research
1. Mở app. Chọn `02 · Backtest Research` trong thanh điều hướng bên trái.
2. Chọn thị trường, mã, khung 1H/4H, số ngày UTC, Gate, S và P. Khi đổi mã, bấm Chạy Backtest để đổi mã, chờ nến biểu đồ rồi bấm lại nếu cần. Cấu hình nâng cao mở panel gốc.
3. Bấm Chạy Backtest. Chỉ có kết quả nếu Data Quality đạt. Thiếu nến hoặc lỗi API: không hiển thị kết quả.
4. Gate tự có đối chứng từ backtest hiện hành (đơn vị R). Chọn P0–P6, S0–S7 hoặc Entry rồi bấm Chạy đối chứng để chạy danh mục riêng (USDT, DD %). Có thể xem từng kết quả đã hoàn thành; không xếp hạng tự động thành khuyến nghị.
5. Bấm một dòng/biểu đồ để xem KPI, LONG/SHORT của dòng đó. Đổi chỉ tiêu biểu đồ hoặc sắp xếp cột. Bộ lọc Có LONG/Có SHORT chỉ lọc phương án có hướng đó, không tính lại danh mục riêng từng hướng. Đường vốn trong Gate là danh mục đang áp dụng, không phải đường vốn của Gate được chọn.
6. Xuất bảng CSV hoặc mở Nhật ký lệnh & lọc chi tiết / Chi tiết Engine để dùng xuất CSV lệnh và các nghiên cứu cũ. Xuất ZIP kiểm chứng giữ nguyên.
7. Để so sánh 1H và 4H: chạy lần lượt với cùng phạm vi ngày UTC, cùng cấu hình, xuất hai CSV. Chưa có kho tự đồng bộ kết quả giữa các khung hoặc phiên bản.

Bản UI không tối ưu thuật toán 1H, không xác nhận lợi nhuận mới, không triển khai VPS. Không có dữ liệu mẫu trong app.
