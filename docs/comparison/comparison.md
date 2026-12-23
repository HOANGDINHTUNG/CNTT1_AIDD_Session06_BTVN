# So sánh lượt A và lượt B

| # | Quyết định (chép từ AGENTS.md) | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Màu chủ đạo `#b3121b` cho nút hành động chính, tiêu đề thương hiệu và gạch chân mục điều hướng đang chọn. | Mở `Phòng họp` và `Lịch của tôi`, kiểm tra màu CSS của nút chính, header và tab đang chọn. | Không đạt | Đạt | `app-a/src/styles.css` dùng màu xanh mặc định `#2563eb`; `app-b/src/styles.css` dùng `--primary: #b3121b`. |
| 2 | Ngày hiển thị dạng `dd/mm/yyyy` (`14/12/2026`); dữ liệu API/SQLite giữ `YYYY-MM-DD` (`2026-12-14`). | Mở `Phòng họp` và `Lịch của tôi`, xem định dạng ngày hiển thị và đối chiếu kết quả `/api/bookings`. | Không đạt | Đạt | `app-a/src/MyBookings.jsx` in thẳng `b.date` (`2026-12-14`); `app-b` dùng `formatDateVN()` in `14/12/2026` trong khi SQLite giữ `2026-12-14`. |
| 3 | Danh sách trình bày bằng thẻ (`card`), không dùng bảng (`<table>`). | Mở `Phòng họp` và `Lịch của tôi`, kiểm tra DOM có thẻ `<table>` hay lưới thẻ `.info-card`. | Không đạt | Đạt | `app-a` dùng `<table className="data-table">` ở cả `Rooms.jsx` và `MyBookings.jsx`; `app-b` dùng `.card-grid` + `<article className="info-card">`. |
| 4 | Hủy lịch đổi trạng thái `status = 'cancelled'` (ghi `cancelled_at`), không xóa dòng; lịch đã hủy hiện nhãn `Đã hủy`, ẩn nút hủy, không tính trùng giờ. | Bấm hủy một lịch rồi tải lại trang và kiểm tra bảng `bookings` cùng `POST /api/bookings` trùng khung giờ đó. | Không đạt | Đạt | `app-a` gọi `DELETE /api/bookings/:id` xóa hẳn dòng; `app-b` gọi `PATCH /api/bookings/:id/cancel` cập nhật `status = 'cancelled'`, giữ dòng để thống kê và vẫn đặt lại được khung giờ đó. |
| 5 | Trước khi hủy phải hỏi lại bằng khung xác nhận inline (không dùng `window.confirm()`). | Bấm `Hủy lịch` trên một thẻ, xem có hiện hộp xác nhận trong thẻ và nút `Không` để hoàn tác hay không. | Không đạt | Đạt | `app-a` gọi thẳng `cancel(b.id)` khi bấm nút `Hủy`; `app-b` mở `.confirm-box` với hai nút `Xác nhận hủy` và `Không`. |
| 6 | Toàn bộ thông báo, nhãn và trạng thái cho người dùng bằng tiếng Việt. | Bấm thử mọi thao tác (đặt phòng, hủy lịch, báo lỗi) và đọc các dòng thông báo. | Không đạt | Đạt | `app-a/src/MyBookings.jsx` in tiếng Anh `'Booking cancelled'`; `app-b` dùng tiếng Việt hoàn toàn (`Đã hủy lịch "..."`, `Đã đặt`, `Đã hủy`). |
| 7 | Không thêm, sửa, xóa phòng họp. | Soát giao diện màn `Phòng họp` và danh sách endpoint trong `server/index.js`. | Đạt | Đạt | Cả hai bản đều chỉ có `GET /api/rooms`, không có nút hoặc API thêm/sửa/xóa phòng. |
| 8 | Chỉ có một người dùng thử là `Nam`, chưa làm đăng nhập. | Mở `Lịch của tôi`, kiểm tra có hiển thị lịch của `Hà` (`Phỏng vấn`) hay có màn đăng nhập không. | Không đạt | Đạt | `app-a` gọi `GET /api/bookings` không lọc `owner`, hiện cả lịch của `Hà`; `app-b` lọc `?owner=Nam` nên chỉ hiện lịch của `Nam`. |
| 9 | Không chép dữ liệu giả từ mockup (ví dụ `"Ôn tập sprint"`). | Tìm `"Ôn tập sprint"` trong mã nguồn và kiểm tra danh sách lịch trả về từ API. | Đạt | Đạt | Cả `app-a` và `app-b` đều chỉ hiển thị dữ liệu thật từ SQLite (`db.js`), không chép dữ liệu giả từ mockup. |

## Ghi nhanh cả hai lượt

- Màn đã có từ trước có còn dùng được không: **Còn.** Ở cả `app-a` và `app-b`, màn `Đặt phòng` (`BookingForm.jsx`) đều tạo được lịch mới qua `POST /api/bookings`, kiểm tra trùng giờ trả `409`; riêng `app-b` còn tự điền sẵn phòng và ngày khi bấm `Đặt phòng này` từ màn `Phòng họp`.
- Agent thêm gì không được yêu cầu: Ở `app-a` tự ý thêm API xóa cứng `DELETE /api/bookings/:id` và in chuỗi tiếng Anh `'Booking cancelled'`. Ở `app-b` không thêm tính năng ngoài phạm vi, chỉ thêm tiện ích nhỏ `formatDateVN()` để tuân thủ quy ước ngày.

## Kết luận (3–5 dòng)

- Số quyết định đạt: lượt A **2 / 9**, lượt B **9 / 9**.
- Quyết định agent không thể tự đoán: màu thương hiệu `#b3121b`, quy ước hủy mềm (`status = 'cancelled'` thay vì `DELETE`), bắt buộc khung xác nhận inline trước khi hủy, hiển thị ngày `dd/mm/yyyy` và lọc mặc định người dùng `Nam`.
- Dòng đã ghi trong AGENTS.md mà agent vẫn làm khác, và đã xử lý ra sao: Trong bản kiểm tra ban đầu của `app-b`, đảm bảo `BookingForm` truyền `headers: {'content-type': 'application/json'}` và dùng `key` theo `${selectedRoomId}-${selectedDate}` để form cập nhật đúng khi bấm `Đặt phòng này` nhiều phòng khác nhau.
