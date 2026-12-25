# IELvo v2 | IELTS Evolution & Exam Studio

Ứng dụng luyện thi và quản lý lớp học IELTS theo giao diện **Cosmic Evolution × Clean Study**, tích hợp đồng bộ dữ liệu trực tuyến qua **Firebase Firestore** và lưu trữ file nghe / bài nộp / tài liệu qua **Google Drive + Apps Script**.

## Liên kết nhanh

- **Live App (GitHub Pages):** https://nguyenchet2004-code.github.io/IELvo-v2/
- **Repository:** https://github.com/nguyenchet2004-code/IELvo-v2
- **Firebase Project:** `ielvo-29742` (collection `lexi_ielts_mock`)
- **Google Drive Root Folder:** `IELvo - Bai nop` (`1AIAUJX5wYOAQ7jBvENItqFoqlrYRpRBy`)
  - `listening/` (`1f765r9VYsNwjVlFCjBAwlVkwS74Xn0Es`)
  - `materials/` (`15F7opW6OZbGnSCCNHI20C7yPuX9pM66p`)
  - `speaking/` (`19qTHB5obMtel0qVli60AfvbGzqBDcATn`)

## Điểm mới ở phiên bản v2

- Giao diện **Cosmic Evolution × Clean Study** đồng bộ cho cả Quản lý, Học viên và Chế độ Giảng dạy (giữ nguyên bố cục phòng thi CD-IELTS thật với 3 chế độ tương phản).
- Chế độ **Light Study** mặc định và **Dark Mode** đã rà soát tương phản toàn bộ view, nút bấm, menu và transcript.
- **Luyện tập Listening full-page** cho cả Học viên và Quản lý (Read-Along + Điền từ Cloze, focus theo từng từ rõ nét ở cả Light và Dark Mode).
- **Audio Engine mới** hỗ trợ chuẩn hóa link Google Drive, cơ chế fallback đa URL, tự động gọi **Apps Script `doGet(e)` CORS Proxy** + cache `IndexedDB` (`gdrive_<id>`) để phát MP3/WAV mượt trên Chrome, kèm fallback giọng đọc AI (TTS) khi đề chưa gắn file nghe.
- **Đồng bộ đa thiết bị** trên Firestore với `smartMergeCloudPayload` (union, newer-wins, tombstones xóa dữ liệu) cho 22 nhóm dữ liệu chính.
- **Tự lưu nháp bài thi** (`EXAM_DRAFTS`), **biểu đồ Radar 4 kỹ năng**, **cảnh báo hạn nộp dưới 24h**, **mẫu nhận xét nhanh Writing/Speaking**.

## Cập nhật `Code.gs` trên Google Apps Script (30 giây)

Trình duyệt Chrome chặn CORS khi phát trực tiếp audio từ Google Drive. Tệp [Code.gs](./Code.gs) đã bổ sung `doGet(e)` làm CORS proxy (tối đa 20MB/file) để app tải audio về `Blob` và cache vào `IndexedDB`.

1. Mở dự án Apps Script **IELvo Drive Uploader**: https://script.google.com/d/1kI8irM-S7zuVLUg_UTe-akjk5V3Wuk9rIqW2pcZuF_u-LivvDSx7vJBE/edit
2. Dán toàn bộ nội dung tệp `Code.gs` vào `Code.gs` trên Apps Script rồi bấm **Save** (`Ctrl+S`).
3. Bấm **Deploy** > **Manage deployments** > biểu tượng bút **Edit** > **Version: New version** > **Deploy** (giữ nguyên *Execute as: Me*, *Who has access: Anyone*).

> Lưu ý: URL Web App và `SECRET_TOKEN` (`ielvo-drive-2026`) giữ nguyên nên không cần cấu hình lại trong ứng dụng.

## Gắn file nghe cho 4 đề Listening có sẵn

4 đề Cambridge Listening hiện có trên Firestore (`cam19-t2-listening`, `cam11-t2-listening`, `cam11-t1-listening`, `cam10-t1-listening`) đang lưu tham chiếu cục bộ (`idb:lis_p...`) và chưa có URL trên `media_urls`.

1. Đăng nhập tài khoản **Quản lý**.
2. Vào **Kho đề** > lọc **Listening** > bấm nút **Gắn Audio** trên từng thẻ đề.
3. Tải file MP3 trực tiếp lên Google Drive (hoặc dán link Google Drive/URL trực tiếp) cho từng Part rồi bấm lưu. Dữ liệu sẽ tự đồng bộ sang `media_urls` và `tests` trên Firestore cho toàn bộ học viên.

## Tệp trong repository

- `index.html`: Toàn bộ ứng dụng IELvo v2 (tự chứa, không cần bước build).
- `Code.gs`: Mã nguồn Google Apps Script (`doGet` CORS audio proxy + `doPost` uploader).
- `README.md`: Hướng dẫn triển khai và kết nối đồng bộ.
