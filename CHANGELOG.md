# CHANGELOG – Trạm tín hiệu Coin V4.8.6

## V4.8.6 – Profit First Research Preview
- P0 giữ nguyên Runner V4.8.5, mặc định không đổi. P1–P5 dùng cho Full Runner; P6 là TP cố định, đối chứng.
- P1 hòa vốn sau phí tại 0,5R; P2 thêm khóa 0,5R khi đạt 1R; P3 khóa 70% mức TP tham chiếu khi đóng nến đạt mục tiêu; P4 khóa theo các bậc R; P5 thêm trailing cấu trúc ở ngưỡng kích hoạt trailing. P1/P2/P4/P5 cũng khóa ít nhất 50% mục tiêu đã đạt trước khi mở rộng TP. Tất cả vẫn giữ trailing Runner nền; không nới SL. Không áp dụng P1–P5 cho profile range/counter hay fixed. P6 không quản lý động.
- Tính quyết định trên nến đóng, stop mới có hiệu lực từ nến tiếp theo. MFE trong nến chỉ để phân tích, không dùng để dời stop hồi tố; gap, phí funding, trượt giá có thể làm kết quả khác mức bảo vệ dự kiến.
- Cài đặt riêng LONG/SHORT theo thị trường / timeframe, lưu profile, Workbench và Forward Test mới khóa cùng options. Phiên Forward cũ giữ nguyên cấu hình; không di chuyển hay xóa lịch sử.
- Hai phép kiểm định P0–P6: mô phỏng độc lập trên cùng Entry Full Runner từ P0, và chạy lại danh mục không chồng vị thế với Risk State không đổi. Có dữ liệu LONG/SHORT, số lệnh đã lời rồi âm, dữ liệu fold trong ZIP. Xuất close_peak_R/profit_mode trong CSV, toàn bộ đối chứng trong JSON ZIP.
- Bảng đối chứng có nhãn mã/khung/cấu hình/cutoff, hủy worker đối chứng khi đổi job, không để phản hồi job cũ ghi đè bảng mới. Nhãn lệnh được chọn nghiên cứu khác với xác nhận OOS. Thêm độ nhạy khi trừ PnL 1–5 lệnh tốt nhất (không tính lại sizing).
- Phí chuẩn lưu dạng tổng hai chiều 0,001; costs() chia hai thành 0,0005 mỗi chiều (0,05%). Không thay đổi công thức phí.

### Replay BTCUSDT – dữ liệu verify V4.8.1.1 ngày 08/12/2026
S0; HMA55; vốn 100 USDT; risk 1%; 1x; 0,05% mỗi chiều; funding/slippage 0. Dữ liệu lịch sử đã được dùng để nghiên cứu, không phải holdout độc lập mới. DD theo vốn đã đóng, không phải mark-to-market.

| 4H (15.887 nến) | Lệnh | Vốn cuối | PF | DD % | SHORT USDT | Đóng nến >= 0,5R rồi lỗ / mẫu |
|---|---:|---:|---:|---:|---:|---:|
| P0 | 253 | 132.99 | 1.32 | 10.46 | -10.63 | 33/115 |
| P1 | 296 | 167.58 | 1.48 | 9.70 | 7.82 | 0/131 |
| P2 | 307 | 173.07 | 1.50 | 9.67 | 12.48 | 0/139 |
| P3 | 275 | 142.44 | 1.33 | 10.31 | -5.03 | 31/121 |
| P4 | 330 | 181.50 | 1.51 | 9.82 | 18.23 | 0/149 |
| P5 | 340 | 169.58 | 1.44 | 10.32 | 12.92 | 0/153 |
| P6 | 302 | 107.53 | 1.07 | 12.63 | -4.53 | 26/121 |

| 1H (50.000 nến) | Lệnh | Vốn cuối | PF | DD % |
|---|---:|---:|---:|---:|
| P0 | 441 | 87.05 | 0.86 | 18.18 |
| P1 | 481 | 85.24 | 0.85 | 18.08 |
| P2 | 506 | 88.06 | 0.89 | 18.11 |
| P4 | 821 | 84.33 | 0.88 | 18.01 |

Đối chứng cùng Entry (lệnh độc lập, có thể chồng):

| PP | 1H (1905 cặp) Net R | 4H (379 cặp) Net R |
|---|---:|---:|
| P0 | -87.53 | 86.47 |
| P1 | -114.50 | 106.07 |
| P2 | -126.70 | 103.51 |
| P3 | -103.94 | 82.07 |
| P4 | -120.69 | 83.62 |
| P5 | -120.44 | 78.41 |
| P6 | -147.49 | -5.45 |

### Kiểm thử và giới hạn
166/166 Node test đạt (10 test mới, cập nhật kỳ vọng phiên bản export trong test cũ), kiểm tra cú pháp JS và inline JS. Kiểm thử Forward/Backtest cùng đường nến P1; chưa xác minh parity toàn bộ pipeline, trình duyệt GitHub Pages hoặc Forward thời gian thực. Backtest kết thúc fold, Forward không có đóng cưỡng bức theo fold. Các chế độ P3/P5/P6 ở 1H mới được kiểm định cùng Entry, chưa chạy danh mục 1H riêng. Không tự động chọn P4 hay P2 làm mặc định. Chưa kiểm định Coin khác, không chạy 24/7 khi máy tắt. Lịch sử các bản trước lưu trong ZIP gốc V4.8.5.
