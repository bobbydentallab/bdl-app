// Top bar like the PROSmile app: page title + "Window Owner" under it, and the person's photo at the top right.
// Tapping the photo opens the menu: switch window (Doctor / Lab / Owner / Planner), practice mode, this phone, sign out.
// The sidebar shows icon + label (no open/close arrow); the old switch / sign-out buttons in the sidebar are hidden (app.css).

const BDL_WIN = { doctor: ['🩺', 'Doctor'], lab: ['🔬', 'Lab'], owner: ['👑', 'Owner'], planner: ['📐', 'Planner'] };
function bdlWinHere() {
  const d = document.getElementById('doctorApp');
  if (d && !d.classList.contains('hidden')) return 'doctor';
  return bdlOwnerMe() ? bdlPortal() : 'lab';
}
function bdlWinList() {
  const r = (BDL.me && BDL.me.roles) || [];
  if (bdlOwnerMe()) return ['owner', 'doctor', 'lab', 'planner'].filter(k => k !== 'doctor' || r.includes('doctor'));
  return ['doctor', 'lab'].filter(k => k === 'doctor' ? r.includes('doctor') : r.includes('staff'));
}
function bdlWho() {
  const u = (BDL.me && BDL.me.user) || {}, d = (BDL.me && BDL.me.doctor) || {}, s = (BDL.lab && BDL.lab.me) || {};
  return { name: d.name || s.name || u.name || u.email || '', email: u.email || d.email || '', pic: u.picture || '' };
}
function bdlAvatarHtml(size) {
  const w = bdlWho(), ini = (w.name.replace(/^Dr\.?\s+/i, '').match(/\b\w/g) || ['?']).slice(0, 2).join('').toUpperCase();
  return w.pic ? `<img src="${esc(w.pic)}" alt="" referrerpolicy="no-referrer" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;display:block">`
    : `<span style="width:${size}px;height:${size}px;border-radius:50%;background:#111;color:var(--gold);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${Math.round(size / 2.6)}px">${esc(ini)}</span>`;
}

// Page title: "STAFF PORTAL / WORK BOARD" → "Work Board".
function bdlTitleFix(el) {
  if (!el) return;
  const raw = el.textContent || '', last = raw.split('/').pop().trim();
  const nice = last === last.toUpperCase() ? last.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) : last;
  if (nice && nice !== raw) el.textContent = nice;
}

function bdlTopBar() {
  if (document.body.classList.contains('bdl-pc') || !BDL.me) return;
  const here = bdlWinHere();
  document.querySelectorAll('.app .main').forEach(main => {
    const top = main.querySelector('.top'); if (!top) return;
    top.dataset.win = 'Window ' + BDL_WIN[here][1];
    let a = main.querySelector('.bdl-avatar');
    if (!a) {
      main.insertAdjacentHTML('afterbegin', '<button class="bdl-avatar" onclick="bdlWinMenu()" aria-label="Switch window"></button>');
      a = main.querySelector('.bdl-avatar');
      const t = top.querySelector('b') || top;
      new MutationObserver(() => bdlTitleFix(top.querySelector('b') || top)).observe(top, { childList: true, subtree: true, characterData: true });
      bdlTitleFix(t);
    }
    a.innerHTML = bdlAvatarHtml(44);
  });
}

function bdlWinMenu() {
  const here = bdlWinHere(), w = bdlWho();
  const mode = here === 'doctor' && document.getElementById('bdlModeBtn');
  const row = (ic, label, on, act) => `<button class="bdl-wm-row${on ? ' on' : ''}" onclick="${act}"><i>${ic}</i><span>${label}</span>${on ? '<b>✓</b>' : ''}</button>`;
  document.getElementById('bdlWinMenu')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div id="bdlWinMenu" onclick="if(event.target===this)this.remove()"><div class="bdl-wm">
    <div class="bdl-wm-me">${bdlAvatarHtml(52)}<div><b>${esc(w.name)}</b><small>${esc(w.email)}</small></div></div>
    <div class="bdl-wm-cap">WINDOW</div>
    ${bdlWinList().map(k => row(BDL_WIN[k][0], 'Window ' + BDL_WIN[k][1], k === here, k === here ? "document.getElementById('bdlWinMenu').remove()" : `bdlSwitchSide('${k}')`)).join('')}
    <div class="bdl-wm-cap">THIS PHONE</div>
    ${mode ? row(bdlPracticeOn() ? '🦷' : '🧪', bdlPracticeOn() ? 'Switch to real cases' : 'Practice mode', false, "document.getElementById('bdlWinMenu').remove();document.getElementById('bdlModeBtn').click()") : ''}
    ${row('📱', 'Notifications & app lock', false, "document.getElementById('bdlWinMenu').remove();bdlPhoneOpen()")}
    ${row('⏻', 'Sign out', false, "if(confirm('Sign out of BDL on this device?'))BDL.signOut()")}
  </div></div>`);
}

const _bdlTopSide = bdlSideExtras;
bdlSideExtras = function () { _bdlTopSide.apply(this, arguments); setTimeout(bdlTopBar, 60); };
const _bdlTopLab = bdlLabMenus;
bdlLabMenus = function () { const r = _bdlTopLab.apply(this, arguments); setTimeout(bdlTopBar, 60); return r; };
