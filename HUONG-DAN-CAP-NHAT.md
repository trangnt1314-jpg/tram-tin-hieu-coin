# V4.8.7 – Hướng dẫn

## GitHub Pages
Giải nén Web Lite, upload đè toàn bộ file đúng đường dẫn vào repo hiện có. Giữ data/, .github/, và bản ZIP cũ; không cần xóa các file cũ. Ctrl+F5 sau deploy. Không xóa IndexedDB/localStorage.

## Backtest → Forward
1. Chạy Backtest hoàn chỉnh. Bấm **Lưu chiến lược Backtest & Forward**.
2. Hoặc chạy **Backtest danh mục P0–P6**, chọn phương án đã chạy ở danh sách rồi bấm **Lưu phương án đã chọn**.
3. Trong Forward Testing, chọn chiến lược đã lưu, kiểm tra mã, khung, P LONG/SHORT, vốn, thời gian mẫu. Bấm **Forward từ chiến lược đã lưu**. Phiên Futures BOTH dùng cùng tài khoản mô phỏng cho LONG/SHORT; lịch sử không trộn giữa các phiên.
4. Xem vị thế, lịch sử lệnh, audit và cấu hình; xuất CSV/JSON. Giữ các phiên cũ nếu muốn đối chứng. Forward chạy khi trình duyệt hoạt động, không đặt lệnh trên sàn.
5. Kiểm định trượt giá 4 kịch bản ở mục Profit First; bảng ghi rõ DD đóng và DD theo giá đóng nến. Chưa phải mark-price thực tế.

## Kết nối Binance Futures Demo – chỉ đọc
Dùng gói Validation (không upload lên GitHub). Cài Python 3.10+ và Node nếu muốn chạy test.
- Mở https://demo.binance.com/ và tạo HMAC API key riêng của tài khoản Demo Futures, quyền đọc. Không dùng key thật, không gửi key cho ChatGPT, không lưu vào repo.
- Giải nén Validation, mở PowerShell trong thư mục chứa index.html. Chạy `python demo/demo_bridge.py`. Nhập key và secret khi terminal yêu cầu (không hiển thị). Nếu dùng biến môi trường, chỉ thiết lập trên máy cá nhân.
- Mở http://127.0.0.1:8765/ bằng trình duyệt, vào Forward Testing → Kiểm tra kết nối Demo. Hiển thị số dư, khả dụng, PnL mở, vị thế của sàn. Ctrl+C để dừng.
- Registry trên GitHub Pages và localhost lưu riêng vì khác origin. Xuất registry JSON trên web và nhập vào bản local nếu cần; lịch sử Forward cũ không tự chuyển. Tài khoản paper độc lập với Demo, chưa gửi lệnh lên Demo hoặc đồng bộ vị thế.
- Dữ liệu market của app vẫn dùng nguồn public hiện hành; số dư Demo chỉ để đối chiếu. Không tự đổi vốn mô phỏng theo số dư sàn.

## Kiểm thử
`node --test tests/*.test.js` hoặc `node --test`; kiểm thử bridge: `cd demo` rồi `python -m unittest -v`. Không cần credentials cho test.
