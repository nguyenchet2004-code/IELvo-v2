// Dán vào script.google.com > Dự án "IELvo Drive Uploader" > Code.gs
// Sau đó bấm Deploy > Manage deployments > Edit (biểu tượng bút) > Version: New version > Deploy
// (Execute as: Me, Who has access: Anyone)
const SECRET_TOKEN = 'ielvo-drive-2026';
const ROOT_FOLDER_ID = '1AIAUJX5wYOAQ7jBvENItqFoqlrYRpRBy'; // Thư mục "IELvo - Bai nop" (tự tạo nếu không tồn tại)
const ROOT_FOLDER_NAME = 'IELvo - Bai nop';

function getRootFolder() {
  if (ROOT_FOLDER_ID) {
    try { return DriveApp.getFolderById(ROOT_FOLDER_ID); } catch (e) {}
  }
  const it = DriveApp.getRootFolder().getFoldersByName(ROOT_FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.getRootFolder().createFolder(ROOT_FOLDER_NAME);
}

function getOrCreateFolder(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (!p.id) {
      return jsonOut({ ok: true, service: 'IELvo Drive Proxy v2', supportsGetProxy: true });
    }
    if (SECRET_TOKEN && p.token !== SECRET_TOKEN) {
      return jsonOut({ ok: false, error: 'Sai token' });
    }
    const file = DriveApp.getFileById(String(p.id).trim());
    const size = file.getSize();
    if (size > 20 * 1024 * 1024) {
      return jsonOut({ ok: false, error: 'File vượt quá 20MB. Hãy tách audio lẻ từng Part (<15MB) hoặc dùng Cloudflare R2.' });
    }
    const blob = file.getBlob();
    return jsonOut({
      ok: true,
      id: file.getId(),
      name: file.getName(),
      mimeType: blob.getContentType() || 'audio/mpeg',
      size: size,
      base64: Utilities.base64Encode(blob.getBytes())
    });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    if (SECRET_TOKEN && body.token !== SECRET_TOKEN) {
      return jsonOut({ ok: false, error: 'Sai token' });
    }
    const root = getRootFolder();
    const sub = getOrCreateFolder(root, String(body.folder || 'listening'));
    const bytes = Utilities.base64Decode(String(body.base64 || ''));
    const blob = Utilities.newBlob(bytes, String(body.mimeType || 'audio/mpeg'), String(body.fileName || ('audio_' + Date.now() + '.mp3')));
    const file = sub.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    const id = file.getId();
    return jsonOut({
      ok: true,
      id: id,
      viewUrl: 'https://drive.google.com/file/d/' + id + '/view',
      streamUrl: 'https://drive.usercontent.google.com/download?id=' + id + '&export=download&confirm=t'
    });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}
