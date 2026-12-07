// Test 3: big file (STL) goes from this device straight to the lab Google Drive.
// 1) Apps Script checks the login and gives a one-time upload link.
// 2) The browser sends the file to that link in 8 MB pieces (resumes a piece if the network drops).
// 3) Apps Script confirms the file size in Drive.
const CHUNK = 8 * 1024 * 1024; // must be a multiple of 256 KB
let idToken = null;

function setRow(id, ok, text) { const el = document.getElementById(id); el.textContent = text; el.className = ok === null ? '' : ok ? 'yes' : 'no'; }
const mb = n => (n / 1048576).toFixed(1) + ' MB';

async function api(action, data) {
  const r = await fetch(BDL_CONFIG.API_URL, {
    method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(Object.assign({ action, idToken }, data))
  });
  const out = await r.json();
  if (!out.ok) throw new Error(out.error);
  return out;
}

function onGoogleLogin(resp) {
  idToken = resp.credential;
  document.getElementById('uploadCard').classList.remove('hidden');
}

// Send one piece; returns {done, file} — 308 means "got it, send the next piece".
function putChunk(url, file, start, end, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Range', `bytes ${start}-${end - 1}/${file.size}`);
    xhr.upload.onprogress = e => onProgress(start + e.loaded);
    xhr.onload = () => {
      if (xhr.status === 308) resolve({ done: false });
      else if (xhr.status === 200 || xhr.status === 201) resolve({ done: true, file: JSON.parse(xhr.responseText) });
      else reject(new Error('Drive replied ' + xhr.status + ' ' + xhr.responseText.slice(0, 120)));
    };
    xhr.onerror = () => reject(new Error('Network error'));
    xhr.send(file.slice(start, end));
  });
}

async function startUpload() {
  const file = document.getElementById('file').files[0];
  if (!file) return;
  const btn = document.getElementById('upBtn'); btn.disabled = true;
  ['rLink', 'rDone', 'rCheck', 'rTime', 'rSpeed'].forEach(id => setRow(id, null, '—'));
  setRow('rFile', null, file.name + ' · ' + mb(file.size));
  const t0 = Date.now();
  try {
    const { uploadUrl } = await api('startUpload', { fileName: file.name, fileSize: file.size });
    setRow('rLink', true, 'OK');
    let start = 0, result = null;
    while (start < file.size) {
      const end = Math.min(start + CHUNK, file.size);
      let tries = 0;
      for (;;) {
        try {
          result = await putChunk(uploadUrl, file, start, end, sent => showProgress(sent, file.size, t0));
          break;
        } catch (e) {
          if (++tries >= 4) throw e;
          setRow('rDone', false, 'Network dropped, retry ' + tries + '…');
          await new Promise(r => setTimeout(r, 2000 * tries));
        }
      }
      start = end;
    }
    const secs = (Date.now() - t0) / 1000;
    setRow('rDone', true, 'OK');
    setRow('rTime', null, secs.toFixed(0) + ' s');
    setRow('rSpeed', null, (file.size / 1048576 / secs).toFixed(1) + ' MB/s');
    const chk = await api('checkUpload', { fileId: result.file.id });
    setRow('rCheck', chk.size === file.size, chk.size === file.size ? 'OK · ' + mb(chk.size) : 'Size differs: ' + mb(chk.size));
  } catch (e) {
    setRow('rDone', false, e.message);
  }
  btn.disabled = false;
}

function showProgress(sent, total, t0) {
  document.getElementById('barFill').style.width = (100 * sent / total).toFixed(1) + '%';
  const secs = (Date.now() - t0) / 1000;
  document.getElementById('progTxt').textContent = mb(sent) + ' of ' + mb(total) + ' · ' + secs.toFixed(0) + ' s';
}

window.onload = () => {
  google.accounts.id.initialize({ client_id: BDL_CONFIG.GOOGLE_CLIENT_ID, callback: onGoogleLogin, ux_mode: 'popup' });
  google.accounts.id.renderButton(document.getElementById('gBtn'), { theme: 'filled_black', size: 'large', shape: 'pill', width: 280 });
};
