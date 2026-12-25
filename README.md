# IELvo v2 | IELTS Evolution & Exam Studio

Ứng dụng luyện thi và quản lý lớp học IELTS theo giao diện **Cosmic Evolution × Clean Study**, tích hợp đồng bộ dữ liệu trực tuyến qua **Firebase Firestore**, kho dữ liệu đề thi **2 chiều trên Google Drive (`Cambridge - IELvo`)**, và chế độ **PWA Offline (`IndexedDB` + Service Worker)**.

## Liên kết nhanh

- **Live App (GitHub Pages):** https://nguyenchet2004-code.github.io/IELvo-v2/
- **Repository:** https://github.com/nguyenchet2004-code/IELvo-v2
- **Firebase Project:** `ielvo-29742` (collection `lexi_ielts_mock`)
- **Kho đề gốc Google Drive (`Cambridge - IELvo`):** `1REnBGjDkZWKxKvQVgqSd5rYSeBMxrcsT`
  - `Audio/` (`1bP0HB8lYeJ-I472df9l-PEDEKoTwrdtw`) theo chuẩn **`Cambridge - IELvo / Audio / Cam 19 / Test 2 / Part 1.mp3`**
  - `Listening/`, `Reading/`, `Writing/`, `Speaking/`
- **Thư mục bài nộp Google Drive (`IELvo - Bai nop`):** `1AIAUJX5wYOAQ7jBvENItqFoqlrYRpRBy` (`materials/`, `speaking/`, `listening/`)

## Tính năng mới (Bản v3)

- **Đồng bộ 2 chiều Google Drive ngay trong mục `Nhập đề > Kho Google Drive`:**
  - Giáo viên thả hàng loạt file JSON/MP3 lên Drive rồi bấm **Quét Kho Drive & Lọc đề** để tự nhận diện, ưu tiên bản `v3 - Standard` khi trùng đề, tự khớp audio theo chuẩn `Audio/<Book>/<Test>/Part N.mp3` và nhập hàng loạt vào app.
  - Đề **nhập thủ công** (từ tab Reading/Listening/Writing/Speaking/Full Test) vẫn hoạt động bình thường, đồng thời **tự động lưu JSON lên `Cambridge - IELvo/<Module>/`** và **lưu MP3 từ modal "Gắn Audio" vào `Cambridge - IELvo/Audio/<Book>/<Test>/Part N.mp3`**.
- **Lưu trữ Offline không giới hạn (`IndexedDB` `tests_pack` + `recordings`) & PWA:**
  - Không bị giới hạn 5MB của `localStorage`.
  - Hỗ trợ **Cài ứng dụng (PWA)** về máy tính/điện thoại qua `manifest.webmanifest` và `sw.js`.
  - Nút **Offline** trên thanh header mở modal **Gói Offline**: xem dung lượng đã dùng, **Kiểm tra & Tải đề mới** (chỉ tải phần chênh lệch), **Tải Audio MP3 theo từng bộ sách** hoặc **Xóa cache Audio**.
- **Listening Word-Focus & Giữ đồng hồ thi:**
  - Highlight nguyên từ sạch sẽ (không dính khoảng trắng/nửa chữ) ở cả chế độ Luyện tập và Xem đáp án.
  - Đồng hồ thi tự động **tạm giữ** khi audio đang tải/đệm và tự tải trước (prefetch) Part tiếp theo.

## Cập nhật `Code.gs` v3 trên Google Apps Script (1 phút)

1. Mở dự án Apps Script **IELvo Drive Uploader**: https://script.google.com/d/1kI8irM-S7zuVLUg_UTe-akjk5V3Wuk9rIqW2pcZuF_u-LivvDSx7vJBE/edit
2. Dán toàn bộ nội dung tệp [Code.gs](./Code.gs) vào `Code.gs` rồi bấm **Save** (`Ctrl+S`).
3. Bấm **Deploy** > **Manage deployments** > biểu tượng bút **Edit** > **Version: New version** > **Deploy** (giữ nguyên *Execute as: Me*, *Who has access: Anyone*, URL & token `ielvo-drive-2026` giữ nguyên).
4. Lần đầu Google sẽ hỏi cấp quyền truy cập Drive cho `Code.gs` v3: bấm **Review permissions > Allow**.

## Tệp trong repository

- `index.html`: Toàn bộ ứng dụng IELvo v2 (tự chứa, không cần bước build).
- `Code.gs`: Mã nguồn Google Apps Script v3 (`catalog`, `testJson`, `saveTestJson`, `uploadMedia`, CORS audio proxy).
- `manifest.webmanifest`, `sw.js`, `icon-192.svg`: Bộ tệp PWA cài app và cache Offline.
- `README.md`: Hướng dẫn triển khai & đồng bộ.
