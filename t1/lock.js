// App lock with Face ID / fingerprint / Windows Hello (WebAuthn, platform authenticator).
// Test only: the check happens on the device. In the real app the Google login
// (test 2) protects the data; this lock stops someone else opening the app on the phone.
const RELOCK_AFTER_MS = 60 * 1000; // lock again after 1 minute in the background
let hiddenAt = 0;

const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const randomBytes = n => crypto.getRandomValues(new Uint8Array(n));

function lockMsg(text) { document.getElementById('lockMsg').textContent = text; }
function showLock(on) { document.getElementById('lock').classList.toggle('hidden', !on); }

async function setupLock() {
  try {
    const cred = await navigator.credentials.create({ publicKey: {
      challenge: randomBytes(32),
      rp: { name: 'Bobby Dental Lab' },
      user: { id: randomBytes(16), name: 'bdl-lock', displayName: 'BDL app lock' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
      timeout: 60000
    }});
    localStorage.setItem('bdlCredId', b64u(cred.rawId));
    document.getElementById('setupMsg').textContent = 'Lock is on. Close the app and open it again to test.';
    runChecks();
  } catch (e) {
    document.getElementById('setupMsg').textContent = 'Could not set up: ' + e.name + ' — ' + e.message;
  }
}

async function unlock() {
  const id = localStorage.getItem('bdlCredId');
  if (!id) { showLock(false); return; }
  lockMsg('Waiting for Face ID / fingerprint…');
  try {
    const a = await navigator.credentials.get({ publicKey: {
      challenge: randomBytes(32),
      allowCredentials: [{ type: 'public-key', id: unb64u(id), transports: ['internal'] }],
      userVerification: 'required',
      timeout: 60000
    }});
    const flags = new Uint8Array(a.response.authenticatorData)[32];
    if (!(flags & 0x04)) { lockMsg('Not verified. Try again.'); return; }
    showLock(false);
    document.getElementById('lastUnlock').textContent = new Date().toLocaleTimeString();
  } catch (e) {
    lockMsg(e.name === 'NotAllowedError' ? 'Cancelled. Tap Unlock to try again.' : e.name + ': ' + e.message);
  }
}

function resetLock() {
  localStorage.removeItem('bdlCredId');
  document.getElementById('setupMsg').textContent = 'Lock removed on this device.';
  runChecks();
}

function startLock() {
  if (localStorage.getItem('bdlCredId')) showLock(true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt > RELOCK_AFTER_MS && localStorage.getItem('bdlCredId')) {
      showLock(true); lockMsg('Locked after 1 minute away.');
    }
  });
}
