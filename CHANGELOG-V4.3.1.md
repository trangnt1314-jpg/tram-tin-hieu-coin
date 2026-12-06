# V4.3.1 — Smart Data Center & Forward Testing Fix
- Crypto Binance USDT: chuẩn hóa mã, danh sách exchangeInfo, batch Top 50 hoặc toàn bộ, 15m/1h/4h/1d, mặc định 50.000 nến. Xác nhận trước khi tải hàng loạt.
- Daily sync kho đã có khi app mở; history tiếp tục dùng cache và bổ sung theo nhu cầu. Pause giữa các series; Stop kiểm tra giữa các page.
- Forward Test tự đề nghị chạy Fixed nếu kết quả chưa khớp; lưu chính xác options đã chạy thay vì dựng lại từ UI. Không tự chuyển Auto thành cấu hình đã tối ưu: dùng thông số hiển thị sau xác nhận.
- Hiển thị số ứng viên không qua Gate; chưa có phân loại nguyên nhân riêng.
- Chưa có BTC Impact Lab, vùng Entry dự kiến, quản lý dung lượng chi tiết, lưu snapshot Workbench qua reload, backend 24/7. Chưa kiểm thử trình duyệt/API thực tế.
- 84 unit test cũ đạt; kiểm tra cú pháp script.
