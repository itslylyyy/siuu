# PSW Archive — giao diện mô phỏng 1:1 theo ảnh mẫu

## 1. Thư mục

psw-archive/
├── index.html
├── media.json
├── generate-manifest.py
├── css/style.css
├── js/config.js
├── js/app.js
├── media/
└── .github/workflows/manifest.yml

## 2. Thêm media

Khuyến nghị:

media/
  2026-01/
    001.jpg
    002.jpg
    003.mp4
  2026-02/
    004.jpg
    005.jpg

Tên thư mục YYYY-MM giúp lọc tháng và sắp xếp ngày.

## 3. Chạy trên máy

Nếu có Python:

python generate-manifest.py

Sau đó mở bằng Live Server trong VS Code (không nên mở file index.html trực tiếp bằng file:// vì trình duyệt có thể chặn fetch).

## 4. Đưa lên GitHub

- Tạo repository PUBLIC, ví dụ psw-archive.
- Upload toàn bộ project.
- Push branch main.
- GitHub Action tự tạo/cập nhật media.json mỗi khi có thay đổi trong media/.
- Settings → Pages → Build and deployment → Deploy from a branch → main → /(root) → Save.

## 5. Khi thêm ảnh/video

Chỉ cần upload vào media/YYYY-MM/.
GitHub Action sẽ tự tạo lại media.json.
Không cần sửa HTML hoặc JavaScript.

## 6. Nếu website tên khác

Sửa js/config.js:

window.SITE_CONFIG = {
  name: "PARKSIWOO",
  subtitle: "FROMM PHOTO & VIDEO",
  archive: "FROMM ARCHIVE"
};

## 7. Về "không giới hạn"

Không có giới hạn số media được đặt trong code. Tuy nhiên dung lượng repository/GitHub và giới hạn hosting vẫn tồn tại. Nếu có hàng chục nghìn video hoặc file rất lớn, nên dùng CDN/object storage thay vì lưu toàn bộ video trong Git.
