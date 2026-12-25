// Dán vào script.google.com > Dự án "IELvo Drive Uploader" > Code.gs
// Sau đó bấm Deploy > Manage deployments > Edit (biểu tượng bút) > Version: New version > Deploy
// (Execute as: Me, Who has access: Anyone)
const SECRET_TOKEN = 'ielvo-drive-2026';
const ROOT_FOLDER_ID = '1AIAUJX5wYOAQ7jBvENItqFoqlrYRpRBy'; // Thư mục "IELvo - Bai nop" (bài nộp Speaking, tài liệu)
const ROOT_FOLDER_NAME = 'IELvo - Bai nop';
const LIBRARY_ROOT_ID = '1REnBGjDkZWKxKvQVgqSd5rYSeBMxrcsT'; // Thư mục "Cambridge - IELvo" (Kho đề JSON + Audio)
const LIBRARY_ROOT_NAME = 'Cambridge - IELvo';

function getRootFolder() {
  if (ROOT_FOLDER_ID) {
    try { return DriveApp.getFolderById(ROOT_FOLDER_ID); } catch (e) {}
  }
  const it = DriveApp.getRootFolder().getFoldersByName(ROOT_FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.getRootFolder().createFolder(ROOT_FOLDER_NAME);
}

function getLibraryRootFolder() {
  if (LIBRARY_ROOT_ID) {
    try { return DriveApp.getFolderById(LIBRARY_ROOT_ID); } catch (e) {}
  }
  const it = DriveApp.getRootFolder().getFoldersByName(LIBRARY_ROOT_NAME);
  return it.hasNext() ? it.next() : DriveApp.getRootFolder().createFolder(LIBRARY_ROOT_NAME);
}

function getOrCreateFolder(parent, name) {
  const clean = String(name || 'misc').trim() || 'misc';
  const it = parent.getFoldersByName(clean);
  return it.hasNext() ? it.next() : parent.createFolder(clean);
}

function getOrCreatePath(root, pathStr) {
  const segs = String(pathStr || '').split('/').map(function(s) { return s.trim(); }).filter(Boolean);
  let cur = root;
  for (let i = 0; i < segs.length; i++) {
    cur = getOrCreateFolder(cur, segs[i]);
  }
  return cur;
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function isSkippedFolderName(name) {
  const n = String(name || '').trim().toLowerCase();
  if (!n) return true;
  if (n.indexOf('_') === 0) return true;
  return /(old|backup|cũ|cu\b)/.test(n);
}

function parseCanonicalKey(nameOrPath, fallbackModule) {
  const s = String(nameOrPath || '').toLowerCase();
  let mod = String(fallbackModule || '').toLowerCase();
  if (!mod) {
    if (s.indexOf('listening') >= 0) mod = 'listening';
    else if (s.indexOf('reading') >= 0) mod = 'reading';
    else if (s.indexOf('writing') >= 0) mod = 'writing';
    else if (s.indexOf('speaking') >= 0) mod = 'speaking';
  }
  let bookKey = '';
  let bookLabel = '';
  const mBook = s.match(/(?:cambridge|cam|ielts)\s*0*(\d{1,2})/i);
  if (mBook) {
    const num = parseInt(mBook[1], 10);
    bookKey = 'cam' + num;
    bookLabel = 'Cam ' + num;
  }
  let testNum = 0;
  const mTest = s.match(/(?:^|[\s_\-/])(?:test|t)\s*0*(\d{1,2})(?=$|[\s_\-./])/i);
  if (mTest) testNum = parseInt(mTest[1], 10);

  let partNum = 0;
  const sNoExt = s.replace(/\.[a-z0-9]{2,5}$/i, '');
  const mPart = sNoExt.match(/(?:^|[\s_\-/])(?:part|section|sec|p)\s*0*([1-4])(?=$|[\s_\-/])/i);
  if (mPart) partNum = parseInt(mPart[1], 10);

  const canonTestKey = (bookKey && testNum) ? (bookKey + '-t' + testNum + (mod ? '-' + mod : '')) : '';
  const audioGroupKey = (bookKey && testNum) ? (bookKey + '-t' + testNum) : '';
  return {
    module: mod,
    bookKey: bookKey,
    bookLabel: bookLabel,
    testNum: testNum,
    partNum: partNum,
    canonTestKey: canonTestKey,
    audioGroupKey: audioGroupKey
  };
}

function scanAudioFolderRecursive(folder, relPath, audioMap, stats) {
  const files = folder.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    const fname = f.getName();
    if (!/\.(mp3|m4a|wav|ogg|aac)$/i.test(fname)) continue;
    const fullPath = relPath ? (relPath + '/' + fname) : fname;
    const info = parseCanonicalKey(fullPath, 'listening');
    const fid = f.getId();
    const entry = {
      fileId: fid,
      name: fname,
      path: fullPath,
      size: f.getSize(),
      mimeType: f.getMimeType() || 'audio/mpeg',
      updatedAt: f.getLastUpdated().getTime(),
      streamUrl: 'https://drive.usercontent.google.com/download?id=' + fid + '&export=download&confirm=t',
      viewUrl: 'https://drive.google.com/file/d/' + fid + '/view'
    };
    stats.totalAudioFiles++;
    const key = info.audioGroupKey || ('other-' + relPath.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    if (!audioMap[key]) {
      audioMap[key] = {
        key: key,
        book: info.bookLabel || 'Khac',
        testNum: info.testNum || 0,
        folderPath: relPath,
        full: null,
        parts: [null, null, null, null]
      };
    }
    if (info.partNum >= 1 && info.partNum <= 4) {
      audioMap[key].parts[info.partNum - 1] = entry;
    } else if (/full/i.test(fname) || !audioMap[key].full) {
      audioMap[key].full = entry;
    }
  }
  const subs = folder.getFolders();
  while (subs.hasNext()) {
    const sub = subs.next();
    const sname = sub.getName();
    if (isSkippedFolderName(sname)) continue;
    scanAudioFolderRecursive(sub, relPath ? (relPath + '/' + sname) : sname, audioMap, stats);
  }
}

function scanJsonFolderRecursive(folder, mod, relPath, outList) {
  const files = folder.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    const fname = f.getName();
    if (!/\.json$/i.test(fname)) continue;
    if (/^catalog\.json$/i.test(fname)) continue;
    const fullPath = relPath ? (relPath + '/' + fname) : fname;
    const parsed = parseCanonicalKey(fullPath, mod);
    const isV3 = /v3|standard/i.test(relPath);
    outList.push({
      fileId: f.getId(),
      name: fname,
      path: fullPath,
      folderPath: relPath,
      module: mod,
      book: parsed.bookLabel || 'Khac',
      bookKey: parsed.bookKey || 'khac',
      testNum: parsed.testNum || 0,
      canonKey: parsed.canonTestKey || (mod + ':' + fname.replace(/\.json$/i, '').toLowerCase()),
      audioGroupKey: parsed.audioGroupKey || '',
      isV3: isV3,
      size: f.getSize(),
      updatedAt: f.getLastUpdated().getTime()
    });
  }
  const subs = folder.getFolders();
  while (subs.hasNext()) {
    const sub = subs.next();
    const sname = sub.getName();
    if (isSkippedFolderName(sname)) continue;
    scanJsonFolderRecursive(sub, mod, relPath ? (relPath + '/' + sname) : sname, outList);
  }
}

function scanLibraryCatalog(preferV3) {
  const root = getLibraryRootFolder();
  const audioMap = {};
  const stats = { totalAudioFiles: 0 };
  const audioIt = root.getFoldersByName('Audio');
  if (audioIt.hasNext()) {
    scanAudioFolderRecursive(audioIt.next(), 'Audio', audioMap, stats);
  }

  const modFolders = [
    { name: 'Listening', mod: 'listening' },
    { name: 'Reading', mod: 'reading' },
    { name: 'Writing', mod: 'writing' },
    { name: 'Speaking', mod: 'speaking' }
  ];
  const rawItems = [];
  for (let i = 0; i < modFolders.length; i++) {
    const mf = modFolders[i];
    const it = root.getFoldersByName(mf.name);
    if (it.hasNext()) {
      scanJsonFolderRecursive(it.next(), mf.mod, mf.name, rawItems);
    }
  }

  const bestMap = {};
  for (let i = 0; i < rawItems.length; i++) {
    const cur = rawItems[i];
    const prev = bestMap[cur.canonKey];
    if (!prev) {
      bestMap[cur.canonKey] = cur;
      continue;
    }
    if (preferV3 && cur.isV3 !== prev.isV3) {
      if (cur.isV3) bestMap[cur.canonKey] = cur;
    } else if (cur.updatedAt > prev.updatedAt) {
      bestMap[cur.canonKey] = cur;
    }
  }

  const items = [];
  const keys = Object.keys(bestMap);
  for (let i = 0; i < keys.length; i++) {
    const it = bestMap[keys[i]];
    if (it.module === 'listening' && it.audioGroupKey && audioMap[it.audioGroupKey]) {
      it.audio = audioMap[it.audioGroupKey];
    } else {
      it.audio = null;
    }
    items.push(it);
  }
  items.sort(function(a, b) {
    if (a.book !== b.book) return a.book.localeCompare(b.book, undefined, { numeric: true });
    if (a.testNum !== b.testNum) return a.testNum - b.testNum;
    return a.module.localeCompare(b.module);
  });

  return {
    ok: true,
    version: Date.now(),
    libraryRootId: root.getId(),
    libraryRootName: root.getName(),
    totalRawJson: rawItems.length,
    totalTests: items.length,
    totalAudioFiles: stats.totalAudioFiles,
    audioMap: audioMap,
    items: items
  };
}

function getModuleFolderName(mod) {
  const m = String(mod || '').toLowerCase();
  if (m === 'listening') return 'Listening';
  if (m === 'reading') return 'Reading';
  if (m === 'writing') return 'Writing';
  if (m === 'speaking') return 'Speaking';
  return 'Other';
}

function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    const action = String(p.action || '').trim();
    if (action === 'ping' || (!p.id && !action)) {
      return jsonOut({
        ok: true,
        service: 'IELvo Drive Sync v3',
        version: 3,
        supportsGetProxy: true,
        supportsCatalog: true,
        supportsSaveTestJson: true,
        libraryRootId: LIBRARY_ROOT_ID
      });
    }
    if (SECRET_TOKEN && p.token !== SECRET_TOKEN) {
      return jsonOut({ ok: false, error: 'Sai token' });
    }
    if (action === 'catalog') {
      const preferV3 = p.preferV3 !== '0';
      return jsonOut(scanLibraryCatalog(preferV3));
    }
    if (action === 'testJson') {
      const rawIds = String(p.fileIds || p.fileId || '').split(',').map(function(s) { return s.trim(); }).filter(Boolean).slice(0, 10);
      if (!rawIds.length) {
        return jsonOut({ ok: false, error: 'Thieu fileId / fileIds' });
      }
      const files = [];
      for (let i = 0; i < rawIds.length; i++) {
        try {
          const f = DriveApp.getFileById(rawIds[i]);
          const txt = f.getBlob().getDataAsString('UTF-8');
          const parsed = JSON.parse(txt);
          files.push({
            fileId: f.getId(),
            name: f.getName(),
            size: f.getSize(),
            updatedAt: f.getLastUpdated().getTime(),
            data: parsed
          });
        } catch (fileErr) {
          files.push({ fileId: rawIds[i], error: String(fileErr) });
        }
      }
      return jsonOut({ ok: true, files: files });
    }
    // Default: CORS audio/media proxy by fileId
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
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (SECRET_TOKEN && body.token !== SECRET_TOKEN) {
      return jsonOut({ ok: false, error: 'Sai token' });
    }
    const action = String(body.action || 'uploadMedia').trim();
    if (action === 'saveTestJson') {
      const modFolderName = getModuleFolderName(body.module);
      const libRoot = getLibraryRootFolder();
      const targetDir = body.subPath
        ? getOrCreatePath(libRoot, String(body.subPath))
        : getOrCreateFolder(libRoot, modFolderName);
      const rawName = String(body.fileName || ('test_' + Date.now() + '.json')).trim();
      const fileName = /\.json$/i.test(rawName) ? rawName : (rawName + '.json');
      const jsonStr = typeof body.json === 'string' ? body.json : JSON.stringify(body.test || body.data || {}, null, 2);
      const existing = targetDir.getFilesByName(fileName);
      let file;
      if (existing.hasNext()) {
        file = existing.next();
        file.setContent(jsonStr);
      } else {
        file = targetDir.createFile(Utilities.newBlob(jsonStr, 'application/json', fileName));
      }
      return jsonOut({
        ok: true,
        action: 'saveTestJson',
        fileId: file.getId(),
        fileName: file.getName(),
        folderPath: body.subPath || modFolderName,
        updatedAt: file.getLastUpdated().getTime()
      });
    }
    // Upload media (audio / image / pdf)
    const root = body.root === 'library' ? getLibraryRootFolder() : getRootFolder();
    const targetPath = body.subPath ? String(body.subPath) : String(body.folder || 'listening');
    const sub = getOrCreatePath(root, targetPath);
    const bytes = Utilities.base64Decode(String(body.base64 || ''));
    const fileName = String(body.fileName || ('audio_' + Date.now() + '.mp3')).trim();
    const mimeType = String(body.mimeType || 'audio/mpeg');
    const existingMedia = sub.getFilesByName(fileName);
    let file;
    if (existingMedia.hasNext() && body.replaceExisting !== false) {
      const old = existingMedia.next();
      try { old.setTrashed(true); } catch (e) {}
    }
    const blob = Utilities.newBlob(bytes, mimeType, fileName);
    file = sub.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    const id = file.getId();
    return jsonOut({
      ok: true,
      id: id,
      fileName: file.getName(),
      folderPath: targetPath,
      viewUrl: 'https://drive.google.com/file/d/' + id + '/view',
      streamUrl: 'https://drive.usercontent.google.com/download?id=' + id + '&export=download&confirm=t'
    });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}
