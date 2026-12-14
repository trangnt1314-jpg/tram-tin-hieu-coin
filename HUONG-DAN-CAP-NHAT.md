# Trạm tín hiệu Coin V4.9.1 – Cập nhật trực tiếp

Không cần cài V4.9.0 trước. Bản V4.9.1 chứa toàn bộ web V4.9.0 và các nâng cấp kết nối/khôi phục phiên.

## Dùng trên Windows (Binance Demo)
1. Kiểm tra trực tiếp trên Binance Demo xem còn vị thế và lệnh chờ không. Nếu có, quản lý và xác minh SL/TP trước khi dừng Bridge cũ. Không tự tiếp quản vị thế của phiên V4.9.0 hoặc phương pháp khác.
2. Xuất kho chiến lược và lịch sử Forward/Demo cũ để dự phòng. Đóng Bridge cũ bằng Ctrl+C khi đã an toàn.
3. Giải nén **V4.9.1-local-demo.zip** vào thư mục đang dùng, ví dụ `C:\Users\yunat\Downloads\tram-tin-hieu-coin-v4.8.7-validation`, chọn ghi đè. Giữ `data/` nếu có. Hoặc giải nén vào một thư mục mới cố định. Không giải nén các hotfix 4.8.7.x đè lên bản này.
4. Bấm đúp `START_DEMO.bat`. Copy API Key bằng nút Copy trên Binance Demo, quay lại cửa sổ chương trình nhấn Enter; tương tự Secret. Khi có `ACCOUNT READ: OK`, chọn **Y** để mã hóa và lưu thông tin bằng Windows DPAPI. Xóa clipboard/clipboard history sau đó. App sẽ mở trình duyệt ở `http://127.0.0.1:8765/`.
5. Những lần sau bấm `START_DEMO.bat` là đủ nếu Key đã lưu và còn hiệu lực. Đây là chế độ chỉ đọc/Preview, không đặt lệnh.
6. Vào Forward Testing → Demo; kiểm tra kết nối và số dư. Kiểm tra nhãn V4.9.1.
7. Muốn thử thực thi bằng tiền ảo, dừng Bridge khi đã an toàn rồi bấm `START_DEMO_ORDERS.bat`, nhập `DEMO ONLY` để cấp quyền riêng cho phiên này. Chọn chiến lược đã lưu hoặc bấm Tiếp tục phiên đã lưu sau khi đối chiếu. Không tự mở lệnh khi khởi động.

## Cập nhật GitHub Pages (tùy chọn)
Giải nén **V4.9.1-web-lite.zip**, upload đè nội dung vào repository hiện tại (giữ cấu trúc `js/`, giữ `data/`, `.github/`). Không upload gói Local Demo/Validation hay thông tin API. Commit rồi Ctrl+F5. GitHub Pages không chạy Python Bridge.

Giữ đúng địa chỉ local `http://127.0.0.1:8765/` để sử dụng IndexedDB/localStorage cũ; không chuyển sang `localhost` hoặc đổi cổng nếu muốn giữ cùng dữ liệu trình duyệt. Dữ liệu GitHub Pages và local là hai origin khác nhau: xuất/nhập kho chiến lược nếu cần.

Chi tiết: `HUONG-DAN-DEMO.md`. Bản Pilot; chưa kiểm định DPAPI thật trên Windows hoặc thực thi lệnh mới bằng tài khoản Binance Demo.
