# V4.8.5 – WEB LITE (gói cập nhật GitHub Pages)

Gói cập nhật cho repository hiện có. Không thay đổi mã nguồn giao dịch so với V4.8.5 Preview.

## Cập nhật
1. Sao lưu repo hoặc giữ ZIP full source.
2. Giải nén. Trên GitHub, mở nhánh đang triển khai Pages, Add file > Upload files. Kéo các mục đã giải nén vào đúng thư mục gốc, giữ nguyên thư mục js/. Không tải nguyên ZIP lên.
3. Commit changes, chờ Pages triển khai xong rồi Ctrl+F5. Kiểm tra tiêu đề V4.8.5.
4. Không xóa dữ liệu trình duyệt, không xóa repository, không xóa thư mục data/, bot/, .github/ hiện có. Gói này không ghi đè chúng.

## Phạm vi
- index.html và toàn bộ 20 file JavaScript, kể cả worker, giữ nguyên từng byte.
- Giữ changelog phiên bản hiện tại và hướng dẫn này.
- Không đóng gói các changelog cũ, tests/, tools/, bot/, .github/, README cũ và data/.
- Khu vực Kết quả thật (lịch sử tín hiệu cũ) đọc data/signals.json từ repo hiện có; không thay thế file đó bằng bản cũ trong ZIP. Nếu cài trên repo hoàn toàn mới, lấy data/signals.json từ ZIP full source (hoặc từ bản sao lưu phù hợp).
- Forward Test dùng localStorage và kho nến dùng IndexedDB; gói cập nhật không xóa các kho này. Cần dùng cùng địa chỉ web và hồ sơ trình duyệt. Nên xuất JSON nhật ký Forward để sao lưu trước khi cập nhật.
- Đây là gói triển khai, không chứa bộ test hoặc công cụ nghiên cứu offline; sử dụng ZIP full source để chạy kiểm thử. Forward vẫn cần trình duyệt hoạt động, không phải dịch vụ 24/7.
