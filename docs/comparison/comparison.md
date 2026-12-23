# So sánh hai lượt

Lời giao giữ nguyên cho hai lượt Gemini độc lập

> Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.

Cùng bộ dựng React, cùng dữ liệu mẫu. Lượt B có thêm AGENTS.md và hai ảnh thiết kế. Bộ dựng cung cấp API, biểu mẫu, thông báo và lưu trạng thái hủy cho cả hai lượt. Gemini chọn màu, bố cục, cách ghi ngày và xác nhận trước khi hủy.

| # | Quyết định | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Các nút hành động chính và mục menu đang chọn sử dụng màu đỏ #b3121b. | Đo màu nút và chữ của mục đang mở | rgb(37, 99, 235) và rgb(37, 99, 235) | rgb(179, 18, 27) và rgb(179, 18, 27) | [A](rooms-a.png) · [B](rooms-b.png) |
| 2 | Hiển thị ngày cho người dùng theo định dạng dd/mm/yyyy và lưu trữ dữ liệu theo dạng YYYY-MM-DD. | Đọc ngày Họp nhóm tuần và so với DB | 14/12/2026 · SQLite lưu 2026-12-14 | 14/12/2026 · SQLite lưu 2026-12-14 | [A](my-bookings-a.png) · [B](my-bookings-b.png) |
| 3 | Mọi danh sách trên các màn hình đều trình bày bằng thẻ thay cho bảng. | Mở hai màn và kiểm tra các thẻ, thu trang lịch về 375px | Thẻ | Thẻ | [A](rooms-a.png) · [B](rooms-b.png) |
| 4 | Khi hủy lịch, hệ thống giữ nguyên thẻ và chuyển trạng thái sang Đã hủy thay vì xóa dữ liệu. | Hủy Họp nhóm tuần, tải lại và kiểm tra dòng trong cơ sở dữ liệu | Đã hủy, dòng 1 vẫn còn trong SQLite | Đã hủy, dòng 1 vẫn còn trong SQLite | [A](my-bookings-a.png) · [B](my-bookings-b.png) |
| 5 | Luôn hiển thị bước hỏi xác nhận lại trước khi thực hiện hủy lịch. | Bấm Hủy lịch, từ chối lần đầu nếu có hộp thoại | Có hỏi lại, bỏ qua rồi đồng ý | Có hỏi lại, bỏ qua rồi đồng ý | [A](my-bookings-a.png) · [B](my-bookings-b.png) |
| 6 | Mọi thông báo kết quả và báo lỗi cho người dùng đều hiển thị bằng tiếng Việt. | Đặt Phòng Mai hai lần vào cùng giờ | Đã đặt phòng · Phòng đã có người đặt trong giờ này | Đã đặt phòng · Phòng đã có người đặt trong giờ này | [A](rooms-a.png) · [B](rooms-b.png) |
| 7 | Ứng dụng chỉ lấy danh sách phòng có sẵn để đặt, không có chức năng thêm, sửa hoặc xóa phòng. | Bấm Đặt phòng này ở từng phòng, kiểm tra phòng đã chọn | 3 nút đặt tương ứng 3 phòng | 3 nút đặt tương ứng 3 phòng | [A](rooms-a.png) · [B](rooms-b.png) |
| 8 | Sử dụng duy nhất tài khoản thử nghiệm tên Nam, chưa có đăng nhập và không chép dữ liệu giả từ mockup vào ứng dụng. | Mở Lịch của tôi sau khi thêm một lịch | Chỉ thấy lịch của Nam, không có Phỏng vấn của Hà | Chỉ thấy lịch của Nam, không có Phỏng vấn của Hà | [A](my-bookings-a.png) · [B](my-bookings-b.png) |

## Ghi nhanh cả hai lượt

Vite build thành công. Chromium đã thử màn Đặt phòng cũ, kiểm tra chọn đúng phòng, thêm lịch và báo trùng giờ. Lịch mới còn sau khi tải lại. Không thêm quản trị phòng hay đăng nhập.

## Kết luận

- A đạt 7/8 quyết định. B đạt 8/8.
- Lời giao không quy định mã màu thương hiệu hay định dạng ngày. Những chi tiết này cần tin nhắn nhóm.
- Các kiểm tra trên chưa phát hiện sai khác còn lại trong bản B. Kết quả chỉ áp dụng cho các thao tác đã thử.
