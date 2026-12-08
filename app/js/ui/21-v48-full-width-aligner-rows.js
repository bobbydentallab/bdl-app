// ===================== V48 — full-width aligner rows (accordion), receive select-all per jaw, per-batch wear tracker + pinned reminder
// ---------- wear tracker per batch ----------
const wkey=(code,batch)=>code+'#'+batch;const WEAR_SKIP={};
delete WEAR['BDL-CA-260105'];WEAR[wkey('BDL-CA-260105',1)]={start:'2026-10-01',days:7};
nextInfo=function(p){const b=p.b;if(!b||b.st!==7||!b.received||b.to>=planTotal(p)||(p.ref&&p.ref.st<4))return null;const key=wkey(p.code,b.batch),w=WEAR[key];
 const cur=w?Math.max(b.from,b.from+Math.floor((TODAY-new Date(w.start+'T12:00:00'))/864e5/w.days)):null,remindSet=Math.max(b.from,b.to-2);
 return {b,w,key,skip:!!WEAR_SKIP[key],cur,remindSet,n:b.batch+1,from:b.to+1,to:Math.min(b.to+10,planTotal(p)),remindOn:w?addD(w.start,(remindSet-b.from)*w.days):null,runOut:w?addD(w.start,(b.to-b.from+1)*w.days):null,due:w&&cur>=remindSet};};
drState=function(p){const x=nextInfo(p);if(x){if(!x.w&&!x.skip)return {k:5,txt:`Batch ${x.b.batch} received — enter the day the patient starts set ${x.b.from}`,act:'Enter wear date'};
 if(!x.w)return {k:5,txt:`Wear tracker skipped — start batch ${x.n} yourself when ready`};
 if(x.due)return {k:5,txt:`Patient ≈ set ${x.cur} — time to start batch ${x.n}`,act:`Start batch ${x.n}`};
 return {k:5,txt:`Patient ≈ set ${x.cur} · we'll remind you on ${dFmt(x.remindOn)} (≈ set ${x.remindSet})`};}return _v47st(p);};
wearHTML=function(p){const x=nextInfo(p);if(!x)return '';const b=x.b;
 if(!x.w&&x.skip)return `<div class="dr-sec wear"><h4>Wear tracker · skipped</h4><p class="muted" style="margin:0 0 8px">You chose not to track batch ${b.batch}. We won't remind you — start batch ${x.n} yourself when the patient is around set ${x.remindSet}.</p><div class="actions"><button class="linkbtn" onclick="delete WEAR_SKIP['${x.key}'];renderDrAligner()">Turn the tracker back on</button><button class="btn primary" onclick="askNextBatch('${p.code}')">▶ Start batch ${x.n}</button></div></div>`;
 if(!x.w)return `<div class="dr-sec wear need"><h4>Wear tracker · batch ${b.batch} (sets ${b.from}–${b.to})</h4><p class="muted" style="margin:0 0 8px">Enter this on the day the patient actually <b>starts set ${b.from}</b> (the issue appointment — not the day the parcel arrived). We'll then remind you around set ${x.remindSet} to start batch ${x.n}: early enough to make it, late enough to know the trays still fit.</p>
  <div class="grid"><div class="field"><label for="wStart">Day patient started set ${b.from}</label><input id="wStart" type="date" max="2026-11-20"></div><div class="field"><label for="wDays">Days per set</label><select id="wDays"><option value="7">7 days</option><option value="10">10 days</option><option value="14" selected>14 days</option></select></div></div>
  <div class="actions"><button class="linkbtn" onclick="askSkipWear('${x.key}')">Not tracking this batch</button><button class="btn primary" onclick="wearSave('${x.key}')">Save</button></div></div>`;
 const n=b.to-b.from+1,pct=Math.min(100,Math.round((Math.min(x.cur,b.to)-b.from+1)/n*100));
 return `<div class="dr-sec wear ${x.due?'due':''}"><div class="dash-head"><h4 style="margin:0">Wear tracker · batch ${b.batch}</h4><button class="linkbtn" onclick="delete WEAR['${x.key}'];renderDrAligner()">edit date</button></div>
 <div class="wear-bar"><i style="width:${pct}%"></i>${Array.from({length:n},(_,k)=>{const s=b.from+k;return `<span class="${s===x.cur?'cur':s===x.remindSet?'rem':''}" style="left:${(k+.5)/n*100}%">${s}</span>`;}).join('')}</div>
 <div class="wear-facts"><div><small class="muted">Started set ${b.from}</small><b>${dFmt(new Date(x.w.start+'T12:00:00'))}</b></div><div><small class="muted">${x.w.days} days / set · now about</small><b>Set ${x.cur}</b></div><div><small class="muted">Last set in hand (${b.to}) runs out</small><b>${dFmt(x.runOut)}</b></div></div>
 ${x.due?`<div class="notice" style="margin-top:10px"><b>Time to start batch ${x.n} (sets ${x.from}–${x.to}).</b> Production + payment + courier takes about 2–3 weeks. Please check the current tray still fits well before you start it.</div><div class="actions"><span></span><button class="btn primary" onclick="askNextBatch('${p.code}')">▶ Start batch ${x.n}</button></div>`
  :`<p class="muted" style="margin:10px 0 0;font-size:13px">We'll email you on <b>${dFmt(x.remindOn)}</b> (≈ set ${x.remindSet}) to start batch ${x.n}. <button class="linkbtn" onclick="askNextBatch('${p.code}')">Start now anyway</button></p>`}</div>`;};
wearSave=function(key){const s=document.getElementById('wStart').value,d=+document.getElementById('wDays').value;if(!s){alert('Pick the date.');return;}WEAR[key]={start:s,days:d};delete WEAR_SKIP[key];toast('Saved — we\'ll keep track and remind you.');renderDrAligner();};
function askSkipWear(key){openModal(`<div class="eyebrow">WEAR TRACKER</div><h2 style="margin:4px 0">Stop the reminder for this batch?</h2>
 <div class="notice warn-notice">Without the start date we can't tell when the patient will run out of trays. If batch ${+key.split('#')[1]+1} is started too late the patient waits; too early and the trays may not fit. <b>You take responsibility for timing the next batch.</b></div>
 <label class="setting-row"><input type="checkbox" onchange="document.getElementById('skGo').disabled=!this.checked"> I understand — I'll start the next batch myself.</label>
 <div class="actions"><button class="btn" onclick="closeModal()">Keep reminding me</button><button class="btn" id="skGo" disabled onclick="WEAR_SKIP['${key}']=1;closeModal();renderDrAligner()">Dismiss at my own risk</button></div>`);}

// ---------- pinned reminder in Recent Updates ----------
const _v48dash=renderDoctorDashboard;renderDoctorDashboard=function(){_v48dash();const el=document.getElementById('docUpdates');if(!el)return;
 const pins=drPatients(CURRENT_DOCTOR).map(p=>({p,x:nextInfo(p)})).filter(o=>o.x&&!o.x.w&&!o.x.skip);
 const due=drPatients(CURRENT_DOCTOR).map(p=>({p,x:nextInfo(p)})).filter(o=>o.x&&o.x.due);
 el.insertAdjacentHTML('afterbegin',pins.map(({p,x})=>`<div class="update-row pin"><span class="status-dot" style="background:#0f766e"></span><div><b>📌 ${esc(p.name)} · enter wear start date (batch ${x.b.batch})</b><small>Stays here until you enter the day the patient starts set ${x.b.from} — so we can remind you to start batch ${x.n} on time.</small></div><span style="display:flex;gap:6px"><button class="btn sm primary" onclick="DOC_FILTER='aligner';DR_AL_OPEN='${p.code}';renderDrAligner()">Enter date</button><button class="btn sm" onclick="askSkipWear('${x.key}')">Dismiss</button></span></div>`).join('')
  +due.map(({p,x})=>`<div class="update-row pin"><span class="status-dot" style="background:#0f766e"></span><div><b>▶ ${esc(p.name)} · time to start batch ${x.n}</b><small>Patient ≈ set ${x.cur} · sets ${x.b.to} run out ${dFmt(x.runOut)}</small></div><button class="btn sm primary" onclick="DOC_FILTER='aligner';DR_AL_OPEN='${p.code}';renderDrAligner()">Open</button></div>`).join(''));};

// ---------- full-width rows, detail opens under the row ----------
alignerBlock=function(){const ps=alAll();if(DR_AL_OPEN&&!ps.some(p=>p.code===DR_AL_OPEN))DR_AL_OPEN=null;
 return `<div class="al-rows">${ps.map(x=>{const s=drState(x),on=x.code===DR_AL_OPEN;return `<div class="al-item ${on?'on':''}"><div class="al-row2" onclick="DR_AL_OPEN=${on?'null':`'${x.code}'`};renderDrAligner()"><div><b>${esc(x.name)}</b><small class="muted">${x.code}${x.b?` · batch ${x.b.batch}/${batchesTotal(x.b)}`:''}</small></div>${djTrain(s.k)}<small class="al-txt">${esc(s.txt)}</small><div class="al-act">${s.act?`<em class="pill overdue">${s.act}</em>`:''}<span class="chev">${on?'▴':'▾'}</span></div></div>${on?drAlDetail(x):''}</div>`;}).join('')}</div>`;};

// ---------- receive: select all per jaw ----------
function drRcvAll(j,on){const b=AL_BATCHES[RCV.i];jawSets(b,j).forEach(k=>{if(on)RCV.m[j+k]='ok';else delete RCV.m[j+k];});drRcvDraw();}
const _v48rcv=drRcvDraw;drRcvDraw=function(){_v48rcv();const b=AL_BATCHES[RCV.i];document.querySelectorAll('#v32ModalCard label.lbl').forEach(l=>{const m=l.textContent.match(/^(Upper|Lower) trays$/);if(!m)return;const j=m[1][0],all=jawSets(b,j).every(k=>RCV.m[j+k]==='ok');
 l.outerHTML=`<div class="rcv-head"><label class="lbl" style="margin:0">${m[1]} trays</label><label class="sel-all" style="order:0"><input type="checkbox" ${all?'checked':''} onchange="drRcvAll('${j}',this.checked)"> Select all ${m[1].toLowerCase()} — all OK</label></div>`;});};

(function(){const s=document.createElement('style');s.textContent=`
.al-rows{display:flex;flex-direction:column;gap:8px;margin-top:12px}.al-item{border:1px solid var(--line,#e2e2e2);border-left:3px solid #0f766e;border-radius:12px;background:#fff}.al-item.on{box-shadow:0 0 0 2px rgba(15,118,110,.2)}
.al-row2{display:grid;grid-template-columns:200px minmax(320px,2.4fr) 1.4fr auto;gap:14px;align-items:center;padding:12px 14px;cursor:pointer}.al-row2 small{display:block}.al-txt{font-size:12.5px}
.al-act{display:flex;align-items:center;gap:8px;justify-content:flex-end}.chev{color:#888;font-size:14px}
.al-item .al-detail{border:0;border-top:1px solid #eee;border-radius:0 0 12px 12px;margin:0!important;box-shadow:none}
.al-row2 .tp-train.dj span{font-size:10.5px;padding:6px 2px}
.update-row.pin{background:#f2fbf9;margin:0 -12px;padding:12px;border-radius:10px;border-bottom:1px solid #d5eee9}
.rcv-head{display:flex;justify-content:space-between;align-items:center;margin-top:6px}
@media(max-width:900px){.al-row2{grid-template-columns:1fr auto}.al-row2 .tp-train{grid-column:1/-1}.al-txt{grid-column:1/-1}}`;document.head.appendChild(s);})();

(function(){const s=document.createElement('style');s.textContent='.al-item .al-detail>.dash-head,.al-item .al-detail>.tp-train{display:none}.al-item .al-detail>.dr-sec:first-of-type{border-top:0;margin-top:0}';document.head.appendChild(s);})();
