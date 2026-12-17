// How To (SOP) + Updates, real data (server: howto.gs). Dr Bobby edits both in the app.
// The mockup's guide (HT_DR / HT_ST) is the starting content: saved to the HOWTO tab the first time the owner opens How To.
const HT = { loaded: {}, edit: false };
const htSide = who => who === 'dr' ? 'doctor' : 'lab';
const htToRow = (aud, x) => ({ aud, cat: x[0], title: x[1], steps: x[2], tip: x[3] || '', show: x[4] || '', draft: !!x[5] });
const htFromTopic = t => { const a = [t.cat, t.title, t.steps, t.tip, t.show, t.draft]; a.id = t.id; a.active = t.active; a.aud = t.aud; return a; };

async function htLoad(who) {
  const side = htSide(who);
  let r = await BDL.api('howto', { side, all: true });
  if (r.empty && r.isOwner) r = await BDL.api('howtoSeed', { rows: HT_DR.map(x => htToRow('Doctor', x)).concat(HT_ST.filter(x => x[0] !== 'Clinic · daily' || x[1] === 'Updates from management').map(x => htToRow('Lab staff', x.map((v, i) => i === 0 && v === 'Clinic · daily' ? 'Lab · daily' : v)))) });
  HT.isOwner = !!r.isOwner;
  const aud = side === 'lab' ? 'Lab staff' : 'Doctor';
  const list = r.topics.filter(t => t.aud === aud && (t.active || (HT.isOwner && HT.edit))).map(htFromTopic);
  (side === 'lab' ? HT_ST : HT_DR).splice(0, Infinity, ...list);
  HT.loaded[side] = true;
}
// The guide page: + owner edit buttons, no Sheet note.
const _htHTML = htHTML;
htHTML = function (list, who) {
  let h = _htHTML(list, who).replace(/<p class="muted" style="margin-top:18px;font-size:12px">This guide is the official SOP[\s\S]*?<\/p>/, '');
  if (!HT.isOwner) return h;
  h = h.replace('<h1 style="margin:6px 0">How To</h1>', `<div class="dash-head"><h1 style="margin:6px 0">How To</h1><div style="display:flex;gap:6px">
    <button class="btn sm ${HT.edit ? 'primary' : ''}" onclick="HT.edit=!HT.edit;htShow('${who}')">${HT.edit ? '✓ Done editing' : '✏️ Edit'}</button>${HT.edit ? `<button class="btn sm primary" onclick="htEdit('${who}','')">+ Add topic</button>` : ''}</div></div>`);
  if (HT.edit) {                                                    // one ✏️ per topic, in the order the page lists them
    const q = HT_Q.toLowerCase(), nz = t => t.toLowerCase().replace(/[-·\/&,.()]/g, ' ').replace(/post ?printing/g, 'postprinting'), qw = nz(q).split(/\s+/).filter(Boolean);
    const shown = list.filter(x => (HT_CAT === 'All' || x[0] === HT_CAT) && (!qw.length || qw.every(w => nz(x[0] + ' ' + x[1] + ' ' + x[2].join(' ') + ' ' + (x[3] || '')).includes(w))));
    let i = 0;
    h = h.replace(/<summary>/g, () => { const x = shown[i++]; return x ? `<summary><button class="btn sm" style="float:right;margin-top:-4px" onclick="event.preventDefault();htEdit('${who}','${x.id}')">✏️</button>${x.active === false ? '<em class="pill overdue" style="margin-right:6px">Hidden</em>' : ''}` : '<summary>'; });
  }
  return h;
};
async function htShow(who) {
  const el = who === 'dr' ? document.getElementById('docBilling') : document.getElementById('staffContent');
  if (el) el.innerHTML = '<div class="card"><div class="spin"></div><b>Loading…</b></div>';
  try { await htLoad(who); htRender(who); } catch (e) { if (el) el.innerHTML = '<div class="card"><b>Could not load How To.</b><p class="muted">' + esc(e.message) + '</p></div>'; }
}
function htEdit(who, id) {
  const list = who === 'dr' ? HT_DR : HT_ST, x = list.find(t => t.id === id) || ['', '', [], '', '', false];
  const cats = [...new Set(list.map(t => t[0]))];
  openModal(`<div class="eyebrow">HOW TO · ${who === 'dr' ? 'DOCTORS' : 'LAB STAFF'}</div><h2 style="margin:4px 0 10px">${id ? 'Edit topic' : 'Add topic'}</h2>
    <div class="field"><label for="heC">Section</label><input id="heC" list="heCats" value="${esc(x[0])}"><datalist id="heCats">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
    ${bdlField('heT', 'Title', x[1])}${bdlField('heS', 'Steps · one per line · a line starting with ## is a small heading', x[2].join('\n'), { area: 1, rows: 9 })}
    ${bdlField('heTip', 'Tip (optional)', x[3])}${bdlField('heD', 'Draft (shows a "Draft" tag)', x[5], { check: 1 })}${id ? bdlField('heA', 'Show to ' + (who === 'dr' ? 'doctors' : 'staff'), x.active !== false, { check: 1 }) : ''}
    <div class="actions">${id ? `<button class="btn" onclick="if(confirm('Delete this topic?'))htSave('${who}','${id}',true,this)">🗑 Delete</button>` : '<span></span>'}<span style="flex:1"></span><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="htSave('${who}','${id}',false,this)">Save</button></div>`);
}
function htSave(who, id, remove, btn) {
  bdlSave(btn, 'howtoSave', { id, remove, aud: who === 'dr' ? 'Doctor' : 'Lab staff', cat: bdlVal('heC'), title: bdlVal('heT'), steps: (document.getElementById('heS') || {}).value || '',
    tip: bdlVal('heTip'), draft: bdlVal('heD'), active: id ? bdlVal('heA') : true }, () => { closeModal(); toast(remove ? 'Deleted' : 'Saved'); htShow(who); });
}
showDrHowTo = function () { HT_Q = ''; HT_CAT = 'All'; docNav('navHowTo', 'HOW TO'); document.getElementById('docBillingView').classList.remove('hidden'); htShow('dr'); };
bdlPage({ id: 'howto', portal: ['lab', 'owner'], icon: '📖', label: 'How To', show: () => { HT_Q = ''; HT_CAT = 'All'; return htShow('st'); } });

// ---------- Updates ----------
const UPD = { d: null };
function updCards(d, side, after) {
  return d.updates.map(u => `<div class="ann ${!u.read && u.active ? 'unread' : ''}"><div class="ann-head"><b>${u.pinned ? '📌 ' : ''}${esc(u.title)}</b>
      ${d.isOwner ? `<span class="tag stage">${esc(u.aud)}${u.active ? '' : ' · hidden'}</span>` : ''}<time>${esc(bdlD(u.at))}</time></div>
    <p style="white-space:pre-line">${esc(u.body)}</p><div class="ann-foot">
    ${d.isOwner ? `<span class="muted">👁 ${u.reads} read</span><button class="btn sm" onclick="updEdit('${side}','${u.id}')">✏️ Edit</button>` : ''}
    ${!u.read ? `<button class="btn primary" onclick="updRead('${side}','${u.id}',this,'${after}')">✓ Mark as read</button>` : '<span class="muted">✓ Read</span>'}</div></div>`).join('') || '<p class="muted">No updates yet.</p>';
}
async function updLoad(side) { UPD.d = await BDL.api('updates', { side, all: true }); UPD.side = side; updBadges(); return UPD.d; }
function updBadges() {
  const d = UPD.d; if (!d) return;
  const n = d.updates.filter(u => u.active && !u.read && (UPD.side === 'lab' ? u.aud !== 'Doctor' : u.aud === 'Doctor')).length;
  ['drUpdBadge', 'stUpdBadge'].forEach(id => { const b = document.getElementById(id); if (b) { b.textContent = n || ''; b.style.display = n ? '' : 'none'; } });
}
async function updRead(side, id, btn, after) { await bdlSave(btn, 'updateRead', { id, side }, r => { UPD.d.updates.forEach(u => { if (u.id === id) u.read = true; }); updBadges(); }); window[after] && window[after](); }
function updList(side) {
  const d = UPD.d, aud = side === 'lab' ? ['Lab staff', 'Owner'] : ['Doctor'];
  return Object.assign({}, d, { updates: d.isOwner && side === 'lab' && document.body.classList.contains('bdl-p-owner') ? d.updates : d.updates.filter(u => aud.includes(u.aud) && (u.active || d.isOwner)) });
}
showDoctorUpdates = async function () {
  docNav('navUpdates', 'UPDATES'); document.getElementById('docBillingView').classList.remove('hidden');
  const el = document.getElementById('docBilling'); el.innerHTML = '<div class="card"><div class="spin"></div><b>Loading…</b></div>';
  try { await updLoad('doctor'); } catch (e) { el.innerHTML = '<div class="card"><b>Could not load.</b><p class="muted">' + esc(e.message) + '</p></div>'; return; }
  el.innerHTML = `<div class="eyebrow">UPDATES</div><h1 style="margin:6px 0">Updates from the lab</h1><p class="muted">Announcements from Bobby Dental Lab. Please mark each one as read so the lab knows you've seen it.</p>
    <div class="ann-list">${updCards(updList('doctor'), 'doctor', 'showDoctorUpdates')}</div>`;
};
function updStaffShow() { staffShow('updates'); }
bdlPage({ id: 'updates', portal: ['lab', 'owner'], icon: '📣', label: 'Updates', show: async el => {
  const d = await updLoad('lab'), owner = document.body.classList.contains('bdl-p-owner') && d.isOwner;
  el.innerHTML = `<div class="eyebrow">${owner ? 'OWNER PORTAL' : 'STAFF PORTAL'}</div><div class="dash-head"><h1 style="margin:6px 0">Updates</h1>
    ${d.isOwner ? `<button class="btn primary" onclick="updEdit('lab','')">+ New update</button>` : ''}</div>
    <p class="muted" style="margin:0 0 10px">${owner ? 'Announcements to doctors and staff. See who read them.' : 'Announcements from Dr Bobby. Mark each as read.'}</p>
    <div class="ann-list">${updCards(updList('lab'), 'lab', 'updStaffShow')}</div>`;
} });
function updEdit(side, id) {
  const u = (UPD.d.updates || []).find(x => x.id === id) || { aud: 'Doctor', title: '', body: '', pinned: false, active: true };
  openModal(`<div class="eyebrow">UPDATE</div><h2 style="margin:4px 0 10px">${id ? 'Edit update' : 'New update'}</h2>
    ${bdlField('upA', 'Send to', u.aud, { options: [['Doctor', '🦷 All doctors'], ['Lab staff', '🛠 Lab staff']] })}
    ${bdlField('upT', 'Title', u.title)}${bdlField('upB', 'Message', u.body, { area: 1, rows: 6 })}
    ${bdlField('upP', '📌 Pin on top', u.pinned, { check: 1 })}${id ? bdlField('upV', 'Show (untick to hide)', u.active, { check: 1 }) : bdlField('upN', 'Send a phone notification too', true, { check: 1 })}
    ${id && u.readers && u.readers.length ? `<details style="margin:6px 0"><summary class="muted">Read by ${u.readers.length}</summary><small>${u.readers.map(esc).join('<br>')}</small></details>` : ''}
    <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="bdlSave(this,'updatePost',{id:'${id}',side:'${side}',aud:bdlVal('upA'),title:bdlVal('upT'),body:(document.getElementById('upB')||{}).value||'',pinned:bdlVal('upP'),active:${id ? "bdlVal('upV')" : 'true'},notify:${id ? 'false' : "bdlVal('upN')"}},r=>{UPD.d=r;closeModal();toast('Posted');${side === 'lab' ? "staffShow('updates')" : 'showDoctorUpdates()'}})">${id ? 'Save' : 'Post'}</button></div>`);
}
// Doctor menu: unread badge.
const _updSide = bdlSideExtras;
bdlSideExtras = function () { _updSide.apply(this, arguments); updLoad('doctor').catch(() => {}); };
