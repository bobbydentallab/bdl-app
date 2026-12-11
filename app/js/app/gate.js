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

  // Step 1: who are you? (decides which Google account to use and what the first login asks)
  signIn() {
    const card = (k, title, sub) => `<button class="clinic-opt" onclick="bdlGate.pickRole('${k}')"><b>${title}</b><small>${sub}</small></button>`;
    this.show(`<div class="eyebrow">BDL LAB PORTAL</div><h2>Welcome! Who are you?</h2><p class="muted">Choose one. It tells you which Google account to sign in with.</p>
      ${card('doctor', '🦷 Doctor', 'I submit cases. My clinic pays the lab.')}
      ${card('doctorOwner', '🦷 Doctor + clinic owner', 'I submit cases and handle my clinic’s payments myself.')}
      ${card('admin', '🧾 Clinic admin', 'I handle the clinic’s invoices and payments. I am not a doctor.')}
      ${card('staff', '🛠 BDL staff', 'I work at Bobby Dental Lab.')}
      <div class="notice" style="margin-top:10px;font-size:13px"><b>Doctors: your clinic must be registered first.</b> One person does it once — either the clinic owner (<b>Doctor + clinic owner</b>) or the <b>Clinic admin</b>. After that, every doctor of the clinic chooses <b>Doctor</b> and picks the clinic from the list.</div>`);
  },
  pickRole(role) {
    localStorage.setItem('bdl.role', role);
    const tip = {
      doctor: 'Sign in with <b>your own personal Gmail</b> — the one you use every day. Your cases follow you even if you change clinic.<br><br>Can’t find your clinic in the list later? Ask your clinic owner or clinic admin to register it first.',
      doctorOwner: 'Sign in with <b>your own personal Gmail</b>. You will register your clinic next (company name + SSM no).<br><br>Tip: put <b>the clinic’s Gmail</b> as Billing email. Your clinic admin can then sign in with it as <b>Clinic admin</b> — no need to register the clinic again.',
      admin: 'Sign in with <b>the clinic’s Gmail</b> — the email invoices should go to (e.g. klinikanda@gmail.com). If the admin changes, the next person uses the same account.',
      staff: 'Sign in with <b>your own Gmail</b> that Dr Bobby registered for you.'
    }[role];
    const name = { doctor: 'Doctor', doctorOwner: 'Doctor + clinic owner', admin: 'Clinic admin', staff: 'BDL staff' }[role];
    this.show(`<div class="eyebrow">BDL LAB PORTAL · ${name.toUpperCase()}</div><h2>Sign in</h2>
      <div class="notice" style="margin-top:8px">${tip}</div>
      <div class="gbtn" id="gBtn"><div class="spin"></div></div>
      <p class="muted" style="font-size:12px;text-align:center">Wrong account showing? Tap the small ⌄ on the button to choose another one.<br>You stay signed in on this device for 30 days.</p>
      <div class="gate-actions"><button class="btn" onclick="bdlGate.signIn()">← Change</button><span></span></div>`);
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
