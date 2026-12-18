// Design approval (server: design.gs, tab Designs).
// Lab: on the case page, upload the design files → "Send design vN to the doctor".
// Doctor: ✅ Awaiting approval (mockup page) → approve, or ask for a revision (max 3 free). Every answer is logged.

const bdlDriveView = id => 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/view';
const bdlDriveDown = id => 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(id);
const bdlDriveThumb = id => 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w800';

// Server design → the shape the mockup screens read (c.design.status 'ready' = waiting for the doctor).
function bdlUiDesign(d) {
  if (!d) return undefined;
  const ok = d.status === 'Approved' || d.status === 'Auto-approved';
  return {
    pref: 'show', status: d.status === 'Waiting' ? 'ready' : ok ? 'approved' : d.status === 'Revision' ? 'changes' : 'waiting',
    rev: d.revUsed, max: d.max, auto: d.autoAt ? bdlFmt(d.autoAt) : '', smile: false, digital: d.digital, ok: ok, raw: d
  };
}

// Approval log (mockup table on Awaiting approval): one line per answer.
const _bdlDsgFill = bdlFill;
bdlFill = function (me, cases) {
  _bdlDsgFill(me, cases);
  APPROVAL_LOG.splice(0);
  CASES.forEach(c => (c.design && c.design.raw ? c.design.raw.versions : []).forEach(v => {
    if (!v.answeredAt) return;
    APPROVAL_LOG.push({ t: new Date(v.answeredAt).getTime(), code: c.code, ver: 'v' + v.v, act: v.status === 'Revision' ? 'Revision requested' : 'Approved',
      by: v.status === 'Auto-approved' ? 'Auto (no reply)' : v.answeredBy, when: bdlFmt(v.answeredAt), note: v.drNote || '' });
  }));
  APPROVAL_LOG.sort((a, b) => b.t - a.t);
};

function bdlDsgFiles(v) {
  const imgs = v.files.filter(f => f.image), other = v.files.filter(f => !f.image);
  return (imgs.length ? '<div class="bdl-dsg-imgs">' + imgs.map(f => `<a href="${bdlDriveView(f.id)}" target="_blank" rel="noopener"><img src="${bdlDriveThumb(f.id)}" alt="${esc(f.name)}" loading="lazy"></a>`).join('') + '</div>' : '') +
    (other.length ? '<div class="bdl-dsg-files">' + other.map(f => `<a class="btn sm" href="${bdlDriveDown(f.id)}" target="_blank" rel="noopener">⬇ ${esc(f.name.replace(/^Design v\d+ - /, ''))}</a>`).join('') + '</div>' : '');
}
const bdlDsgPill = s => ({ Waiting: '<em class="pill pending">Waiting for doctor</em>', Approved: '<em class="pill ready">Approved</em>',
  'Auto-approved': '<em class="pill ready">Auto-approved</em>', Revision: '<em class="pill overdue">Revision</em>' }[s] || '');

function bdlDsgVersions(d) {
  return d.raw.versions.slice().reverse().map(v => `<div class="bdl-dsg-ver"><div class="dash-head"><b>Design v${v.v}</b>${bdlDsgPill(v.status)}</div>
    <small class="muted" style="display:block">Sent ${esc(bdlFmt(v.sentAt))} by ${esc(v.by)}</small>
    ${v.note ? `<small style="display:block">Lab note: ${esc(v.note)}</small>` : ''}
    ${v.answeredAt ? `<small style="display:block">${v.status === 'Revision' ? 'Revision asked' : 'Answered'} ${esc(bdlFmt(v.answeredAt))} · ${esc(v.answeredBy || '')}${v.drNote ? ': ' + esc(v.drNote) : ''}</small>` : ''}
    ${bdlDsgFiles(v)}</div>`).join('');
}

// ---- case page: a Design card (lab can upload + send; doctor sees versions and answers) ----
function bdlDsgCard(c, role) {
  const d = c.design, raw = d.raw, lab = role !== 'doctor';
  const next = raw.versions.length + 1;
  let body = '';
  if (raw.status === 'Waiting') {
    body = `<div class="notice" style="margin:0 0 10px;line-height:1.6">⏳ <b>Waiting for ${lab ? 'the doctor' : 'your answer'}.</b>
      <span style="display:block">No reply by ${esc(d.auto)} → approved automatically.</span></div>` +
      (lab ? '' : `<button class="btn primary" onclick="AW_OPEN='${esc(c.code)}';showAwait()">Review & answer</button>`);
  } else if (d.ok) {
    body = `<div class="notice" style="margin:0 0 10px;line-height:1.6">✓ <b>Design approved.</b>
      <span style="display:block">${d.digital ? (lab ? 'Digital case: finished and invoiced.' : 'Download the files below.') : (lab ? 'Continue production.' : 'The lab is making it now.')}</span></div>`;
  } else if (lab && ['Accepted', 'In Production'].includes(c.status)) {
    body = `${raw.status === 'Revision' ? `<p style="margin:0 0 8px;line-height:1.6"><b>Doctor asked for revision ${raw.revUsed} of ${raw.max}.</b><span style="display:block">Fix it, then send v${next}.</span></p>` : ''}
      <div class="field"><label for="bdlDsgIn">Design files (screenshots, STL, Exocad / zip)</label><input id="bdlDsgIn" type="file" multiple></div>
      <div class="field" style="margin-top:8px"><label for="bdlDsgNote">Note to the doctor (optional)</label><input id="bdlDsgNote" placeholder="e.g. Contacts light on 35"></div>
      <div class="actions"><small class="muted" id="bdlDsgMsg">Images show as pictures. Other files are downloads.</small>
      <button class="btn primary" id="bdlDsgGo" onclick="bdlDsgSend('${esc(c.code)}')">Send design v${next} to the doctor</button></div>`;
  } else if (lab) {
    body = `<p class="muted" style="margin:0">Accept the case first. Then upload the design here.</p>`;
  } else if (raw.status === 'Revision') {
    body = `<div class="notice" style="margin:0 0 10px;line-height:1.6">✎ <b>Revision sent to the lab.</b><span style="display:block">Waiting for design v${next}. You will get an email when it is ready.</span></div>`;
  } else {
    body = `<p class="muted" style="margin:0">The lab will send the design here for you to approve.</p>`;
  }
  const why = d.digital ? 'Digital case: the doctor gets these files. Approval finishes the case and issues the invoice.'
    : (lab ? 'The doctor asked to see the design first. Production waits for approval.' : 'You asked to see the design before we make it.');
  return `<div class="card bdl-dsg-card" style="max-width:none"><div class="dash-head"><h3 style="margin:0">🖼 Design approval</h3><small class="muted">${raw.revUsed} of ${raw.max} revisions used</small></div>
    <p class="muted" style="margin:6px 0 10px;font-size:13px">${why}</p>${body}${bdlDsgVersions(d)}</div>`;
}

const _bdlDsgRcd = renderCaseDetail;
renderCaseDetail = function (hostId, code, role) {
  _bdlDsgRcd(hostId, code, role);
  const host = document.getElementById(hostId), c = findCase(code);
  if (!host || !c) return;
  host.querySelectorAll('.lab-card .notice').forEach(n => {                       // the mockup's demo design notices
    if (/design/i.test(n.textContent)) n.remove();
  });
  host.querySelector('.bdl-dsg-card')?.remove();
  if (!c.design || !c.design.raw) return;
  const after = host.querySelector('.lab-card') || host.querySelector('.card');
  if (after) after.insertAdjacentHTML('afterend', bdlDsgCard(c, role));
};

async function bdlDsgSend(code) {
  const c = findCase(code), input = document.getElementById('bdlDsgIn');
  const files = input ? [...input.files] : [];
  if (!files.length) { alert('Choose the design files first.'); return; }
  const v = c.design.raw.versions.length + 1, names = [];
  const btn = document.getElementById('bdlDsgGo'); if (btn) btn.disabled = true;
  try {
    for (let i = 0; i < files.length; i++) {
      const f = files[i], name = 'Design v' + v + ' - ' + f.name;
      bdlBusy(`<div class="spin"></div><b>Uploading ${i + 1} of ${files.length}…</b><small style="display:block">${esc(f.name)}</small>`);
      const { uploadUrl } = await BDL.api('designUpload', { caseId: code, fileName: name, fileSize: f.size });
      let start = 0;
      while (start < f.size) {
        const end = Math.min(start + BDL_CHUNK, f.size);
        for (let t = 1; ; t++) {
          try { await bdlPutChunk(uploadUrl, f, start, end, () => {}); break; }
          catch (e) { if (t >= 4) throw e; await new Promise(r => setTimeout(r, 2000 * t)); }
        }
        start = end;
      }
      names.push(name);
    }
    bdlBusy('<div class="spin"></div><b>Sending to the doctor…</b>');
    const r = await BDL.api('designSend', { caseId: code, files: names, note: (document.getElementById('bdlDsgNote') || {}).value || '' });
    bdlLabFill(r);
    bdlBusy(null);
    staffOpen(code);
    toast('Design v' + v + ' sent to the doctor.');
  } catch (e) {
    bdlBusy(null);
    if (btn) btn.disabled = false;
    alert('Design not sent: ' + e.message);
  }
}

// ---- doctor: Awaiting approval page uses the real files, and answers go to the server ----
const _bdlDsgAw = showAwait;
showAwait = function () {
  _bdlDsgAw();
  const v = document.getElementById('drAwView'); if (!v) return;
  v.querySelectorAll('.aw-row').forEach(row => {
    const c = awDesigns().find(x => row.textContent.includes(x.code));
    if (!c || !c.design.raw) return;
    const last = c.design.raw.versions[c.design.raw.versions.length - 1];
    row.querySelectorAll('a.btn.sm').forEach(a => { if (/Design file|Smile report|View design|View smile/.test(a.textContent)) a.remove(); });
    const ph = row.querySelector('.ph');
    if (ph) ph.outerHTML = `<div style="margin:8px 0"><small class="muted" style="display:block">Design v${last.v} · sent ${esc(bdlFmt(last.sentAt))} by ${esc(last.by)}</small>
      ${last.note ? `<small style="display:block">Lab note: ${esc(last.note)}</small>` : ''}${bdlDsgFiles(last)}</div>`;
  });
};
const _bdlDsgAns = awAnswer;
awAnswer = async function (kind, id, ok) {
  if (kind !== 'ds') return _bdlDsgAns(kind, id, ok);
  const box = document.getElementById('awNote'), note = box ? box.value.trim() : '';
  if (!ok && !note) { if (box) box.classList.add('miss-hl'); toast('Write what should change'); return; }
  bdlBusy('<div class="spin"></div><b>Sending…</b>');
  try {
    await BDL.api('designAnswer', { caseId: id, ok: ok, note: note });
    AW_OPEN = null;
    await bdlLoad();
    bdlBusy(null);
    showAwait();
    toast(ok ? 'Design approved. Thank you!' : 'Revision sent to the lab.');
  } catch (e) { bdlBusy(null); alert(e.message); }
};

(function () {
  const s = document.createElement('style');
  s.textContent = `.bdl-dsg-imgs{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin:8px 0}
.bdl-dsg-imgs img{width:100%;height:110px;object-fit:cover;border-radius:8px;border:1px solid #e3e8f0;background:#f4f4f2}
.bdl-dsg-files{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.bdl-dsg-files .btn{text-decoration:none;color:inherit;word-break:break-all}
.bdl-dsg-ver{border-top:1px solid #e3e8f0;padding:10px 0 4px;margin-top:10px;line-height:1.6}`;
  document.head.appendChild(s);
})();
