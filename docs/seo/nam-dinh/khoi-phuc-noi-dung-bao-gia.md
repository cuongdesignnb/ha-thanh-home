# Nam Định: đối chiếu bài báo giá cũ và phần khôi phục

URL chính giữ nguyên: https://hathanhhome.vn/du-an/xay-nha-tron-goi-tai-nam-dinh

## Nguồn bản cũ đã tìm được

| Nguồn | Bản | Ngày |
|---|---|---|
| `db-dump-prod.sql` (backup CMS) | Service #91 "Xây Nhà Trọn Gói Tại Nam Định - Cập Nhật Báo Giá Mới Nhất 2026" | backup 22/05/2026 |
| `db-dump-prod.sql` (backup CMS) | Service #120 "Cập Nhập Báo Gía Xây Nhà Trọn Gói Tại Nam Định 2026 - Chi Tiết Từng Hạng Mục" | backup 22/05/2026 |
| Git | Không có. Nội dung bài nằm trong CMS, không lưu trong mã nguồn. | |
| Bản `/du-an/cap-nhat-bao-gia-…-chi-tiet-tung-hang-muc` (9 bấm / 118 hiển thị) | Không có trong backup. Có một bản lưu trên Wayback Machine ngày 04/09/2026, **chưa mở** (cần anh đồng ý). | |

Hai bản cũ **không có bảng đơn giá** và **không có hệ số diện tích bằng số**. Vì vậy không có bảng giá hết hiệu lực nào để bỏ, và cũng không có con số nào để khôi phục.

## Đối chiếu với trang chính hiện tại

| Nội dung | Bản cũ | Trang chính hiện tại | Xử lý |
|---|---|---|---|
| Bóc tách theo nhóm hạng mục | #120 có 5 nhóm: nền móng, kết cấu, bao che – hoàn thiện, hệ thống, ngoại thất – sân vườn | Chưa có | **Khôi phục** |
| Cách tính diện tích quy đổi | #120: "tính theo tim tường, hệ số phần mái, hệ số hành lang", không có số | Có ví dụ 5m x 16m, 3 tầng, móng và mái "tính theo tỷ lệ" | **Bổ sung một đoạn**: hỏi rõ cách đo và hệ số. Không điền số. |
| Khoản bao gồm / tính riêng | Không có danh sách của công ty. Chỉ có các mục "nếu có": móng cọc, xin phép, nội thất, ngoại thất, nâng cấp vật liệu | Chỉ có câu chung "phần nào đã bao gồm, phần nào chưa" | **Bổ sung danh sách khoản cần ghi rõ**. Không ghi khoản nào được bao gồm, vì công ty chưa duyệt danh sách đó. |
| Thanh toán theo mốc, tách bảo hành kết cấu / hoàn thiện | #120 có: khởi công, đến cốt sàn, hoàn thiện thô, hoàn thiện toàn bộ | Có "trước khi thanh toán theo mốc" nhưng không nêu các mốc | **Khôi phục** |
| Quy trình, ưu/nhược điểm, chọn nhà thầu | #91, #120 | Đã có và đầy đủ hơn | Không khôi phục |
| Link tới bài Tuyên Quang, Hoàng Mai, biệt thự | #91, #120 | — | Không khôi phục, vì không cùng chủ đề Nam Định |

## Việc anh cần làm trong Admin

Vào **Admin → Dự án → "Xây nhà trọn gói tại Nam Định"** và mở phần nội dung ở chế độ mã HTML.

Tìm dòng tiêu đề **"Sai lầm thường gặp khi chọn đơn vị xây nhà trọn gói tại Nam Định"**. Dán đoạn HTML dưới đây vào ngay **trước** dòng đó, tức là ngay sau phần "Cách tính diện tích xây nhà trọn gói gia chủ nên biết".

Những phần không động đến:
- Không sửa phần "Hai hồ sơ công trình".
- Không sửa nút "Gửi thông tin để được tư vấn dự toán".
- Không đổi URL, tiêu đề SEO hay mô tả.

```html
<h2>Báo giá trọn gói tại Nam Định được bóc tách theo những hạng mục nào?</h2>
<p>Một bảng báo giá dễ đối chiếu thường chia theo nhóm hạng mục, để gia chủ kiểm tra khối lượng và thanh toán theo từng phần:</p>
<ul>
<li><strong>Nền móng:</strong> khảo sát địa chất khi cần, xử lý nền, đào đắp, bê tông lót, móng băng hoặc móng cọc tùy phương án kết cấu.</li>
<li><strong>Kết cấu:</strong> cột, dầm, sàn, cầu thang, bê tông và cốt thép.</li>
<li><strong>Bao che và hoàn thiện:</strong> tường, mái, trát, bả, sơn, ốp lát, cửa, lan can.</li>
<li><strong>Hệ thống kỹ thuật:</strong> điện, cấp thoát nước, thiết bị vệ sinh, chống sét, thoát nước mưa.</li>
<li><strong>Ngoại thất và sân (nếu có):</strong> hàng rào, sân, lát nền ngoài nhà, tiểu cảnh.</li>
</ul>
<p>Khi so báo giá giữa các đơn vị, nên so từng nhóm này với nhau thay vì chỉ so tổng tiền.</p>
<h3>Những khoản cần ghi rõ là đã gồm hay tính riêng</h3>
<p>Một số khoản thay đổi theo từng công trình, nên hợp đồng cần ghi rõ có nằm trong gói hay không:</p>
<ul>
<li>Móng cọc hoặc xử lý nền yếu, nếu kết quả khảo sát cho thấy cần.</li>
<li>Hỗ trợ hồ sơ xin phép xây dựng.</li>
<li>Hàng rào, sân, tiểu cảnh và các hạng mục ngoài nhà.</li>
<li>Nội thất rời và thiết bị ngoài danh mục vật tư đã duyệt.</li>
<li>Phần chênh lệch khi nâng cấp vật liệu so với bảng vật tư ban đầu.</li>
</ul>
<h3>Diện tích quy đổi: hỏi rõ cách đo và hệ số</h3>
<p>Ngoài ví dụ ở trên, gia chủ nên yêu cầu báo giá ghi rõ diện tích sàn được đo theo tim tường hay theo mép ngoài, và hệ số áp cho móng, mái, ban công, hành lang. Cùng một căn nhà, khác cách đo hoặc khác hệ số sẽ ra tổng diện tích tính tiền khác nhau. Có thể mở công cụ Dự toán trên trang để xem diện tích quy đổi tham khảo theo loại móng và các hệ số m2.</p>
<h3>Thanh toán theo mốc nghiệm thu và bảo hành</h3>
<p>Hợp đồng nên gắn từng đợt thanh toán với một mốc nghiệm thu cụ thể, ví dụ: khởi công, đổ xong sàn, hoàn thiện phần thô, hoàn thiện toàn bộ và bàn giao. Thời hạn bảo hành phần kết cấu và phần hoàn thiện nên ghi riêng, kèm điều kiện bảo hành và trách nhiệm khắc phục.</p>
```

## Chưa khôi phục và lý do

- **Đơn giá theo m²:** cả hai bản cũ đều không có. Em cũng không lấy số từ công cụ Dự toán để viết vào bài.
- **Hệ số móng, mái, ban công bằng số:** bản cũ không có. Em không tự điền.
- **Danh sách khoản đã bao gồm trong gói của Hà Thành:** bản cũ không có, công ty cũng chưa duyệt. Bài chỉ nêu những khoản cần ghi rõ.
