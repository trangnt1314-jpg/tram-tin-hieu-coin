# Trạm tín hiệu — Trend Engine V1

Phiên bản bổ sung Trend Engine V1 trên bản nền sạch. Có điểm xu hướng và tổng hợp đa khung; chưa có chiến lược vào lệnh, dự báo xác suất, backtest chiến lược hoặc cảnh báo tự động. Bot Telegram tạm dừng; workflow chỉ chạy thủ công và không làm gì ngoài thông báo trạng thái.

## Chạy local

```bash
python -m http.server 8000
```

Mở http://localhost:8000. Có thể dùng GitHub Pages từ nhánh main, thư mục root. Không cần build. Dùng `python tools/bundle.py` nếu cần bản HTML đơn (lịch sử vẫn cần file data/signals.json cạnh HTML).

## Nền hiện có

- Biểu đồ nến OHLC, thông tin khối lượng thô, phóng to/thu nhỏ, kéo và chọn nến.
- Coin Binance Spot, hợp đồng cổ phiếu Binance Futures, hợp đồng Bybit TradFi và Forex (không phải cổ phiếu cơ sở). Khung 15m, 1h, 4h, 1d tùy nguồn.
- Dữ liệu REST cập nhật 15 giây khi mở tab biểu đồ, không còn WebSocket. Khi lỗi mạng, Coin có thể hiện dữ liệu mô phỏng được đánh dấu rõ; không xuất CSV từ dữ liệu mô phỏng.
- Danh sách mã thị trường, xuất CSV, máy tính quản trị vốn thủ công với phí giả định, theo dõi lệnh thủ công trong localStorage. Không thực hiện giao dịch.
- `data/signals.json` và `data/state.json` giữ nguyên lịch sử cũ; không cập nhật trong bản này. Kiểm tra dữ liệu lịch sử trước khi công khai repo nếu không muốn chia sẻ.

## Trend Engine V1

`js/trend.js` là module độc lập, dùng được trên trình duyệt và Node.js. Chỉ tính trên nến đã đóng, tối thiểu 60 nến hợp lệ. Điểm từ -100 đến +100; đây là điểm hướng xu hướng, không phải xác suất dự báo hoặc tỷ lệ thắng.

| Chỉ báo | Trọng số | Cách tính |
|---|---:|---|
| Market Structure | 25% | Pivot 2 nến mỗi bên, so sánh hai đỉnh/đáy xác nhận và phá vỡ |
| Linear Regression | 20% | Hồi quy log giá 30 nến, độ dốc chuẩn hóa theo biến động và R² |
| Kalman Filter | 15% | Bộ lọc trạng thái log giá/vận tốc, tối đa 100 nến |
| ROC | 15% | Thay đổi log giá 10 nến chuẩn hóa theo biến động |
| CVD | 15% | Tổng delta = 2 × taker buy volume − volume trên 20 nến, chia tổng volume |
| ADX/DMI | 10% | DMI Wilder 14, chênh lệch DI chuẩn hóa và điều chỉnh theo ADX |

CVD ở đây là delta tích lũy cửa sổ 20 nến, không phải CVD tích lũy toàn bộ lịch sử. Nguồn Bybit thiếu taker buy volume nên không tính. Chỉ báo thiếu dữ liệu hoặc bị tắt được loại khỏi mẫu số khi tổng hợp; hiển thị trọng số khả dụng. Ngưỡng: ≥60 tăng mạnh, ≥25 nghiêng tăng, ≤−60 giảm mạnh, ≤−25 nghiêng giảm, còn lại trung tính. Tổng hợp 15m/1h/4h/1d theo trọng số 10/30/40/20, cần tối thiểu 2 khung thực, loại dữ liệu mô phỏng/cũ. Có tùy chọn hiển thị đường hồi quy và Kalman; đường hồi quy là fit cửa sổ hiện tại, không phải tín hiệu lịch sử tại từng nến.

Kiểm thử: `node --test tests/trend.test.js` (Node.js 18+). Dữ liệu giả lập kiểm tra hướng tăng/giảm/trung tính, CVD, nến chưa đóng, thiếu dữ liệu, bật/tắt và tổng hợp đa khung. Chưa xác thực hiệu quả dự báo trên thị trường, chưa kiểm thử API thật, chưa hoàn tất kiểm thử trình duyệt. Các tham số là khởi tạo, cần backtest ngoài mẫu trước khi dùng giao dịch.

## Phát triển tiếp

`index.html` chứa giao diện, bộ lấy dữ liệu (`load`, `klPath`, `klParse`), bộ vẽ nến (`draw`), quản lý trạng thái (`S`) và tiện ích thủ công. `load` trả `{sym, tf, mk, C, demo}`; nến có `{t,o,h,l,c,v,ct,tb}` (tb chỉ có nếu nguồn hỗ trợ). Tiếp theo có thể bổ sung Reversal, Entry, Risk và Backtest. Bot vẫn tạm dừng.

## Cập nhật repo

Chép toàn bộ nội dung ZIP vào thư mục repo (gồm `.github`), thay thế file cũ. Xóa các file chỉ báo cũ nếu repo có thêm file ngoài bản ZIP gốc. Kiểm tra `git status` rồi commit và push. Nếu workflow cũ đang chạy, hủy nó trên GitHub Actions. Không cần cung cấp secret cho bản này.
