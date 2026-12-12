// Hooks on the case form (from the mockup): the case is saved in the Sheet and its files go to Drive.

// The whole mockup submit chain runs first (checks + builds the case + the "Case submitted" card).
// Then we send it to the lab, swap the temporary number for the real one and upload the files.
const _bdlUiSubmit = wzSubmit;
wzSubmit = async function () {
  const n = CASES.length;
  _bdlUiSubmit();
  if (CASES.length === n) return;                    // the form found something missing
  const c = CASES[0], tmp = c.code, done = document.getElementById('wzDone');
  done.classList.add('hidden');
  bdlBusy('<div class="spin"></div><b>Sending your case to the lab…</b>');
  const clinic = (BDL.me.clinics || []).find(x => x.name === DR_ACTIVE_CLINIC) || {};
  const form = JSON.parse(JSON.stringify(c));
  form.notes = (typeof wzNotes === 'function' && wzNotes()) || '';
  form.ic4 = ((c.patient || '').match(/(\d{4})\s*$/) || [])[1] || '';
  form.urgentDate = (c.urgent && c.urgent.date) || '';
  form.redoOf = WZ.redo || '';
  form.files = [...BDL_FILES.values()].map(f => f.name);
  let r;
  try {
    r = await BDL.api('submitCase', { clinicId: clinic.id, case: form });
  } catch (e) {
    CASES.shift();
    bdlBusy(null);
    document.querySelector('#wizardView .wz-steps').classList.remove('hidden');
    wzShowStep(3);
    alert('The case was NOT sent: ' + e.message);
    return;
  }
  c.code = r.caseId;
  if (r.practice) { c.practice = true; done.insertAdjacentHTML('afterbegin', '<div class="notice" style="margin-bottom:10px">🧪 <b>Practice case</b><br>The lab does not make practice cases.</div>'); }
  c.log = { 'Pending Acceptance': bdlFmt(r.receivedAt) };
  done.innerHTML = done.innerHTML.split(tmp).join(r.caseId);
  NOTI.forEach(x => { x.text = x.text.split(tmp).join(r.caseId); });
  await bdlUploadAll(r.caseId);
  bdlBusy(null);
  done.classList.remove('hidden');
  window.scrollTo(0, 0);
};

async function bdlUploadAll(caseId) {
  const files = [...BDL_FILES.values()];
  const failed = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const label = `<b>Uploading file ${i + 1} of ${files.length}</b><br><small class="muted">${esc(f.name)}</small>`;
    bdlBusy(label + '<div class="bar"><i style="width:0%"></i></div>');
    try {
      await bdlUploadFile(caseId, f, sent => {
        const bar = document.querySelector('#bdlBusy .bar i');
        if (bar) bar.style.width = (100 * sent / f.size).toFixed(0) + '%';
      });
    } catch (e) { failed.push(f.name + ' (' + e.message + ')'); }
  }
  BDL_FILES.clear();
  if (failed.length) alert('Case ' + caseId + ' is saved, but these files did not upload:\n' + failed.join('\n') + '\n\nPlease send them to the lab on WhatsApp with the case number.');
}

// A new form starts with no files.
const _bdlWzStart = wzStart;
wzStart = function (o) { BDL_FILES.clear(); return _bdlWzStart(o); };

// T&C: when the doctor presses Next in the terms box, save what was accepted.
const _bdlTnc = tncGate;
tncGate = function (first, after) {
  _bdlTnc(first, function () {
    BDL.api('acceptTerms', { terms: TNC_ACC[CURRENT_DOCTOR] }).catch(e => alert('Terms not saved: ' + e.message));
    if (after) after(); else showDashboard();
  });
};

// "Doctor · Clinic" on the new-case form: the signed-in doctor and the clinic picked at the top.
function bdlDrClinic() { return (CURRENT_DOCTOR || '') + ' · ' + (DR_ACTIVE_CLINIC || ''); }
const _bdlWzStartDc = wzStart;
wzStart = function () { const r = _bdlWzStartDc.apply(this, arguments); const el = document.getElementById('wzDrClinic'); if (el) el.innerHTML = '<b>' + esc(CURRENT_DOCTOR || '') + '</b><span>' + esc(DR_ACTIVE_CLINIC || '') + '</span>'; return r; };
