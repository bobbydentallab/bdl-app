// ===================== V33 — Doctor portal refinements =====================
// Sidebar "Submit Case" removed (CSS hides it; V30 functions still reference the nodes).
// New 3-step submission: 1 Patient (live search) · 2 Case form (service pills) · 3 Review & submit.

// ---- extra demo history for Dr A (completed cases + a repeat patient) ----
CASES.push(
 {code:'BDL-2026-0095',patient:'Siti Nurhaliza Kamal',pid:'',doctor:'Dr A',service:'Retainer',detail:'Hawley Retainer · Upper',sub:'Digital Scan · scanner cloud (Medit)',delivery:'Courier',status:'Delivered',due:'30 Oct',dueKind:'',fee:150,team:{D:'',P:'Siti',F:'Amir'},log:{'Pending Acceptance':'24 Oct','Ready to Dispatch':'29 Oct','Shipped':'29 Oct','Delivered':'30 Oct'},ship:{courier:'J&T Express',tracking:'JT630000222333'},msgs:[]},
 {code:'BDL-2026-0088',patient:'Ahmad Bin Ali',pid:'',doctor:'Dr A',service:'Fixed Prostho',detail:'Crown · 46 · Zirconia · Shade A2',sub:'Digital Scan · scanner cloud (Medit)',delivery:'Courier',status:'Delivered',due:'16 Oct',dueKind:'',fee:270,team:{D:'Hafiz',P:'Siti',F:'Amir'},log:{'Pending Acceptance':'9 Oct','Ready to Dispatch':'15 Oct','Shipped':'15 Oct','Delivered':'16 Oct'},ship:{courier:'Pos Laju',tracking:'ER554433221MY'},msgs:[]}
);
INVOICES.push(
 {no:'INV-2610-0012',code:'BDL-2026-0088',doctor:'Dr A',amt:270,issued:'15 Oct',age:36,status:'Paid',reminders:0,paidOn:'20 Oct'},
 {no:'INV-2610-0026',code:'BDL-2026-0095',doctor:'Dr A',amt:150,issued:'29 Oct',age:22,status:'Paid',reminders:0,paidOn:'2 Nov'}
);
CASES.forEach(c=>{if(c.pid&&!/^[A-Z]-\d+$/.test(c.pid))c.pid='';});

// ---- buckets used by the dashboard boxes and the My Cases pills ----
const BUCKETS=[
 {k:'active',label:'Active Cases',small:'Being made in the lab',has:['Accepted','In Production','QC']},
 {k:'awaiting',label:'Awaiting Acceptance',small:'Lab checking your files',has:['Pending Acceptance']},
 {k:'way',label:'On the Way',small:'Ready / shipped to you',has:['Ready to Dispatch','Shipped']},
 {k:'done',label:'Completed',small:'Delivered — open for history / redo',has:['Delivered']}
];
let DOC_FILTER='all';
const myCases=()=>CASES.filter(c=>c.doctor===CURRENT_DOCTOR);
const lastDate=c=>{const s=TRACK.filter(t=>c.log[t]).pop();return s?c.log[s]:'';};

// ---- credit heads-up: amount view + % progress view ----
function creditMeter(cr){
 const pct=Math.min(100,Math.round(cr.out/CREDIT.maxRM*100)),dayPct=Math.min(100,Math.round(cr.oldest/CREDIT.maxDays*100));
 const tone=cr.state==='On Hold'?'hold':cr.state==='Warning'?'warn':'ok';
 return `<div class="credit ${tone}"><div class="credit-head"><b>${cr.state==='On Hold'?'New submissions are on hold':cr.state==='Warning'?'Heads-up: you are close to your credit limit':'Credit limit'}</b><button class="btn ${cr.state==='OK'?'':'primary'}" onclick="showDoctorBilling()">${cr.out?'Pay now':'View billing'}</button></div>
 <div class="credit-grid"><div class="credit-amt"><small>OUTSTANDING</small><span><b>${rm(cr.out)}</b> / ${rm(CREDIT.maxRM)}</span></div>
 <div class="credit-bar"><div class="dash-head"><small>LIMIT USED</small><b>${pct}%</b></div><div class="meter"><i style="width:${pct}%"></i></div><small class="muted">Oldest unpaid invoice: ${cr.oldest?cr.oldest+' of '+CREDIT.maxDays+' days':'none'}</small></div></div>
 ${cr.state==='On Hold'?`<p style="margin:10px 0 0;font-size:13px">Please settle your invoices — submissions reopen automatically once payment is verified.</p>`:''}</div>`;
}
docBanner=function(){
 if(!INTAKE.open)return `<div class="banner hold"><b>The lab is not accepting new cases right now</b><span>${esc(INTAKE.msg)}</span></div>`;
 const cr=creditOf(CURRENT_DOCTOR);
 return (cr.state==='Warning'||cr.state==='On Hold')?creditMeter(cr):'';
};

// ---- dashboard ----
renderDoctorDashboard=function(){
 const mine=myCases(),cr=creditOf(CURRENT_DOCTOR);
 document.getElementById('docBanner').innerHTML=docBanner();
 document.getElementById('docKpis').innerHTML=BUCKETS.map(b=>`<button class="dash-card kpi ${DOC_FILTER===b.k?'on':''}" onclick="setDocFilter('${b.k}')"><span class="dash-label">${b.label}</span><strong>${mine.filter(c=>b.has.includes(c.status)).length}</strong><small>${b.small}</small></button>`).join('')+`<button class="dash-card kpi" onclick="showDoctorBilling()"><span class="dash-label">Outstanding</span><strong>${rm(cr.out)}</strong><small>${cr.count} unpaid · tap to pay</small></button>`;
 const ups=[];mine.forEach(c=>{const u=c.msgs.filter(m=>m.from==='lab'&&m.isNew).length;if(u)ups.push({c,t:`${c.code} · New message from lab`,s:c.msgs[c.msgs.length-1].text,dot:'gold',w:c.msgs[c.msgs.length-1].when});const last=TRACK.filter(s=>c.log[s]).pop();if(last&&c.status!=='Delivered')ups.push({c,t:`${c.code} · ${trackLabel(c,last)}`,s:`${c.service} · ${c.patient}`,dot:last==='Shipped'?'green':'blue',w:c.log[last]});});
 document.getElementById('docUpdates').innerHTML=ups.slice(0,5).map(u=>`<div class="update-row clickable-row" onclick="openCaseDetail('${u.c.code}')"><span class="status-dot ${u.dot}"></span><div><b>${esc(u.t)}</b><small>${esc(u.s.length>90?u.s.slice(0,90)+'…':u.s)}</small></div><time>${esc(u.w)}</time></div>`).join('')||'<p class="muted">No updates yet.</p>';
 renderMyCases();
};
function setDocFilter(k){DOC_FILTER=DOC_FILTER===k?'all':k;renderDoctorDashboard();document.getElementById('docCaseTable').scrollIntoView({behavior:'smooth',block:'nearest'});}
function renderMyCases(){
 const mine=myCases(),q=(document.getElementById('docSearch')?.value||'').toLowerCase();
 const pills=[{k:'all',label:'All',n:mine.length},...BUCKETS.map(b=>({k:b.k,label:b.label,n:mine.filter(c=>b.has.includes(c.status)).length}))];
 const bucket=BUCKETS.find(b=>b.k===DOC_FILTER);
 const list=mine.filter(c=>(!bucket||bucket.has.includes(c.status))&&[c.code,c.patient,c.service,c.detail].join(' ').toLowerCase().includes(q));
 document.getElementById('docCaseTable').innerHTML=`<div class="mc-bar"><div class="mc-pills">${pills.map(p=>`<button class="mc-pill ${DOC_FILTER===p.k?'on':''}" onclick="DOC_FILTER='${p.k}';renderDoctorDashboard()">${p.label} <b>${p.n}</b></button>`).join('')}</div><input id="docSearch" placeholder="Search patient / case code" value="${esc(q)}" oninput="renderMyCases();this.focus();this.setSelectionRange(this.value.length,this.value.length)"></div>
 ${list.map(c=>{const u=c.msgs.filter(m=>m.from==='lab'&&m.isNew).length;return `<div class="mc-row clickable-row" onclick="openCaseDetail('${c.code}')"><div class="mc-main"><b>${esc(c.patient)}${u?` <span class="tag msgtag">${u} new</span>`:''}</b><small>${c.code} · ${esc(c.service)} · ${esc(c.detail)}</small></div><div class="mc-side"><span class="muted" style="font-size:12px">${esc(lastDate(c))}</span>${pillFor(c)}${c.status==='Delivered'?`<button class="btn" onclick="event.stopPropagation();wzStart({redoOf:'${c.code}'})">↻ Redo</button>`:''}</div></div>`}).join('')||'<p class="muted" style="padding:12px 0">No cases here.</p>'}
 <div class="mc-foot"><a href="#" onclick="openAlignerCasesDashboard();return false">Clear Aligner tracker (batches &amp; payments) →</a></div>`;
}

// =====================================================================
// 3-STEP SUBMISSION WIZARD
// =====================================================================
const RET_PRICES={'Essix Retainer':80,'Hawley Retainer':150};           // DUMMY prices — replace in Settings
const OTH_PRICES={'Night Guard':150,'Special Tray':40,'Bite Rim':40,'Miscellaneous':0}; // DUMMY
const TAT={'Fixed Prosthodontic':5,'Removable Prosthodontic':7,'Retainer':3,'Clear Aligner':7,'Others':3};
const SVCS=[{k:'Fixed Prosthodontic',label:'Fixed Prostho',hint:'Crown · Bridge · Veneer · Onlay'},{k:'Removable Prosthodontic',label:'Removable Prostho',hint:'Denture · CoCr · Flexible'},{k:'Retainer',label:'Retainer',hint:'Essix · Hawley'},{k:'Clear Aligner',label:'Clear Aligner',hint:'Treatment planning · RM300'},{k:'Others',label:'Others',hint:'Night guard · Tray · Bite rim'}];
const SVC_SHORT={'Fixed Prosthodontic':'Fixed Prostho','Removable Prosthodontic':'Removable Prostho','Retainer':'Retainer','Clear Aligner':'Clear Aligner','Others':'Others'};
const WZ={pt:'',existing:false,svc:'',redo:null,ret:{type:'',U:true,L:false},oth:{type:''}};
let wzReady=false,wzTimer=null;

function wzInit(){
 if(wzReady)return;wzReady=true;
 const forms=document.getElementById('wzForms');
 ['fixed','removableModule','alignerPlanning'].forEach(id=>{const el=document.getElementById(id);if(el){el.classList.add('hidden');el.dataset.wz='1';forms.appendChild(el);}});
 forms.insertAdjacentHTML('beforeend',`<section class="card hidden" id="wzRetainer" data-wz="1"><h3 style="margin-top:0">Retainer</h3><p class="muted">Dummy form for layout — prices shown are placeholders.</p><label class="lbl">Type</label><div class="opt-pills" id="wzRetTypes"></div><label class="lbl">Arch</label><div class="opt-pills"><label class="opt"><input type="checkbox" id="wzRetU" checked onchange="WZ.ret.U=this.checked"> Upper</label><label class="opt"><input type="checkbox" id="wzRetL" onchange="WZ.ret.L=this.checked"> Lower</label></div><div class="field" style="margin-top:14px"><label for="wzRetNotes">Instructions to lab <span class="muted" style="font-weight:normal">(optional)</span></label><textarea id="wzRetNotes" rows="5" placeholder="Write as much as you like…"></textarea></div></section>
 <section class="card hidden" id="wzOthers" data-wz="1"><h3 style="margin-top:0">Others</h3><p class="muted">Dummy form for layout — prices shown are placeholders.</p><label class="lbl">Item</label><div class="opt-pills" id="wzOthTypes"></div><div class="field" style="margin-top:14px"><label for="wzOthNotes">Instructions to lab <span class="muted" style="font-weight:normal">(optional)</span></label><textarea id="wzOthNotes" rows="5" placeholder="Write as much as you like…"></textarea></div></section>`);
 const mount=document.getElementById('caSubmissionMount'),dest=document.getElementById('wzSubMount');
 if(mount&&dest)while(mount.firstChild)dest.appendChild(mount.firstChild);
 document.getElementById('wzSvcPills').innerHTML=SVCS.map(s=>`<button type="button" class="svc-pill" id="svc-${s.k.replace(/\W/g,'')}" onclick="wzSvc('${s.k}')"><b>${s.label}</b><small>${s.hint}</small></button>`).join('');
}
function wzOptPills(){
 document.getElementById('wzRetTypes').innerHTML=Object.entries(RET_PRICES).map(([t,p])=>`<button type="button" class="opt ${WZ.ret.type===t?'on':''}" onclick="WZ.ret.type='${t}';wzOptPills()">${t} <span>${rm(p)} / arch</span></button>`).join('');
 document.getElementById('wzOthTypes').innerHTML=Object.entries(OTH_PRICES).map(([t,p])=>`<button type="button" class="opt ${WZ.oth.type===t?'on':''}" onclick="WZ.oth.type='${t}';wzOptPills()">${t} <span>${p?rm(p):'Quote'}</span></button>`).join('');
}
function wzStart(opts){
 opts=opts||{};
 const svcHint=opts.redoOf?{'Fixed Prostho':'Fixed Prostho','Removable Prostho':'Removable Prostho','Clear Aligner':'Clear Aligner','Retainer':'Retainer'}[findCase(opts.redoOf).service]:null;
 const b=blockReason(CURRENT_DOCTOR,svcHint);
 if(b&&!opts.redoOf){showBlocked(b);return;}
 wzInit();
 docNav(null,opts.redoOf?'CASES / REDO':'CASES / NEW');
 document.getElementById('wizardView').classList.remove('hidden');
 Object.assign(WZ,{pt:'',existing:false,svc:'',redo:opts.redoOf||null,ret:{type:'',U:true,L:false},oth:{type:''}});
 try{teeth.clear();toothRestorations={};connectors.clear();updateToothUI();}catch(e){}
 document.querySelectorAll('input[name="submissionMethod"]').forEach(r=>r.checked=false);submissionMethodChange();
 document.getElementById('wzPt').value='';document.getElementById('wzFile').value='';document.getElementById('wzPtChosen').innerHTML='';
 document.getElementById('wzTitle').textContent=opts.redoOf?'Redo a case':'Submit a case';
 document.getElementById('wzEyebrow').textContent=opts.redoOf?'REDO · '+opts.redoOf:'NEW CASE';
 document.getElementById('wzRedoNote').innerHTML='';
 ['wzP1','wzP2','wzP3','wzDone'].forEach(id=>document.getElementById(id).classList.add('hidden'));
 document.querySelector('#wizardView .wz-steps').classList.remove('hidden');
 if(opts.redoOf){
  const c=findCase(opts.redoOf);ptSelect(c.patient,true);
  const k=Object.keys(SVC_SHORT).find(x=>SVC_SHORT[x]===c.service)||'Others';
  wzShowStep(2);wzSvc(k);
  document.getElementById('wzRedoNote').innerHTML=`<div class="redo-box"><b>Redo of ${c.code}</b> · ${esc(c.detail)} · delivered ${esc(c.log['Delivered']||'')}<div class="grid" style="margin-top:10px"><div class="field"><label for="wzRedoReason">Reason for redo *</label><select id="wzRedoReason"><option value="">Select reason</option><option>Fit issue — does not seat</option><option>Contact / occlusion issue</option><option>Shade mismatch</option><option>Broken / damaged</option><option>Clinical change (new prep / extraction)</option><option>Other</option></select></div><div class="field"><label for="wzRedoNotes">Details <span class="muted" style="font-weight:normal">(optional)</span></label><input id="wzRedoNotes" placeholder="What went wrong?"></div></div><small class="muted">The lab reviews redo requests. If the issue is confirmed as a lab error, the redo is free.</small></div>`;
 }else wzShowStep(1);
}
startNewCase=function(){wzStart();};
updateSelectionContinue=function(){return true;}; // old V30 'Continue' button no longer exists
openService=function(service){wzStart();if(document.getElementById('wizardView').classList.contains('hidden'))return;};

// ---- step 1: patient live search ----
function wzPatients(){const m={};myCases().forEach(c=>{(m[c.patient]=m[c.patient]||[]).push(c);});return Object.entries(m).map(([name,cs])=>({name,cs:cs.sort((a,b)=>b.code.localeCompare(a.code))}));}
function wzPtSearch(){
 const q=document.getElementById('wzPt').value.trim(),ql=q.toLowerCase(),list=document.getElementById('wzPtList');
 const hits=wzPatients().filter(p=>!ql||p.name.toLowerCase().includes(ql));
 const exact=hits.some(p=>p.name.toLowerCase()===ql);
 list.innerHTML=hits.map(p=>`<button type="button" class="pt-item" onclick="ptSelect(${JSON.stringify(p.name).replace(/"/g,'&quot;')},true)"><b>${esc(p.name)}</b><small>${p.cs.length} previous case${p.cs.length>1?'s':''} · last: ${p.cs[0].code} · ${esc(p.cs[0].service)} · ${esc(lastDate(p.cs[0]))}</small></button>`).join('')+(q&&!exact?`<button type="button" class="pt-item new" onclick="ptSelect(${JSON.stringify(q).replace(/"/g,'&quot;')},false)"><b>＋ New patient: “${esc(q)}”</b><small>First case for this patient</small></button>`:'')+(!hits.length&&!q?'<div class="pt-item muted">No patients yet</div>':'');
 list.classList.remove('hidden');
}
function ptSelect(name,existing){
 WZ.pt=name;WZ.existing=existing;document.getElementById('wzPt').value=name;document.getElementById('wzPtList').classList.add('hidden');
 const p=wzPatients().find(x=>x.name===name);
 document.getElementById('wzPtChosen').innerHTML=existing&&p?`<div class="pt-chosen"><b>✓ Existing patient</b> · ${p.cs.length} previous case${p.cs.length>1?'s':''}: ${p.cs.slice(0,3).map(c=>`<a href="#" onclick="openCaseDetail('${c.code}');return false">${c.code} (${esc(c.service)})</a>`).join(', ')}</div>`:`<div class="pt-chosen new"><b>＋ New patient</b> · will be saved to your patient list after submission</div>`;
}
document.addEventListener('click',e=>{const box=document.querySelector('.pt-search');if(box&&!box.contains(e.target))document.getElementById('wzPtList')?.classList.add('hidden');});

// ---- step 2: service pills + forms ----
function wzSvc(k){
 WZ.svc=k;window.pendingService=k;try{category=k;}catch(e){}
 SVCS.forEach(s=>document.getElementById('svc-'+s.k.replace(/\W/g,''))?.classList.toggle('on',s.k===k));
 const show={'Fixed Prosthodontic':'fixed','Removable Prosthodontic':'removableModule','Clear Aligner':'alignerPlanning','Retainer':'wzRetainer','Others':'wzOthers'}[k];
 document.querySelectorAll('#wzForms [data-wz]').forEach(el=>el.classList.toggle('hidden',el.id!==show));
 if(k==='Clear Aligner'){try{initAlignerForm();}catch(e){}document.getElementById('alignerNewCaseFields')?.classList.remove('hidden');}
 if(k==='Retainer'||k==='Others')wzOptPills();
 wzUpdateEst();
}
submissionMethodChange=function(){
 const chosen=document.querySelector('input[name="submissionMethod"]:checked');const method=chosen?chosen.value:'';
 $('courierDetails').classList.toggle('hidden',method!=='Stone Model (through courier)');
 $('cloudDetails').classList.toggle('hidden',method!=='Digital Scan (through scanner cloud)');
 $('waDetails').classList.toggle('hidden',method!=='Digital Scan (through WhatsApp)');
};
function wzEstimate(){
 const k=WZ.svc;
 try{
  if(k==='Fixed Prosthodontic')return {v:fixedEstimate().total,note:'incl. 3D printed model RM20'};
  if(k==='Removable Prosthodontic'){const r=$('removableFrame').contentWindow.getRemovableSummary();return {v:r.total,note:''};}
 }catch(e){return {v:0,note:''};}
 if(k==='Clear Aligner')return {v:300,note:'treatment planning fee · production quoted after plan approval'};
 if(k==='Retainer'){const n=(WZ.ret.U?1:0)+(WZ.ret.L?1:0);return {v:WZ.ret.type?RET_PRICES[WZ.ret.type]*n:0,note:'dummy price'};}
 if(k==='Others')return {v:WZ.oth.type?OTH_PRICES[WZ.oth.type]:0,note:WZ.oth.type==='Miscellaneous'?'lab will quote':'dummy price'};
 return {v:0,note:'select a service'};
}
function wzUpdateEst(){const e=wzEstimate();document.getElementById('wzEst').textContent='RM '+Number(e.v).toFixed(2);document.getElementById('wzEstNote').textContent=e.note;}

// ---- navigation between steps ----
function wzShowStep(n){
 ['wzP1','wzP2','wzP3'].forEach((id,i)=>document.getElementById(id).classList.toggle('hidden',i+1!==n));
 ['wzS1','wzS2','wzS3'].forEach((id,i)=>document.getElementById(id).className='wz-step '+(i+1<n?'done':i+1===n?'active':''));
 clearInterval(wzTimer);if(n===2)wzTimer=setInterval(wzUpdateEst,600);
 window.scrollTo(0,0);
}
function wzGo(n){
 if(n===2){const typed=document.getElementById('wzPt').value.trim();if(!WZ.pt||WZ.pt!==typed){if(!typed){alert('Enter the patient’s full name.');return;}const ex=wzPatients().find(p=>p.name.toLowerCase()===typed.toLowerCase());ptSelect(ex?ex.name:typed,!!ex);}}
 if(n===3){
  if(!WZ.svc){alert('Choose what we are making.');return;}
  if(WZ.redo&&!document.getElementById('wzRedoReason')?.value){alert('Please select a reason for the redo.');return;}
  if(WZ.svc==='Fixed Prosthodontic'&&!teeth.size){alert('Select at least one tooth on the chart.');return;}
  if(WZ.svc==='Retainer'&&(!WZ.ret.type||!(WZ.ret.U||WZ.ret.L))){alert('Choose the retainer type and at least one arch.');return;}
  if(WZ.svc==='Others'&&!WZ.oth.type){alert('Choose the item.');return;}
  if(!document.querySelector('input[name="submissionMethod"]:checked')){alert('Tell us how you are sending the scan / model.');document.getElementById('wzFiles').scrollIntoView({behavior:'smooth'});return;}
  wzRenderReview();
 }
 wzShowStep(n);
}
function wzDetail(){
 const k=WZ.svc;
 if(k==='Fixed Prosthodontic'){const t=[...teeth].sort((a,b)=>a-b).map(n=>n+' '+(toothRestorations[n]||'')).join(', ');const arch=['upper','lower'].filter(a=>(a==='upper'?upper:lower).some(n=>teeth.has(n))).map(a=>{const c=fixedArch[a];return (a==='upper'?'Upper':'Lower')+': '+c.service+(c.service==='Fabricate'?' · '+(c.material||'material?')+' · '+(c.shade||'shade?'):'')}).join(' | ');return t+(arch?' — '+arch:'');}
 if(k==='Removable Prosthodontic'){try{return $('removableFrame').contentWindow.getRemovableSummary().lines.join(' | ')||'—';}catch(e){return '—';}}
 if(k==='Clear Aligner'){const j=[$('jawUpper')?.checked?'Upper':'',$('jawLower')?.checked?'Lower':''].filter(Boolean).join(' + ')||'jaw not selected';return 'Treatment planning · '+j+(alignerIPR?' · IPR '+alignerIPR:'');}
 if(k==='Retainer')return WZ.ret.type+' · '+[WZ.ret.U?'Upper':'',WZ.ret.L?'Lower':''].filter(Boolean).join(' + ');
 if(k==='Others')return WZ.oth.type;
 return '—';
}
function wzNotes(){const k=WZ.svc;if(k==='Retainer')return $('wzRetNotes').value;if(k==='Others')return $('wzOthNotes').value;if(k==='Clear Aligner')return $('alignerInstructions')?.value||'';if(k==='Fixed Prosthodontic')return document.querySelector('#fixed textarea')?.value||'';return '';}
function wzSubText(){const m=document.querySelector('input[name="submissionMethod"]:checked').value;if(m.includes('scanner cloud'))return 'Digital Scan · scanner cloud ('+$('scannerBrand').value+')';if(m.includes('WhatsApp'))return 'Digital Scan · WhatsApp';const cn=$('courierName')?.value,tn=$('trackingNo')?.value;return 'Stone Model · courier'+(cn?' ('+cn+(tn?' · '+tn:'')+')':'');}
function wzExpected(){const d=new Date();d.setDate(d.getDate()+(TAT[WZ.svc]||5));return d.getDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()];}
function wzRenderReview(){
 const e=wzEstimate(),notes=wzNotes(),del=document.querySelector('input[name="wzDelivery"]:checked').value;
 const rows=[['Patient',WZ.pt+(document.getElementById('wzFile').value?' · file '+document.getElementById('wzFile').value:'')+(WZ.existing?' (existing)':' (new)')],['Doctor · Clinic','Dr A · ClinicA'],...(WZ.redo?[['Redo of',WZ.redo+' · '+document.getElementById('wzRedoReason').value]]:[]),['Service',SVC_SHORT[WZ.svc]],['Details',wzDetail()],['Scan / model',wzSubText()],['Return by',del],['Instructions',notes||'—'],['Expected ready',wzExpected()+' (estimate)'],['Estimated fee','RM '+Number(e.v).toFixed(2)+(e.note?' · '+e.note:'')]];
 document.getElementById('wzP3').innerHTML=`<div class="card"><h3 style="margin-top:0">Check before you send</h3><div class="ref-review-table-wrap"><table class="ref-review-table"><tbody>${rows.map(r=>`<tr><th>${r[0]}</th><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></div>
 <div class="next-box"><b>What happens after you press Submit</b><ol><li>You get a <b>Case Code</b> on screen and by email straight away.</li><li>The lab checks your files — you're emailed when they're OK (or if anything is missing).</li><li>Track every step on your dashboard, like a parcel. We email you at each step.</li></ol></div>
 <div class="actions"><button class="btn" onclick="wzShowStep(2)">← Edit</button><button class="btn primary big" onclick="wzSubmit()">Submit case</button></div></div>`;
}
let caseSeq=121;
function wzSubmit(){
 const code='BDL-2026-0'+(caseSeq++),e=wzEstimate(),del=document.querySelector('input[name="wzDelivery"]:checked').value,sub=wzSubText();
 const c={code,patient:WZ.pt,pid:document.getElementById('wzFile').value,doctor:CURRENT_DOCTOR,service:SVC_SHORT[WZ.svc],detail:wzDetail(),sub,delivery:del,status:'Pending Acceptance',due:wzExpected(),dueKind:'',fee:e.v,team:{D:'',P:'',F:''},log:{'Pending Acceptance':'Just now'},ship:{},msgs:[]};
 const n=wzNotes();if(n)c.msgs.push({from:'dr',who:CURRENT_DOCTOR,when:'Just now',text:'Instructions: '+n,isNew:true});
 if(WZ.redo)c.msgs.push({from:'dr',who:CURRENT_DOCTOR,when:'Just now',text:'Redo of '+WZ.redo+' — '+document.getElementById('wzRedoReason').value+(document.getElementById('wzRedoNotes').value?': '+document.getElementById('wzRedoNotes').value:''),isNew:true});
 CASES.unshift(c);
 notify('Telegram · BDL Lab',`New ${WZ.redo?'REDO':'case'} ${code} from ${CURRENT_DOCTOR} (${c.service}) — waiting for acceptance.`);
 NOTI.unshift({ch:'Email → '+CURRENT_DOCTOR,text:`Case ${code} received. Expected ready ${c.due}.`,when:'Just now'});
 clearInterval(wzTimer);
 document.querySelector('#wizardView .wz-steps').classList.add('hidden');['wzP1','wzP2','wzP3'].forEach(id=>document.getElementById(id).classList.add('hidden'));
 const wa=sub.includes('WhatsApp')?`<div class="notice" style="margin-top:14px">Now send the STL files to BDL on WhatsApp and include <b>${code}</b> in your message. <a href="https://wa.me/?text=${encodeURIComponent('Case '+code+' – STL files for '+WZ.pt)}" target="_blank" rel="noopener">Open WhatsApp →</a></div>`:sub.includes('scanner cloud')?`<div class="notice" style="margin-top:14px">Send the scan from your ${esc($('scannerBrand').value)} cloud to Bobby Dental Lab and put <b>${code}</b> in the scan notes.</div>`:'';
 document.getElementById('wzDone').innerHTML=`<div class="card done-card"><div class="done-tick">✓</div><h1 style="margin:8px 0 4px">Case submitted</h1><p class="muted" style="margin:0">A confirmation has been emailed to you.</p><div class="done-code">${code}</div><div class="done-grid"><div><small>PATIENT</small><b>${esc(WZ.pt)}</b></div><div><small>SERVICE</small><b>${esc(c.service)}</b></div><div><small>EXPECTED READY</small><b>${c.due}</b></div><div><small>ESTIMATED FEE</small><b>RM ${Number(e.v).toFixed(2)}</b></div></div>${wa}<div class="actions" style="justify-content:center;gap:10px"><button class="btn" onclick="showDashboard()">Back to Dashboard</button><button class="btn primary" onclick="openCaseDetail('${code}')">Track this case →</button></div></div>`;
 document.getElementById('wzDone').classList.remove('hidden');window.scrollTo(0,0);
}
// wizard view must be hidden by every other doctor view
const _v32hide=hideMainViews;
hideMainViews=function(){_v32hide();document.getElementById('wizardView')?.classList.add('hidden');clearInterval(wzTimer);};

showDashboard();
