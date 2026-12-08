// Sends a file from this device straight into the case folder in the lab Google Drive,
// in 8 MB pieces (a piece is sent again if the network drops). Proven in Phase 0 test 3.
const BDL_CHUNK = 8 * 1024 * 1024;   // must be a multiple of 256 KB

async function bdlUploadFile(caseId, file, onProgress) {
  const { uploadUrl } = await BDL.api('caseUpload', { caseId: caseId, fileName: file.name, fileSize: file.size });
  let start = 0;
  while (start < file.size) {
    const end = Math.min(start + BDL_CHUNK, file.size);
    for (let tries = 1; ; tries++) {
      try { await bdlPutChunk(uploadUrl, file, start, end, sent => onProgress && onProgress(sent)); break; }
      catch (e) { if (tries >= 4) throw e; await new Promise(r => setTimeout(r, 2000 * tries)); }
    }
    start = end;
  }
}

function bdlPutChunk(url, file, start, end, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Range', `bytes ${start}-${end - 1}/${file.size}`);
    xhr.upload.onprogress = e => onProgress(start + e.loaded);
    xhr.onload = () => (xhr.status === 308 || xhr.status === 200 || xhr.status === 201) ? resolve() : reject(new Error('Drive replied ' + xhr.status));
    xhr.onerror = () => reject(new Error('Network error'));
    xhr.send(file.slice(start, end));
  });
}

// Every file the doctor picks anywhere in the case form (STL, photos, drawings) is kept here,
// then uploaded into the case folder after the case gets its number.
const BDL_FILES = new Map();
document.addEventListener('change', e => {
  const t = e.target;
  if (!t || t.type !== 'file' || !t.closest('#wizardView')) return;
  [...t.files].forEach(f => BDL_FILES.set(f.name + '|' + f.size, f));
}, true);

function bdlBusy(html) {
  let b = document.getElementById('bdlBusy');
  if (html === null) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'bdlBusy'; b.className = 'bdl-busy'; document.body.appendChild(b); }
  b.innerHTML = '<div>' + html + '</div>';
}
