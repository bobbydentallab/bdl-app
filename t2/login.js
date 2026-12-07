// Test 2: Google Sign-In → Apps Script checks the login and replies with who you are.
function setRow(id, ok, text) { const el = document.getElementById(id); el.textContent = text; el.className = ok === null ? '' : ok ? 'yes' : 'no'; }

// Read the name inside the Google login ticket (display only — the server does the real check).
function readTicket(jwt) {
  const part = jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(decodeURIComponent(escape(atob(part))));
}

async function onGoogleLogin(resp) {
  const t = readTicket(resp.credential);
  setRow('rGoogle', true, 'OK');
  setRow('rEmail', null, t.email);
  setRow('rName', null, t.name || '—');
  document.getElementById('signOut').classList.remove('hidden');
  if (!BDL_CONFIG.API_URL) { setRow('rServer', false, 'Server not connected yet'); return; }
  setRow('rServer', null, 'Checking…');
  const start = Date.now();
  try {
    const r = await fetch(BDL_CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // plain text avoids a CORS pre-check
      body: JSON.stringify({ action: 'whoami', idToken: resp.credential })
    });
    const data = await r.json();
    if (data.ok) setRow('rServer', true, 'OK · ' + data.user.email);
    else setRow('rServer', false, data.error);
  } catch (e) {
    setRow('rServer', false, 'No reply: ' + e.message);
  }
  setRow('rTime', null, ((Date.now() - start) / 1000).toFixed(1) + ' s');
}

function signOut() {
  google.accounts.id.disableAutoSelect();
  ['rGoogle', 'rServer', 'rEmail', 'rName', 'rTime'].forEach(id => setRow(id, null, '—'));
  document.getElementById('signOut').classList.add('hidden');
}

window.onload = () => {
  google.accounts.id.initialize({ client_id: BDL_CONFIG.GOOGLE_CLIENT_ID, callback: onGoogleLogin, ux_mode: 'popup' });
  google.accounts.id.renderButton(document.getElementById('gBtn'), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', width: 280 });
};
