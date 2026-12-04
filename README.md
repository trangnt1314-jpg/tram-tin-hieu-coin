# Trạm tín hiệu — Trend + Reversal + Entry + Risk & Backtest V1

**Bản mới nhất:** giữ nguyên WebSocket và các module 1–3; Entry V1.1 dùng Quality Gate bắt buộc. Chạy `python -m http.server 8000` ở thư mục gốc hoặc deploy GitHub Pages từ root. Giữ nguyên thư mục `js/` (Web Worker cần các file JS). Không mở HTML qua file://. Bot Telegram vẫn tạm dừng. Không tự đặt lệnh.

## Quality Gate (Module 4–5)

- Lấy tối đa 8.000 nến đã đóng của mã/khung đang xem bằng phân trang REST, thêm lịch sử khung lớn hơn đủ warmup 200 nến. Không dùng dữ liệu demo. WebSocket vẫn là nguồn realtime. Worker chạy backtest nền của trình duyệt, tính lại khi có nến đóng mới/đổi mã, khung, cấu hình; làm mới thủ công để thử lại nếu lỗi API.
- Cố định cửa sổ 200 nến cho cả live lẫn backtest; điểm Trend/Reversal hiển thị riêng có thể khác vì dùng cửa sổ riêng. Bybit không dùng CVD trong Entry/Backtest vì không có lịch sử taker volume tương đương; bảng Trend/Reversal vẫn có thể dùng CVD realtime. Không thay đổi trọng số của các engine gốc.
- Backtest đánh giá 40% cuối lịch sử theo quy tắc cố định, 60% đầu làm lịch sử/warmup, không fit hoặc tối ưu tham số. Không phải tập test độc lập hoàn toàn với các quyết định thiết kế trước đó. Dùng nến đóng và khung lớn đã đóng vào thời điểm quyết định, không nhìn trước. Khớp giả định tại mở nến kế tiếp, bỏ nếu nến kế tiếp không liên tục hoặc giá lệch quá 0.25 ATR. Một vị thế giả lập mỗi lần, giữ tối đa 20 nến. Chạm SL và TP cùng nến: giả định SL trước; SL gap khớp giá mở bất lợi, TP không được hưởng giá tốt hơn. Không đưa các giao dịch chưa đủ thời gian quan sát vào thống kê. Crypto Spot từ chối lịch sử thiếu nến; nguồn khác có thể có phiên đóng cửa hoặc khoảng trống dữ liệu không phân biệt được.
- SL cách entry 1.5 ATR; TP tính sao cho reward/risk ròng 0.75. Chi phí: phí hai chiều theo cấu hình thị trường (Spot 0.2%, Binance Futures 0.1%, Bybit FX 0.06%, TradFi 0.12% tổng xấp xỉ); trượt giá giả định 0.05% mỗi chiều, dự phòng funding 0.01% mỗi 8h theo tối đa 20 nến (không phải funding thực tế và không phản ánh đầy đủ gap phiên). Không mô phỏng thanh khoản, tick/lot size, liquidation, khớp thực tế.
- Chấm riêng cùng mã, khung, hướng LONG/SHORT và kiểu continuation/reversal. Gate: ≥30 lệnh đóng, win rate ≥70% (R ròng >0), mean net R >0, PF ≥1.3, RR ròng tối thiểu 0.5. Không nới điều kiện hoặc tối ưu RR để ép thắng. Hiển thị drawdown R, điểm vào/SL/TP/thoát của tối đa 100 lệnh gần nhất và marker trong phạm vi chart. Thống kê là của các ứng viên chiến lược gốc, **chưa phải** backtest riêng của chiến lược adaptive Quality Gate; chưa xác thực khả năng dự báo ngoài mẫu tiến về phía trước. Không coi win rate lịch sử là xác suất lệnh kế tiếp.
- Chỉ xác nhận LONG/SHORT khi ứng viên nến đóng vượt gate, có WebSocket live, giá trade mới, trong 5 phút đầu nến kế tiếp và không lệch quá 0.25 ATR so với giá mở và giá đóng tín hiệu. Giá Entry là giá tham chiếu động, không phải lệnh thực. Preview chỉ hiện ứng viên. Không đạt/thiếu lịch sử/lỗi API: WAIT. Ngưỡng cao có thể khiến rất ít hoặc không có tín hiệu.
- Kiểm thử `node --test tests/*.test.js`: 20 bài/nhóm đạt với dữ liệu giả lập; cú pháp JS đạt. Chromium bị chặn mở máy chủ local, chưa kiểm thử UI tích hợp thành công hoặc kết nối sàn thật. Chưa đo win rate thực tế. Chưa có scanner toàn thị trường và chưa tự giao dịch. Không có bảo đảm lợi nhuận.

## Tài liệu phiên bản trước (lịch sử)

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

## Module 3 — Entry Engine V1

`js/entry.js` kết hợp kết quả của Trend và Reversal tại cùng thời điểm nến, không sửa hai engine cũ. Entry là quy tắc thử nghiệm, không phải xác suất hoặc lệnh tự động. Tín hiệu chỉ cho mã/khung đang xem. Binance Spot (`coin`) chỉ cho LONG/Mua; các nguồn phái sinh khác có thể hiển thị SHORT nhưng không xác minh quyền giao dịch tài khoản. Không dùng API key.

- Tiếp diễn: điểm Trend theo hướng ≥40 và khung lớn kế tiếp ≥25; ở khung cao nhất yêu cầu Trend ≥60. Không có cảnh báo đảo chiều ngược hướng mức watch/strong. Trend cần độ phủ ≥60/100; điểm đảo chiều ngược hướng cần độ phủ ≥50/100.
- Đảo chiều: cảnh báo Reversal cùng hướng mức strong, điểm ≥60, độ phủ ≥50; Trend hiện tại không ngược hướng quá 15 điểm, khung lớn kế tiếp không ngược quá 25 điểm; không có cảnh báo ngược hướng và đủ độ phủ.
- Kích hoạt: đóng vượt đỉnh/đáy 10 nến trước (không bao gồm nến tín hiệu); thân đúng chiều, vị trí đóng ≥65% về phía cực trị theo chiều; volume ≥1.2 lần trung bình 20 nến trước; khoảng vượt vùng phá ≤1.5 ATR (trung bình 14 true range trước nến đánh giá). Thiếu volume thì không kích hoạt. Có bối cảnh nhưng chưa đủ điều kiện: THEO DÕI; không có bối cảnh: CHỜ.
- Dùng Trend nến đóng của khung lớn kế tiếp cho cả preview và xác nhận. Dữ liệu nến đã đóng ở khung đánh giá và khung lớn phải mới trong tối đa một chu kỳ khung; khung cao nhất không yêu cầu khung lớn hơn. Các phiên nghỉ có thể khiến panel chờ dữ liệu. Kiểm tra liên tục nến coin theo cơ chế hiện hữu.
- Preview chỉ xuất hiện khi nến đang chạy có WebSocket mới; volume hiện tại chưa hoàn tất và không ngoại suy. Confirmed dùng nến đã đóng; giá tham chiếu là giá đóng, không giả định khớp lệnh. Panel không lưu lịch sử tín hiệu, không tính SL/TP, không tự đặt lệnh, không gửi Telegram. Module 4 (Risk) và Module 5 (Backtest) chưa triển khai.
- Ngưỡng khởi tạo do tác giả lựa chọn, chưa backtest hoặc hiệu chỉnh. Không có cam kết hiệu quả giao dịch.

Kiểm thử: `node --test tests/*.test.js` (15/15 bài/nhóm đạt); Chromium headless với REST/WebSocket mô phỏng, kiểm tra panel Entry, preview, chuyển khung, bật/tắt chỉ báo và reconnect. Chưa thử kết nối sàn thật hoặc triển khai GitHub Pages thật. Chạy `python tools/bundle.py` nếu muốn tạo bản HTML gộp; khi dùng GitHub Pages thông thường giữ nguyên thư mục js. Giữ riêng data/ và bot/config.json của repository nếu đã có dữ liệu riêng.

## Dark Dashboard V1.1 — giao diện và lựa chọn SL/TP

- Giao diện tối toàn bộ app; biểu đồ nến toàn chiều rộng, các bảng phân tích dưới biểu đồ theo lưới thích ứng 3/2/1 cột. Dải tín hiệu phía trên gồm trạng thái, giá mua/bán tham chiếu, SL, TP, R:R ròng và win rate kiểm chứng của nhóm ứng viên.
- Bollinger Bands SMA20 ± 2 độ lệch chuẩn tổng thể, Stoch RSI Wilder 14 / cửa sổ 14 / SMA %K 3 / SMA %D 3 (0–100) chỉ dùng để hiển thị; trường hợp RSI không đổi, Stoch RSI lấy 50 trung tính. Có nút bật/tắt riêng, không tham gia chấm điểm hoặc Quality Gate. Chỉ báo vẽ có thể thay đổi theo nến đang chạy.
- Buy/Sell lịch sử kiểu nhãn màu trên nến là điểm vào mô phỏng của chiến lược ứng viên, chưa lọc Gate theo walk-forward. Điểm thoát ghi TP/SL/Time; bảng lịch sử có giá vào, SL, TP, giá thoát, R. Chỉ vẽ các giao dịch nằm trong vùng nến đang xem. Khi có tín hiệu hiện tại đạt Gate, vẽ các đường Buy/Sell, SL và TP kèm giá; WAIT không hiển thị kế hoạch. Không phải giao dịch thật.
- SL chọn theo hệ số ATR hoặc phần trăm giá vào (0.1–10), mặc định 1.5 ATR; TP theo tỷ lệ R:R ròng mục tiêu 1:0.5, 0.75, 1, 1.5, 2, 3, mặc định 0.75. Công thức TP tính đến chi phí giả định như bản Risk V1. Cấu hình áp dụng cho cả kế hoạch hiện tại và backtest lịch sử; bấm Áp dụng để hủy kết quả cũ và kiểm chứng lại, không sử dụng kết quả cũ cho tham số mới. Cấu hình giữ trong phiên hiện tại. Máy tính vốn vẫn cho nhập giá tuyệt đối thủ công (không phải tín hiệu xác nhận), hoặc sao chép kế hoạch đạt Gate.
- Giữ nguyên ngưỡng chất lượng: ≥30 lệnh cùng nhóm, win ≥70%, PF ≥1.3, kỳ vọng dương, R:R ròng ≥0.5. Không tự tối ưu tham số hoặc bảo đảm tỷ lệ thắng. Việc thử nhiều cấu hình trên cùng holdout có thể gây overfit; cần kiểm chứng độc lập trước khi dùng thật. Giữ nguyên Trend/Reversal/Entry/Market Data và WebSocket; bot vẫn tạm dừng.
- Kiểm thử: `node --test tests/*.test.js` 23/23 bài và nhóm đạt, kiểm tra công thức BB/Stoch RSI và SL/TP hai hướng. Chromium kiểm tra giao diện, nút bật/tắt, chuyển cấu hình backtest, WAIT và responsive với REST/WebSocket/Worker giả lập. Chưa kiểm thử Worker tích hợp qua máy chủ thật, đường Entry/SL/TP của tín hiệu thực tế, kết nối sàn thật, triển khai GitHub Pages hay hiệu quả chiến lược. Xem file README phần Risk & Backtest và phần này cho hành vi mới nhất.
- Cập nhật GitHub: chép đè full source (gồm js/chart-indicators.js), giữ riêng data/ và bot/config.json nếu đã thay đổi. Không cần thư mục dist khi triển khai từ thư mục gốc.

## Dark Dashboard V1.2 — Backtest chi tiết
- Đối chiếu kiểu hiển thị với bản gốc: tam giác xanh dưới nến / đỏ trên nến; vòng tròn khi chọn; đường giá vào, SL, TP và chấm thoát. Nhãn số lệnh thay cho điểm đồng thuận cũ vì chiến lược mới không dùng điểm đó.
- Nhật ký full-width toàn bộ lệnh ứng viên đã đóng trong holdout, lọc hướng/chiến lược/kết quả, xuất CSV. Chọn dòng hoặc mũi tên để xem lệnh và lý do, kể cả ngoài phạm vi nến live; nút Về biểu đồ realtime. Không thay thế nguồn live hoặc thay đổi Quality Gate. Khi backtest được làm mới, lựa chọn lịch sử được reset để tránh dữ liệu cũ.
- Bổ sung giá khớp sau trượt giá, chi phí mỗi đơn vị gồm phí/trượt giá/dự phòng funding, lãi lỗ ròng mỗi đơn vị, tỷ suất ròng trên giá khớp (không đòn bẩy), số nến giữ và các điều kiện Entry. Thời gian thoát là thời điểm mở nến chứa lần thoát, không phải thời điểm khớp chính xác. Đồ thị R tích lũy không lãi kép. Không giả định những lệnh lịch sử đã đạt Gate; chưa walk-forward riêng cho Gate.
- Kiểm thử: `node --test tests/*.test.js`. Giao diện Chromium dùng API/Worker mô phỏng; không kiểm thử kết nối sàn thật hay kết quả backtest thị trường thực tế. Deploy thư mục gốc ZIP lên GitHub Pages, bảo toàn cấu hình riêng và dữ liệu cá nhân.
