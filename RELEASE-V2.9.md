# V2.9.0 – bản thử nghiệm
- Sửa so sánh preset: chạy lại đầy đủ Triple Gate với cùng tập ứng viên Auto OOS; không phải backtest độc lập từng preset. Giữ ngưỡng cũ để cô lập thay đổi.
- Bảng Direction Diagnostics: LONG/SHORT riêng theo preset, funnel tuần tự G1/G2/G3, lệnh được chọn, hiệu suất và lý do loại. Không ép cân bằng hướng.
- Auto grid ATR/RR riêng intraday và swing, giống nhau giữa hai hướng; bỏ cấu hình structure khỏi grid thử nghiệm V2.9 (manual vẫn giữ). Các giá trị chưa tối ưu thực nghiệm.
- CSS terminal dark, bảng và KPI gọn hơn, responsive; giữ Web Worker hiện có.
- Kiểm thử Node: 72 test; kiểm tra cú pháp JS inline. Chưa chạy browser hoặc backtest dữ liệu thị trường thật; chưa xác nhận cải thiện lợi nhuận. Chưa triển khai holdout riêng, version comparison lưu lịch sử, thay đổi Regime/Adaptive Exit hoặc tối ưu cache mới. Không thay đổi cơ chế giao dịch live.
- Deploy toàn bộ thư mục lên GitHub Pages; giữ js/, data/ và index.html. Chạy local: python3 -m http.server 8000. Test: node --test tests/*.test.js.
