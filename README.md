# Trạm tín hiệu Coin V4.8.4 — Filter Intelligence Preview

Giữ ZIP V4.8.3 dự phòng. Cập nhật toàn bộ source, Ctrl+F5. Hồ sơ mới mặc định S0; hồ sơ đã lưu không tự thay đổi. Nếu đang chọn S6, chọn S0 để đối chứng. Sau Backtest, bấm Đối chứng nhanh S0/S6/S7 hoặc Kiểm định bộ lọc S0–S7; xuất ZIP kiểm chứng. Các chế độ nghiên cứu chưa được tự động chọn. Chi tiết và giới hạn: [CHANGELOG-V4.8.4.md](CHANGELOG-V4.8.4.md).

---

# Trạm tín hiệu Coin V4.8.3 — Sideway & Performance Preview

Cập nhật toàn bộ source, giữ ZIP V4.8.2 dự phòng. Ctrl+F5. S6 là chế độ mặc định chỉ cho hồ sơ crypto 4H mới; các hồ sơ đã lưu giữ nguyên. Chọn S6 thủ công nếu hồ sơ cũ đang ở S0. Data Center chọn mã, khung và số nến; cập nhật ngày cần bật chủ động. Backtest có chọn phạm vi 8.000–50.000 nến, tự chạy hoặc thủ công, dừng, tiến độ, và đối chứng nhanh S0/S6. Xem [CHANGELOG-V4.8.3.md](CHANGELOG-V4.8.3.md). Không đặt lệnh thật.

---

# Trạm tín hiệu Coin V4.8.2 — Research Preview

Cập nhật toàn bộ source vào repository hiện tại, giữ ZIP V4.8.1.1 dự phòng. Ctrl+F5 và xác nhận V4.8.2. Cấu hình Hull theo từng thị trường / khung thời gian, mặc định S0. Chạy đối chứng Sideway S0–S5 và đối chứng SHORT Flip / Continuation / Runner cũ trước khi xuất ZIP kiểm chứng. Không tự chọn cấu hình thắng. Chi tiết: [CHANGELOG-V4.8.2.md](CHANGELOG-V4.8.2.md).

Kiểm thử: `node --test tests/*.test.js`.

---

# Trạm tín hiệu Coin V4.8.0 — Research Preview

Cập nhật: xem [CHANGELOG-V4.8.0.md](CHANGELOG-V4.8.0.md). Giữ ZIP V4.6.7 để rollback. Thay toàn bộ source, giữ dữ liệu trình duyệt và sao lưu riêng trước khi thay đổi cấu hình. Không tự đặt lệnh. Risk State 6/12/18% dựa trên vốn đóng lệnh, chỉ là ngưỡng nghiên cứu. Backtest và Forward mới hỗ trợ phục hồi có điều kiện; paper LIVE chính chưa tự phục hồi khi PAUSED. Các chiến lược đã khóa từ bản cũ không tự chuyển đổi.

Kiểm thử: `node --test tests/*.test.js`.

---

# V2.8.0 — Intraday Strategy Lab

## Cập nhật
Giải nén toàn bộ ZIP vào repository GitHub Pages, giữ cấu hình bot/dữ liệu cá nhân riêng. Ghi đè index.html và toàn bộ js/ để worker và giao diện cùng phiên bản. Ctrl+F5, kiểm tra V2.8.0.

## Thay đổi
- Sửa lỗi nối Entry Engine: truyền smartIntraday đúng tên cho khung <=30m. Swing giữ nhánh Entry cũ. Entry LONG/SHORT có thể chọn Linh hoạt/Chặt riêng, hoặc theo preset. Đây là lựa chọn thủ công, chưa phải tối ưu tự động Entry độc lập.
- Strategy Lab theo chiến lược và hướng: kỹ thuật gốc / qua Regime / sau Auto / qua Gate. Mỗi dòng không chồng lệnh trong nhóm hướng/chiến lược; giữa các dòng có thể chồng lệnh, không cộng thành danh mục. Gross R và Net R dùng cùng mẫu số rủi ro ban đầu có dự phòng chi phí. Gross là kết quả giá của các lệnh đã mô phỏng, không phải chạy lại với phí bằng 0.
- Phí mỗi chiều tùy chỉnh (trống: mặc định thị trường); trượt giá mỗi chiều mặc định 0,05%; funding mặc định 0,01%/8h, chỉ là giả định debit không âm cho phái sinh tại 00/08/16 UTC, tính theo mốc đi qua và notional lúc vào. Trong nến thoát chưa biết thời điểm, dùng cuối nến (gap/pending dùng mở nến). Không truy vấn funding thực tế, không mô hình hóa khoản funding được nhận. Rủi ro/TP/dời SL vẫn dự phòng funding toàn thời gian giữ tối đa; số R lúc đóng có thể khác mục tiêu dự phòng. MFE/MAE dùng dự phòng.
- Cost/ATR tùy chọn (0 = tắt, mặc định). Dùng chi phí khứ hồi tại Entry và dự phòng funding chia ATR; lọc trước mô phỏng cấu hình. Khi bật, ngay cả các nhóm tham chiếu cũng bị lọc; so sánh bật/tắt bằng hai lần backtest. Bộ lọc áp dụng Scanner và kế hoạch LIVE; số lần loại tham chiếu được hiển thị ở chẩn đoán.
- Đối chứng Static/Adaptive trên cùng Entry/SL/TP tham chiếu, kể cả chưa có Auto hay Gate. Mẫu đối chứng chọn theo Static rồi mô phỏng Adaptive; cặp Adaptive có thể chồng lệnh, không phải đường vốn. Có đối chứng trên ứng viên Auto (cấu hình được chọn), riêng với đối chứng tham chiếu. CSV Strategy Lab và CSV từng lệnh có Gross/Net/cost.
- Gom nhóm lý do loại; giữ bảng xếp hạng Compact, Triple Gate, Auto, Adaptive Exit, WebSocket và giao diện tối. Không hạ ngưỡng Gate. Không đặt lệnh thật.

## Kiểm thử
`node --test tests/*.test.js`: 70/70 đạt. Smoke test engine với 5.000 nến tổng hợp 15m + 1H, 3 fold, 10 nhóm Strategy Lab, 142 lệnh tham chiếu, 78 ứng viên Auto, 26 lệnh qua Gate. Kết quả tổng hợp không phải thị trường thật. Kiểm thử toàn app Chromium bị giới hạn môi trường truy cập local; chưa xác nhận luồng GitHub Pages, kết nối sàn thật, hiệu quả dữ liệu thực hay hiệu năng 50.000 nến V2.8.0. 

## Cấu hình kiểm chứng khởi đầu
BTCUSDT Futures, 15m, 50.000 nến, Balanced, Entry linh hoạt, Auto, Adaptive, phí mặc định thị trường, trượt 0,05% mỗi chiều, funding 0,01%/8h, Cost/ATR tắt. Giữ cấu hình Gate đang dùng để đối chiếu; bấm Áp dụng. Chọn Strategy Lab mẫu Kỹ thuật gốc hoặc Qua Regime để xem Gross/Net trước Auto. Có thể xuất CSV. Không chọn chiến lược hay cấu hình dựa trên kết quả OOS rồi xem chính OOS đó như kiểm chứng độc lập. Cần giai đoạn holdout mới sau khi chọn.

---
## Lịch sử phiên bản trước

# V2.7.0 — Smart Intraday & Entry Diagnostics

## Cập nhật
Giải nén ZIP full source và ghi đè toàn bộ repo GitHub Pages, gồm `index.html` và `js/` (worker phải cùng phiên bản). Giữ dữ liệu, cấu hình bot riêng. Ctrl+F5, kiểm tra tiêu đề V2.7.0. Không có đặt lệnh thật.

## Thay đổi V2.7
- Intraday 5m/15m/30m ở Entry linh hoạt: dùng Supertrend (hoặc Trend Score nếu tắt), Bollinger, Stoch RSI, cấu trúc và nhịp tiếp diễn ngắn; giảm điều kiện trùng lặp. Entry chặt và Swing giữ công thức Entry trước đó. Khung xác nhận: 5m→30m, 15m→1h, 30m→1h, 1h→4h, 4h→1d. Chỉ dùng nến đã đóng cho xác nhận.
- Entry Location Score 0–100, gồm vị trí so với vùng giá, swing, khoảng cách BB, mức đuổi giá và khoảng trống tới biên gần đây. Tham gia xếp hạng Entry Intraday, không thêm ngưỡng Gate bắt buộc. Không phải xác suất thắng. Không phải mô hình hỗ trợ/kháng cự dự báo chính xác.
- Walk-forward theo khung: 5m 6000/1500; 15m & 30m 4000/1000; 1h & 4h 5000/1000; 1d 1000/200. Nếu lịch sử thiếu, cửa sổ train đầu tiên có thể ngắn hơn. Giữ mặc định yêu cầu 50000 nến, hiển thị số nến thực tải.
- Auto thử tối đa 18 cấu hình cho cả LONG và SHORT: SL 1/1.5 ATR hoặc swing đã xác nhận + đệm 0.25 ATR; RR 0.5/1.5/3; Standard/Fast (9 cấu hình khi Static). SL swing bị loại nếu anchor không hợp lệ hoặc khoảng SL ngoài 0.5–3 ATR. Cấu hình thủ công có SL swing. Giữ giới hạn thời gian giữ theo chiến lược V2.6.1, chưa ép đóng trong ngày.
- Khi train cục bộ thiếu mẫu, có thể chọn cấu hình từ train cùng chiến lược/cùng hướng qua các Regime; mẫu train được loại chồng lệnh và chỉ dùng giao dịch đóng trước fold. Không fallback nếu đã đủ mẫu cục bộ nhưng không đạt chất lượng. Gate 1 vẫn đòi bằng chứng OOS chính sách Auto và cấu hình đúng hướng, chiến lược, Regime; không trộn mẫu để cấp PASS.
- Bật/tắt riêng từng cặp LONG/SHORT và chiến lược trong Chỉnh Quality Gate / SL / TP, bấm Áp dụng; dùng chung cho biểu đồ, backtest, Scanner và đa khung. Chọn một cặp để chạy độc lập.
- Bảng Chẩn đoán 4 cấp: kỹ thuật gốc dùng SL/TP tham chiếu tĩnh; qua Regime dùng cùng tham chiếu; sau Auto trước Gate; qua Triple Gate. Tất cả cùng cửa sổ OOS và đệm cuối fold, một lệnh mở tại một thời điểm trong mỗi replay, nhưng khác lựa chọn cấu hình/thoát lệnh nên không phải phép tách nhân quả hoàn toàn. Bảng chi tiết chiến lược gốc có thể chồng lệnh giữa các nhóm Regime. Thống kê setup và lý do loại là lượt, không phải số giao dịch danh mục. Không dùng các lệnh đối chứng để cấp PASS LIVE. Nhóm-fold không có Auto là chẩn đoán, không phải tiêu chí lựa chọn dựa trên OOS.
- Giữ Triple Gate, ngưỡng preset, Adaptive Exit, realtime, bảng xếp hạng gọn 8 cột/10 dòng của V2.6.2.

## Kiểm chứng và giới hạn
Thông số Entry và cửa sổ là giả thuyết để kiểm chứng ngoài mẫu, không bảo đảm sinh lời. Tối ưu SL/TP độc lập theo hướng và Regime, chưa tự tối ưu toàn bộ trọng số/chỉ báo Entry theo hướng. Cần đối chiếu cùng giai đoạn OOS, cùng chi phí và dữ liệu thật; 15m/4h khác thời lượng lịch sử. Giữ chế độ mô phỏng. Không kết nối tài khoản giao dịch thật, không chạy 24/7, chưa kiểm thử sàn thật. Không phải danh mục đa mã đồng thời. Các mục phiên bản cũ dưới đây chỉ là lịch sử.

## V2.6.2 – Compact Strategy Ranking (UI hotfix)

- Bảng xếp hạng còn 8 cột, 10 nhóm/trang, lọc LONG/SHORT, mặc định ẩn nhóm không có mẫu ở bất kỳ lớp bằng chứng nào.
- Bấm tên chiến lược mở chi tiết, gồm cấu hình, mọi mẫu OOS, mẫu chính sách Auto, mẫu cấu hình, fold, stability và lý do Gate. Cột Gate chỉ là trạng thái Gate 1/DD lịch sử của nhóm; không phải xác nhận Triple Gate LIVE.
- Giữ nguyên thứ tự xếp hạng, dữ liệu, thuật toán giao dịch, các ngưỡng, CSV và các bảng backtest khác của V2.6.1. Không tích hợp thay đổi thuật toán V2.7 trong bản vá này.
- Trên điện thoại bảng cuộn ngang; phần chi tiết tự xuống dòng.

# V2.6.1 – Evidence & SHORT Breakout hotfix

Phát triển từ V2.6. Các mục sau thay thế những mô tả tương ứng của phiên bản cũ. Giải nén full source vào repo GitHub, giữ dữ liệu cá nhân và cấu hình bot. Kiểm tra tiêu đề V2.6.1, tải lại cứng Ctrl+F5. Không chỉ tải index.html vì backtest dùng Worker và các file JS.

## Sửa đổi
- Phân loại hòa vốn với |R| ≤ 1e-9; thống kê thắng/thua/hòa, win rate trên toàn bộ lệnh và win rate loại hòa vốn. CSV và bộ lọc dùng R đã chuẩn hóa. Sai số số thực không còn làm tăng giả số thắng/thua. Đối chiếu CSV BTCUSDT 4h của V2.5.1: 79 lệnh đạt Gate gồm 26 thắng, 41 thua, 12 hòa, tổng +10.70937R; 865 ứng viên gồm 283 thắng, 462 thua, 120 hòa, tổng -24.81693R. CSV cũ không được sửa.
- Auto dùng hai lớp kiểm chứng: (1) OOS của chính sách chọn cấu hình trên train trong từng fold, (2) OOS shadow của cấu hình đang xét. Các cấu hình cố định đã khai báo được mô phỏng độc lập trong vùng test, ngay cả khi không được chọn. Tại mỗi tín hiệu chỉ lấy kết quả đã đóng trước nến tín hiệu. Không cộng gộp hai tập mẫu, không trộn hướng/chiến lược/Regime khác. Cả hai phải đạt ngưỡng mẫu/PF/E theo preset; Gate 3 dùng DD lớn hơn của hai lớp. Không hạ ngưỡng. Có thể vẫn không đủ mẫu. Cấu hình thủ công giữ kiểm chứng trực tiếp như trước.
- Riêng SHORT Breakout: thử 3 mức R:R ròng 0.5/1.5/3, SL 1 hoặc 1.5 ATR, hoặc SL trên swing high đã xác nhận +0.25 ATR (khoảng cách phải từ 0.5 đến 3 ATR), với Standard/Fast Exit. 18 cấu hình Adaptive (9 Static); nhóm khác giữ lưới 12/6. Không ép chọn SHORT và không sửa ngưỡng Entry LONG/SHORT. Mục đích nghiên cứu dựa trên 22 ứng viên SHORT Breakout cũ (+7.75R), không xem đây là kết quả OOS độc lập của V2.6.1.
- Khi chạy Adaptive, bổ sung đối chứng Static cùng Entry, SL, TP ban đầu của các lệnh được chọn. Tính R chênh lệch, số lệnh tốt hơn/kém hơn, và xuất CSV kết quả paired. Các lệnh Static đối chứng có thể chồng thời gian nên không phải đường vốn danh mục; nút đối chứng cả chiến lược vẫn hoạt động. Bảng xếp hạng và nhật ký hiển thị N cấu hình, N chính sách Auto và N thực sự được chọn.
- Giữ 50.000 nến, train 10.000/test 2.000, Triple Gate, WebSocket, Adaptive Exit, Scanner và giao diện tối. Mặc định Balanced: 15 mẫu, PF ≥1.1, E dương; Conservative 30 mẫu, PF ≥1.3, E ≥0.05R. Không đổi ngưỡng.

## Kiểm thử và giới hạn
- 59 bài kiểm thử Node, gồm 5 bài mới về hòa vốn, shadow OOS và không nhìn trước, hai tầng bằng chứng, lưới cấu hình SHORT Breakout, walk-forward.
- Engine chạy 50.000 nến tổng hợp với 20 fold. Chromium kiểm tra giao diện với API/WS/Worker mô phỏng. Không phải kết quả giao dịch thị trường thật. Chưa kết nối sàn thực tế, chưa kiểm chứng lợi nhuận hay triển khai GitHub Pages.
- Chưa tối ưu toàn bộ ngưỡng Entry hoặc trọng số chỉ báo theo từng hướng; SL cấu trúc mới thử cho SHORT Breakout trong Auto. Kết quả CSV 4H cũ chỉ dùng để chẩn đoán/thiết kế, nên cần dữ liệu holdout chưa dùng để thiết kế để đánh giá hiệu quả mới. Không nên lựa chọn phiên bản chỉ dựa trên một lần backtest.

---

# V2.6 – Strategy Optimization Engine (kế thừa Hotfix V2.5.1)

**Các nội dung ở mục V2.6 này thay thế cấu hình cũ bên dưới.** Đây là full source độc lập; không cần thay thế V2.5.1 đang kiểm thử cho đến khi muốn chuyển phiên bản. Giữ dữ liệu cá nhân và cấu hình bot riêng.

## Mặc định và thuật toán

- 50.000 nến mục tiêu (vẫn chọn được 8.000–50.000). Walk-forward train tối đa 10.000 nến, test 2.000 nến; dữ liệu ngắn sẽ giảm giai đoạn train ban đầu. Không dùng kết quả lệnh chưa đóng trước fold train. Loại 32 nến cuối mỗi fold để tránh lệnh chưa kết thúc.
- Giữ nguyên Balanced / Conservative / Aggressive, Triple Gate, ngưỡng thống kê, Supertrend, Bollinger, Stoch RSI, WebSocket, bộ quét đa khung và giao diện Hotfix. Aggressive chỉ mô phỏng.
- Chọn setup theo Regime tại nến tín hiệu: pullback/continuation/momentum theo hướng bull/bear; Bollinger trong range/mixed; breakout theo hướng hoặc phá vùng range/mixed; structure reversal vẫn có thể là ứng viên đảo chiều. Volatile hoặc Regime không hợp lệ bị loại khỏi tập ứng viên mới. Gate 2 vẫn kiểm tra Market Score và các điều kiện thị trường sau đó.
- Thống kê và chọn SL/TP độc lập theo **hướng / chiến lược / Regime / cấu hình**. Mỗi nhóm chỉ dùng mẫu OOS tương ứng. Không lấy mẫu LONG hoặc Regime khác để bù thiếu mẫu. Do đó vẫn có thể thiếu mẫu. Chưa tự tối ưu ngưỡng Entry hoặc trọng số chỉ báo theo hướng; đây là bước tối ưu cấu hình risk/exit và định tuyến chiến lược.
- Auto: 2 SL (1/1.5 ATR) × 3 R:R ròng (0.75/1.5/3) × 2 exit profile (standard/fast), tối đa 12 cấu hình nếu Adaptive, 6 nếu Static. Chọn trên train theo điều kiện train cũ và điểm E*sqrt(N) trừ độ lệch chuẩn R (phạt phân tán, heuristic không phải khoảng tin cậy). Cấu hình được chọn giữ cố định trong fold OOS. Không tự điều chỉnh theo kết quả chính fold đó. Manual vẫn giữ các lựa chọn R:R từ 0.5 đến 5.
- Fast exit: khi chiến lược mất hiệu lực và Health dưới 55, có thể thoát ở giá mở nến tiếp theo; hòa vốn từ 0.35R, trailing từ 0.75R với khoảng 1.1 ATR. Standard giữ ngưỡng cũ. SL không được nới rộng; TP động vẫn chỉ có hiệu lực sau nến xác nhận. Thời gian giữ tối đa theo setup: Bollinger 12, Momentum 16, Pullback/Structure/Breakout 24, Continuation 32 nến. Không phải chế độ đóng bắt buộc trong ngày; khung lớn có thể giữ qua ngày.
- Bảng phân tích Intraday: số setup kỹ thuật, setup loại bởi Regime, số ngày OOS (thời lượng tính theo ngày), ngày có lệnh, lệnh/ngày, R/ngày, thời gian từ vào đến mở nến thoát, nguyên nhân thoát lỗ, LONG/SHORT riêng, bảng xếp hạng thêm Regime và Exit profile. Thời gian thoát trong nến không thể xác định chính xác từ OHLC. Thống kê OOS ứng viên có thể chồng lệnh. Bảng “Không Gate” của V2.6 là đối chứng trên cùng ứng viên đã qua định tuyến Regime và chọn cấu hình train; không phải mọi setup trước Regime. Bảng đối chứng Triple Gate vẫn giữ nguyên.
- Đánh giá lệnh trên từng mã/khung; không phải backtest danh mục đa mã. Position sizing paper cần nhập vốn; không kết nối tài khoản thật. Không tự đặt lệnh, không chạy nền 24/7. Không hạ Gate để ép sinh tín hiệu. 50.000 nến có thể tốn nhiều thời gian/API, sàn có thể trả ít hơn. Khung thời gian/chi phí/giá thực và lợi nhuận chưa xác minh trên sàn thật.

## Kiểm thử V2.6

- `node --test tests/*.test.js`: 54/54 đạt, gồm 5 bài mới kiểm tra nhóm Regime, lưới cấu hình, horizon, fast exit theo trình tự, fold và phân tích Intraday.
- Chạy engine với 50.000 nến tổng hợp, 20 fold (không có khung lớn trong bài bench); đây chỉ là kiểm tra kỹ thuật, không phải backtest thị trường.
- Chromium với API, WebSocket và Worker mô phỏng: nhận 50.000 nến, hiển thị 3 Gate, bảng đối chứng, bảng Intraday, 2 nút paper, điều hướng vốn. Chưa kiểm thử Worker thực trong trình duyệt với API thật hoặc triển khai GitHub Pages.
- Mọi thông số tối ưu là giả định nghiên cứu, không đảm bảo lợi nhuận tương lai. Cần so sánh V2.5.1 và V2.6 trên cùng mã/khung, cùng khoảng thời gian OOS và chi phí, kiểm chứng holdout chưa dùng để thiết kế.

---

## Lịch sử thay đổi các phiên bản trước

# V2.5.1 – Bản vá hiển thị Triple Gate và lệnh paper

- Ba Gate hiển thị riêng phía trên biểu đồ, ngay cả khi chưa có ứng viên; có nút tới cấu hình vốn và bảng đối chứng.
- Nút Theo dõi luôn có phản hồi khi thiếu vốn, thiếu tín hiệu hoặc đã có lệnh. Không bỏ qua bất kỳ Gate nào.
- Nút Ẩn nhật ký đã đóng chỉ ẩn lịch sử mã đang xem; vẫn giữ các kết quả để tính drawdown danh mục. Nếu không có lệnh đã đóng, hiện thông báo.
- Các URL JS/worker dùng phiên bản 2.5.1 để hạn chế cache cũ. Triển khai toàn bộ source vào đúng thư mục GitHub Pages (không chỉ index.html).
- Không thay đổi chiến lược, ngưỡng Gate hay thuật toán backtest. Vốn paper vẫn cần nhập lại khi tải trang.
- Kiểm thử: 49 test JavaScript đạt; Chromium với API/worker mô phỏng kiểm tra 3 Gate, bảng đối chứng, điều hướng vốn và phản hồi hai nút. Chưa kiểm thử giao dịch LIVE hoặc triển khai GitHub thực tế.

# Trạm tín hiệu — Intraday Engine V2.3 – Supertrend & Adaptive Trade Management

Full source kế thừa Dark Dashboard V1.2. Nền đen, WebSocket, Trend, Reversal, Entry, Risk, Backtest, biểu đồ tương tác, lịch sử cũ và quản trị vốn thủ công. Không tự đặt lệnh; bot Telegram vẫn tạm dừng.

## Chạy / cập nhật GitHub

Giải nén ZIP vào root repo, giữ `.github`, `js`, `tools`, `tests` và `index.html`. Sao lưu/giữ lại `data` và `bot/config.json` nếu đã tùy chỉnh, kiểm tra dữ liệu cá nhân trước khi public repo. GitHub Pages dùng nhánh main/root; không cần build. Chạy local bằng `python -m http.server 8000`, mở `http://localhost:8000` (không dùng file://). `python tools/bundle.py` là tùy chọn; nếu dùng bản bundle phải deploy cả thư mục dist vì Worker cần JS.

## Data và tín hiệu

Binance Spot (chỉ LONG/Mua), Binance Futures, Bybit TradFi/FX (phái sinh). Khung 5m, 15m, 30m, 1h, 4h, 1d tùy nguồn; xác nhận bằng khung kế tiếp, nến lớn đã đóng. Trọng số Trend đa khung 5/10/10/25/30/20%. WebSocket giá/nến; REST tải lịch sử, reconnect và dự phòng khi mất stream. CVD dựa trên taker volume thực; Bybit không dùng CVD trong Entry/backtest do không có lịch sử tương đương, nhưng Trend/Reversal hiển thị vẫn có thể dùng CVD realtime. Không dùng dữ liệu demo để phát tín hiệu. Cửa sổ engine 200 nến; tín hiệu xác nhận chỉ dùng nến đã đóng. Điểm trên nến đang chạy chỉ là preview.

### Sáu chiến lược độc lập

Mọi setup dùng nến đúng hướng, đóng ít nhất nửa biên độ theo hướng lệnh, thân không vượt 1.5 ATR; Trend có coverage tối thiểu 60%. Các ngưỡng đối xứng cho SHORT. Stoch RSI 14/14/3/3, BB 20/2 dùng chung công thức hiển thị. Vùng Stoch kích hoạt pullback và Bollinger sử dụng 25/75 để giảm độ khắt khe so với 20/80 (ngưỡng khởi tạo, không được tối ưu).

- Trend Pullback: Trend theo hướng >=25, khung lớn >=-10, không có cảnh báo đảo chiều mạnh ngược; hồi về BB giữa hoặc Kalman; Stoch RSI cắt theo hướng lệnh từ vùng thấp/cao.
- Bollinger Reversal: chạm biên dưới/trên trong 2 nến, đóng trong dải, Stoch RSI cắt từ vùng thấp/cao, Trend >=-30 và khung lớn >=-40 theo hướng lệnh.
- Momentum Entry: ROC(10) đổi dấu, Kalman đồng hướng, Stoch RSI đồng hướng và tăng/giảm tương ứng, CVD hoặc volume >=1.05 MA20. Trend >=10, khung lớn >=-15 và không có đảo chiều mạnh ngược.
- Structure Reversal: cảnh báo đảo chiều cùng hướng điểm >=35, coverage >=50%, phá swing đã xác nhận 2+2, phân kỳ RSI/CVD đủ điểm, Stoch RSI đồng thuận. Trend >=-25 và khung lớn >=-35.
- Breakout: phá vùng 3/5/10 nến (mặc định 5), volume >=1.15 MA20, Bollinger mở rộng, không vượt vùng quá 1.5 ATR, Trend >=25 và khung lớn >=0, không có đảo chiều mạnh ngược.

- Strong Trend Continuation: Trend >=40 theo hướng, khung kế tiếp >=10, ADX >=25 và DMI cùng hướng, Kalman và ROC cùng hướng (không cần ROC đổi dấu), cấu trúc hoặc Supertrend đồng hướng, Stoch RSI đồng thuận hoặc đang di chuyển theo hướng lệnh. Nhịp tiếp diễn: phá vùng 3 nến hoặc tiếp diễn sau nhịp hồi; giới hạn đuổi giá 1.5 ATR.

## Risk / Walk-forward

- R:R ròng 1:0.5 đến 1:5; thủ công SL 1.5 ATR, RR 0.75; mặc định Auto; chọn SL % nếu muốn. Auto thử 24 cấu hình: SL 1/1.5/2 ATR x RR 0.5/0.75/1/1.5/2/3/4/5. Chỉ SL/TP được tối ưu; số nến breakout do người dùng chọn. Thay đổi phải bấm áp dụng.
- Mặc định 20.000 nến (tùy chọn 8.000–50.000), lịch sử khung lớn đủ warmup. Walk-forward: cửa sổ train tối đa 3.000 nến, test 1.000 nến; bắt đầu tại 3.000 hoặc một nửa dữ liệu nếu ngắn hơn, tối thiểu 300. Auto chọn cấu hình trên các lệnh train đã đóng trước fold (>=15 lệnh, expectancy >0, PF >=1.1, DD <= ngưỡng đã cấu hình, mặc định 12R), xếp hạng E * sqrt(N); áp dụng cấu hình đó cho fold OOS kế tiếp. Không dùng kết quả fold để chọn tham số cho chính fold đó. Không mở ứng viên trong 20 nến cuối mỗi fold để đủ quan sát. Các chiến lược/config có mô phỏng độc lập và không chồng lệnh nội bộ, nhưng các ứng viên khác nhóm có thể trùng thời gian.
- Gate live: tối thiểu 30 giao dịch OOS cùng mã/khung/hướng/chiến lược/cấu hình SL-TP, kỳ vọng ròng >=0.05R, PF >=1.3, max drawdown <=12R, RR ròng >=0.5. Không còn win rate cố định. Auto chọn cấu hình từ cửa sổ train mới nhất rồi chỉ xét OOS đã được chọn đúng cấu hình ấy; thiếu mẫu thì WAIT. Khi nhiều ứng viên cùng hướng đạt Gate, ưu tiên expectancy và mẫu; xung đột hai hướng thì WAIT. Giá live phải còn hợp lệ (trade mới <=90s, 5 phút đầu nến tiếp theo hoặc ngắn hơn, lệch <=0.25 ATR so với giá tín hiệu và mở nến).
- Gate lịch sử chỉ xét các lệnh OOS cùng nhóm/cấu hình đã đóng trước ứng viên, không nhìn kết quả lệnh đang xét; mô phỏng danh mục một vị thế mỗi lần. Nếu đồng thời nhiều hướng đủ Gate thì bỏ qua. Lệnh được chọn hiển thị tam giác đặc; ứng viên OOS tam giác rỗng. Tổng lợi nhuận/curve/drawdown danh mục chỉ tính lệnh qua Gate lịch sử, không cộng chồng các ứng viên. Nhật ký xem mọi ứng viên hoặc lọc Gate, loại chiến lược, hướng, thắng/thua; bấm lệnh xem Entry/SL/TP/exit, giá khớp, kết quả, lý do và fold. Xuất CSV.
- Vào giả định tại mở nến sau; giữ tối đa 20 nến (không nhất thiết đóng trong ngày với khung lớn). SL đang có hiệu lực trước nếu chạm SL/TP cùng nến; SL gap theo giá mở bất lợi; không giả định khớp tốt hơn TP. Phí hai chiều giả định Spot 0.2%, Futures 0.1%, Bybit FX 0.06%, TradFi 0.12%; trượt giá 0.05% mỗi chiều; dự phòng funding 0.01%/8h tối đa thời gian giữ. Không mô phỏng sổ lệnh, tick/lot, liquidation, funding thật, khớp thực tế. Spot kiểm tra nến liên tục; nguồn có phiên đóng cửa có thể có gap. OOS và Gate không bảo đảm lợi nhuận, chưa có holdout hoàn toàn độc lập với quá trình thiết kế. Không ép ra tín hiệu khi thiếu mẫu.

## Kiểm thử và giới hạn

`node --test tests/*.test.js` với Node 18+; kiểm thử engine bằng dữ liệu giả lập, không phải hiệu quả thị trường. Chromium kiểm tra UI bằng REST/WebSocket và kết quả Worker mô phỏng; chưa xác minh live exchange, GitHub Pages thật, win rate hoặc lợi nhuận thực tế. Scanner quét theo yêu cầu tối đa 100 mã trong danh sách thanh khoản của thị trường đang chọn (nếu API danh sách lỗi, dùng danh sách dự phòng và ghi rõ). Không đặt lệnh. Các ngưỡng là giả định thiết kế cần kiểm chứng thêm.

## V2.1 – Coin Futures và Market Scanner

- Chọn Coin Futures (Binance USDT-M perpetual) cho LONG và SHORT; Coin Spot chỉ LONG. Khung 5m/15m/30m/1h/4h/1d, nút khung luôn hiện. Phiên bản V2.2 trên header.
- Tab Bộ lọc: chọn 10/25/50/100 mã, khung, hướng, chiến lược, trạng thái, win rate, PF, expectancy, RR và drawdown. Quét nến vừa đóng, tải số nến backtest đã cấu hình (mặc định 20.000) cho mã có ứng viên. Dùng cấu hình SL/TP đang áp dụng ở tab Biểu đồ. Bộ lọc hiển thị không thay đổi Quality Gate.
- Trạng thái LIVE lúc quét là ảnh chụp tại thời điểm kiểm tra, không phải xác nhận còn hiệu lực sau khi quét xong; bấm mã để kiểm tra lại trên biểu đồ. Mỗi mã quét tuần tự; có thể dừng. Không chạy nền 24/7. Nếu thiếu dữ liệu hoặc không đạt chuẩn, hiển thị WAIT khi chọn Tất cả mã.
- Scanner và Futures chưa được xác minh kết nối sàn thật; không đảm bảo có SHORT hay LONG ở bất kỳ thời điểm cụ thể nào.

## V2.2 – Dashboard, Quality Gate tùy chỉnh và chẩn đoán backtest

- Mặc định **20.000 nến**, Auto SL/TP bật (24 cấu hình), N OOS >=30 cùng hướng/chiến lược/cấu hình, PF >=1.3, expectancy >=0.05R và luôn dương, DD <=12R, R:R ròng >=1:0.5. Không cố định win rate.
- Trên Biểu đồ, mở “Chỉnh Quality Gate / SL / TP” và bấm Áp dụng & backtest lại. Cấu hình dùng chung cho biểu đồ, worker và scanner trong phiên mở app. Reload trả về mặc định. Các bộ lọc hiển thị của scanner có thể chặt hơn Gate, không thể biến lệnh không đạt Gate thành đạt.
- Dashboard 4 cột phía trên, 9 ô tín hiệu, Entry và Backtest nhanh, nút đến nhật ký/quét mã. Chi tiết chỉ báo có thể mở rộng, biểu đồ và nhật ký full width, giao diện tối responsive.
- Thống kê tách ứng viên OOS và lệnh qua Gate. Ứng viên có thể chồng lệnh; tổng R và DD ứng viên chỉ là mô tả, DD theo thứ tự đóng. Không phải hiệu suất danh mục. Auto chỉ có ứng viên OOS cho các nhóm/fold chọn được cấu hình trên train, không phải toàn bộ mọi setup kỹ thuật.
- Xếp hạng nhóm chiến lược/hướng: ưu tiên đạt Gate hiện tại rồi E*sqrt(N) của cấu hình hiện tại; hiện cả số ứng viên mọi cấu hình, số mẫu cùng cấu hình và số fold không chọn. Không dùng xếp hạng OOS để thay đổi lựa chọn train cho chính fold đó.
- Lý do loại từng lệnh (số mẫu, E, PF, DD, đang có lệnh, xung đột hoặc ưu tiên ứng viên khác) tại thời điểm phát sinh, tổng lượt lý do, thông tin prior N/E/PF/DD trong ticket và CSV. Nhóm không có cấu hình train đạt chuẩn báo riêng. Một lệnh có thể có nhiều lý do.
- Tải lịch sử theo trang, dùng lại cache trong phiên khi cùng cutoff và đủ số nến yêu cầu. Sàn/mã mới có thể cung cấp ít hơn số nến mục tiêu; app hiển thị số nến thực tế. Với crypto kiểm tra nến liên tục. 20.000 nến không đảm bảo đủ 30 lệnh cùng cấu hình. Quét nhiều mã/50.000 nến có thể tốn nhiều API và thời gian; không quét 24/7 khi tắt trình duyệt.
- Kiểm thử: `node --test tests/*.test.js` (31 bài), chạy engine Auto với 20.000 nến tổng hợp, kiểm thử giao diện Chromium với fetch/WebSocket/Worker mô phỏng (tải 20.000 nến, đổi Gate, nhật ký, scanner nhận cấu hình, responsive). Chưa kiểm thử API sàn thật, chưa xác nhận lợi nhuận/độ tin cậy thống kê trên dữ liệu thật. Bot Telegram vẫn tạm dừng.


## V2.3: Supertrend, đa khung và thoát lệnh thích ứng

- Supertrend ATR Wilder 10, hệ số 3, cài đặt độc lập trong `js/supertrend.js`, không phải mã BigBeluga. Mặc định tham gia Trend 25%, các trọng số còn lại Structure 20%, Regression 10%, Kalman 10%, ROC 10%, CVD 15%, DMI 10%. Có thể tắt để đối chứng, hoặc dùng chế độ RVOL thử nghiệm (giảm điểm Supertrend khi relative volume thấp; không phải SuperTrend Volume của BigBeluga). Không tích hợp Error-Adaptive Cloud. Đường trên chart có thể khác nhẹ ở đoạn khởi tạo do chiều dài warmup. Supertrend không bắt buộc cho mọi setup.
- Cơ hội đa khung trên mã hiện tại: tự tìm ứng viên trên nến đóng 5m/15m/30m/1h/4h/1d tùy nguồn. Khung đang xem dùng backtest chính; các khung khác kiểm chứng tuần tự khi có ứng viên. READY chỉ là ứng viên đạt Gate tại lúc kiểm tra, chưa phải giá khớp hợp lệ. Bấm khung để kiểm tra giá LIVE. Scanner có lựa chọn tất cả khung; quét theo yêu cầu, không tự quét toàn thị trường 24/7. Quét nhiều mã x nhiều khung có thể mất nhiều thời gian hoặc gặp giới hạn API, chọn ít mã hoặc một khung nếu cần.
- Adaptive Exit mặc định; chọn Static SL/TP để đối chứng. Auto vẫn chọn 24 cấu hình ATR/RR ban đầu trên train, Gate theo kết quả OOS của cùng chế độ thoát. Mọi lệnh vẫn có SL bảo vệ ban đầu; R là rủi ro ban đầu sau chi phí. Trade Health: hướng Trend 25%, tính hợp lệ của setup 25%, cấu trúc 20%, động lượng ROC/Kalman/Stoch 15%, cảnh báo đảo chiều 15%; chuẩn hóa khi thiếu thành phần. Không yêu cầu điều kiện kích hoạt entry lặp lại mỗi nến. Hai nến liên tiếp yếu (Health <40 hoặc setup mất hiệu lực), hoặc setup mất hiệu lực kèm Health <25, lên lịch thoát ở giá mở nến sau. Momentum exit nếu đã lãi >0.25R, Health <40, đảo chiều ngược >=60. Khi lãi >=0.5R, dời hòa vốn sau chi phí nếu hợp lệ. Từ 1R, trailing theo 1.5 ATR. Khi đạt >=75% TP, Health >=80, Trend theo hướng >=35 và Supertrend không ngược (nếu bật), tăng TP thêm 0.75R (tối đa 4 lần và 8R mục tiêu), khóa ít nhất 40% lợi nhuận hiện tại khi có thể. SL không được nới rộng. Điều kiện là ngưỡng khởi tạo chưa tối ưu.
- Trong backtest, xét SL/TP cũ trước, nếu chưa thoát thì mới tính quyết định bằng nến đóng, áp dụng cho nến sau. Không sửa TP sau khi đã chạm TP cũ. MFE/MAE xấp xỉ bảo thủ: nến thoát chỉ dùng giá mở và giá thoát, không giả định thứ tự cực trị nội nến. Nhật ký có SL/TP cuối, lý do thoát, MFE/MAE, lần thay đổi, CSV, đường SL/TP động và nút so sánh Static/Adaptive cùng lịch sử (mỗi chế độ tự chọn train, không chọn chế độ tốt nhất bằng OOS rồi gọi là kiểm chứng độc lập).
- Quản lý lệnh mô phỏng: bấm theo dõi kế hoạch đạt Gate trên biểu đồ; một lệnh mô phỏng đang mở mỗi mã/thị trường, lưu localStorage. Đánh giá bằng nến đã đóng, cảnh báo giá LIVE chạm vùng SL/TP, không xác nhận khớp thực tế. Nến vào lệnh dở không dùng OHLC trước thời điểm vào; mô phỏng SL/TP từ nến đầy đủ kế tiếp. Không phải bộ quản lý lệnh trên tài khoản sàn; không hoạt động khi tắt app, đổi mã/thị trường hoặc sang tab khác; mất nến có thể cần đối chiếu thủ công. Chưa lưu toàn bộ WATCH/READY/CANCEL thành lịch sử tự động; chỉ lưu lệnh mô phỏng được người dùng khởi tạo và các thay đổi, kết quả. Tín hiệu vẫn yêu cầu Gate, thời hạn và khoảng lệch giá vào; không bảo đảm có tín hiệu trong mọi xu hướng. Chưa có portfolio backtest gộp các khung; không cộng hiệu quả các khung để suy ra hiệu quả danh mục.
- Kiểm thử: `node --test tests/*.test.js` đạt 36/36, gồm Supertrend đối xứng/causal, early exit giá mở nến sau, SL bảo vệ, dời TP trước chạm, continuation. Kiểm thử Chromium dùng API/WebSocket/Worker giả lập (không xác minh tốc độ worker hay kết nối sàn thật); kiểm thử engine riêng bằng Node. Chưa kiểm chứng lợi nhuận hoặc kết nối thực tế, Telegram vẫn tạm dừng.

## V2.4 – Intraday Adaptive (mặc định Balanced)

- Giữ 20.000 nến (tùy chỉnh 8.000–50.000), Auto SL/TP, Adaptive Exit, Supertrend, 6 chiến lược và đa khung. Không cố định win rate; R:R ròng ban đầu tối thiểu 1:0.5. Không tự đặt lệnh.
- Preset Gate: Conservative (N>=30, PF>=1.3, E>=0.05R), Balanced mặc định (N>=15, PF>=1.1, E>0), Aggressive (N>=5, PF>1, E>0; chỉ mô phỏng, không phát LIVE xác nhận). DD<=12R mặc định cho cả ba. Có thể chỉnh ngưỡng và bấm Áp dụng. Auto vẫn cần train đủ mẫu: 15/8/5 lần lượt theo preset, expectancy dương, PF tối thiểu 1.1/1.1/1 và DD phù hợp. Gate lịch sử chỉ dùng OOS đã đóng trước tín hiệu, cùng hướng, chiến lược và cấu hình; không gộp bừa các cấu hình. Vì vậy vẫn có thể không có lệnh đạt Gate.
- Entry linh hoạt mặc định: giảm ngưỡng Trend Pullback/Continuation, nới xác nhận khung lớn có giới hạn, cho phép Stoch RSI giao cắt ở vùng rộng hơn, Momentum có thể tiếp diễn khi ROC tăng tốc và Stoch giao cắt, Breakout RVOL từ 1.05, Continuation ADX từ 20 và có thể dùng Supertrend thay Kalman để xác nhận ROC. Vẫn cần nến đóng, dữ liệu hợp lệ, điểm kích hoạt mới và chống đuổi giá. Khoảng lệch giá vào tối đa 0.5 ATR trong Entry linh hoạt (so với 0.25 ATR ở Entry chặt), dùng chung trong mô phỏng và LIVE. Có thể chọn Entry chặt như V2.3 riêng với preset Gate; Conservative tự chọn Entry chặt khi đổi preset.
- Quality Score 0–100: Trend/Supertrend 25%, Entry 20%, thống kê OOS trước tín hiệu 20%, khung xác nhận 15%, RR ban đầu 10%, số mẫu 10%. A+ >=85, A >=75, B >=65, C >=50, D thấp hơn. Là điểm xếp hạng heuristic, không phải xác suất thắng, không thay thế Gate. Hiển thị trên ứng viên hiện tại, mũi tên và bảng lệnh lịch sử, CSV, scanner. Scanner mặc định hiện mọi ứng viên kỹ thuật, có lọc điểm Quality, trạng thái Gate/LIVE riêng. Ứng viên chưa đạt Gate không phải lệnh xác nhận.
- So sánh bốn Gate (Conservative, Balanced, Aggressive, không Gate) trên **cùng tập ứng viên OOS đã được chọn bởi lần chạy walk-forward hiện tại**; giữ nguyên Entry, cấu hình SL/TP, train và exit để tách tác động của Gate. Mỗi replay chọn độc lập, không chồng lệnh, giữ kiểm tra xung đột hướng. Không Gate chỉ là đối chứng; không áp dụng cho LIVE. Chế độ này vẫn chịu giới hạn train tạo tập ứng viên, không phải backtest mọi setup thô. Bảng có N, LONG/SHORT, Win, tổng R, expectancy, PF, DD, số ứng viên thắng/thua bị loại và tổng R bị loại; phần bị loại có thể chồng lệnh, không phải P&L thực của danh mục. Muốn so sánh toàn bộ pipeline từng preset (kể cả train/Entry) phải đổi preset và chạy lại.
- Kiểm thử V2.4: 42/42 bài Node, gồm preset, replay causal, Quality Score, bộ lọc điểm, Entry linh hoạt, khóa LIVE Aggressive. Chromium mock kiểm tra mặc định 20.000 nến, đổi preset, bảng đối chứng, điểm Quality, chọn lệnh và scanner, responsive. Dữ liệu và kết quả Worker dùng trong kiểm thử UI là mô phỏng, không phải kết quả thị trường. Chưa xác minh API sàn thật và hiệu suất chiến lược thật. Các ngưỡng mới là giả định, không đảm bảo có tín hiệu hoặc có lợi nhuận. Cấu hình vẫn dùng trong phiên, reload trả về mặc định.

## V2.5 — Triple Gate Adaptive

- G1 Strategy Quality: số mẫu OOS, PF, expectancy dương, cùng hướng/chiến lược/cấu hình SL-TP. Dữ liệu lịch sử chỉ dùng lệnh đã đóng trước thời điểm xét. Stability = tỷ lệ fold có tổng R dương trong các fold có mẫu, chỉ để tham khảo.
- G2 Market Compatibility: phân loại bull/bear/range/mixed/volatile từ Trend, Supertrend, ADX và biến động; điểm 0–100 gồm Trend/ST 30%, cấu trúc 25%, tương thích 20%, khung cao hơn 15%, biến động 10%. Ngưỡng mặc định 60; biến động bất thường (range hiện tại hoặc range TB14 >3× TB60 trước) và hướng ngược regime đối với chiến lược tiếp diễn bị chặn. Đảo chiều được xét riêng. Ngưỡng chưa tối ưu.
- G3 Risk Control: kiểm tra SL/TP, RR ròng ≥0.5, DD nhóm, DD danh mục paper đã đóng, ngân sách rủi ro, trùng mã và khối lượng. LIVE còn yêu cầu điều kiện giá/nến/WebSocket cũ. Vào Biểu đồ > Risk & Backtest > Vốn & giới hạn danh mục mô phỏng, nhập vốn, bấm Áp dụng. Không nhập vốn thì G3 không đạt; không tự giả định vốn thực. Mặc định risk 0.5%/lệnh, tổng 3%, giá trị mỗi vị thế không vượt vốn 1x; dùng rủi ro ban đầu của vị thế paper đang mở. Các lệnh paper cũ chưa có riskMoney cần đóng/đối chiếu trước. Chưa truy xuất tài khoản sàn, bước khối lượng, min notional, margin, thanh lý, hoặc rủi ro từ lệnh ngoài app. Không đặt lệnh thật.
- Gate 1/2/3 cùng đạt mới có thể LIVE (Aggressive vẫn chỉ mô phỏng). Scanner hiển thị trạng thái tham chiếu của ba Gate, không bảo đảm tín hiệu còn hợp lệ sau khi quét. Bảng đa khung hiển thị 3/3 tham chiếu; mở khung để xác nhận LIVE. Paper chỉ được cập nhật khi mã đang xem có feed. Không có backend 24/7.
- Backtest: cùng ứng viên OOS, so sánh không Gate, G1, G1+G2, G1+G3 và G1+G2+G3. Bảng ngưỡng V2.4 giữ riêng để đối chứng. Replay mỗi mã/khung không chồng lệnh, giả định vốn paper 10.000 USDT, risk 0.5%, DD tính theo R đã thực hiện, dừng nhận lệnh khi DD chạm ngưỡng (không đảm bảo DD không thể vượt ngưỡng do lệnh cuối/gap). R là đơn vị chuẩn hóa, không phải backtest tài khoản ghép nhiều mã/khung hoặc lãi kép; chưa mô phỏng equity mark-to-market. Bảng LONG/SHORT theo Regime và cột Gate/lý do trong nhật ký/CSV. Không thay đổi thuật toán Entry hoặc tối ưu riêng trọng số từng hướng trong bản này; Auto SL/TP vẫn chọn riêng nhóm theo train.
- Cấu hình vốn và Market Score dùng trong phiên hiện tại; reload cần nhập lại. Dữ liệu paper lưu localStorage như V2.3; không xóa lịch sử nếu muốn giữ DD. Các chế độ Gate vẫn là thông số thử nghiệm, chưa xác nhận lợi nhuận hoặc kết nối API thật.
- Kiểm thử: `node --test tests/*.test.js` (49 bài), kiểm tra cú pháp JS và giao diện Chromium với REST/WebSocket/worker mô phỏng. Không phải xác nhận hiệu quả giao dịch thật.

## V4.3.0
See CHANGELOG-V4.3.md.

## V4.3.1
Xem [CHANGELOG-V4.3.1.md](CHANGELOG-V4.3.1.md).

## V4.4.0
See CHANGELOG-V4.4.md for implemented scope and limitations.


V4.5.3 Research Preview: see CHANGELOG-V4.5.3.md.

V4.5.8 Research Preview (partial roadmap): see CHANGELOG-V4.5.8.md.

## V4.8.1 Preview
In Hull settings choose Sideway mode S0–S4 (default S0, no filtering for baseline). Optional countertrend exit and structure trailing are research switches. Run Backtest, then select **So sánh Sideway S0–S4** for five policy replays plus two exit variations. Select **Xuất ZIP kiểm chứng** to download the complete worker inputs and results, not just the 1000 candles displayed on the chart. See CHANGELOG-V4.8.1.md for definitions and limitations. Do not treat retrospective winners as a validated live strategy.

## V4.8.1.1 – Export hotfix
Update the full source; confirm the version reads V4.8.1.1. Run Backtest, optionally run Sideway comparison, and click **Xuất ZIP kiểm chứng** next to the filtered CSV button. ZIP includes the complete Backtest snapshot and comparison when available. The status below the buttons reports errors or the number of candles/trades being downloaded. See CHANGELOG-V4.8.1.1.md. Trading engines are unchanged.
