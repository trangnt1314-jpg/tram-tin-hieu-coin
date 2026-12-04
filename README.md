# Trạm tín hiệu — Trend V1.1 Realtime + Reversal V1

Phiên bản bổ sung Module 2 – Reversal Engine V1 trên Trend Engine V1.1 Realtime. Có điểm xu hướng và tổng hợp đa khung; chưa có chiến lược vào lệnh, dự báo xác suất, backtest chiến lược hoặc cảnh báo tự động. Bot Telegram tạm dừng; workflow chỉ chạy thủ công và không làm gì ngoài thông báo trạng thái.

## Chạy local

```bash
python -m http.server 8000
```

Mở http://localhost:8000. Có thể dùng GitHub Pages từ nhánh main, thư mục root. Không cần build. Dùng `python tools/bundle.py` nếu cần bản HTML đơn (lịch sử vẫn cần file data/signals.json cạnh HTML).

## Nền hiện có

- Biểu đồ nến OHLC, thông tin khối lượng thô, phóng to/thu nhỏ, kéo và chọn nến.
- Coin Binance Spot, hợp đồng cổ phiếu Binance Futures, hợp đồng Bybit TradFi và Forex (không phải cổ phiếu cơ sở). Khung 15m, 1h, 4h, 1d tùy nguồn.
- WebSocket public nhận giá giao dịch và nến đa khung khi mở tab biểu đồ. REST tải lịch sử ban đầu, đồng bộ lại khi reconnect/phát hiện thiếu nến hoặc bấm làm mới; dự phòng mỗi 30 giây khi không có luồng nến mới. Không hiển thị dữ liệu mô phỏng khi mất mạng.
- Danh sách mã thị trường, xuất CSV, máy tính quản trị vốn thủ công với phí giả định, theo dõi lệnh thủ công trong localStorage. Không thực hiện giao dịch.
- `data/signals.json` và `data/state.json` giữ nguyên lịch sử cũ; không cập nhật trong bản này. Kiểm tra dữ liệu lịch sử trước khi công khai repo nếu không muốn chia sẻ.

## Trend Engine V1.1 Realtime

`js/trend.js` là module độc lập, dùng được trên trình duyệt và Node.js. Điểm xác nhận chỉ tính trên nến đã đóng, tối thiểu 60 nến hợp lệ; preview tính thêm nến đang chạy khi có luồng WebSocket mới. Điểm từ -100 đến +100; đây là điểm hướng xu hướng, không phải xác suất dự báo hoặc tỷ lệ thắng.

| Chỉ báo | Trọng số | Cách tính |
|---|---:|---|
| Market Structure | 25% | Pivot 2 nến mỗi bên, so sánh hai đỉnh/đáy xác nhận và phá vỡ |
| Linear Regression | 20% | Hồi quy log giá 30 nến, độ dốc chuẩn hóa theo biến động và R² |
| Kalman Filter | 15% | Bộ lọc trạng thái log giá/vận tốc, tối đa 100 nến |
| ROC | 15% | Thay đổi log giá 10 nến chuẩn hóa theo biến động |
| CVD | 15% | Tổng delta = 2 × taker buy volume − volume trên 20 nến, chia tổng volume |
| ADX/DMI | 10% | DMI Wilder 14, chênh lệch DI chuẩn hóa và điều chỉnh theo ADX |

CVD ở đây là delta tích lũy cửa sổ 20 nến, không phải CVD tích lũy toàn bộ lịch sử. Bybit thu thập giao dịch public theo từng khung, phân loại taker Buy/Sell, kiểm tra trùng ID và đối chiếu tổng volume với nến. CVD chỉ khả dụng khi đủ 20 nến có volume xác thực (preview có thể gồm nến đang chạy); bỏ nến bắt đầu trước khi đăng ký stream, không bịa dữ liệu lịch sử. Nếu mất kết nối thì bắt đầu lại bộ tích lũy; các nến đã xác thực vẫn giữ trong phiên nếu volume không đổi. Không có lưu CVD dài hạn qua lần tải lại trang. Chỉ báo thiếu dữ liệu hoặc bị tắt được loại khỏi mẫu số khi tổng hợp; hiển thị trọng số khả dụng. Ngưỡng: ≥60 tăng mạnh, ≥25 nghiêng tăng, ≤−60 giảm mạnh, ≤−25 nghiêng giảm, còn lại trung tính. Tổng hợp 15m/1h/4h/1d theo trọng số 10/30/40/20, cần tối thiểu 2 khung thực, loại dữ liệu mô phỏng/cũ. Có tùy chọn hiển thị đường hồi quy và Kalman; đường hồi quy là fit cửa sổ hiện tại, không phải tín hiệu lịch sử tại từng nến.

Kiểm thử: `node --test tests/*.test.js` (Node.js 18+). Dữ liệu giả lập kiểm tra hướng tăng/giảm/trung tính, CVD, nến chưa đóng, thiếu dữ liệu, bật/tắt và tổng hợp đa khung. Chưa xác thực hiệu quả dự báo trên thị trường, chưa kiểm thử API thật, đã kiểm thử giao diện Chromium với REST/WebSocket mô phỏng (live, preview, đổi khung, tắt chỉ báo, reconnect); chưa kiểm thử triển khai GitHub Pages thật. Các tham số là khởi tạo, cần backtest ngoài mẫu trước khi dùng giao dịch.

## Phát triển tiếp

`index.html` chứa giao diện, bộ lấy lịch sử (`load`, `klPath`, `klParse`), WebSocket trong `js/market-data.js`, bộ vẽ nến (`draw`), quản lý trạng thái (`S`) và tiện ích thủ công. `load` trả `{sym, tf, mk, C, demo}`; nến có `{t,o,h,l,c,v,ct,tb}` (tb chỉ có nếu nguồn hỗ trợ). Tiếp theo có thể bổ sung Reversal, Entry, Risk và Backtest. Bot vẫn tạm dừng.

## Cập nhật repo

Chép toàn bộ nội dung ZIP vào thư mục repo (gồm `.github`), thay thế file cũ. Xóa các file chỉ báo cũ nếu repo có thêm file ngoài bản ZIP gốc. Kiểm tra `git status` rồi commit và push. Nếu workflow cũ đang chạy, hủy nó trên GitHub Actions. Không cần cung cấp secret cho bản này.

## Realtime V1.1

- Binance Spot public combined streams (kline + aggTrade); Binance USD-M Futures dùng tuyến `/market/stream`; Bybit linear public kline + publicTrade, ping định kỳ. Không dùng API key.
- Giá giao dịch cập nhật theo stream trade; biểu đồ và điểm preview theo stream kline của sàn (tốc độ khác nhau theo nguồn, không phải tick nào cũng có nến mới). UI gom lần vẽ tối đa khoảng 4 lần/giây.
- Một kết nối cho mã hiện tại, các khung đăng ký cùng lúc. Đổi khung không mở kết nối mới; đổi mã/thị trường đóng kết nối cũ. Rời tab biểu đồ dừng feed.
- LIVE khi có nến WS mới trong 90 giây, trạng thái chờ nến/REST khi không có nến mới, RECONNECTING khi mất kết nối. Tự kết nối lại với backoff 1–30 giây, đồng bộ lịch sử, ghép theo thời gian mở nến, không cho nến đã đóng bị mở lại. REST không chạy định kỳ khi mọi luồng hoạt động tốt.
- Coin yêu cầu tối thiểu 60 nến liên tục; TradFi/Forex có khoảng nghỉ phiên, không tự tạo nến giả. Điểm xác nhận có thể lấy từ REST, điểm preview chỉ hiện khi có stream nến đang chạy mới.
- CVD Bybit cần tối đa khoảng 20 chu kỳ nến đầy đủ sau khi bắt đầu thu thập (có thể lâu hơn nếu thiếu dữ liệu), đặc biệt khung 1D cần khoảng 20 ngày. Chỉ báo chưa khả dụng được loại khỏi trọng số.
- Giới hạn: mạng/sàn/địa lý và hỗ trợ mã thực tế có thể ảnh hưởng đến kết nối; tab trình duyệt có thể bị hệ điều hành treo nền. Không có backend 24/7, Telegram vẫn tạm dừng; không thay đổi logic chiến lược. Lịch sử tín hiệu cũ giữ nguyên.

Tài liệu API: [Binance Spot](https://developers.binance.com/docs/binance-spot-api-docs/web-socket-streams), [Binance Futures](https://developers.binance.com/docs/derivatives/usds-margined-futures/websocket-market-streams/Connect), [Bybit Connect](https://bybit-exchange.github.io/docs/v5/ws/connect), [Bybit Kline](https://bybit-exchange.github.io/docs/v5/websocket/public/kline), [Bybit Trade](https://bybit-exchange.github.io/docs/v5/websocket/public/trade).

## Module 2 — Reversal Engine V1

`js/reversal.js` là module độc lập (browser/Node.js). Hai điểm bằng chứng đảo chiều tăng và giảm 0–100 được tính riêng, không cộng vào Trend Engine và không phải xác suất. Tối thiểu 60 nến hợp lệ. ATR tham chiếu là trung bình 14 true range trước nến đánh giá. Bối cảnh xu hướng trước đó: thay đổi giá đóng của 20 nến, bỏ 3 nến mới nhất, đạt ±2 ATR.

| Bằng chứng | Trọng số | Quy tắc khởi tạo |
|---|---:|---|
| Structure break | 30 | Pivot 2+2, phá bằng giá đóng trong 4 nến gần nhất; điểm 100 × clamp(0.65 + 0.35 × khoảng phá/ATR, 0, 1) |
| RSI divergence | 25 | RSI Wilder 14; giá tạo đáy thấp hơn/đỉnh cao hơn trong khi RSI ngược hướng; điểm chuẩn hóa theo ATR và 8 điểm RSI |
| Momentum shift | 20 | So thay đổi giá 6 nến trước với 3 nến mới, chuẩn hóa ATR; yêu cầu đổi hướng |
| Volume / wick rejection | 15 | Râu ≥40%, giá đóng thiên về đầu đối diện, volume so MA20 trước nến; chuẩn hóa kích thước nến theo ATR |
| CVD divergence | 10 | Giá tạo cực trị mới nhưng tổng delta taker giữa 2 pivot ngược hướng; chuẩn hóa theo volume và ATR, không dùng volume giả |

Pivot cần hai nến phía sau, không gắn tín hiệu ngược về thời điểm pivot. Phân kỳ chỉ xét 2 pivot mới nhất cách nhau 4–40 nến, pivot cuối tối đa 12 nến tuổi. Điểm mỗi hướng = tổng điểm × trọng số / tổng trọng số khả dụng theo hướng đó. Thiếu dữ liệu là null, không phải 0. Cảnh báo cần bối cảnh xu hướng ngược hướng đảo chiều, tối thiểu 50/100 trọng số khả dụng và ít nhất hai nhóm có điểm ≥25; tổng điểm ≥35 theo dõi, ≥60 cảnh báo mạnh. Không rõ xu hướng trước thì không phát cảnh báo. Đây là ngưỡng heuristic chưa tối ưu.

UI hiển thị điểm xác nhận trên nến đã đóng, preview nến đang chạy chỉ khi luồng WebSocket mới, điểm và trạng thái từng khung riêng (không trộn hai hướng hoặc các khung thành xác suất). Tắt/bật từng nhóm được lưu localStorage. CVD Bybit chỉ khả dụng nếu toàn bộ nến cần thiết giữa hai pivot có taker volume đã xác thực; không nhất thiết đủ chỉ sau 20 nến. Không bổ sung overlay, lệnh tự động hay Telegram. Module 1 và Market Data Engine giữ nguyên.

Kiểm thử phiên bản này: `node --test tests/*.test.js` (10 bài/nhóm pass), Chromium mô phỏng REST/WebSocket kiểm tra panel, preview, chuyển khung, bật/tắt và reconnect. Không kiểm thử sàn thật, GitHub Pages thật hay hiệu quả backtest ngoài mẫu; chưa đánh giá độ chính xác hoặc tỷ lệ thắng.
