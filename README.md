# Giặt Là Cô Ba — phần mềm ghi phiếu giặt

Web nhỏ chạy trong tiệm: nhân viên quầy nhập phiếu giặt, theo dõi trạng thái, xem doanh thu trong ngày. Máy chủ Node phục vụ cả API và giao diện.

## Cài và chạy

```bash
npm install
npm run build      # bắt buộc: tạo dist/ (giao diện) trước khi chạy
npm start          # mở http://localhost:4310
```

- Đổi cổng: `PORT=8080 npm start`.
- Đổi tệp dữ liệu: `DB_PATH=/duong/dan/shop.db npm start` (mặc định `shop.db` ở gốc repo).
- Lần đầu chạy, máy chủ tự tạo bảng và 4 phiếu mẫu. Muốn về dữ liệu mẫu: tắt máy chủ, xoá `shop.db`, chạy lại.
- Cần Node 22.13 trở lên (dùng `node:sqlite`).

Phát triển giao diện (hot reload): chạy `npm start` ở một cửa sổ và `npm run dev` ở cửa sổ khác; Vite ở cổng 4311 chuyển `/api` sang 4310.

## Kiểm

```bash
npm test           # 10 ca: giá và giặt gấp
```

## Chức năng

- **Nhập phiếu:** tên khách, số điện thoại (10 số, bắt đầu bằng 0), loại dịch vụ, số kg (0–100).
- **Bảng giá mỗi kg:** Giặt 15.000 · Giặt sấy 20.000 · Giặt ủi 30.000.
- **Giảm giá:** đơn **từ 5 kg** (tính cả 5 kg) giảm 10%.
- **Giặt gấp:** đánh dấu khi nhập phiếu, cộng **30% sau khi đã giảm giá**, hẹn trả **trong ngày** (phiếu thường hẹn trả sau 2 ngày). Danh sách hiện nhãn `GẤP`.
- **Trạng thái:** `Mới nhận → Đang giặt → Chờ trả → Đã trả`; phiếu còn `Mới nhận` thì huỷ được (`Đã huỷ`). Chuyển sai bước bị máy chủ từ chối (`409`).
- **Tìm và lọc:** `GET /api/orders?q=<tên hoặc điện thoại>&status=<trạng thái>`.
- **Doanh thu trong ngày:** `GET /api/report` (hoặc `?date=YYYY-MM-DD`) trả số phiếu đã trả và tổng tiền.
- **Không còn** xuất CSV doanh thu cuối tháng (đã bỏ ở bản trước).

## API

| Lệnh | Việc |
|---|---|
| `GET /api/orders?q=&status=` | Danh sách phiếu, mới nhất trước |
| `POST /api/orders` | Tạo phiếu: `{customer, phone, service, weight, express?}` với `service` là `wash`, `wash_dry` hoặc `wash_iron` |
| `POST /api/orders/:id/status` | Đổi trạng thái: `{status}` theo đúng chuỗi ở trên (hoặc `cancelled` khi còn `received`) |
| `GET /api/report?date=` | Số phiếu đã trả và doanh thu trong ngày |

Phiếu trả về có: `id, customer, phone, service, weight, total, status, receivedDate, pickupDate, deliveredDate, express`.

## Dữ liệu

SQLite một tệp (`shop.db`, bảng `orders`). Sao lưu: tắt máy chủ rồi chép tệp. Không đưa tệp `.db` lên GitHub.

## Tài liệu khác

- `docs/handover.md` — bàn giao: kiến trúc, sơ đồ, những gì đã sửa, rủi ro còn lại.
- `docs/delegation-log.md` — nhật ký giao việc cho agent.
- `docs/bug-ticket.md`, `docs/change-request.md` — hai việc của tiệm đã xử lý.
- `docs/plans/giat-gap.md` — kế hoạch tính năng giặt gấp.

## Việc còn lại

- In phiếu cho khách (chưa ai yêu cầu).
- Đăng nhập trước khi mở web ra ngoài tiệm.
