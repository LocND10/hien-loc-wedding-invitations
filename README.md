# Thiệp cưới Hiền & Lộc

Trang thiệp cưới một trang (single-page), dựng bằng **HTML/CSS/JavaScript thuần**, không cần build, không framework. Giao diện dựng theo phong cách "thư tay trên nền giấy kem" tham khảo từ mẫu `tanlinh2911.pages.dev`; toàn bộ nội dung/ảnh ở đây là **bản mẫu (placeholder)** để bạn thay bằng thông tin của Hiền & Lộc.

## Cấu trúc thư mục

```
Dam cuoi Hien Loc/
├── index.html          # Toàn bộ nội dung & bố cục
├── css/style.css       # Hệ thiết kế (màu, font, các section)
├── js/app.js           # Tương tác (có khối CONFIG ở đầu file)
├── img/                # Ảnh giao diện (bìa, hero, lời mời, poster, rsvp, kết)
├── album/              # Ảnh "câu chuyện" (carousel)
├── wed/                # Ảnh album cưới (wNNN.jpg + thumbnail wNNNt.jpg)
├── favicon.png, apple-touch-icon.png
├── film.mp4            # (TỰ THÊM) video "Our Little Film"
└── music.mp3           # (TỰ THÊM) nhạc nền
```

## Chạy thử

Mở trực tiếp `index.html` bằng trình duyệt là xem được. Nếu muốn giống môi trường thật (tránh hạn chế khi mở bằng `file://`), chạy một server tĩnh:

```bash
cd "Dam cuoi Hien Loc"
python3 -m http.server 8080
# mở http://localhost:8080
```

## Các màn hình / tính năng

- **Bìa thiệp**: con dấu "H&L", chạm để mở (hiệu ứng mở thiệp + cánh hoa bay), tự bật nhạc.
- **Hero**: 3 ảnh crossfade tự chuyển.
- **Lời mời**: ảnh vòm + thư ngỏ.
- **Đếm ngược**: tới ngày giờ cưới.
- **Our Little Film**: trình phát video (tạm dừng nhạc khi phát).
- **Wedding Details**: 2 thẻ sự kiện (sáng/tối) mang màu dresscode riêng + nút mở bản đồ.
- **Dresscode**: 2 bảng màu pastel.
- **Album**: carousel "câu chuyện" (vuốt ngang) + ô vào trang **Album ảnh cưới** (lưới + lightbox).
- **RSVP**: biểu mẫu xác nhận; gửi qua Google Form (nếu cấu hình) hoặc tạo sẵn lời nhắn để copy.
- **Cẩm nang**: trang phụ (ăn gì, di chuyển, thời tiết).
- Lightbox xem ảnh/video (vuốt, phím mũi tên, Esc), hiệu ứng cánh hoa, nút bật/tắt nhạc.

## Chỉnh sửa nhanh

### 1) Tên, ngày, địa điểm, lời mời → `index.html`
- Tên cô dâu/chú rể: tìm `Hiền` và `Lộc` (và con dấu `H&amp;L`).
- Ngày hiển thị: `20.12.2026` / `20 · 12 · 2026`.
- Địa chỉ & tên địa điểm: các ô `[... — cập nhật sau]` trong mục **Wedding Details**.
- Link bản đồ: sửa `query=` trong 2 nút "Mở bản đồ".

### 2) Ngày đếm ngược & Google Form → `js/app.js` (khối `CONFIG` ở đầu)
- `TARGET_DATE`: ngày giờ cưới (giờ VN `+07:00`).
- `RSVP_FORM`: để trống `url` sẽ dùng chế độ "sao chép lời nhắn". Khi có Google Form, điền `url` dạng `.../viewform` và mã `entry.xxx` cho từng câu hỏi.
- `STORY`: danh sách ảnh/video của carousel câu chuyện.
- `GAL`: danh sách ảnh album cưới.
- `DISHES`: nội dung cẩm nang.

### 3) Ảnh / video / nhạc → thay file trong các thư mục

| File | Dùng ở | Tỉ lệ gợi ý | Kích thước mẫu |
|---|---|---|---|
| `img/cover.jpg` | nền bìa thiệp | dọc 3:4 | 1200×1600 |
| `img/m1.jpg`, `img/m3.jpg`, `img/m9.jpg` | hero crossfade | dọc 3:4 | 900×1200 |
| `img/letter.jpg` | ảnh vòm "Lời mời" | dọc 3:4 | 900×1200 |
| `img/film-poster.jpg` | poster video | dọc 9:16 | 720×1280 |
| `img/rsvp.jpg` | ảnh tròn RSVP | vuông 1:1 | 500×500 |
| `img/closing.jpg` | ảnh khung mục kết | dọc 2:3 | 900×1350 |
| `album/a01..a06.jpg` | carousel câu chuyện | dọc 4:5 | 900×1125 |
| `wed/w001..w009.jpg` | album cưới (ảnh lớn) | dọc 2:3 | 480×720 |
| `wed/w001t..w009t.jpg` | album cưới (thumbnail) | dọc 2:3 | 240×360 |
| `film.mp4` | video | dọc 9:16 | — |
| `music.mp3` | nhạc nền | — | — |

> Muốn thêm/bớt ảnh album: cập nhật mảng `GAL` trong `js/app.js` kèm thêm file `wNNN.jpg` + `wNNNt.jpg` tương ứng. Thêm ảnh câu chuyện: cập nhật `STORY` kèm file trong `album/`.

`film.mp4` và `music.mp3` chưa có sẵn — khi chưa thêm, nút phát phim và nút nhạc vẫn hiển thị nhưng sẽ không phát. Thêm 2 file vào thư mục gốc là chạy.

## Ghi chú
- Font lấy online từ Google Fonts (cần mạng): Great Vibes, Cormorant Garamond, Be Vietnam Pro.
- Nội dung chữ và ảnh hiện tại là bản mẫu của riêng dự án này, không sao chép nội dung/ảnh riêng tư của mẫu tham khảo.
- Hỗ trợ `prefers-reduced-motion` (giảm hiệu ứng cho người dùng có nhu cầu).
