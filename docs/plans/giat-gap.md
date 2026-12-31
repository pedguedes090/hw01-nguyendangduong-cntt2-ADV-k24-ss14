# Kế hoạch: nhận giặt gấp (docs/change-request.md)

Người duyệt: Nguyễn Đăng Dương (người nhận repo) · Ngày: 31/12/2026 · Trạng thái: đã duyệt

## Việc phải làm

| # | Việc | Tệp | Cách kiểm |
|---|---|---|---|
| 1 | Thêm cột `express` vào bảng `orders` cho CSDL đang dùng: kiểm `PRAGMA table_info(orders)`, thiếu thì `ALTER TABLE orders ADD COLUMN express INTEGER NOT NULL DEFAULT 0`. Dòng cũ tự nhận `0` nên **giữ nguyên giá cũ** | `server.js` | Chạy trên bản sao `shop.db` cũ: 4 dòng cũ còn đủ, `express = 0`, `total` không đổi |
| 2 | `POST /api/orders` nhận `express` (`true`/`false`, bỏ trống là `false`); giá trị khác `true`/`false` trả `400` | `server.js` | `node scripts/try-order.js` với `express: "yes"` → `400` |
| 3 | Tính tiền: giảm 10% khi `weight >= 5` (đã sửa ở phiếu #7), **sau đó** cộng 30% nếu `express` | `server.js` | 3 kg giặt sấy gấp = 78.000; 5 kg giặt sấy gấp = 117.000 (đúng ví dụ trong yêu cầu) |
| 4 | Hẹn trả: gấp = hôm nay, thường = hôm nay + 2 ngày | `server.js` | `pickupDate` trong phản hồi |
| 5 | Phiếu trả về (cả `GET` và `POST`) có trường `express` kiểu `true`/`false` | `server.js` | `GET /api/orders` thấy `express` ở mọi dòng |
| 6 | Giao diện: ô đánh dấu **Giặt gấp**, tạm tính cộng 30% sau giảm, danh sách hiện chữ **GẤP** | `src/App.jsx` | Bấm thử trên web 5 kg giặt sấy gấp: tạm tính 117.000, lưu xong phiếu cũng 117.000, thẻ có chữ GẤP |

## Giữ dữ liệu đang có

- Trước khi chạy bản mới: `cp shop.db shop.db.backup-2026-12-31`.
- Cột mới có `DEFAULT 0` nên không cần chuyển dữ liệu; không xoá bảng, không đổi tên cột cũ.
- Không tính lại giá các phiếu cũ (yêu cầu 6 của cô Ba): phiếu đã ghi giữ nguyên `total`.
- Đường dẫn API, tên trường, `PORT`, `DB_PATH`, `npm start` giữ nguyên.

## Ngoài phạm vi

- Không làm phụ phí theo giờ, không hẹn trả theo giờ cụ thể.
- Không sửa phiếu cũ thành gấp.
- Không thêm in phiếu, không đụng phần báo cáo doanh thu (vẫn tính theo `total` đã lưu).
