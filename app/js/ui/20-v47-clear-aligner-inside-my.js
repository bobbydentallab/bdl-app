// ===================== V47 — Clear Aligner inside My Cases (teal pill), wear tracker, doctor starts next batch
const TODAY=new Date();const MON_=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dFmt=d=>`${d.getDate()} ${MON_[d.getMonth()]}`;const addD=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return d;};
const WEAR={}; // code -> {start:'YYYY-MM-DD', days}
// demo: Izzah — batch 1 received, patient now ≈ set 8 → time to start batch 2
TX_PLANS.push({id:'TP-014',code:'BDL-CA-260105',name:'Izzah Amani',doctor:'Dr A',planner:'Dr Bobby',st:4,scan:'Medit Link',photos:8,cc:'Crowding U/L.',notes:'',U:20,L:20,link:'https://archform.link/v/4IZA',ipr:'0.2 mm 13/14',rev:0,stl:{U:true,L:true},log:[['15 Sep, 10:00','Dr A','Case submitted'],['20 Sep, 09:00','Dr A','Approved plan v1'],['21 Sep, 11:00','Dr Bobby','STL sent · 20U / 20L → production']]});
(function(){const b={name:'Izzah Amani',doctor:'Dr A',code:'BDL-CA-260105',batch:1,from:1,to:10,totU:20,totL:20,owner:'Siti',stage:'Shipped',pack:{photo:true},photo:true,st:7,lab:{},qcs:{},inv:{sent:'24 Sep',seen:'24 Sep',receipt:'25 Sep',verified:'25 Sep'},split:{},tracking:'Pos Laju EN123456789MY',boxLabel:true,received:{when:'29 Sep',issue:false}};b.trays=mkTrays(b,S_DONE);setNums(b).forEach(k=>b.qcs[k]='ok');allSets(b).forEach(x=>b.lab[x.j+x.k]=true);AL_BATCHES.push(b);syncStage(b);WEAR['BDL-CA-260105']={start:'2026-10-01',days:7};})();

const curSet=code=>{const w=WEAR[code];if(!w)return null;return Math.max(1,Math.floor((TODAY-new Date(w.start+'T12:00:00'))/864e5/w.days)+1);};
const planTotal=p=>{const t=p.t;return t?Math.max(t.U,t.L):Math.max(p.b.totU,p.b.totL);};
const lastShipped=p=>p.bs.filter(x=>x.st===7).slice(-1)[0];
function nextInfo(p){const b=p.b;if(!b||b.st!==7||!b.received||b.to>=planTotal(p)||(p.ref&&p.ref.st<4))return null;
 const w=WEAR[p.code],cur=curSet(p.code),remindSet=Math.max(b.from,b.to-2);
 return {b,w,cur,remindSet,n:b.batch+1,from:b.to+1,to:Math.min(b.to+10,planTotal(p)),remindOn:w?addD(w.start,(remindSet-1)*w.days):null,runOut:w?addD(w.start,b.to*w.days):null,due:w&&cur>=remindSet};}

// doctor state: add the "between batches" step
const _v47st=drState;drState=function(p){const x=nextInfo(p);if(x){if(!x.w)return {k:5,txt:`Batch ${x.b.batch} received — enter the date the patient started set 1`,act:'Enter start date'};
 if(x.due)return {k:5,txt:`Patient ≈ set ${x.cur} — time to start batch ${x.n}`,act:`Start batch ${x.n}`};
 return {k:5,txt:`Patient ≈ set ${x.cur} · we'll remind you on ${dFmt(x.remindOn)} (≈ set ${x.remindSet})`};}return _v47st(p);};

function wearHTML(p){const x=nextInfo(p);if(!x)return '';const id=p.code;
 if(!x.w)return `<div class="dr-sec wear"><h4>Wear tracker · start batch ${x.n} on time</h4><p class="muted" style="margin:0 0 8px">Tell us the day the patient started wearing set 1. We'll work out where they are and email you around set ${x.remindSet} to start batch ${x.n} — early enough to make it, late enough to know the trays still fit.</p>
  <div class="grid"><div class="field"><label for="wStart">First day on set 1</label><input id="wStart" type="date" max="2026-11-20"></div><div class="field"><label for="wDays">Days per set</label><select id="wDays"><option value="7">7 days</option><option value="10">10 days</option><option value="14" selected>14 days</option></select></div></div><div class="actions"><span></span><button class="btn primary" onclick="wearSave('${id}')">Save</button></div></div>`;
 const pct=Math.min(100,Math.round(Math.min(x.cur,x.b.to)/x.b.to*100));
 return `<div class="dr-sec wear ${x.due?'due':''}"><div class="dash-head"><h4 style="margin:0">Wear tracker</h4><button class="linkbtn" onclick="delete WEAR['${id}'];renderDrAligner()">edit date</button></div>
 <div class="wear-bar"><i style="width:${pct}%"></i>${Array.from({length:x.b.to},(_,k)=>`<span class="${k+1===x.cur?'cur':k+1===x.remindSet?'rem':''}" style="left:${(k+.5)/x.b.to*100}%">${k+1}</span>`).join('')}</div>
 <div class="wear-facts"><div><small class="muted">Started set 1</small><b>${dFmt(new Date(x.w.start+'T12:00:00'))}</b></div><div><small class="muted">${x.w.days} days / set · now about</small><b>Set ${x.cur}</b></div><div><small class="muted">Last set in hand (${x.b.to}) runs out</small><b>${dFmt(x.runOut)}</b></div></div>
 ${x.due?`<div class="notice" style="margin-top:10px"><b>Time to start batch ${x.n} (sets ${x.from}–${x.to}).</b> Production + payment + courier takes about 2–3 weeks. Please check the current tray still fits well before you start it.</div><div class="actions"><span></span><button class="btn primary" onclick="askNextBatch('${id}')">▶ Start batch ${x.n}</button></div>`
  :`<p class="muted" style="margin:10px 0 0;font-size:13px">We'll email you on <b>${dFmt(x.remindOn)}</b> (≈ set ${x.remindSet}) to start batch ${x.n}. Starting too early risks trays that no longer fit. <button class="linkbtn" onclick="askNextBatch('${id}')">Start now anyway</button></p>`}</div>`;}
function wearSave(code){const s=document.getElementById('wStart').value,d=+document.getElementById('wDays').value;if(!s){alert('Pick the date.');return;}WEAR[code]={start:s,days:d};toast('Saved — we\'ll keep track and remind you.');renderDrAligner();}
function askNextBatch(code){const p=drPatients(CURRENT_DOCTOR).find(x=>x.code===code),x=nextInfo(p);openModal(`<div class="eyebrow">START BATCH ${x.n} · ${code}</div><h2 style="margin:4px 0">${esc(p.name)}</h2><p style="margin:6px 0">Sets <b>${x.from}–${x.to}</b>${x.cur?` · patient is about on set ${x.cur}`:''}.</p>
 <label class="setting-row"><input type="checkbox" id="nbFit" onchange="document.getElementById('nbGo').disabled=!this.checked"> The current tray still fits well — no refinement needed.</label>
 <p class="muted" style="font-size:12px">If tracking is off, request a refinement instead — trays made from the old plan may not fit.</p>
 <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" id="nbGo" disabled onclick="startNextBatch('${code}')">Start production</button></div>`);}
function startNextBatch(code){const p=drPatients(CURRENT_DOCTOR).find(x=>x.code===code),x=nextInfo(p),prev=x.b;
 const nb={name:prev.name,doctor:prev.doctor,code,batch:x.n,from:x.from,to:x.to,totU:prev.totU,totL:prev.totL,owner:'',stage:'In Production',pack:{},photo:false,st:0,lab:{},qcs:{},inv:{},split:{}};nb.trays=mkTrays(nb,1);AL_BATCHES.push(nb);syncStage(nb);
 notify('Telegram · BDL Lab',`▶ ${prev.doctor} started batch ${x.n} for ${prev.name} (${code}) · sets ${x.from}–${x.to}${x.cur?` · patient ≈ set ${x.cur}`:''}. STL already in Drive → Downloading.`);
 closeModal();toast(`Batch ${x.n} sent to production.`);renderDrAligner();}

// detail: insert wear tracker after Shipments; refab button whenever anything was shipped
const _v47det=drAlDetail;drAlDetail=function(p){let h=_v47det(p);const w=wearHTML(p);
 if(!/Need more trays\?/.test(h)&&(lastShipped(p)||(p.bs[0]&&p.bs[0].history))){h=h.replace(/<\/div>$/,`<div class="dr-sec"><h4>Need more trays?</h4><div class="dr-more"><button onclick="drRefab('${p.code}')"><b>Refabricate tray</b><small>Lost or broken tray · RM${PRICE_REFAB} per tray · uses the same plan</small></button><button onclick="drRefine('${p.code}')"><b>Request refinement</b><small>New scan · new plan · RM${PRICE_REFINE} treatment-plan fee</small></button></div></div></div>`);}
 if(w)h=h.replace('<div class="dr-sec"><h4>Need more trays?</h4>',w+'<div class="dr-sec"><h4>Need more trays?</h4>');
 return h;};

// ---------- move Clear Aligner into My Cases (teal pill) ----------
const alAll=()=>drPatients(CURRENT_DOCTOR);
function alignerBlock(){const ps=alAll();if(!DR_AL_OPEN||!ps.some(p=>p.code===DR_AL_OPEN))DR_AL_OPEN=(ps.find(p=>drState(p).act)||ps[0]||{}).code;const p=ps.find(x=>x.code===DR_AL_OPEN);
 return `<div class="dr-al-list">${ps.map(x=>{const s=drState(x);return `<button class="dr-al-card ${x.code===DR_AL_OPEN?'on':''}" onclick="DR_AL_OPEN='${x.code}';renderDrAligner()"><div class="dash-head"><div><b>${esc(x.name)}</b><small class="muted">${x.code}${x.b?` · batch ${x.b.batch}/${batchesTotal(x.b)}`:''}</small></div>${s.act?`<em class="pill overdue">${s.act}</em>`:''}</div>${djTrain(s.k)}<small>${esc(s.txt)}</small></button>`;}).join('')}</div>${p?drAlDetail(p):''}`;}
const _v47mc=renderMyCases;renderMyCases=function(){const ps=alAll(),acts=ps.filter(p=>drState(p).act).length;
 if(DOC_FILTER==='aligner'){const keep=DOC_FILTER;DOC_FILTER='__none';_v47mc();DOC_FILTER=keep;}else _v47mc();
 const el=document.getElementById('docCaseTable');if(!el)return;
 const pill=`<button class="mc-pill al ${DOC_FILTER==='aligner'?'on':''}" onclick="DOC_FILTER='aligner';renderDoctorDashboard()">◎ Clear Aligner <b>${ps.length}</b>${acts?`<i>${acts}</i>`:''}</button>`;
 el.querySelector('.mc-pills')?.insertAdjacentHTML('beforeend',pill);
 if(DOC_FILTER==='__none')DOC_FILTER='aligner';
 el.querySelector('.mc-pills .mc-pill.on')?.classList.toggle('on',DOC_FILTER!=='aligner'&&true);if(DOC_FILTER==='aligner'){el.querySelectorAll('.mc-pill').forEach(b=>b.classList.toggle('on',b.classList.contains('al')));}
 el.querySelector('.mc-foot')?.remove();
 if(DOC_FILTER==='aligner'){el.querySelectorAll('.mc-row, .mc-bar ~ p').forEach(r=>r.remove());el.insertAdjacentHTML('beforeend',`<div class="al-in-mc">${alignerBlock()}</div>`);}
 else if(DOC_FILTER==='all'){const q=(document.getElementById('docSearch')?.value||'').toLowerCase();ps.filter(x=>(x.name+' '+x.code).toLowerCase().includes(q)).forEach(x=>{const s=drState(x);el.insertAdjacentHTML('beforeend',`<div class="mc-row clickable-row al-row" onclick="DOC_FILTER='aligner';DR_AL_OPEN='${x.code}';renderDoctorDashboard()"><div class="mc-main"><b>${esc(x.name)} <span class="tag al-tag">Clear Aligner</span></b><small>${x.code}${x.b?` · batch ${x.b.batch}/${batchesTotal(x.b)}`:''} · ${esc(s.txt)}</small></div><div class="mc-side">${s.act?`<em class="pill overdue">${s.act}</em>`:`<em class="pill al-pill">${DJ[s.k]}</em>`}</div></div>`);});}};
renderDrAligner=function(){const dv=document.getElementById('dashboardView');DOC_FILTER='aligner';if(!dv||dv.classList.contains('hidden')){showDashboard();}else renderDoctorDashboard();setTimeout(()=>document.querySelector('.al-in-mc .al-detail')&&0,0);};
showDrAligner=function(){DOC_FILTER='aligner';showDashboard();setTimeout(()=>document.getElementById('docCaseTable')?.scrollIntoView({behavior:'smooth',block:'start'}),50);};
openAlignerCasesDashboard=showDrAligner;
(function(){document.getElementById('navAligner')?.remove();const pa=document.getElementById('alignerParent');if(pa)pa.setAttribute('onclick','showDrAligner()');})();
(function(){const s=document.createElement('style');s.textContent=`
.mc-pill.al{border-color:#0f766e;color:#0f766e;font-weight:700;position:relative}.mc-pill.al b{color:#0f766e}.mc-pill.al.on{background:#0f766e;color:#fff;border-color:#0f766e}.mc-pill.al.on b{color:#bff0e8}
.mc-pill.al i{font-style:normal;position:absolute;top:-6px;right:-6px;background:#b3261e;color:#fff;border-radius:10px;font-size:10px;padding:1px 6px}
.al-tag{background:#e6f4f1;color:#0f766e;border-radius:6px;padding:1px 6px;font-size:11px;font-weight:700}.pill.al-pill{background:#e6f4f1;color:#0f766e}
.al-row{border-left:3px solid #0f766e}.al-in-mc{margin-top:12px}.al-in-mc .dr-al-card.on{border-color:#0f766e;box-shadow:0 0 0 2px rgba(15,118,110,.2)}
.wear.due{background:#f2fbf9;border-radius:12px;padding:12px;border:1px solid #bfe5dd}
.wear-bar{position:relative;height:30px;background:#eee;border-radius:8px;margin:28px 0 10px}.wear-bar i{position:absolute;left:0;top:0;bottom:0;background:#0f766e;border-radius:8px;opacity:.85}
.wear-bar span{position:absolute;top:-22px;transform:translateX(-50%);font-size:11px;color:#999;font-weight:700}.wear-bar span.cur{color:#fff;background:#0f766e;border-radius:6px;padding:1px 6px}.wear-bar span.rem{color:#c9a24a}
.wear-facts{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.wear-facts b{display:block;font-size:16px}`;document.head.appendChild(s);})();

DJ[1]='Approve';(function(){const s=document.createElement('style');s.textContent='.tp-train.dj span{font-size:9px;white-space:nowrap;overflow:hidden;text-overflow:clip;letter-spacing:-.1px}';document.head.appendChild(s);})();
