// ===================== V45 — owner verify reminder, Clear Aligner: Tx Plan + Production, Planner portal
// ---------- 1. remind owner to verify payment ----------
const _v45ap=awaitPayHTML;awaitPayHTML=function(b,i,role){let h=_v45ap(b,i,role);const inv=batchInv(b);if(!(inv&&inv.status==='Verifying'))return h;
 const rs=b.inv.ownerRem||[];const box=`<div class="remind owner-rem"><b>Receipt uploaded ${esc(b.inv.receipt||'')} — waiting for the owner to verify.</b><br>Auto: if it is not verified within <b>24 hours</b>, the system re-sends a Telegram reminder to the owner every 24 h until verified. Staff can also nudge the owner any time.${rs.length?`<br><small class="muted">Owner reminders: ${rs.map(esc).join(' · ')}</small>`:''}</div>`;
 h=h.replace('<div class="actions" style="flex-wrap:wrap;gap:8px">',box+'<div class="actions" style="flex-wrap:wrap;gap:8px">');
 if(role!=='owner')h=h.replace('<small class="muted">🔒 Only the owner verifies payment</small>',`<button class="btn primary" onclick="nudgeOwner(${i},'${role}')">🔔 Remind owner to verify</button>`);
 else if(rs.length)h=h.replace('✓ Verify payment','✓ Verify payment (reminded '+rs.length+'×)');
 return h;};
function nudgeOwner(i,role){const b=AL_BATCHES[i],inv=batchInv(b);(b.inv.ownerRem=b.inv.ownerRem||[]).push('Just now · by '+(role==='owner'?'owner':CURRENT_STAFF));notify('Telegram · Owner',`⏰ ${CURRENT_STAFF}: please verify payment ${inv?inv.no:''} (${rm(batchPrice(b))}) — ${b.name}, batch ${b.batch}. Packed and waiting to ship.`);toast('Reminder sent to the owner on Telegram.');rer(role);}

// ---------- 2. Tx Plan data ----------
const TPST=['Records in','Planning','Plan sent to Dr','Approved','STL sent'];
const PLANNERS=['Dr Bobby','Dr Kamal'];
let PL_WHO='Dr Bobby',TP_OPEN='TP-021',ALV='prod';
const TX_PLANS=[
 {id:'TP-021',code:'BDL-CA-260115',name:'Nur Aisyah Rahman',doctor:'Dr A',planner:'Dr Bobby',st:0,scan:'Medit Link',photos:8,cc:'Crowding lower anterior — wants a straighter smile for her wedding in June.',notes:'Please avoid IPR on 31/41 if possible.',U:0,L:0,rev:0,stl:{},
  log:[['20 Nov, 09:12','Dr A','Case submitted · Medit scan + 8 photos + X-ray']]},
 {id:'TP-020',code:'BDL-CA-260114',name:'Tan Wei Ming',doctor:'Dr Lee',planner:'Dr Bobby',st:1,scan:'Runyes Cloud',photos:8,cc:'Spacing upper anterior, mild deep bite.',notes:'',U:0,L:0,rev:0,stl:{},
  log:[['18 Nov, 16:20','Dr Lee','Case submitted · Runyes scan + 8 photos'],['19 Nov, 10:05','Dr Bobby','Started planning']]},
 {id:'TP-019',code:'BDL-CA-260113',name:'Siti Hajar',doctor:'Dr Lee',planner:'Dr Bobby',st:2,scan:'Medit Link',photos:8,cc:'Upper and lower crowding.',notes:'Patient OK with attachments.',U:22,L:20,link:'https://archform.link/v/8KQ2',ipr:'0.2 mm 12/13, 22/23',rev:1,stl:{},
  log:[['14 Nov, 11:30','Dr Lee','Case submitted'],['15 Nov, 09:00','Dr Bobby','Started planning'],['16 Nov, 17:45','Dr Bobby','Plan v1 sent to Dr Lee · 22U / 20L'],['17 Nov, 08:30','Dr Lee','Asked for revision: less proclination of lower incisors'],['18 Nov, 15:10','Dr Bobby','Plan v2 sent to Dr Lee · 22U / 20L']]},
 {id:'TP-018',code:'BDL-CA-260116',name:'Aiman Hakim',doctor:'Dr Kamal',planner:'Dr Kamal',st:3,scan:'Panda Cloud',photos:6,cc:'Mild crowding, relapse after braces.',notes:'Self-planned by Dr Kamal.',U:12,L:12,link:'https://archform.link/v/2PMA',ipr:'None',rev:0,stl:{U:true},
  log:[['17 Nov, 10:00','Dr Kamal','Case created (self-plan)'],['19 Nov, 21:40','Dr Kamal','Plan finalised · 12U / 12L (self-approved)'],['20 Nov, 08:15','Dr Kamal','Uploaded Upper STL (12 files)']]},
 {id:'TP-017',code:'BDL-CA-260112',name:'Nurul Ain',doctor:'Dr A',planner:'Dr Bobby',st:3,scan:'Medit Link',photos:8,cc:'Upper crowding only.',notes:'Upper only.',U:14,L:0,link:'https://archform.link/v/7HWE',ipr:'0.3 mm 11/21',rev:0,stl:{},
  log:[['10 Nov, 14:00','Dr A','Case submitted'],['11 Nov, 09:30','Dr Bobby','Started planning'],['12 Nov, 18:00','Dr Bobby','Plan v1 sent to Dr A · 14U / 0L'],['13 Nov, 07:50','Dr A','Approved plan v1']]},
 {id:'TP-016',code:'BDL-CA-260108',name:'Ahmad Firdaus',doctor:'Dr A',planner:'Dr Bobby',st:4,scan:'Medit Link',photos:8,cc:'Crowding U/L.',notes:'',U:21,L:21,link:'https://archform.link/v/1ZZA',ipr:'0.2 mm 33/34, 43/44',rev:0,stl:{U:true,L:true},
  log:[['2 Nov, 10:00','Dr A','Case submitted'],['3 Nov, 09:00','Dr Bobby','Started planning'],['4 Nov, 16:00','Dr Bobby','Plan v1 sent to Dr A · 21U / 21L'],['5 Nov, 08:10','Dr A','Approved plan v1'],['6 Nov, 11:20','Dr Bobby','STL sent · 21U / 21L → production']]},
];
const tpById=id=>TX_PLANS.find(t=>t.id===id);
const tpSelf=t=>t.planner===t.doctor;
const tpPill=t=>{const c=['pending','progress','overdue','progress','ready'][t.st];return `<em class="pill ${c}">${TPST[t.st]}${t.st===2&&t.rev?` · v${t.rev+1}`:''}</em>`;};
const tpTrain=t=>`<div class="tp-train">${TPST.map((s,k)=>`<span class="${k<t.st?'past':k===t.st?'cur':''}">${tpSelf(t)&&k===2?'Self-approve':s}</span>`).join('')}</div>`;
const tpLast=t=>t.log[t.log.length-1];
const tpLog=t=>`<ol class="tp-log">${t.log.slice().reverse().map(l=>`<li><small>${esc(l[0])}</small><b>${esc(l[1])}</b> ${esc(l[2])}</li>`).join('')}</ol>`;
function tpAddLog(t,who,txt){t.log.push(['Just now',who,txt]);}

// ---------- 3. planner actions ----------
function tpRefresh(){if(ROLE==='planner')plannerShow();else rer(ROLE);}
function tpStart(id){const t=tpById(id);t.st=1;tpAddLog(t,t.planner,'Started planning');tpRefresh();}
function tpSendPlan(id){const t=tpById(id);const U=+document.getElementById('tpU').value||0,L=+document.getElementById('tpL').value||0,link=document.getElementById('tpLink').value.trim(),ipr=document.getElementById('tpIpr').value.trim();
 if(!U&&!L){alert('Enter the number of sets.');return;}if(!link){alert('Paste the plan viewer link.');return;}Object.assign(t,{U,L,link,ipr});
 if(tpSelf(t)){t.st=3;tpAddLog(t,t.planner,`Plan finalised · ${U}U / ${L}L (self-approved)`);}
 else{t.st=2;tpAddLog(t,t.planner,`Plan v${t.rev+1} sent to ${t.doctor} · ${U}U / ${L}L`);notify('Email → '+t.doctor,`Treatment plan for ${t.name} is ready · ${U} upper / ${L} lower sets. View: ${link} — approve or ask for changes in the BDL portal.`);}
 tpRefresh();}
function tpDrApprove(id){const t=tpById(id);t.st=3;tpAddLog(t,t.doctor,`Approved plan v${t.rev+1}`);notify('Telegram · '+t.planner,`${t.doctor} approved the plan for ${t.name} — upload the STL.`);tpRefresh();}
function tpDrRevise(id){const t=tpById(id);const why=prompt('Doctor\'s comment (demo):','Please reduce the lower incisor proclination');if(why===null)return;t.rev++;t.st=1;tpAddLog(t,t.doctor,'Asked for revision: '+why);notify('Telegram · '+t.planner,`${t.doctor} asked for a revision on ${t.name}: ${why}`);tpRefresh();}
function tpStl(id,j,input){const t=tpById(id);t.stl[j]=true;const n=input&&input.files?input.files.length:0;tpAddLog(t,t.planner,`Uploaded ${j==='U'?'Upper':'Lower'} STL${n?` (${n} files)`:''}`);toast('Saved to Drive › BDL Aligner › '+t.code+' › STL');tpRefresh();}
const tpStlReady=t=>(!t.U||t.stl.U)&&(!t.L||t.stl.L);
function tpStlSent(id){const t=tpById(id);if(!tpStlReady(t))return;t.st=4;tpAddLog(t,t.planner,`STL sent · ${t.U}U / ${t.L}L → production`);
 let b=AL_BATCHES.find(x=>x.code===t.code&&x.batch===1);
 if(b){['U','L'].forEach(j=>b.trays[j]=b.trays[j].map(s=>Math.max(s,1)));}
 else{b={name:t.name,doctor:t.doctor,code:t.code,batch:1,from:1,to:10,totU:t.U,totL:t.L,owner:'',stage:'In Production',pack:{},photo:false,st:0,lab:{},qcs:{},inv:{},split:{}};b.trays=mkTrays(b,1);AL_BATCHES.push(b);}
 syncStage(b);
 notify('Telegram · BDL Lab',`📥 STL received — ${t.name} (${t.code}) · ${t.U}U / ${t.L}L sets. Batch 1 (sets 1–${Math.min(10,Math.max(t.U,t.L))}) is in Production → Downloading STL.`);
 toast('STL sent — staff notified on Telegram.');tpRefresh();}

// ---------- 4. staff / owner: Tx Plan view ----------
function txPlanHTML(role){const n=k=>TX_PLANS.filter(t=>t.st===k).length;
 return `<div class="eyebrow">${role==='owner'?'OWNER':'STAFF'} PORTAL · CLEAR ALIGNER</div><div class="dash-head"><h1 style="margin:6px 0">Tx Plan</h1>${role==='owner'?`<button class="btn primary" onclick="setRole('planner')">Open Planner portal →</button>`:''}</div>
 <p class="muted" style="margin-top:0">Planning is done by the planner (Dr Bobby, or a doctor who plans his own case) in the Planner portal. Staff just follow along here — you get a Telegram the moment STL is sent.</p>
 <div class="tp-kpis">${TPST.map((s,k)=>`<div><b>${n(k)}</b><small>${s}</small></div>`).join('')}</div>
 <div class="tp-list">${TX_PLANS.map(t=>{const l=tpLast(t);const bi=AL_BATCHES.findIndex(x=>x.code===t.code);
  return `<details class="tp-row ${t.st===4?'sent':''}"><summary><div><b>${esc(t.name)}</b><small class="muted">${t.code} · ${esc(t.doctor)}</small></div><div><small class="muted">Planner</small><br>${esc(t.planner)}${tpSelf(t)?' <em class="pill pending">self-plan</em>':''}</div>${tpTrain(t)}<div class="tp-last"><small>${esc(l[0])} · ${esc(l[1])}</small><span>${esc(l[2])}</span></div><div>${t.st===4&&bi>=0?`<button class="btn sm primary" onclick="event.preventDefault();ALV='prod';AL_OPEN=${bi};rer('${role}')">Production →</button>`:t.st===3?`<small class="muted">${t.stl.U||t.stl.L?'STL uploading…':'Waiting for STL'}</small>`:''}</div></summary>
  <div class="tp-more"><div><small class="muted">Sets</small><br><b>${t.U||'—'}U / ${t.L||'—'}L</b>${t.rev?`<br><small class="muted">${t.rev} revision(s)</small>`:''}</div><div><small class="muted">Activity</small>${tpLog(t)}</div></div></details>`;}).join('')}</div>`;}

// sub-tabs + sidebar sub-items
const _v45al=alignerHTML;alignerHTML=function(role){role=role||'staff';const tabs=`<div class="al-tabs"><button class="${ALV==='plan'?'on':''}" onclick="ALV='plan';rer('${role}')">Tx Plan <span>${TX_PLANS.filter(t=>t.st<4).length}</span></button><button class="${ALV==='prod'?'on':''}" onclick="ALV='prod';rer('${role}')">Production <span>${AL_BATCHES.filter(b=>b.st<7).length}</span></button></div>`;
 return tabs+(ALV==='plan'?txPlanHTML(role):_v45al(role));};
OW_TITLES.aligner='CLEAR ALIGNER';
(function(){const ow=document.getElementById('owNav-aligner');if(ow)ow.querySelector('span').textContent='Clear Aligner';
 [['stNav-aligner','staff'],['owNav-aligner','owner']].forEach(([id,role])=>{const el=document.getElementById(id);if(!el)return;const p=id.slice(0,2);el.insertAdjacentHTML('afterend',`<button class="nav sub" id="${p}Nav-alplan" onclick="ALV='plan';${role}Show('aligner')"><span>Tx Plan</span></button><button class="nav sub" id="${p}Nav-alprod" onclick="ALV='prod';${role}Show('aligner')"><span>Production</span></button>`);});})();
function alSubNav(){['st','ow'].forEach(p=>{const on=document.getElementById(p+'Nav-aligner')?.classList.contains('active');document.getElementById(p+'Nav-alplan')?.classList.toggle('active',!!on&&ALV==='plan');document.getElementById(p+'Nav-alprod')?.classList.toggle('active',!!on&&ALV==='prod');});
 const st=document.getElementById('stTop');if(st&&STAFF_VIEW==='aligner')st.textContent='STAFF PORTAL / CLEAR ALIGNER / '+(ALV==='plan'?'TX PLAN':'PRODUCTION');const ot=document.getElementById('owTop');if(ot&&ot.textContent.indexOf('CLEAR ALIGNER')>=0)ot.textContent='OWNER PORTAL / CLEAR ALIGNER / '+(ALV==='plan'?'TX PLAN':'PRODUCTION');}
const _v45ss=staffShow;staffShow=function(v){_v45ss(v);alSubNav();};
const _v45os=ownerShow;ownerShow=function(v){_v45os(v);alSubNav();};

// ---------- 5. Planner portal (4th login) ----------
(function(){const sw=document.getElementById('roleOwner');if(sw&&!document.getElementById('rolePlanner'))sw.insertAdjacentHTML('afterend','<button id="rolePlanner" onclick="setRole(\'planner\')">Planner</button>');
 const m=document.getElementById('v32Modal');m.insertAdjacentHTML('beforebegin',`<div class="app hidden" id="plannerApp"><aside class="side"><div class="brand brand-logo"><img src="assets/bdl-logo-dark.png" alt="Bobby Dental Lab"></div><div class="identity"><b id="plWho">Dr Bobby</b><small>Treatment planner</small></div>
 <button class="nav active" onclick="plannerShow()">◎ <span>My Tx Plans</span></button>
 <div class="side-note"><b>Who can log in here</b>Dr Bobby, and any doctor you allow to plan his own cases. Each planner sees only the cases assigned to him.</div></aside>
 <main class="main"><div class="top"><b>PLANNER PORTAL / MY TX PLANS</b></div><div class="content" id="plannerContent"></div></main></div>`);})();
const _v45sr=setRole;setRole=function(r){const pa=document.getElementById('plannerApp');document.getElementById('rolePlanner')?.classList.toggle('active',r==='planner');
 if(r==='planner'){ROLE='planner';['doctor','staff','owner'].forEach(x=>{document.getElementById(x+'App').classList.add('hidden');document.getElementById('role'+x[0].toUpperCase()+x.slice(1)).classList.remove('active');});pa.classList.remove('hidden');plannerShow();window.scrollTo(0,0);return;}
 pa.classList.add('hidden');_v45sr(r);};
function plannerShow(){document.getElementById('plWho').textContent=PL_WHO;const mine=TX_PLANS.filter(t=>t.planner===PL_WHO);if(!mine.some(t=>t.id===TP_OPEN))TP_OPEN=mine[0]?.id;const t=tpById(TP_OPEN);
 const todo=mine.filter(x=>x.st===0||x.st===1||x.st===3).length;
 document.getElementById('plannerContent').innerHTML=`<div class="dash-head"><div><div class="eyebrow">PLANNER PORTAL</div><h1 style="margin:6px 0">My Tx Plans</h1><small class="muted">${todo} need your action · ${mine.filter(x=>x.st===2).length} waiting for the doctor</small></div><div class="field" style="min-width:220px"><label for="plSel">Demo · logged in as</label><select id="plSel" onchange="PL_WHO=this.value;plannerShow()">${PLANNERS.map(p=>`<option ${p===PL_WHO?'selected':''}>${p}</option>`).join('')}</select></div></div>
 <div class="pl-wrap"><div class="pl-list">${mine.map(x=>`<button class="pl-card ${x.id===TP_OPEN?'on':''}" onclick="TP_OPEN='${x.id}';plannerShow()"><div><b>${esc(x.name)}</b><small class="muted">${esc(x.doctor)}${tpSelf(x)?' · self-plan':''}</small></div>${tpPill(x)}</button>`).join('')||'<p class="muted">No cases assigned.</p>'}</div>
 <div>${t?plannerDetail(t):''}</div></div>`;}
function plannerDetail(t){let act='';
 if(t.st===0)act=`<div class="stage-box"><h4 style="margin-top:0">New case from ${esc(t.doctor)}</h4><p class="muted" style="margin-top:0">Check the records are complete before you start. If something is missing, message the doctor.</p><div class="actions"><button class="btn" onclick="notify('Email → ${t.doctor}','Records incomplete for ${esc(t.name)} — please re-share the scan / photos.');toast('Doctor emailed.')">Ask for missing records</button><button class="btn primary" onclick="tpStart('${t.id}')">Start planning</button></div></div>`;
 else if(t.st===1)act=`<div class="stage-box"><h4 style="margin-top:0">${t.rev?`Revision ${t.rev} — send plan v${t.rev+1}`:'Plan ready? Send it to the doctor'}</h4>${t.rev?`<div class="notice warn-notice" style="margin-top:0">${esc(t.log.filter(l=>/revision/i.test(l[2])).slice(-1)[0]?.[2]||'')}</div>`:''}
  <div class="grid"><div class="field"><label for="tpU">Upper sets</label><input id="tpU" type="number" min="0" value="${t.U||''}" placeholder="e.g. 21"></div><div class="field"><label for="tpL">Lower sets</label><input id="tpL" type="number" min="0" value="${t.L||''}" placeholder="e.g. 21"></div></div>
  <div class="grid"><div class="field"><label for="tpLink">Plan viewer link (3D / video)</label><input id="tpLink" value="${esc(t.link||'')}" placeholder="Paste the share link from your planning software"></div><div class="field"><label for="tpIpr">IPR / attachments note</label><input id="tpIpr" value="${esc(t.ipr||'')}" placeholder="e.g. 0.2 mm 12/13 · attachments 13–23"></div></div>
  <div class="actions"><small class="muted">${tpSelf(t)?'Your own case — this finalises the plan (no approval step).':`${esc(t.doctor)} gets an email + portal notice to approve or ask for changes.`}</small><button class="btn primary" onclick="tpSendPlan('${t.id}')">${tpSelf(t)?'Finalise plan':'Send plan to doctor'}</button></div></div>`;
 else if(t.st===2)act=`<div class="stage-box"><h4 style="margin-top:0">Waiting for ${esc(t.doctor)} to approve plan v${t.rev+1}</h4><p style="margin:0">${t.U}U / ${t.L}L sets · <a href="#" onclick="return false">${esc(t.link)}</a></p><p class="muted">If no reply in 48 h, the system emails the doctor a reminder.</p><div class="actions"><span><button class="linkbtn" onclick="tpDrApprove('${t.id}')">Demo: doctor approves</button> <button class="linkbtn" onclick="tpDrRevise('${t.id}')">Demo: doctor asks for changes</button></span></div></div>`;
 else if(t.st===3)act=`<div class="stage-box"><h4 style="margin-top:0">Approved — upload the STL</h4><p class="muted" style="margin-top:0">Export one STL per set from your planning software and upload here (or drop them in the Drive folder). Files go to Drive › BDL Aligner › ${t.code} › STL.</p>
  <div class="stl-up">${['U','L'].filter(j=>t[j]).map(j=>`<label class="ph cam ${t.stl[j]?'done':''}">${t.stl[j]?'✓':'⬆'}<small>${j==='U'?'Upper':'Lower'} · ${t[j]} sets${t.stl[j]?' · uploaded · tap to replace':' · tap to choose STL files'}</small><input type="file" multiple accept=".stl,.zip" hidden onchange="tpStl('${t.id}','${j}',this)"></label>`).join('')}</div>
  ${['U','L'].filter(j=>t[j]&&!t.stl[j]).length?`<button class="linkbtn" onclick="${['U','L'].filter(j=>t[j]&&!t.stl[j]).map(j=>`tpStl('${t.id}','${j}')`).join(';')}">Demo: mark STL uploaded</button>`:''}
  <button class="btn primary" style="width:100%;margin-top:12px" ${tpStlReady(t)?'':'disabled'} onclick="tpStlSent('${t.id}')">✓ STL sent — start production</button><small class="muted" style="display:block;margin-top:6px">Staff get a Telegram straight away and batch 1 appears in Production.</small></div>`;
 else act=`<div class="stage-box"><h4 style="margin-top:0">✓ STL sent — in production</h4><p class="muted" style="margin:0">The lab has it. You can follow the batches in Production; refinements come back here as a new plan.</p></div>`;
 return `<div class="card" style="max-width:none"><div class="dash-head"><div><div class="eyebrow">${t.id} · ${t.code}</div><h2 style="margin:4px 0">${esc(t.name)} · ${esc(t.doctor)}</h2><small class="muted">Planner ${esc(t.planner)}${tpSelf(t)?' (self-plan)':''}${t.rev?` · ${t.rev} revision(s)`:''}</small></div>${tpPill(t)}</div>${tpTrain(t)}
 <div class="pl-rec"><div><small class="muted">Scan</small><br><b>${esc(t.scan)}</b> <button class="linkbtn" onclick="toast('Opens the scan in ${esc(t.scan)}')">open</button></div><div><small class="muted">Photos</small><br><b>${t.photos} photos</b> <button class="linkbtn" onclick="toast('Opens the photo folder in Drive')">view</button></div><div style="grid-column:1/-1"><small class="muted">Chief complaint</small><br>${esc(t.cc)}</div>${t.notes?`<div style="grid-column:1/-1"><small class="muted">Doctor's notes</small><br>${esc(t.notes)}</div>`:''}</div>
 ${act}<h4 style="margin:16px 0 6px">Activity</h4>${tpLog(t)}</div>`;}

(function(){const s=document.createElement('style');s.textContent=`
.owner-rem{border-color:#e7b9b0;background:#fdf3f0}
.al-tabs{display:inline-flex;gap:4px;background:var(--soft,#f2f0ea);border-radius:12px;padding:4px;margin-bottom:14px}.al-tabs button{border:0;background:transparent;padding:8px 16px;border-radius:9px;font-weight:700;cursor:pointer;color:inherit;font:inherit;font-weight:700}.al-tabs button.on{background:#111;color:#fff}.al-tabs button span{display:inline-block;min-width:18px;margin-left:6px;padding:0 6px;border-radius:9px;background:var(--gold,#c9a24a);color:#111;font-size:11px}
.nav.sub{padding-left:42px;font-size:13px;opacity:.85}.nav.sub.active{opacity:1}
.tp-train{display:flex;gap:2px;flex-wrap:nowrap}.tp-train span{flex:1;min-width:0;text-align:center;font-size:10.5px;font-weight:700;padding:5px 4px;background:#ececec;color:#888}.tp-train span:first-child{border-radius:8px 0 0 8px}.tp-train span:last-child{border-radius:0 8px 8px 0}.tp-train span.past{background:#111;color:#fff}.tp-train span.cur{background:var(--gold,#c9a24a);color:#111}
.tp-kpis{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:12px 0}.tp-kpis div{border:1px solid var(--line,#e2e2e2);border-radius:12px;padding:10px 12px;background:#fff}.tp-kpis b{font-size:22px;display:block}.tp-kpis small{color:#777}
.tp-row{border:1px solid var(--line,#e2e2e2);border-radius:12px;background:#fff;margin-bottom:8px}.tp-row.sent{opacity:.8}.tp-row summary{display:grid;grid-template-columns:1.2fr .9fr 2.6fr 1.6fr auto;gap:12px;align-items:center;padding:12px 14px;cursor:pointer;list-style:none}.tp-row summary::-webkit-details-marker{display:none}.tp-row summary small{display:block}
.tp-last small{color:#888;font-size:11px}.tp-last span{font-size:12.5px}
.tp-more{display:grid;grid-template-columns:160px 1fr;gap:16px;padding:0 14px 14px;border-top:1px solid #eee;padding-top:12px}
.tp-log{list-style:none;margin:6px 0 0;padding:0 0 0 14px;border-left:2px solid #e5e5e5}.tp-log li{margin:0 0 8px;position:relative;font-size:13px}.tp-log li:before{content:'';position:absolute;left:-20px;top:5px;width:9px;height:9px;border-radius:50%;background:var(--gold,#c9a24a)}.tp-log small{display:block;color:#888;font-size:11px}
.pl-wrap{display:grid;grid-template-columns:280px 1fr;gap:16px;margin-top:12px;align-items:start}.pl-list{display:flex;flex-direction:column;gap:8px}.pl-card{display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left;border:1px solid var(--line,#e2e2e2);background:#fff;border-radius:12px;padding:10px 12px;cursor:pointer;font:inherit;color:inherit}.pl-card small{display:block}.pl-card.on{border-color:var(--gold,#c9a24a);box-shadow:0 0 0 2px rgba(201,162,74,.25)}
.pl-rec{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;margin:14px 0;padding:12px 14px;background:var(--soft,#f7f6f2);border-radius:12px;font-size:13.5px}
.stl-up{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media(max-width:900px){.tp-row summary{grid-template-columns:1fr 1fr}.tp-row summary .tp-train{grid-column:1/-1}.tp-kpis{grid-template-columns:repeat(3,1fr)}.pl-wrap{grid-template-columns:1fr}.tp-more{grid-template-columns:1fr}}`;document.head.appendChild(s);})();
