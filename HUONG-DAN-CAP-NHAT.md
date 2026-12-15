# V4.9.4 — Strategy Research Center

## Cập nhật
- Web Lite: giải nén, upload đúng nội dung gói vào GitHub, giữ cấu trúc `js/`, giữ data/ và .github/ đang có. Không upload Local Demo. Commit `MIN Trading Coin V4.9.4 Strategy Research Center`. Kiểm tra Actions, sau khi deploy nhấn Ctrl+F5.
- Local Demo: sao lưu, kiểm tra vị thế/SL trên Binance và dừng Bridge cũ an toàn; giải nén vào thư mục Local V4.9.3 (hoặc thư mục dự phòng), bấm START_DEMO.bat. Key mã hóa Windows vẫn do Bridge 4.9.1 quản lý. Forward/Demo mới vẫn tạm khóa.

## Sử dụng
1. Vào 02 · Backtest Research, chọn Futures, BTCUSDT, 1H, 1080 ngày. Chọn **Tự động so sánh phương pháp**. Bấm Chạy Backtest; nếu đổi mã cần chờ nến biểu đồ rồi bấm lại.
2. Data Quality phải đạt. Nếu thiếu nến, không chạy và không tạo kết quả. Sau khi chạy nền, bộ nghiên cứu lần lượt chạy 21 biến thể Futures (19 Spot): S0/P0; SHORT Flip thuận xu hướng, Continuation, Runner cũ; LONG-only, SHORT-only (Futures); S1–S7; P1–P6; S3/P4 và S7/P4. Dùng cùng nến, Hull, chi phí, vốn/risk hiện hành; các biến thể đều xuất phát từ S0/P0, không tự chọn phương án thắng hoặc thay đổi cấu hình nguồn. Các tổ hợp được định trước, không phải kết quả tối ưu ngoài mẫu độc lập.
3. Có tiến độ từng biến thể và nút Dừng. Chỉ tự lưu sau khi cả chuỗi hoàn thành; kết quả từng bước chưa hoàn thành không được xuất/xếp hạng tự động. Khi đổi cấu hình, phiên chạy cũ bị hủy. Chạy có thể lâu với nhiều nến.
4. Chọn một dòng để xem KPI và LONG/SHORT; đổi chỉ tiêu hoặc sắp xếp bảng. Dữ liệu thiếu hiện —. Chọn chế độ Một chiến lược đã chọn nếu chỉ muốn kiểm thử thủ công; mở Cài đặt chiến lược thủ công để chọn Gate/S/P. Gate là kiểm định; với Hull hiện tại không bảo đảm thay đổi danh mục. S2 là dùng 25% rủi ro cơ sở, không phải giảm 25%. Cấu hình nâng cao mở các điều khiển Engine hiện có ngay trong Backtest.
5. Kho kết quả lưu tối đa 40 lần chạy trong trình duyệt theo origin. Tự động lưu nhóm Auto hoàn thành; các nhóm khác dùng Lưu nhóm đang xem. Xuất JSON để sao lưu; nếu đầy, xuất rồi xóa bớt. Chưa hỗ trợ nhập JSON trở lại, đồng bộ đám mây hoặc nhập báo cáo phiên bản cũ. Không chứa API Key. Khi xóa dữ liệu trình duyệt, kho có thể mất.
6. Để so sánh 1H/4H: chạy lần lượt trong cùng ngày UTC và cùng cấu hình; chọn lần chạy trong Kho kết quả. Chỉ ghép những bản ghi cùng phiên bản, nhóm, mã, thị trường, ngày UTC và cấu hình nền (trừ đặc trưng khung thời gian), cùng thời lượng Train/Test. Không cộng các danh mục, không xếp hạng chéo nếu khác điều kiện. Chưa có nút chạy cả hai khung một lần.
7. Xuất bảng CSV có cấu hình nền và patch của nghiên cứu tự động; CSV từng lệnh và ZIP kiểm chứng vẫn nằm trong chi tiết Engine. Các báo cáo cũ không tự xuất hiện trong kho.

## Giới hạn
- Đây là bản cải thiện quy trình nghiên cứu, không sửa thuật toán Entry/Risk/Exit và không xác nhận chiến lược 1H đã có lời. Chưa có holdout độc lập sau chọn phương pháp, chưa đánh giá dữ liệu Binance thực tế, không mở lại Forward/Demo mới.
- Kiểm thử Node và Python trên môi trường phát triển; Chromium ngoại tuyến với worker/storage giả lập, không kiểm thử Binance/Windows trực tiếp. Bridge vẫn là 4.9.1.
