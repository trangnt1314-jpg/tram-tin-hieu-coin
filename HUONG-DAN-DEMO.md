# V4.9.1 – Auto Connect & Session Recovery (Windows)

## File sử dụng
| File | Công dụng |
|---|---|
| START_DEMO.bat | Mở Bridge, đọc Key đã lưu, mở Chrome/trình duyệt mặc định; chỉ đọc/Preview. |
| START_DEMO_ORDERS.bat | Cho phép thực thi trên Binance Demo, cần xác nhận DEMO ONLY và Start/Resume trong UI. |
| STOP_DEMO.bat | Yêu cầu dừng mở lệnh mới qua Bridge local; không đóng vị thế hoặc giết tiến trình. |
| RESET_DEMO_KEY.bat | Nhập lại cặp Key khi hết hiệu lực/đổi Key. Chọn Y để lưu cặp đã xác thực. |
| FORGET_DEMO_KEY.bat | Xóa bản mã hóa lưu trên máy, không thu hồi Key tại Binance, không xóa journal. |
| ENABLE_STARTUP.bat | Tùy chọn tạo shortcut trong Startup của Windows (chỉ đọc/Preview sau khi đăng nhập). |
| DISABLE_STARTUP.bat | Bỏ shortcut Startup. |

## Lưu API
Dùng API Key HMAC dành riêng cho Binance USDⓈ-M Futures Demo. Không sử dụng API tiền thật. Nếu không còn Secret, phải tạo cặp Demo mới; kiểm tra các vị thế và SL/TP trước khi thu hồi Key đang dùng.

Nếu chọn Y sau khi xác thực thành công, thông tin được lưu dưới dạng DPAPI current-user tại `%LOCALAPPDATA%\TramTinHieuCoin\demo-credentials.dpapi`. Không lưu plaintext vào file, JS, GitHub hoặc biến môi trường. Chương trình vẫn cần Key/Secret trong bộ nhớ để ký API. DPAPI không bảo vệ khỏi mọi mã độc đang chạy dưới chính tài khoản Windows; không chia sẻ thư mục này hoặc máy đã đăng nhập. Chỉ bật autostart sau khi đã xác thực và lưu Key. Khi đổi máy/tài khoản Windows, cần nhập lại cặp Key.

## Khôi phục phiên
Bridge lưu checkpoint tại `%LOCALAPPDATA%\TramTinHieuCoin\demo490-journal.state.json` và giữ nguyên nhật ký `demo490-journal.jsonl`. Không xóa hai file này để sửa lỗi.

- Khởi động lại: **không tự gửi lệnh**, không replay tín hiệu đã qua. Kiểm tra vị thế và lệnh chờ Binance. Kiểm tra khóa chiến lược, nhật ký/checkpoint và API Key đã lưu.
- `READY_FLAT`: phiên lưu và tài khoản trống khớp; có thể nhấn **Tiếp tục phiên đã lưu**. Giữ vốn, cursor và DD trước đó; chỉ nhận tín hiệu mới.
- `READY_POSITION`: vị thế, giá khớp, số lượng, SL/TP và lệnh chờ đã đối chiếu khớp. Chỉ Resume nếu quyền thực thi bật riêng, không bỏ lỡ quá một nến quản lý. Nếu bị gián đoạn nhiều nến, kiểm tra và quản lý/đóng vị thế trên Binance; không tự replay. SL trên sàn cần xác minh trực tiếp.
- `PENDING`: chưa đối chiếu được (mạng lỗi, vị thế khác, đã đóng offline, SL không khớp). Không tự đặt/dời SL hoặc mở lệnh. Kiểm tra trực tiếp trên Binance.
- `BLOCKED`: checkpoint không nhất quán, thao tác chưa rõ kết quả, Key đổi hoặc lỗi lưu file. Không tự tiếp tục.
- Sau khi xác minh tài khoản không còn vị thế/lệnh chờ, có thể dùng **Lưu trữ phiên cũ (tài khoản trống)**. Checkpoint cũ được sao lưu, journal giữ nguyên. Phiên mới có vốn/DD riêng; không dùng để né giới hạn rủi ro.
- Nhật ký V4.9.0 được giữ nhưng không có checkpoint đầy đủ; không tự tiếp quản vị thế cũ. Nếu vị thế đóng khi Bridge offline, bản này chưa tự truy hồi khớp lệnh/funding đầy đủ; cần đối chiếu thủ công.

## Mất mạng / Dừng
Ứng dụng thử lại đọc tài khoản ở startup tối đa 3 lần với lỗi mạng tạm thời, và làm mới trạng thái Bridge mỗi 15 giây khi UI chạy. Không tự retry lệnh giao dịch. Nếu kết nối bị gián đoạn và phục hồi, app cố dừng mở lệnh mới và yêu cầu kiểm tra. Nếu không xác nhận được lệnh dừng, xem Binance trực tiếp. Không giả định SL đã được đặt hoặc vị thế đã đóng.

`STOP_DEMO.bat` chỉ dừng mở lệnh mới. Khi còn vị thế, giữ Bridge và trình duyệt chạy để quản lý phiên (nếu đã xác nhận trạng thái) hoặc quản lý trực tiếp trên Binance. Chỉ Ctrl+C/đóng PowerShell khi đã kiểm tra tài khoản trống và không còn lệnh chờ. Tắt máy/đóng trình duyệt sẽ ngừng Engine JS, không phải bot 24/7. Autostart chỉ khởi động Preview, không tự cấp quyền gửi lệnh.

## Giới hạn Pilot
Một chiến lược/một vị thế, 1x, rủi ro tối đa 1%, tài khoản Demo chuyên dụng và one-way. Giữ nguyên Hull, Sideway, Profit First, Backtest/Risk State của V4.9.0. Chưa bổ sung partial TP thực sự, đối chứng OOS mới, funding lịch sử hoặc parity toàn bộ Risk State giữa Demo và Backtest. Chưa thử thực thi Binance Demo trong phiên xây dựng này. Windows DPAPI thực tế và batch launch cần kiểm tra trên máy Windows; các unit test vault dùng mô phỏng. Không kết nối tiền thật.

## Lệnh thủ công nếu cần
```
python -u .\demo\demo_bridge.py --open-browser
python -u .\demo\demo_bridge.py --open-browser --enable-demo-orders
```
Chạy tests từ thư mục chứa index.html:
```
node --test tests/*.test.js
cd demo
python -m unittest discover -v
```
Không gửi API Key, Secret hoặc QR code khi báo lỗi.
