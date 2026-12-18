// App lock with Face ID / fingerprint (WebAuthn on this phone). Optional, per phone.
// The Google sign-in protects the data; this lock stops someone else opening the app on an unlocked phone.
// Locks when the app opens, and again after 1 minute in the background. The Print PC never locks.
const BDL_LOCK = { key: 'bdl.lockId', away: 60 * 1000, hiddenAt: 0 };
const lkB64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const lkUnB64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const lkRand = n => crypto.getRandomValues(new Uint8Array(n));
const bdlLockOn = () => !!localStorage.getItem(BDL_LOCK.key);
const bdlLockPC = () => !!localStorage.getItem('bdl.printkey') || document.body.classList.contains('bdl-pc');

async function bdlLockCan() {
  try { return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch (e) { return false; }
}
function bdlLockShow(msg) {
  if (bdlLockPC()) return;
  let o = document.getElementById('bdlLock');
  if (!o) {
    document.body.insertAdjacentHTML('beforeend', `<div id="bdlLock" style="position:fixed;inset:0;z-index:99999;background:#111;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;padding:24px">
      <img src="assets/bdl-logo-dark.png" alt="BDL" style="max-width:160px" onerror="this.remove()"><b style="font-size:20px">BDL is locked</b>
      <span id="bdlLockMsg" style="color:#bbb">Use Face ID or your fingerprint.</span>
      <button class="btn primary" onclick="bdlUnlock()" style="min-width:200px">🔓 Unlock</button></div>`);
    o = document.getElementById('bdlLock');
  }
  o.style.display = 'flex';
  if (msg) document.getElementById('bdlLockMsg').textContent = msg;
}
async function bdlUnlock() {
  const id = localStorage.getItem(BDL_LOCK.key), o = document.getElementById('bdlLock');
  if (!id) { if (o) o.style.display = 'none'; return; }
  if (BDL_LOCK.busy) return;                                  // one fingerprint prompt at a time
  BDL_LOCK.busy = true;
  const m = document.getElementById('bdlLockMsg'); m.textContent = 'Waiting for Face ID / fingerprint…';
  try {
    const a = await navigator.credentials.get({ publicKey: { challenge: lkRand(32), allowCredentials: [{ type: 'public-key', id: lkUnB64(id), transports: ['internal'] }], userVerification: 'required', timeout: 60000 } });
    if (!(new Uint8Array(a.response.authenticatorData)[32] & 0x04)) { m.textContent = 'Not verified. Try again.'; return; }
    o.style.display = 'none';
    sessionStorage.setItem('bdl.unlockedAt', String(Date.now()));
  } catch (e) { m.textContent = e.name === 'NotAllowedError' ? 'Cancelled. Tap Unlock to try again.' : 'Could not unlock: ' + e.message; }
  finally { BDL_LOCK.busy = false; BDL_LOCK.hiddenAt = 0; }
}
async function bdlLockSet(on) {
  if (!on) { if (confirm('Turn off the app lock on this phone?')) localStorage.removeItem(BDL_LOCK.key); return !bdlLockOn(); }
  if (!(await bdlLockCan())) { alert('This phone has no Face ID / fingerprint for apps.\nTurn on a screen lock with fingerprint first.'); return false; }
  try {
    const cred = await navigator.credentials.create({ publicKey: { challenge: lkRand(32), rp: { name: 'Bobby Dental Lab' },
      user: { id: lkRand(16), name: 'bdl-lock', displayName: 'BDL app lock' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000 } });
    localStorage.setItem(BDL_LOCK.key, lkB64(cred.rawId)); toast('App lock on'); return true;
  } catch (e) { alert('Not turned on: ' + (e.name === 'NotAllowedError' ? 'cancelled.' : e.message)); return false; }
}

// "This phone" card: notifications + app lock. Used by doctor Settings and the lab side menu.
function bdlPhoneCard() {
  const on = bdlPushOnNow(), lk = bdlLockOn();
  return `<p style="margin-top:0"><b>Phone notifications</b><br><span class="muted">${on ? 'On for this phone.' : 'Off on this phone.'}<br>Turn on for each phone you use.</span></p>
    <div class="actions" style="margin-bottom:14px"><span></span>${on ? '<button class="btn" onclick="bdlPushTest(this)">Send a test</button>' : ''}<button class="btn primary" onclick="bdlPushOn(this).then(ok=>ok&&bdlPhoneRedraw())">🔔 ${on ? 'Turn on again' : 'Turn on notifications'}</button></div>
    <p><b>App lock (Face ID / fingerprint)</b><br><span class="muted">${lk ? 'On. Asked when the app opens and after 1 minute away.' : 'Off on this phone.'}</span></p>
    <div class="actions"><span></span><button class="btn ${lk ? '' : 'primary'}" onclick="bdlLockSet(${!lk}).then(()=>bdlPhoneRedraw())">🔒 ${lk ? 'Turn off app lock' : 'Turn on app lock'}</button></div>`;
}
function bdlPhoneRedraw() {
  const m = document.getElementById('bdlPhoneBody'); if (m) { m.innerHTML = bdlPhoneCard(); return; }
  if (typeof showDoctorSettings === 'function' && document.getElementById('dsBody')) showDoctorSettings('noti');
}
function bdlPhoneOpen() { openModal(`<div class="eyebrow">THIS PHONE</div><h2 style="margin:4px 0 10px">Notifications & app lock</h2><div id="bdlPhoneBody">${bdlPhoneCard()}</div><div class="actions"><span></span><button class="btn" onclick="closeModal()">Close</button></div>`); }

const _bdlLockLab = bdlLabMenus;
bdlLabMenus = function () {
  const r = _bdlLockLab.apply(this, arguments);
  const side = document.querySelector('#staffApp .side');
  if (side && !document.getElementById('bdlPhoneBtn') && !bdlLockPC()) {
    side.insertAdjacentHTML('beforeend', '<button id="bdlPhoneBtn" class="bdl-signout" onclick="bdlPhoneOpen()">📱 <span>This phone</span></button>');
    const out = document.getElementById('bdlLabOut'); if (out) out.before(document.getElementById('bdlPhoneBtn'));
  }
  return r;
};

// Just unlocked (e.g. the page reloads when switching Doctor ⇄ Lab portal): no second fingerprint.
const bdlJustUnlocked = () => Date.now() - Number(sessionStorage.getItem('bdl.unlockedAt') || 0) < BDL_LOCK.away;
if (bdlLockOn() && !localStorage.getItem('bdl.printkey') && !bdlJustUnlocked()) { bdlLockShow(); setTimeout(bdlUnlock, 300); }
document.addEventListener('visibilitychange', () => {
  if (BDL_LOCK.busy) return;                                  // the fingerprint dialog itself hides the page
  if (document.hidden) BDL_LOCK.hiddenAt = Date.now();
  else if (BDL_LOCK.hiddenAt && Date.now() - BDL_LOCK.hiddenAt > BDL_LOCK.away && bdlLockOn()) { bdlLockShow('Locked after 1 minute away.'); setTimeout(bdlUnlock, 300); }
});
