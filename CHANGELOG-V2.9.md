# V2.9 — Cost-aware Trend Runner
- Mặc định 100 USDT, phí 0.05% mỗi chiều, slippage 0, funding 0 (nhập mức giả định dương mỗi 8h nếu cần; chưa tích hợp lịch sử funding thực hoặc funding có dấu theo hướng).
- Dashboard tiền thực: mô phỏng lệnh qua Gate, 1x, risk 1% vốn hiện tại, giới hạn notional theo vốn, DD theo vốn đóng lệnh; không mô phỏng thanh lý hoặc DD intrabar. Gate paper giữ risk 0.5% riêng.
- Cost Gate 15/20/30% (mặc định 20%) so chi phí dự kiến tại entry với khoảng TP gộp; có thể tắt. Áp dụng khi chạy lại.
- Adaptive runner khóa lời theo R, trailing ATR, mở rộng TP theo nến đã đóng. SL/TP có hiệu lực từ nến kế tiếp; nếu chạm cả hai trong nến ưu tiên SL. Giữ giới hạn thời gian cũ 12–32 nến theo setup; chưa phải runner vô hạn.
- Auto thử 24 cấu hình SL/TP (ATR 1–3, cấu trúc + 0.25 ATR, RR 1/1.5/2/3), chọn trên train theo cơ chế walk-forward cũ. Không đảm bảo hiệu suất; chi phí tính toán có thể tăng.
- Giao diện dark navy, KPI USDT và bảng LONG/SHORT; giữ các chức năng cũ. Chưa có Post-SL/Post-TP recovery, chưa có biểu đồ equity USDT riêng; các biểu đồ R cũ vẫn giữ.
- Chạy `node --test tests/*.test.js` (72 test pass tại thời điểm đóng gói). Chưa chạy backtest thị trường thực hoặc kiểm thử trình duyệt.
- Deploy toàn bộ thư mục lên GitHub Pages như bản cũ; không chỉ thay index.html. Có thể chạy local bằng `python -m http.server 8000` rồi mở localhost:8000.
