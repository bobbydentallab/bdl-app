// Talks to the BDL API (Apps Script). Keeps the session key on this device.
const BDL = {
  session: localStorage.getItem('bdl.session') || '',
  me: null,

  async api(action, data) {
    const body = Object.assign({ action: action, session: BDL.session }, data || {});
    let res;
    try {
      res = await fetch(BDL_CONFIG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    } catch (e) { throw new Error('No connection. Check your internet and try again.'); }
    const j = await res.json();
    if (!j.ok) {
      if (j.error === 'SIGNED_OUT') { BDL.setSession(''); bdlGate.signIn(); }
      throw new Error(j.error === 'SIGNED_OUT' ? 'Please sign in again.' : j.error);
    }
    return j;
  },

  setSession(key) {
    BDL.session = key;
    if (key) localStorage.setItem('bdl.session', key); else localStorage.removeItem('bdl.session');
  },

  async signOut() {
    try { await BDL.api('logout'); } catch (e) { /* already signed out */ }
    BDL.setSession('');
    location.reload();
  }
};

// '20 Nov, 09:14' — the date style used across the app.
function bdlFmt(v, withTime) {
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d)) return String(v);
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
  const t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  return d.getDate() + ' ' + m + (withTime === false ? '' : ', ' + t);
}
