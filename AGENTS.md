# Quy ước dự án đặt phòng họp

Tài liệu tham chiếu giao diện: `docs/design/rooms.png` và `docs/design/my-bookings.png`.

1. **Màu chủ đạo `#b3121b`:** Nút hành động chính (`Đặt phòng này`, `Đặt phòng`), tiêu đề thương hiệu `Đặt phòng họp` trên header và gạch chân mục điều hướng đang chọn đều dùng mã màu `#b3121b`.
2. **Định dạng ngày hiển thị `dd/mm/yyyy`:** Mọi ngày hiển thị cho người dùng trên web phải viết dạng ngày/tháng/năm (ví dụ `14/12/2026`); trong SQLite và API vẫn lưu/truyền dạng `YYYY-MM-DD` (ví dụ `2026-12-14`).
3. **Danh sách trình bày bằng thẻ (card), không dùng bảng (`<table>`):** Cả màn `Phòng họp` lẫn màn `Lịch của tôi` đều dùng lưới thẻ (`card`), không dùng thẻ HTML `<table>`.
4. **Hủy lịch đổi trạng thái, không xóa dòng:** Khi hủy lịch phải cập nhật `status = 'cancelled'` (và ghi `cancelled_at`) trong bảng `bookings`, không dùng `DELETE FROM bookings`. Lịch đã hủy vẫn hiện ở màn `Lịch của tôi` với nhãn `Đã hủy`, ẩn nút `Hủy lịch`, và không tính là trùng giờ khi đặt mới.
5. **Xác nhận trước khi hủy lịch:** Trước khi gọi API hủy phải hỏi lại người dùng bằng khung xác nhận ngay trong thẻ (không dùng `window.confirm()`).
6. **Thông báo bằng tiếng Việt:** Toàn bộ tiêu đề, nhãn, trạng thái và thông báo kết quả/lỗi cho người dùng phải viết bằng tiếng Việt.
7. **Không thêm/sửa/xóa phòng:** Phòng họp do hành chính quản lý; ứng dụng không có nút hoặc API thêm, sửa, xóa phòng.
8. **Một người dùng thử là `Nam`, chưa làm đăng nhập:** Màn `Lịch của tôi` mặc định chỉ hiển thị lịch của `Nam` (không hiển thị lịch của người khác như `Hà`), không tạo màn đăng nhập hay đổi tài khoản.
9. **Không chép dữ liệu giả từ mockup:** Không chép tên/dữ liệu mẫu trong ảnh thiết kế (ví dụ `"Ôn tập sprint"`) vào mã nguồn hoặc CSDL; chỉ hiển thị dữ liệu thật từ API/SQLite.
