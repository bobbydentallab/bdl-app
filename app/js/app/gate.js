// Full-screen gate shown before the portal: loading, Google sign-in, first-time registration.
const bdlGate = {
  el: null,
  show(html) {
    if (!this.el) {
      this.el = document.createElement('div');
      this.el.className = 'bdl-gate';
      document.body.appendChild(this.el);
    }
    this.el.classList.remove('hidden');
    this.el.innerHTML = '<div class="gate-card"><img class="gate-logo" src="assets/bdl-logo-light.jpg" alt="Bobby Dental Lab">' + html + '</div>';
  },
  hide() { if (this.el) this.el.classList.add('hidden'); },
  loading(msg) { this.show('<div class="spin"></div><p class="muted" style="text-align:center">' + esc(msg || 'Loading…') + '</p>'); },
  error(msg, retry) {
    this.show('<h2>Something went wrong</h2><div class="err">' + esc(msg) + '</div><div class="gate-actions"><button class="btn" onclick="BDL.signOut()">Sign out</button><button class="btn primary" onclick="bdlBoot()">Try again</button></div>');
  },

  signIn() {
    this.show('<div class="eyebrow">BDL LAB PORTAL</div><h2>Sign in</h2><p class="muted">Use your own Google (Gmail) account. Doctors, clinic staff and lab staff all sign in here.</p><div class="gbtn" id="gBtn"><div class="spin"></div></div><p class="muted" style="font-size:12px;text-align:center">You stay signed in on this device for 30 days.</p>');
    bdlWhenGoogle(() => {
      google.accounts.id.initialize({ client_id: BDL_CONFIG.GOOGLE_CLIENT_ID, callback: r => bdlGate.gotGoogle(r.credential) });
      document.getElementById('gBtn').innerHTML = '';
      google.accounts.id.renderButton(document.getElementById('gBtn'), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with' });
    });
  },
  async gotGoogle(idToken) {
    this.loading('Signing in…');
    try {
      const r = await BDL.api('login', { idToken: idToken });
      BDL.setSession(r.session);
      bdlBoot();
    } catch (e) { this.error(e.message); }
  }
};

function bdlWhenGoogle(fn) {
  if (window.google && google.accounts && google.accounts.id) return fn();
  if (!document.getElementById('gsiScript')) {
    const s = document.createElement('script');
    s.id = 'gsiScript'; s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    document.head.appendChild(s);
  }
  setTimeout(() => bdlWhenGoogle(fn), 200);
}
