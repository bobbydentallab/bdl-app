// ===================== V46 — doctor Clear Aligner view, receive check, refabricate (RM80), refinement (RM300), disputes
const PRICE_REFAB=80,PRICE_REFINE=300,RECEIVE_DAYS=3;
// ---------- extra demo data for Dr A ----------
TX_PLANS.push(
 {id:'TP-022',code:'BDL-CA-260117',name:'Hana Sofea',doctor:'Dr A',planner:'Dr Bobby',st:2,scan:'Medit Link',photos:8,cc:'Spacing upper, mild crowding lower.',notes:'',U:18,L:16,link:'https://archform.link/v/5HSF',ipr:'0.2 mm 32/33, 42/43 · attachments 13–23, 33–43',rev:0,stl:{},
  log:[['15 Nov, 10:00','Dr A','Case submitted'],['16 Nov, 09:00','Dr Bobby','Started planning'],['19 Nov, 20:30','Dr Bobby','Plan v1 sent to Dr A · 18U / 16L']]},
 {id:'TP-015',code:'BDL-CA-260107',name:'Farah Nadia',doctor:'Dr A',planner:'Dr Bobby',st:4,scan:'Medit Link',photos:8,cc:'Crowding U/L.',notes:'',U:28,L:28,link:'https://archform.link/v/0FNA',ipr:'0.3 mm 12/13, 22/23',rev:0,stl:{U:true,L:true},
  log:[['8 Oct, 10:00','Dr A','Case submitted'],['10 Oct, 16:00','Dr Bobby','Plan v1 sent to Dr A · 28U / 28L'],['11 Oct, 08:00','Dr A','Approved plan v1'],['12 Oct, 11:00','Dr Bobby','STL sent · 28U / 28L → production']]});
(function(){const b={name:'Farah Nadia',doctor:'Dr A',code:'BDL-CA-260107',batch:2,from:11,to:20,totU:28,totL:28,owner:'Amir',stage:'Shipped',pack:{photo:true},photo:true,st:7,lab:{},qcs:{},inv:{sent:'14 Nov',seen:'14 Nov',receipt:'15 Nov',verified:'15 Nov'},split:{},tracking:'J&T Express JT630012345678',boxLabel:true,
 history:[{batch:1,sets:'1–10',shipped:'25 Oct',received:'27 Oct'}]};b.trays=mkTrays(b,S_DONE);setNums(b).forEach(k=>b.qcs[k]='ok');allSets(b).forEach(x=>b.lab[x.j+x.k]=true);AL_BATCHES.push(b);syncStage(b);
 INVOICES.push({no:'INV'+String(invSeq++).padStart(4,'0'),code:'BDL-CA-260107 · B2',doctor:'Dr A',amt:1000,issued:'14 Nov',age:6,status:'Paid',paidOn:'15 Nov',reminders:0,aligner:true,batch:AL_BATCHES.length-1});})();
const REMAKES=[];let rmSeq=1;
const RMST=['Owner check','In production','Ready to ship','Shipped'];

// ---------- doctor journey ----------
const DJ=['Tx plan','Approve plan','Production','Payment','Shipping','Received'];
function drPatients(doc){const codes=[...new Set([...TX_PLANS.filter(t=>t.doctor===doc&&!t.refineOf).map(t=>t.code),...AL_BATCHES.filter(b=>b.doctor===doc).map(b=>b.code)])];
 return codes.map(code=>{const t=TX_PLANS.find(x=>x.code===code&&!x.refineOf),ref=TX_PLANS.filter(x=>x.refineOf===code).slice(-1)[0],bs=AL_BATCHES.filter(b=>b.code===code).sort((a,c)=>a.batch-c.batch),b=bs[bs.length-1];
  return {code,name:(t||b).name,t,ref,b,bs};});}
function drState(p){const t=p.ref&&p.ref.st<4?p.ref:p.t,b=p.b;
 if(b&&b.st===7&&!b.received)return {k:4,txt:`Batch ${b.batch} shipped · ${b.tracking||''}`,act:'Check & receive'};
 if(t&&t.st<2)return {k:0,txt:p.ref?'Refinement being planned':'Lab is planning the treatment'};
 if(t&&t.st===2)return {k:1,txt:'Plan ready — please review and approve',act:'Review plan'};
 if(t&&t.st===3)return {k:2,txt:'Approved — lab is preparing the STL'};
 if(!b)return {k:2,txt:'Starting production'};
 if(b.st<=4)return {k:2,txt:`Batch ${b.batch} in production · ${doneOf(b)}/${setsOf(b)} sets`};
 if(b.st===5){const inv=batchInv(b);return inv&&inv.status==='Verifying'?{k:3,txt:'Receipt received — lab is verifying'}:{k:3,txt:`Batch ${b.batch} packed — please pay to ship`,act:'Pay invoice'};}
 if(b.st===6)return {k:4,txt:`Paid — batch ${b.batch} being shipped`};
 if(!b.received)return {k:4,txt:`Batch ${b.batch} shipped · ${b.tracking||''}`,act:'Check & receive'};
 return {k:5,txt:`Batch ${b.batch} received${b.received.issue?' · issue reported':''}`};}
const djTrain=k=>`<div class="tp-train dj">${DJ.map((s,x)=>`<span class="${x<k?'past':x===k?'cur':''}">${s}</span>`).join('')}</div>`;
let DR_AL_OPEN=null;

function showDrAligner(){docNav('navAligner','CLEAR ALIGNER');document.getElementById('docBillingView').classList.remove('hidden');renderDrAligner();}
function renderDrAligner(){const ps=drPatients(CURRENT_DOCTOR);if(!DR_AL_OPEN||!ps.some(p=>p.code===DR_AL_OPEN))DR_AL_OPEN=(ps.find(p=>drState(p).act)||ps[0]||{}).code;
 const acts=ps.filter(p=>drState(p).act);const p=ps.find(x=>x.code===DR_AL_OPEN);
 document.getElementById('docBilling').innerHTML=`<div class="dash-head"><div><div class="eyebrow">CLEAR ALIGNER</div><h1 style="margin:6px 0">My aligner cases</h1><small class="muted">${ps.length} patients · ${acts.length} need your action</small></div><button class="btn primary" onclick="wzStart()">＋ New aligner case</button></div>
 ${acts.length?`<div class="dr-acts">${acts.map(x=>{const s=drState(x);return `<button onclick="DR_AL_OPEN='${x.code}';renderDrAligner()"><b>${s.act}</b><span>${esc(x.name)}</span></button>`;}).join('')}</div>`:''}
 <div class="dr-al-list">${ps.map(x=>{const s=drState(x);return `<button class="dr-al-card ${x.code===DR_AL_OPEN?'on':''}" onclick="DR_AL_OPEN='${x.code}';renderDrAligner()"><div class="dash-head"><div><b>${esc(x.name)}</b><small class="muted">${x.code}${x.b?` · batch ${x.b.batch}/${batchesTotal(x.b)}`:''}</small></div>${s.act?'<em class="pill overdue">Action</em>':''}</div>${djTrain(s.k)}<small>${esc(s.txt)}</small></button>`;}).join('')}</div>
 ${p?drAlDetail(p):''}`;
 drAlBadge();}
function drAlBadge(){const n=drPatients(CURRENT_DOCTOR).filter(p=>drState(p).act).length;const el=document.getElementById('drAlBadge');if(el)el.textContent=n||'';}

function drAlDetail(p){const s=drState(p),t=p.ref&&p.ref.st<4?p.ref:p.t,b=p.b;
 let plan='';if(t){plan=`<div class="dr-sec"><h4>${p.ref&&t===p.ref?'Refinement plan':'Treatment plan'} ${t.st>=2?`· v${t.rev+1}`:''}</h4>`;
  if(t.st<2)plan+=`<p class="muted" style="margin:0">${esc(t.planner)} is planning this case. You'll get an email when the plan is ready.</p>`;
  else{plan+=`<div class="pl-rec" style="margin:8px 0"><div><small class="muted">Sets</small><br><b>${t.U}U / ${t.L}L</b></div><div><small class="muted">3D plan</small><br><a href="#" onclick="toast('Opens the 3D plan viewer');return false">View plan ↗</a></div><div style="grid-column:1/-1"><small class="muted">IPR / attachments</small><br>${esc(t.ipr||'—')}</div></div>`;
   if(t.st===2)plan+=`<div class="field"><label for="drRev">Changes you want (only if asking for changes)</label><textarea id="drRev" rows="2" placeholder="e.g. less proclination on lower incisors"></textarea></div><div class="actions"><button class="btn" onclick="drRevise('${t.id}')">Ask for changes</button><button class="btn primary" onclick="drApprove('${t.id}')">✓ Approve plan</button></div><small class="muted">Once approved, the lab starts production. Changes after this count as a refinement.</small>`;
   else plan+=`<small class="muted">✓ ${esc((t.log.filter(l=>/Approved|self-approved/.test(l[2])).slice(-1)[0]||[''])[0])} approved</small>`;}
  plan+='</div>';}
 // shipments
 let rows='';const tot=b?batchesTotal(b):(t?Math.ceil(Math.max(t.U,t.L)/10):0);
 for(let n=1;n<=tot;n++){const bb=p.bs.find(x=>x.batch===n),h=b&&(b.history||[]).find(x=>x.batch===n);const a=(n-1)*10+1,z=Math.min(n*10,Math.max(t?t.U:0,t?t.L:0,b?Math.max(b.totU,b.totL):0));
  let st='',act='';
  if(h){st=`<em class="pill ready">Received ${h.received}</em>`;}
  else if(bb){const inv=batchInv(bb);
   if(bb.st<=4)st=`<em class="pill progress">In production · ${doneOf(bb)}/${setsOf(bb)}</em>`;
   else if(bb.st===5){st=inv&&inv.status==='Verifying'?'<em class="pill progress">Verifying receipt</em>':`<em class="pill overdue">Awaiting payment · ${rm(batchPrice(bb))}</em>`;act=`<button class="btn sm" onclick="alignerInvoice(${AL_BATCHES.indexOf(bb)})">🧾 Invoice</button>${inv&&inv.status!=='Verifying'?` <button class="btn sm primary" onclick="showDoctorBilling()">Pay</button>`:''}`;}
   else if(bb.st===6)st='<em class="pill progress">Paid · preparing shipment</em>';
   else if(!bb.received){st=`<em class="pill pending">Shipped · ${esc(bb.tracking||'')}</em>`;act=`<button class="btn sm" onclick="toast('Opens the courier tracking page')">Track</button> <button class="btn sm primary" onclick="drReceive(${AL_BATCHES.indexOf(bb)})">Check &amp; receive</button>`;}
   else{st=`<em class="pill ${bb.received.issue?'overdue':'ready'}">Received ${bb.received.when}${bb.received.issue?' · issue reported':''}</em>`;act=bb.received.issue?'':`<button class="linkbtn" onclick="drReceive(${AL_BATCHES.indexOf(bb)},true)">Report a problem</button>`;}
   if(bb.st>=5)act=`<button class="linkbtn" onclick="drPackPhoto(${AL_BATCHES.indexOf(bb)})">📷 Packing photo</button> `+act;}
  else st=p.ref?'<em class="pill pending">Replaced by refinement</em>':'<em class="pill pending">Not started</em>';
  rows+=`<tr><td><b>Batch ${n}</b>${n===1?'<br><small class="muted">+ starter kit</small>':''}</td><td>Sets ${a}–${z}</td><td>${st}</td><td style="text-align:right">${act}</td></tr>`;}
 const reqs=REMAKES.filter(r=>r.code===p.code);
 return `<div class="card al-detail" style="max-width:none;margin-top:16px"><div class="dash-head"><div><div class="eyebrow">${p.code}</div><h2 style="margin:4px 0">${esc(p.name)}</h2><small class="muted">${t?`${t.U}U / ${t.L}L sets`:''}${b?` · ${tot} batches`:''}</small></div></div>${djTrain(s.k)}
 ${plan}
 ${tot?`<div class="dr-sec"><h4>Shipments</h4><table class="otable"><tbody>${rows}</tbody></table><small class="muted">Each batch is shipped after its invoice is paid. When a parcel arrives, tap <b>Check &amp; receive</b> and tick every item within ${RECEIVE_DAYS} days.</small></div>`:''}
 ${b&&(b.st===7||(b.history||[]).length)?`<div class="dr-sec"><h4>Need more trays?</h4><div class="dr-more"><button onclick="drRefab('${p.code}')"><b>Refabricate tray</b><small>Lost or broken tray · RM${PRICE_REFAB} per tray · uses the same plan</small></button><button onclick="drRefine('${p.code}')"><b>Request refinement</b><small>New scan · new plan · RM${PRICE_REFINE} treatment-plan fee</small></button></div></div>`:''}
 ${reqs.length?`<div class="dr-sec"><h4>Requests</h4><table class="otable"><tbody>${reqs.map(r=>`<tr><td><b>${r.id}</b><br><small class="muted">${r.type==='dispute'?'Problem on arrival':'Refabricate'} · ${r.sets.join(', ')}${r.items.length?' · '+r.items.join(', '):''}</small></td><td>${esc(r.reason)}</td><td>${r.st===0?'<em class="pill progress">Lab checking</em>':`<em class="pill ${r.st===3?'ready':'pending'}">${RMST[r.st]}</em>`}</td><td style="text-align:right">${r.charge===null?'—':r.charge?rm(r.charge):'<b>Free</b>'}</td></tr>`).join('')}</tbody></table></div>`:''}
 ${p.ref?`<div class="dr-sec"><h4>Refinement</h4><p class="muted" style="margin:0">${p.ref.id} · ${TPST[p.ref.st]} · treatment-plan fee ${rm(PRICE_REFINE)}.</p></div>`:''}</div>`;}

function drApprove(id){tpDrApprove(id);}
function drRevise(id){const t=tpById(id),why=(document.getElementById('drRev')||{}).value||'';if(!why.trim()){alert('Write what you want changed.');return;}t.rev++;t.st=1;tpAddLog(t,t.doctor,'Asked for revision: '+why);notify('Telegram · '+t.planner,`${t.doctor} asked for a revision on ${t.name}: ${why}`);toast('Sent to the planner.');renderDrAligner();}
const _v46tr=tpRefresh;tpRefresh=function(){if(ROLE==='doctor'){renderDrAligner();return;}_v46tr();};
function drPackPhoto(i){const b=AL_BATCHES[i];openModal(`<div class="eyebrow">PACKING PHOTO · ${b.code} · BATCH ${b.batch}</div><div class="ph done" style="height:260px;margin:10px 0">${b.pack.photoUrl?`<img src="${b.pack.photoUrl}" alt="">`:'📷 Photo of the open box, taken before sealing'}</div><p class="muted" style="font-size:12px">Taken by the lab before the box was sealed. Used to check any “missing item” report.</p><div class="actions"><span></span><button class="btn" onclick="closeModal()">Close</button></div>`);}

// ---------- receive check (1 by 1) ----------
let RCV={};
function drReceive(i,late){const b=AL_BATCHES[i];RCV={i,late:!!late,m:{}};drRcvDraw();}
function drRcvKeys(b){const items=(b.batch===1?packItems(b):[]).map(x=>({k:'i:'+x.k,t:x.t}));const trays=jawsList(b).flatMap(j=>jawSets(b,j).map(k=>({k:j+k,t:j+k,tray:1})));return {items,trays};}
function drRcvTap(k){const v=RCV.m[k];RCV.m[k]=v===undefined?'ok':v==='ok'?'bad':undefined;if(RCV.m[k]===undefined)delete RCV.m[k];drRcvDraw();}
function drRcvDraw(){const b=AL_BATCHES[RCV.i],{items,trays}=drRcvKeys(b),all=[...items,...trays];const left=all.filter(x=>!RCV.m[x.k]).length,bad=all.filter(x=>RCV.m[x.k]==='bad');
 const chip=x=>`<button class="rcv ${RCV.m[x.k]||''}" onclick="drRcvTap('${x.k}')">${RCV.m[x.k]==='ok'?'✓ ':RCV.m[x.k]==='bad'?'✗ ':''}${esc(x.t)}</button>`;
 openModal(`<div class="eyebrow">CHECK &amp; RECEIVE · ${b.code} · BATCH ${b.batch}</div><h2 style="margin:4px 0">${esc(b.name)}</h2><p class="muted" style="margin:0 0 10px">Open the box and check each item. Tap once = ✓ received OK · tap again = ✗ missing / damaged.</p>
 <div class="rcv-wrap"><div>${items.length?`<label class="lbl">Starter kit</label><div class="rcv-items">${items.map(chip).join('')}</div>`:''}
 ${jawsList(b).map(j=>`<label class="lbl">${j==='U'?'Upper':'Lower'} trays</label><div class="rcv-trays">${trays.filter(x=>x.k[0]===j).map(chip).join('')}</div>`).join('')}</div>
 <div><label class="lbl">What we packed</label><div class="ph done" style="height:150px">${b.pack.photoUrl?`<img src="${b.pack.photoUrl}" alt="">`:'📷 Packing photo'}</div><small class="muted">Compare with this photo.</small></div></div>
 ${bad.length?`<div class="notice warn-notice" style="margin-top:12px"><b>${bad.length} item(s) with a problem:</b> ${bad.map(x=>esc(x.t)).join(', ')}<div class="field" style="margin-top:8px"><label for="rcvNote">What's wrong?</label><input id="rcvNote" placeholder="e.g. U7 missing from the box / L5 cracked"></div><label class="btn sm" style="margin-top:6px">📷 Add photo<input type="file" accept="image/*" capture="environment" hidden></label><br><small>The lab checks your report against the packing photo. If it's our mistake, we redo it free. Otherwise you can order a refabricate at RM${PRICE_REFAB}/tray.</small></div>`:''}
 <div class="actions"><small class="muted">${left?`${left} item(s) not checked yet`:'All items checked'}</small><span style="display:flex;gap:8px"><button class="btn" onclick="closeModal()">Later</button>${bad.length?`<button class="btn primary" ${left?'disabled':''} onclick="drRcvDone(true)">Report problem</button>`:`<button class="btn primary" ${left?'disabled':''} onclick="drRcvDone(false)">✓ All received</button>`}</span></div>`);}
function drRcvDone(issue){const b=AL_BATCHES[RCV.i],{items,trays}=drRcvKeys(b);b.received={when:'20 Nov',issue};
 if(issue){const bad=[...items,...trays].filter(x=>RCV.m[x.k]==='bad');const note=(document.getElementById('rcvNote')||{}).value||'';
  const r={id:'RF-'+String(rmSeq++).padStart(3,'0'),code:b.code,name:b.name,doctor:b.doctor,batch:b.batch,sets:bad.filter(x=>x.tray).map(x=>x.t),items:bad.filter(x=>!x.tray).map(x=>x.t),type:'dispute',reason:note||'Missing / damaged on arrival',st:0,charge:null,when:'Just now'};REMAKES.push(r);
  notify('Telegram · Owner',`⚠ ${b.doctor} reported a problem on ${b.name} batch ${b.batch}: ${[...r.sets,...r.items].join(', ')} — ${r.reason}. Check against the packing photo.`);}
 else notify('Telegram · BDL Lab',`✓ ${b.doctor} received ${b.name} batch ${b.batch} — all items checked OK.`);
 closeModal();toast(issue?'Problem reported — the lab will check it.':'Thank you — marked as received.');renderDrAligner();}

// ---------- refabricate ----------
let RFB={};
function drRefab(code){const bs=AL_BATCHES.filter(b=>b.code===code&&b.st===7);const b=bs[bs.length-1];const maxSet=b?b.to:10;const t=TX_PLANS.find(x=>x.code===code&&!x.refineOf);
 RFB={code,sel:{},maxU:Math.min(maxSet,t?t.U:maxSet),maxL:Math.min(maxSet,t?t.L:maxSet)};drRefabDraw();}
function drRefabDraw(){const n=Object.keys(RFB.sel).length;const why=(document.getElementById('rfWhy')||{}).value||'Lost';const fit=why==='Does not fit';
 const jaw=(j,max)=>max?`<label class="lbl">${j==='U'?'Upper':'Lower'}</label><div class="rcv-trays">${Array.from({length:max},(_,x)=>j+(x+1)).map(k=>`<button class="rcv ${RFB.sel[k]?'ok':''}" onclick="RFB.sel['${k}']?delete RFB.sel['${k}']:RFB.sel['${k}']=1;drRefabDraw()">${k}</button>`).join('')}</div>`:'';
 openModal(`<div class="eyebrow">REFABRICATE TRAY</div><h2 style="margin:4px 0">Which trays?</h2><p class="muted" style="margin:0 0 8px">Same plan, same STL — no new scan needed. Only trays already shipped can be refabricated.</p>
 ${jaw('U',RFB.maxU)}${jaw('L',RFB.maxL)}
 <div class="field" style="margin-top:10px"><label for="rfWhy">Reason</label><select id="rfWhy" onchange="drRefabDraw()">${['Lost','Broken / cracked','Does not fit'].map(o=>`<option ${o===why?'selected':''}>${o}</option>`).join('')}</select></div>
 <div class="price-total"><span>${n} tray(s) × RM${PRICE_REFAB}</span><b>${fit?'Lab checks first':rm(n*PRICE_REFAB)}</b></div>${fit?`<small class="muted">The lab checks the tray against the plan. If it's our fault it's free; if not, RM${PRICE_REFAB}/tray.</small>`:'<small class="muted">Invoice is sent when the trays are ready; shipped after payment.</small>'}
 <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" ${n?'':'disabled'} onclick="drRefabGo()">Send request</button></div>`);}
function drRefabGo(){const why=document.getElementById('rfWhy').value,p=drPatients(CURRENT_DOCTOR).find(x=>x.code===RFB.code),sets=Object.keys(RFB.sel).sort();const fit=why==='Does not fit';
 const r={id:'RF-'+String(rmSeq++).padStart(3,'0'),code:RFB.code,name:p.name,doctor:CURRENT_DOCTOR,sets,items:[],type:fit?'dispute':'refab',reason:why,st:fit?0:1,charge:fit?null:sets.length*PRICE_REFAB,when:'Just now'};REMAKES.push(r);
 notify(fit?'Telegram · Owner':'Telegram · BDL Lab',`${fit?'⚠ Check needed':'🔁 Refabricate'} — ${p.name} (${RFB.code}) · ${sets.join(', ')} · ${why}${fit?'':` · ${rm(r.charge)}`}`);closeModal();toast('Request sent to the lab.');renderDrAligner();}

// ---------- refinement ----------
function drRefine(code){const p=drPatients(CURRENT_DOCTOR).find(x=>x.code===code);openModal(`<div class="eyebrow">REQUEST REFINEMENT · ${code}</div><h2 style="margin:4px 0">${esc(p.name)}</h2>
 <div class="grid"><div class="field"><label for="rfU">Patient is now wearing — Upper set</label><input id="rfU" type="number" min="0" placeholder="e.g. 14"></div><div class="field"><label for="rfL">Lower set</label><input id="rfL" type="number" min="0" placeholder="e.g. 14"></div></div>
 <div class="grid"><div class="field"><label for="rfScan">New scan</label><select id="rfScan"><option>Medit Link</option><option>Runyes Cloud</option><option>Panda Cloud</option></select></div><div class="field"><label for="rfPh">New photos</label><input id="rfPh" type="file" multiple accept="image/*"></div></div>
 <div class="field"><label for="rfWhyR">What needs correcting?</label><textarea id="rfWhyR" rows="2" placeholder="e.g. 12 not tracking, lower midline still off"></textarea></div>
 <div class="notice" style="margin-top:10px"><b>Treatment-plan fee: ${rm(PRICE_REFINE)}</b> (invoiced now).<br>Trays from the current plan that are not worn yet are not reused or refunded — they're already paid for. New trays are billed per batch as usual.</div>
 <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="drRefineGo('${code}')">Submit refinement</button></div>`);}
function drRefineGo(code){const p=drPatients(CURRENT_DOCTOR).find(x=>x.code===code),n=TX_PLANS.filter(x=>x.refineOf===code).length+1,U=document.getElementById('rfU').value,L=document.getElementById('rfL').value,why=document.getElementById('rfWhyR').value;
 const id='TP-'+String(23+TX_PLANS.length).padStart(3,'0');
 TX_PLANS.push({id,code:code+'-R'+n,refineOf:code,name:p.name+` (R${n})`,doctor:CURRENT_DOCTOR,planner:'Dr Bobby',st:0,scan:document.getElementById('rfScan').value,photos:document.getElementById('rfPh').files.length||8,cc:`Refinement ${n} — wearing U${U||'?'} / L${L||'?'}. ${why}`,notes:'',U:0,L:0,rev:0,stl:{},log:[['Just now',CURRENT_DOCTOR,`Refinement ${n} requested · wearing U${U||'?'} / L${L||'?'}`]]});
 const no='INV'+String(invSeq++).padStart(4,'0');INVOICES.push({no,code:code+'-R'+n+' · Tx plan',doctor:CURRENT_DOCTOR,amt:PRICE_REFINE,issued:'20 Nov',age:0,status:'Unpaid',reminders:0,txplan:true,name:p.name});
 notify('Telegram · Owner',`🔄 Refinement ${n} requested — ${p.name} (${code}). Tx-plan fee ${rm(PRICE_REFINE)} · ${no}.`);closeModal();toast('Refinement sent — it is now in the planner\'s list.');renderDrAligner();}
const _v46vi=viewInvoice;viewInvoice=function(no){const inv=INVOICES.find(x=>x.no===no);if(inv&&inv.txplan){openModal(`<div class="inv"><div class="dash-head"><div>${logoImg.replace('<img','<img style="height:46px"')}</div><div style="text-align:right"><b style="font-size:18px">INVOICE</b><div class="muted">${inv.no}</div></div></div><table class="otable" style="margin-top:14px"><tbody><tr><td>Clear aligner refinement — treatment plan<br><small class="muted">${esc(inv.name||'')} · ${esc(inv.code.replace(' · Tx plan',''))}</small></td><td style="text-align:right">${rm(inv.amt)}</td></tr></tbody></table><div class="price-total"><span>Total</span><b>${rm(inv.amt)}</b></div><div class="actions"><span></span><button class="btn" onclick="closeModal()">Close</button></div></div>`);return;}_v46vi(no);};

// ---------- staff / owner: refabricate & disputes in Production ----------
function remakesHTML(role){if(!REMAKES.length)return '';const owner=role==='owner';
 return `<div class="card" style="max-width:none;margin-top:16px"><div class="dash-head"><h3 style="margin:0">Refabricate &amp; problem reports</h3><small class="muted">RM${PRICE_REFAB}/tray · free if the lab is at fault</small></div><table class="otable"><thead><tr><th>Request</th><th>Patient</th><th>Trays / items</th><th>Status</th><th>Charge</th><th></th></tr></thead><tbody>${REMAKES.map((r,x)=>{
  let act='';if(r.st===0)act=owner?`<button class="btn sm" onclick="rmPhoto(${x})">📷 Packing photo</button> <button class="btn sm" onclick="rmDecide(${x},true)">Lab fault → free</button> <button class="btn sm primary" onclick="rmDecide(${x},false)">Not lab fault → RM${PRICE_REFAB}/tray</button>`:'<small class="muted">🔒 Owner checks against the packing photo</small>';
  else if(r.st<3)act=`<button class="btn sm" onclick="rmMove(${x},-1,'${role}')">‹</button> <button class="btn sm primary" onclick="rmMove(${x},1,'${role}')">${r.st===1?'Ready ›':'Shipped ›'}</button>`;
  return `<tr><td><b>${r.id}</b><br><small class="muted">${r.type==='dispute'?'Problem on arrival':'Refabricate'} · ${r.when}</small></td><td>${esc(r.name)}<br><small class="muted">${esc(r.doctor)}</small></td><td>${[...r.sets,...r.items].map(esc).join(', ')}<br><small class="muted">${esc(r.reason)}</small></td><td><em class="pill ${r.st===0?'overdue':r.st===3?'ready':'progress'}">${RMST[r.st]}</em>${r.inv?`<br><small class="muted">${r.inv}</small>`:''}</td><td>${r.charge===null?'—':r.charge?rm(r.charge):'<b>Free</b>'}</td><td style="text-align:right">${act}</td></tr>`;}).join('')}</tbody></table></div>`;}
function rmPhoto(x){const r=REMAKES[x],b=AL_BATCHES.find(y=>y.code===r.code&&y.batch===r.batch)||AL_BATCHES.find(y=>y.code===r.code);if(b)drPackPhoto(AL_BATCHES.indexOf(b));}
function rmDecide(x,labFault){const r=REMAKES[x];r.charge=labFault?0:r.sets.length*PRICE_REFAB;r.st=1;notify('Email → '+r.doctor,labFault?`${r.id}: we checked — our mistake. ${[...r.sets,...r.items].join(', ')} will be redone free.`:`${r.id}: we checked against the packing photo — the item(s) were in the box. We can refabricate at RM${PRICE_REFAB}/tray (${rm(r.charge)}).`);notify('Telegram · BDL Lab',`${r.id} approved — make ${[...r.sets,...r.items].join(', ')} for ${r.name}.`);rer('owner');}
function rmMove(x,d,role){const r=REMAKES[x];r.st=Math.max(1,Math.min(3,r.st+d));if(r.st===2&&r.charge&&!r.inv){r.inv='INV'+String(invSeq++).padStart(4,'0');INVOICES.push({no:r.inv,code:r.code+' · '+r.id,doctor:r.doctor,amt:r.charge,issued:'20 Nov',age:0,status:'Unpaid',reminders:0});notify('Email → '+r.doctor,`${r.id} ready · invoice ${r.inv} ${rm(r.charge)} — we ship after payment.`);}if(r.st===3)notify('Email → '+r.doctor,`${r.id} shipped — ${[...r.sets,...r.items].join(', ')} for ${r.name}.`);rer(role);}
const _v46al=alignerHTML;alignerHTML=function(role){role=role||'staff';const h=_v46al(role);return ALV==='prod'?h+remakesHTML(role):h;};
// staff shipped stage: show received status
const _v46det=alignerDetail;alignerDetail=function(b,role){let h=_v46det(b,role);if(b.st===7&&b.received)h=h.replace('waiting for the doctor to tap “Received”.',b.received.issue?'<b style="color:#b3261e">doctor reported a problem — see Refabricate &amp; problem reports below.</b>':`<b>✓ received by the doctor (${b.received.when}), all items checked.</b>`);return h;};
// Tx plan list: show refinement tag
const _v46tpl=txPlanHTML;txPlanHTML=function(role){return _v46tpl(role).replace(/(<b>[^<]*\(R\d\)<\/b>)/g,'$1 <em class="pill overdue">refinement</em>');};

// ---------- doctor sidebar ----------
(function(){const d=document.getElementById('navDashboard');if(d&&!document.getElementById('navAligner'))d.insertAdjacentHTML('afterend','<button class="nav" id="navAligner" onclick="showDrAligner()">◎ <span>Clear Aligner</span><span class="nav-badge" id="drAlBadge"></span></button>');
 const pa=document.getElementById('alignerParent');if(pa)pa.setAttribute('onclick','showDrAligner()');drAlBadge();})();
const _v46hide=hideMainViews;hideMainViews=function(){_v46hide();document.getElementById('navAligner')?.classList.remove('active');};
(function(){const s=document.createElement('style');s.textContent=`
.dr-acts{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.dr-acts button{border:1px solid #e7b9b0;background:#fdf3f0;border-radius:12px;padding:8px 12px;text-align:left;cursor:pointer;font:inherit;color:inherit}.dr-acts b{display:block;font-size:12px;color:#b3261e}.dr-acts span{font-size:13px}
.dr-al-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;margin-top:12px}.dr-al-card{border:1px solid var(--line,#e2e2e2);background:#fff;border-radius:14px;padding:12px;text-align:left;cursor:pointer;font:inherit;color:inherit;display:flex;flex-direction:column;gap:8px}.dr-al-card small{display:block}.dr-al-card.on{border-color:var(--gold,#c9a24a);box-shadow:0 0 0 2px rgba(201,162,74,.25)}
.tp-train.dj span{font-size:9.5px;padding:4px 2px}
.dr-sec{border-top:1px solid #eee;margin-top:14px;padding-top:12px}.dr-sec h4{margin:0 0 8px}
.dr-more{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dr-more button{border:1px solid var(--line,#e2e2e2);background:#fff;border-radius:12px;padding:12px;text-align:left;cursor:pointer;font:inherit;color:inherit}.dr-more b{display:block}.dr-more small{color:#777}
.rcv-wrap{display:grid;grid-template-columns:1fr 200px;gap:14px}.rcv-items,.rcv-trays{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}
.rcv{border:1.5px solid #ccc;background:#fff;border-radius:9px;padding:6px 10px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;color:inherit}.rcv.ok{background:#111;color:#fff;border-color:#111}.rcv.bad{background:#fdecea;border-color:#b3261e;color:#b3261e}
@media(max-width:700px){.rcv-wrap,.dr-more{grid-template-columns:1fr}}`;document.head.appendChild(s);})();
