# Trạm tín hiệu — bản nền sạch

Phiên bản chuẩn bị cho bộ chỉ báo mới. Không có chỉ báo kỹ thuật, engine chấm điểm, dự báo, sinh tín hiệu, backtest chiến lược hoặc cảnh báo tự động. Bot Telegram tạm dừng; workflow chỉ chạy thủ công và không làm gì ngoài thông báo trạng thái.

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

## Phát triển tiếp

`index.html` chứa giao diện, bộ lấy dữ liệu (`load`, `klPath`, `klParse`), bộ vẽ nến (`draw`), quản lý trạng thái (`S`) và tiện ích thủ công. `load` trả `{sym, tf, mk, C, demo}`, trong đó mỗi nến có `{t,o,h,l,c,v,ct}` (thời gian epoch ms, giá và khối lượng). Không dùng nến chưa đóng hoặc dữ liệu mô phỏng để phát tín hiệu thực. Có thể tách module chỉ báo, chiến lược, backtest và bot mới khỏi giao diện ở bước sau. Chỉ bật lại workflow khi có chiến lược đã kiểm thử.

## Cập nhật repo

Chép toàn bộ nội dung ZIP vào thư mục repo (gồm `.github`), thay thế file cũ. Xóa các file chỉ báo cũ nếu repo có thêm file ngoài bản ZIP gốc. Kiểm tra `git status` rồi commit và push. Nếu workflow cũ đang chạy, hủy nó trên GitHub Actions. Không cần cung cấp secret cho bản này.
