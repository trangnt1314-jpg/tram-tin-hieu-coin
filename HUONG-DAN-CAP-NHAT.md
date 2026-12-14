# V4.9.2 – Data Integrity

## Cập nhật
- GitHub: chỉ giải nén và upload Web Lite, giữ js/ và các thư mục data/ .github/ hiện có. Commit rồi Ctrl+F5.
- Local: kiểm tra vị thế và SL/TP trực tiếp trên Binance, dừng mở lệnh mới và xử lý phiên cũ an toàn trước khi đóng Bridge. Sao lưu kho chiến lược, lịch sử và thư mục cũ. Giải nén Local Demo vào thư mục riêng hoặc ghi đè bản 4.9.1, không xóa dữ liệu. Bấm START_DEMO.bat (chỉ đọc), dùng địa chỉ 127.0.0.1:8765 cũ. DPAPI và Bridge giữ nguyên 4.9.1, giao diện 4.9.2.
- Không dùng START_DEMO_ORDERS.bat trong giai đoạn này. Forward cũ tạm dừng xử lý, không xóa lịch sử. Không dùng kết quả cũ làm căn cứ giao dịch Demo.

## Kiểm thử thực tế
1. Chọn BTCUSDT Futures, 1H, phạm vi 1080 ngày, cấu hình Hull/Sideway/Profit giống nhau giữa hai khung, cùng chi phí. Bấm Chạy lại backtest.
2. Data Quality phải báo ĐẠT 100% cho cả khung chính và khung cao hơn. Nếu không đạt, không có kết quả. Chụp cảnh báo nếu gặp lỗi; không thay đổi phạm vi chỉ để che thiếu dữ liệu.
3. Xuất CSV, chọn 4H với 1080 ngày cùng ngày UTC kết thúc, cùng cấu hình và xuất CSV. So sánh sau khi cả hai đạt.
4. Phạm vi chính 1080 ngày: 1H 25.920 + 240 warm-up = 26.160; 4H 6.480 + 240 = 6.720. HTF có warm-up riêng. 180 ngày đầu train; 10 fold test 90 ngày. Phạm vi không tính ngày UTC hiện tại. Đây là ngày cố định (không phải năm lịch chính xác).
5. 5m dài có thể vượt 200.000 nến và bị chặn; chọn phạm vi ngắn hơn nếu cần nghiên cứu riêng, ghi rõ không đối chiếu khác phạm vi.

Giới hạn: chưa chạy Binance lịch sử thật, chưa kiểm thử trình duyệt Windows. Chưa sửa toàn bộ Engine Risk/Entry/Exit hay xác nhận lợi nhuận. Thị trường không chạy 24/7 chưa hỗ trợ Backtest theo lịch trong bản này.
