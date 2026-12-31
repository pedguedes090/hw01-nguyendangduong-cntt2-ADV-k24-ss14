# Biên bản: agent review hai thay đổi

Lời giao (hội thoại mới, chỉ báo cáo): "Review các thay đổi so với commit `e4b4927` (giao dien, sua gia, bo csv): phiếu lỗi #7 và tính năng giặt gấp. Chỉ báo cáo lỗi và rủi ro, chưa sửa."

Phạm vi: `git diff e4b4927..HEAD`, gồm `server.js`, `src/App.jsx`, `src/style.css`, `test/`, `package.json`, `docs/`. Ngày: 31/12/2026.

| # | Góp ý của agent | Tôi kiểm bằng cách | Quyết định |
|---|---|---|---|
| 1 | Giá vẫn bị **tính hai nơi**: `calc()` trong `server.js` và đoạn `preview` trong `src/App.jsx`. Đây đúng là gốc của phiếu lỗi #7 (`>= 5` một bên, `> 5` một bên), nên lần sau sửa giá vẫn có thể lệch | `grep -n "15000\|EXTRA_FOR_EXPRESS" server.js src/App.jsx`: hai chỗ cùng bảng giá và cùng hệ số | **Không sửa trong bài này** (ngoài hai việc được giao). Ghi vào "Nợ kỹ thuật" của `docs/handover.md`, kèm cách sửa: đưa bảng giá ra một tệp dùng chung |
| 2 | `ALTER TABLE` chạy lúc khởi động, không nằm trong transaction: hai tiến trình cùng khởi động trên một CSDL **chưa có cột** có thể cùng chạy `ALTER` (một cái lỗi "duplicate column") | Chạy hai tiến trình cùng `DB_PATH` trên bản sao CSDL: cả hai đều lên bình thường; chưa tái hiện được cảnh tranh nhau (`docs/evidence/review-checks.txt` mục Kiểm 2) | Không sửa: chưa tái hiện, và tiệm chạy một tiến trình. Ghi vào rủi ro kèm cách xử lý nếu sau này chạy nhiều bản sao |
| 3 | Khi thân yêu cầu không phải JSON, `body()` trả `{}` nên câu báo lỗi là "Thiếu tên khách" chứ không nói là JSON hỏng — người dùng dễ hiểu sai | `curl -X POST /api/orders -d '{oops'` → `{"error":"Thiếu tên khách"}` | Không sửa: hành vi này có từ trước, không thuộc hai việc được giao. Ghi vào nợ kỹ thuật |
| 4 | `GET /api/orders?q=` gọi thẳng `rows[i].customer.toLowerCase()`: nếu có dòng `customer` NULL thì **tiến trình máy chủ chết**, mọi yêu cầu sau đó không trả lời | Chèn một dòng `customer = NULL` vào bản sao CSDL rồi gọi `GET /api/orders?q=a`: nhận "KHÔNG TRẢ LỜI (fetch failed)", stderr chỉ đúng dòng `server.js:85 if (q && rows[i].customer.toLowerCase()...)` | **Không sửa**: lỗi có từ trước, không thuộc hai việc được giao, và chỉ xảy ra khi có người sửa tay CSDL. Ghi vào rủi ro mức cao, kèm cách sửa một dòng: đổi sang `String(rows[i].customer || '')` |
| 5 | Phiếu #4 của chị Hạnh vẫn lưu `100.000` trong khi bảng giá đúng là `90.000`: bản sửa không tự tính lại giá cũ | Đọc `shop.db`: dòng 4 `total = 100000`; gọi `GET /api/orders` sau khi nâng cấp thấy vẫn `100000`, `express = false` | **Đúng như mong muốn**: yêu cầu 6 của cô Ba là dữ liệu cũ giữ nguyên giá. Việc hoàn tiền là quyết định của chủ tiệm, ghi vào tài liệu bàn giao |
| 6 | Chữ GẤP chỉ là màu đỏ, không có nhãn cho người đọc bằng trình đọc màn hình; ô `Giặt gấp` không nói rõ cộng bao nhiêu phần trăm | Mở web, xem thẻ và ô đánh dấu | Sửa nhỏ ngay: ô đánh dấu đã ghi "(+30%)"; còn nhãn đọc màn hình ghi vào nợ kỹ thuật (không có trong yêu cầu) |

## Kết luận

- Sửa ngay: không có chỗ nào phải sửa mã trong hai thay đổi (góp ý 6 đã xử lý từ lúc làm giao diện).
- Ghi vào rủi ro / nợ kỹ thuật: 1, 2, 3, 4, 6 (phần nhãn đọc màn hình).
- Không đụng tới: phiếu #4 (dữ liệu lịch sử), theo yêu cầu 6 của cô Ba.
