# Tài liệu bàn giao: Giặt Là Cô Ba

Người bàn giao: Nguyễn Đăng Dương (người nhận repo từ anh Tuấn) · Ngày: 31/12/2026

## App làm gì

Web nhỏ ghi phiếu giặt cho tiệm: nhập phiếu (tên khách, điện thoại, loại dịch vụ, số kg), xem danh sách phiếu có tìm và lọc theo trạng thái, chuyển trạng thái phiếu (đang giặt → chờ trả → đã trả, hoặc huỷ khi phiếu còn mới), xem doanh thu các phiếu đã trả trong ngày, và nhận **giặt gấp** (mới thêm).

- Giao diện: React 19 + Vite, một màn hình duy nhất (`src/App.jsx`).
- Máy chủ: Node 22 thuần, `node:http` + `node:sqlite` (`server.js`), phục vụ cả API và tệp tĩnh trong `dist/`.
- Dữ liệu: SQLite một tệp, mặc định `shop.db` ở gốc repo, bảng `orders`. Khi bảng rỗng, máy chủ tự thêm 4 phiếu mẫu.

## Cách chạy và kiểm

```bash
npm install
npm run build          # tạo dist/ (giao diện) — phải có trước khi npm start
npm start              # máy chủ ở http://localhost:4310, hoặc PORT=xxxx npm start
npm test               # 10 ca: 4 ca giá + 5 ca giặt gấp + 1 tệp hỗ trợ test
```

- Phát triển giao diện có hot reload: `npm run dev` mở Vite ở 4311 và chuyển `/api` sang máy chủ ở 4310 (chạy song song `npm start`). Bản chạy thật chỉ cần `npm start`.
- Đổi chỗ lưu dữ liệu: `DB_PATH=/duong/dan/khac.db npm start`.
- Muốn dữ liệu về ban đầu: tắt máy chủ, xoá `shop.db`, chạy lại.
- API giữ nguyên như trước, chỉ thêm trường `express`: `GET /api/orders?q=&status=`, `POST /api/orders`, `POST /api/orders/:id/status`, `GET /api/report?date=`.

## Sơ đồ

Thành phần:

```mermaid
flowchart LR
  A["Trình duyệt: App.jsx (React)"] -- "fetch /api/..." --> B["server.js (node:http)"]
  B -- "đọc/ghi" --> C[("shop.db - bảng orders")]
  B -- "trả tệp tĩnh trong dist/" --> A
  D["npm run dev: Vite 4311"] -- "chuyển /api sang 4310" --> B
```

Vòng đời một phiếu giặt (đúng chuỗi máy chủ cho phép):

```mermaid
stateDiagram-v2
  [*] --> received: POST /api/orders
  received --> washing: POST /status washing
  received --> cancelled: POST /status cancelled
  washing --> ready: POST /status ready
  ready --> delivered: POST /status delivered (ghi delivered_date)
  delivered --> [*]
  cancelled --> [*]
```

Đường đi của yêu cầu tạo phiếu:

```mermaid
sequenceDiagram
  participant U as Nhân viên quầy
  participant W as App.jsx
  participant S as server.js
  participant DB as shop.db
  U->>W: nhập tên, điện thoại, dịch vụ, số kg, (giặt gấp)
  W->>W: tạm tính (công thức chép tay, cùng số với máy chủ)
  W->>S: POST /api/orders
  S->>S: kiểm dữ liệu, tính tiền, chọn ngày hẹn trả
  S->>DB: INSERT orders (status received)
  S-->>W: 201 kèm total, pickupDate, express
  W-->>U: Đã lưu phiếu #k, thành tiền ...
```

Bốn điều agent giải thích mà tôi đã tự đối chiếu:

| Điều agent nói | Tôi kiểm bằng cách | Đúng hay sai |
|---|---|---|
| Máy chủ là một tệp `server.js` phục vụ cả API và giao diện đã build trong `dist/`, mặc định cổng 4310 | Dừng Vite, chạy `npm run build` rồi `npm start`, mở `http://localhost:4310`: giao diện hiện, `curl /api/orders` trả JSON trên cùng cổng; `grep -n dist server.js` thấy đúng cách trả tệp | Đúng |
| Giá tính ở `calc()` trong `server.js`, giao diện tự tính lại bằng công thức chép tay nên có thể lệch | So hai chỗ (`server.js` và `src/App.jsx`), rồi bấm thử 5 kg giặt sấy: trước khi sửa màn hình 90.000, phiếu lưu 100.000 | Đúng |
| Trạng thái chỉ đi theo chuỗi `received → washing → ready → delivered` (hoặc `received → cancelled`), ngoài chuỗi trả `409` | Gọi `POST /api/orders/5/status` với `{"status":"ready"}` khi phiếu còn `received` → `409 {"error":"Không chuyển được trạng thái"}`; trên web chỉ hiện đúng nút kế tiếp | Đúng |
| Dữ liệu nằm trong `shop.db` (SQLite, bảng `orders`); xoá tệp là về 4 phiếu mẫu | Xoá `shop.db`, chạy lại máy chủ, đọc bằng `node:sqlite`: `PRAGMA table_info(orders)` 10 cột, `SELECT COUNT(*)` = 4 | Đúng |

## README cũ sai ở đâu

| Chỗ trong README cũ | Thực tế |
|---|---|
| `npm run server` để chạy | Không có script `server`. Chạy thật là `npm start` sau `npm run build` |
| "Mở http://localhost:3000" | Cổng mặc định là **4310** (hoặc theo `PORT`), không phải 3000 |
| "Giảm 10% cho đơn từ 10 kg" | Giảm 10% cho đơn **từ 5 kg** (theo bảng giá dán ở quầy) |
| "Trạng thái: dang nhan -> dang giat -> da tra" | Thiếu bước **Chờ trả** và trạng thái **Đã huỷ**: `received → washing → ready → delivered`, huỷ được khi còn `received` |
| "Xuat file CSV doanh thu cuoi thang" | Đã bỏ từ commit `giao dien, sua gia, bo csv`; chỉ còn `GET /api/report?date=` |
| "Luu trong file data.json" | Không còn `data.json`; dữ liệu trong SQLite `shop.db` (đổi bằng `DB_PATH`) |
| Không nói phải build trước khi chạy | `npm start` cần `dist/`; thiếu thì trả "Chưa có giao diện. Chạy npm run build trước." |
| Không nói về giặt gấp và về test | Đã thêm: trường `express`, phụ phí 30% sau giảm giá, hẹn trả trong ngày; `npm test` |

README đã được viết lại theo các ý trên.

## Phiếu lỗi #7

- **Cách tái hiện (trước khi sửa):** mở web, nhập tên bất kỳ, điện thoại `0901000444`, dịch vụ **Giặt sấy**, số kg **5** → màn hình hiện `Tạm tính: 90.000 đ`; bấm `Lưu phiếu` → báo `Đã lưu phiếu #k, thành tiền 100.000 đ`. Ảnh: `docs/evidence/bug-7-truoc-khi-sua-tam-tinh.png` và `bug-7-truoc-khi-sua-da-luu.png`.
- **Nguyên nhân (lời của tôi):** hai công thức tính tiền lệch điều kiện giảm giá. `calc()` trong `server.js` dùng `if (weight > 5)` (chỉ giảm khi **trên** 5 kg), còn tạm tính trong `src/App.jsx` dùng `if (w >= 5)` (giảm từ 5 kg). Bảng giá ở quầy ghi "từ 5 kg" nên **máy chủ sai**.
- **Đã sửa gì:** đổi thành `if (weight >= 5)` trong `server.js`, thêm chú thích bảng giá. Không đụng phần tạm tính vì phần đó đã đúng. Commit `fix: giảm 10% tính từ 5 kg cho đúng bảng giá quầy (phiếu lỗi #7)`.
- **Test đỏ trước, xanh sau:**
  - Đỏ (commit `test: tái hiện phiếu lỗi #7`): `✖ 5 kg giặt sấy được giảm 10%` với `actual: 100000, expected: 90000`; `✖ 5 kg giặt ủi` `actual: 150000`.
  - Xanh sau khi sửa: `ℹ tests 5 · pass 5 · fail 0`.
  - Sau khi thêm giặt gấp: `ℹ tests 10 · pass 10 · fail 0`.
- **Phiếu đã lưu sai trước đó:** phiếu **#4 của chị Hạnh** trong `shop.db` vẫn ghi `100.000` (đúng ra 90.000). Tôi **không tự sửa dữ liệu** vì đó là tiền đã thu. Đề xuất để cô Ba quyết: hoàn 10.000 cho chị Hạnh và ghi chú vào sổ giấy; nếu muốn sửa thẳng trong máy thì `UPDATE orders SET total = 90000 WHERE id = 4`.

## Yêu cầu đổi: giặt gấp

- **Đã đổi gì** (kế hoạch duyệt trước ở `docs/plans/giat-gap.md`; hai commit `feat:`):
  - `POST /api/orders` nhận thêm `express` (`true`/`false`, bỏ trống là `false`); giá trị khác kiểu trả `400` với câu `Giặt gấp chỉ nhận true hoặc false`.
  - Tiền: giảm 10% khi `weight >= 5`, **sau đó** cộng 30% nếu gấp (`EXTRA_FOR_EXPRESS = 0.3`). Ví dụ trong yêu cầu khớp: 3 kg giặt sấy gấp = 78.000; 5 kg giặt sấy gấp = 117.000.
  - Hẹn trả: gấp = hôm nay, thường = hôm nay + 2 ngày.
  - Phiếu trả về (cả `GET` lẫn `POST`) có `express: true|false`.
  - Giao diện: ô đánh dấu **Giặt gấp (+30%)**, tạm tính cộng 30% sau giảm, thẻ phiếu gấp có nhãn **GẤP**.
  - CSDL: thêm cột `express INTEGER NOT NULL DEFAULT 0` bằng `ALTER TABLE` có kiểm `PRAGMA table_info`.
- **Dữ liệu cũ được giữ bằng cách nào, tôi đã thử ra sao:** trước khi chạy bản mới, chép `shop.db` (10 cột, 4 phiếu) thành `shop.db.backup-2026-12-31`. Chạy bản mới trên bản sao đó: cột `express` được thêm, 4 phiếu cũ còn đủ, `total` không đổi, `express = 0`. Số liệu ở `docs/evidence/migration-truoc.txt` và `docs/evidence/migration-sau.txt`. Trên web: phiếu cũ vẫn `100.000` và không có nhãn GẤP; phiếu gấp 5 kg = `117.000`, hẹn trả trong ngày (`docs/evidence/giat-gap-*.png`).
- **Cách quay lại bản trước:** `git checkout e4b4927 -- server.js src/App.jsx src/style.css` rồi `npm run build`. Không cần lùi CSDL: cột `express` thừa không ảnh hưởng bản cũ (bản cũ dùng `SELECT *`); muốn sạch thì chép lại `shop.db.backup-2026-12-31`.

## Rủi ro và nợ kỹ thuật (chưa làm)

| # | Vấn đề | Mức | Ghi chú |
|---|---|---|---|
| 1 | **Giá tính hai nơi** (`calc()` trong `server.js` và tạm tính trong `src/App.jsx`) — đúng là gốc của phiếu lỗi #7 | Cao | Nên đưa bảng giá và hệ số ra một tệp dùng chung (ví dụ `pricing.js`) cho cả hai bên import. Bài này không làm vì ngoài phạm vi hai việc được giao |
| 2 | `GET /api/orders?q=` làm chết tiến trình nếu có dòng `customer` NULL (`server.js:85`) | Cao (khó xảy ra) | Chỉ xảy ra khi sửa tay CSDL. Sửa một dòng: bọc `String(rows[i].customer \|\| '')`. Bằng chứng: `docs/evidence/review-checks.txt` mục Kiểm 4 |
| 3 | `ALTER TABLE` chạy lúc khởi động, không transaction, không khoá | Thấp | Chỉ tranh nhau nếu nhiều tiến trình cùng khởi động trên CSDL chưa có cột; chưa tái hiện được (Kiểm 2) |
| 4 | Thân yêu cầu không phải JSON lại trả "Thiếu tên khách" (gây hiểu sai) | Thấp | Sửa ở hàm `body()`: phân biệt JSON hỏng với thiếu trường |
| 5 | Không có đăng nhập; ai mở web cũng sửa được phiếu của người khác | Cao nếu mở ra mạng | Hiện chỉ chạy trong tiệm; cần đăng nhập trước khi mở ra ngoài |
| 6 | Chưa có in phiếu (README cũ ghi ở mục "việc còn lại") | Thấp | Vẫn treo, chưa ai yêu cầu |
| 7 | Nhãn **GẤP** và ô đánh dấu chưa có mô tả cho trình đọc màn hình | Thấp | Thêm `aria-label` khi tiệm cần |
