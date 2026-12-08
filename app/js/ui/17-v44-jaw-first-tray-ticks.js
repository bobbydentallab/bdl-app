// ===================== V44 — jaw-first tray ticks, itemised aligner invoice, owner-only verify, ship email, thermal labels
const thermLogo='<img src="assets/bdl-logo-thermal.png" alt="Bobby Dental Lab">';
const jawSets=(b,j)=>{const n=b.trays[j].length;return Array.from({length:n},(_,x)=>b.from+x);};
const jawsList=b=>['U','L'].filter(j=>b.trays[j].length);
packItems=function(b){if(b.batch!==1)return [];const jaws=jawsList(b).join('/');return [
 {k:'tmpl',t:`Attachment template (${jaws}) — 2 per jaw`},{k:'model',t:`Case model (${jaws})`},
 {k:'casing',t:'Casing'},{k:'hook',t:'Hook'},{k:'chewie',t:'Chewie'},{k:'brush',t:'Brush'},{k:'plan',t:'Printed treatment plan'}];};
packReady=function(b){return packItems(b).every(x=>b.pack[x.k])&&jawsList(b).every(j=>jawSets(b,j).every(k=>b.pack['t'+j+k]))&&b.pack.photo&&b.boxLabel;};
function packJaw(i,j,on,role){const b=AL_BATCHES[i];jawSets(b,j).forEach(k=>b.pack['t'+j+k]=on);rer(role);}
function packSet(i,key,on,role){AL_BATCHES[i].pack['t'+key]=on;rer(role);}
packagingHTML=function(b,i,role,mine){const v=VIEW(role),items=packItems(b),dis=mine?'':'disabled';
 const jawRow=j=>{const ks=jawSets(b,j),all=ks.every(k=>b.pack['t'+j+k]),cnt=ks.filter(k=>b.pack['t'+j+k]).length;
  return `<div class="jaw-pack ${all?'done':''}"><label class="jaw-tick"><input type="checkbox" ${dis} ${all?'checked':''} onchange="packJaw(${i},'${j}',this.checked,'${role}')"> <b>${j==='U'?'Upper':'Lower'}</b> <small class="muted">sets ${ks[0]}–${ks[ks.length-1]} · ${cnt}/${ks.length} in box</small></label><div class="tray-ticks">${ks.map(k=>`<label class="${b.pack['t'+j+k]?'on':''}"><input type="checkbox" ${dis} ${b.pack['t'+j+k]?'checked':''} onchange="packSet(${i},'${j}${k}',this.checked,'${role}')">${j}${k}</label>`).join('')}</div></div>`;};
 return `<div class="pack"><div><h4 style="margin-top:0">What goes in the shipment</h4>
 ${b.batch===1?`<p class="muted" style="margin-top:0;font-size:12px">1st shipment — starter kit + aligners (accessories RM${ALIGNER_PRICE.firstShipAccessories} per jaw).</p>${items.map(x=>`<label class="setting-row"><input type="checkbox" ${dis} ${b.pack[x.k]?'checked':''} onchange="AL_BATCHES[${i}].pack['${x.k}']=this.checked;${v}"> ${x.t}</label>`).join('')}`
  :`<div class="notice" style="margin-top:0">Shipment ${b.batch} — <b>aligners only</b>, each set already in its own labelled ziplock. Nothing else goes in.</div>`}
  <label class="lbl" style="margin:12px 0 6px">Trays in this shipment — tick the jaw first</label>
  ${jawsList(b).map(jawRow).join('')}<small class="muted">Ticking Upper/Lower ticks all its sets. Untick any single set that is missing.</small></div>
  <div><h4 style="margin-top:0">Box side label &amp; proof photo</h4><div class="label-row ${b.boxLabel?'done':''}" style="margin-top:0"><span>${b.boxLabel?'✓ Box label printed':'Print the box side label'}</span><button class="btn ${b.boxLabel?'':'primary'}" ${dis} onclick="printBoxLabel(${i},'${role}')">🏷 ${b.boxLabel?'Reprint':'Print box label'}</button></div>
  <label class="ph cam ${b.pack.photo?'done':''}">${b.pack.photoUrl?`<img src="${b.pack.photoUrl}" alt="Packing photo">`:'📷'}<small>${b.pack.photo?'Photo saved ✓ · tap to retake':'Tap to open the camera — snap the open box with every item visible'}</small><input type="file" accept="image/*" capture="environment" ${dis} hidden onchange="photoPicked(${i},this,'${role}')"></label>
  ${!b.pack.photo&&mine?`<button class="linkbtn" onclick="AL_BATCHES[${i}].pack.photo=true;${v}">Demo: use a sample photo</button>`:''}
  <button class="btn primary" style="width:100%;margin-top:12px" ${mine&&packReady(b)?'':'disabled'} onclick="batchNav(${i},1,'${role}')">Packing done → Update doctor</button>${packReady(b)?'':'<small class="muted" style="display:block;margin-top:6px">Tick everything, print the box label and add the photo first.</small>'}</div></div>`;};

// ---------- itemised aligner invoice ----------
function alInvLines(b){const L=[];const P=ALIGNER_PRICE;
 jawsList(b).forEach(j=>{const ks=jawSets(b,j);L.push([`Clear aligner production — ${j==='U'?'Upper':'Lower'}`,`Sets ${ks[0]}–${ks[ks.length-1]} of ${j==='U'?b.totU:b.totL} (${ks.length} sets)`,P.perJawBatch]);});
 if(b.batch===1)jawsList(b).forEach(j=>L.push([`Starter accessories — ${j==='U'?'Upper':'Lower'}`,'Attachment template ×2, case model, casing, hook, chewie, brush, printed plan',P.firstShipAccessories]));
 return L;}
function alignerInvoice(i){const b=AL_BATCHES[i],inv=batchInv(b),d=DOCTORS[b.doctor]||{clinic:''},L=alInvLines(b),tot=L.reduce((n,x)=>n+x[2],0);
 openModal(`<div class="inv"><div class="dash-head"><div>${logoImg.replace('<img','<img style="height:46px"')}<div class="muted" style="font-size:12px">Bobby Dental Lab · [LAB ADDRESS]</div></div><div style="text-align:right"><b style="font-size:18px">INVOICE</b><div class="muted">${inv?inv.no:'(number given when sent)'}</div></div></div>
 <div class="cd-grid" style="margin:18px 0"><div><small class="muted">BILL TO</small><br><b>${esc(b.doctor)}</b><br>${esc(d.clinic)}</div><div style="text-align:right"><small class="muted">ISSUED</small><br><b>${inv?inv.issued:'20 Nov'} 2026</b><br><small class="muted">Payment before shipping</small></div></div>
 <p style="margin:0 0 8px"><b>${esc(b.name)}</b> · ${b.code} · Batch ${b.batch} of ${batchesTotal(b)}${b.batch===1?' · 1st shipment':''}</p>
 <table class="otable"><thead><tr><th>Item</th><th style="text-align:right">Amount</th></tr></thead><tbody>${L.map(x=>`<tr><td>${x[0]}<br><small class="muted">${x[1]}</small></td><td style="text-align:right">${rm(x[2])}</td></tr>`).join('')}</tbody></table>
 <div class="price-total"><span>Total</span><b>${rm(tot)}</b></div>
 <p class="muted" style="font-size:12px">Maybank · 5560 1113 0244 · Bobby Dental Lab. Remark: ${inv?inv.no:'invoice no.'}. ${inv?'Status: '+inv.status+(inv.paidOn?' on '+inv.paidOn:'')+'.':''}</p>
 <div class="actions"><button class="btn" onclick="closeModal()">Close</button><button class="btn" onclick="alert('Demo: PDF download')">Download PDF</button></div></div>`);}
const _v44vi=viewInvoice;viewInvoice=function(no){const inv=INVOICES.find(x=>x.no===no);if(inv&&inv.aligner&&AL_BATCHES[inv.batch]){if(ROLE==='doctor'){const b=AL_BATCHES[inv.batch];if(b.inv&&!b.inv.seen)b.inv.seen='Just now';}alignerInvoice(inv.batch);return;}_v44vi(no);};

// ---------- verify = owner only ----------
awaitPayHTML=function(b,i,role){const inv=batchInv(b);const owner=role==='owner';const hasReceipt=inv&&inv.status==='Verifying';
 return `<div class="stage-box"><div class="dash-head"><h4 style="margin:0">Awaiting payment · ${rm(batchPrice(b))}${inv?` · ${inv.no}`:''}</h4><button class="btn sm" onclick="alignerInvoice(${i})">🧾 View invoice</button></div>${payTimeline(b)}
 <div class="remind"><b>Auto reminder:</b> if the doctor has seen the invoice and not paid within <b>24 hours</b>, the system emails a reminder — then every 24 h until paid.${(b.inv.reminders||[]).length?`<br><small class="muted">Reminders: ${b.inv.reminders.map(esc).join(' · ')}</small>`:''}</div>
 <div class="actions" style="flex-wrap:wrap;gap:8px"><span>${!b.inv.seen?`<button class="linkbtn" onclick="simSeen(${i},'${role}')">Demo: doctor opens invoice</button> `:''}${!hasReceipt&&inv&&inv.status!=='Paid'?`<button class="linkbtn" onclick="simReceipt(${i},'${role}')">Demo: doctor uploads receipt</button>`:''}</span><span style="display:flex;gap:8px;align-items:center"><button class="btn" onclick="remindNow(${i},'${role}')">✉ Remind now</button>${owner?`<button class="btn primary" ${hasReceipt?'':'disabled'} title="${hasReceipt?'':'Waiting for the receipt'}" onclick="verifyBatch(${i},'${role}')">✓ Verify payment</button>`:`<small class="muted">🔒 Only the owner verifies payment</small>`}</span></div></div>`;};

// ---------- ship email preview ----------
function shipEmailPreview(i){const b=AL_BATCHES[i],d=DOCTORS[b.doctor]||{email:'doctor@gmail.com'};const el=document.getElementById('alCourier'),tk=document.getElementById('alTrk');
 const trk=b.tracking||((el?el.value:'J&T Express')+' '+(tk&&tk.value?tk.value:'JT0123456789012'));const sets=jawsList(b).map(j=>{const ks=jawSets(b,j);return `${j==='U'?'Upper':'Lower'} ${ks[0]}–${ks[ks.length-1]}`;}).join(' · ');
 openModal(`<div class="eyebrow">EMAIL PREVIEW · SENT AUTOMATICALLY WHEN STAFF TAP “MARK SHIPPED”</div>
 <div class="mail"><div class="mail-h"><div><small>From</small> Bobby Dental Lab &lt;bobbydentallab@gmail.com&gt;</div><div><small>To</small> ${esc(d.email||'')}${d.email2?', '+esc(d.email2):''}</div><div><small>Subject</small> <b>Shipped: ${esc(b.name)} — aligner batch ${b.batch}/${batchesTotal(b)}</b></div></div>
 <div class="mail-b"><div style="text-align:center;padding:6px 0 12px;border-bottom:1px solid #eee">${logoImg.replace('<img','<img style="height:50px"')}</div>
 <p>Hi ${esc(b.doctor)},</p><p>Your aligner shipment is on the way 📦</p>
 <table class="mail-t"><tr><td>Patient</td><td><b>${esc(b.name)}</b> · ${b.code}</td></tr><tr><td>Batch</td><td>${b.batch} of ${batchesTotal(b)}${b.batch===1?' (1st shipment — includes starter kit)':''}</td></tr><tr><td>Sets</td><td>${sets}</td></tr><tr><td>Courier</td><td>${esc(trk)}</td></tr></table>
 <div style="text-align:center;margin:16px 0"><a class="btn primary" href="#" onclick="return false">Track parcel</a></div>
 <p style="font-size:13px">When it arrives, please open the BDL portal and tap <b>“Received”</b> so we know it reached you safely.</p>
 <p style="font-size:13px;color:#666">Packing photo attached. Any issue with a set? Reply to this email or report it in the portal.</p>
 <p style="font-size:12px;color:#999;border-top:1px solid #eee;padding-top:8px;margin-bottom:0">Bobby Dental Lab · Kuantan · this is an automated message</p></div></div>
 <div class="actions"><span></span><button class="btn" onclick="closeModal()">Close</button></div>`);}
paidHTML=function(b,i,role,mine){return `<div class="stage-box">${payTimeline(b)}<h4 style="margin:12px 0 8px">Ship it</h4><div class="grid"><div class="field"><label for="alCourier">Courier</label><select id="alCourier"><option>J&T Express</option><option>Pos Laju</option><option>Ninja Van</option><option>DHL eCommerce</option></select></div><div class="field"><label for="alTrk">Tracking no.</label><div class="trk-row"><input id="alTrk" placeholder="Type, or scan the waybill →"><label class="btn sm scan-btn" title="Take a photo of the waybill">📷 Scan waybill<input type="file" accept="image/*" capture="environment" hidden onchange="scanWaybill(${i},this,'${role}')"></label></div></div></div><div class="actions"><span class="muted" style="font-size:12px">The doctor gets the tracking link by email · <button class="linkbtn" onclick="shipEmailPreview(${i})">see example email</button></span><button class="btn primary" ${mine?'':'disabled'} onclick="alShip(${i},'${role}')">Mark shipped</button></div></div>`;};

// Update Dr stage + shipped stage: add invoice / email buttons
const _v44detail=alignerDetail;alignerDetail=function(b,role){let h=_v44detail(b,role);const i=AL_BATCHES.indexOf(b);
 if(b.st===4)h=h.replace('<span>Invoice for this batch</span>',`<span>Invoice for this batch · <button class="linkbtn" onclick="alignerInvoice(${i})">🧾 view itemised</button></span>`);
 if(b.st===7)h=h.replace('waiting for the doctor to tap “Received”.</p>',`waiting for the doctor to tap “Received”. <button class="linkbtn" onclick="shipEmailPreview(${i})">See the email sent</button></p>`);
 return h;};

// ---------- thermal-friendly labels ----------
setLabel=function(b,j,k){const tot=j==='U'?b.totU:b.totL;return `<div class="lbl2"><div class="l2-top">${thermLogo}<span>CLEAR ALIGNER</span></div><div class="l2-name">${esc(b.name.toUpperCase())}</div><div class="l2-dr">${esc(CLINICIAN[b.doctor]||b.doctor)}</div><div class="l2-main"><div class="l2-jaw">${j==='U'?'UPPER':'LOWER'}</div><div class="l2-num">${k}<small>/ ${tot}</small></div></div><div class="l2-foot"><span>START ___ / ___ / ______</span><span>${b.code}</span></div></div>`;};
boxLabel=function(b){const u=b.trays.U.length,l=b.trays.L.length;return `<div class="lbl3"><div class="l3-a"><div class="l3-name">${esc(b.name.toUpperCase())}</div><div class="l3-dr">${esc(CLINICIAN[b.doctor]||b.doctor)}</div><div class="l3-code">${b.code}</div></div><div class="l3-b">${u?`<div><span>UPPER</span><b>${b.from}–${b.from+u-1}</b><small>/ ${b.totU}</small></div>`:'<div class="off"><span>UPPER</span><b>—</b></div>'}${l?`<div><span>LOWER</span><b>${b.from}–${b.from+l-1}</b><small>/ ${b.totL}</small></div>`:'<div class="off"><span>LOWER</span><b>—</b></div>'}</div><div class="l3-c"><span>BATCH</span><b>${b.batch}<small>/${batchesTotal(b)}</small></b>${thermLogo}</div></div>`;};
(function(){const s=document.createElement('style');s.textContent=`
.l2-top img{height:40px;margin:0;filter:none}
.l3-c{background:#fff;color:#000;border:3px solid #000;border-radius:8px;margin:8px 8px 8px 0}.l3-c img{height:30px;filter:none;mix-blend-mode:normal;margin-top:6px}
.jaw-pack{border:1px solid var(--line,#ddd);border-radius:10px;padding:8px 10px;margin-bottom:8px}.jaw-pack.done{border-color:var(--gold,#c9a24a);background:rgba(201,162,74,.06)}
.jaw-tick{display:flex;align-items:center;gap:8px;margin-bottom:6px;cursor:pointer}.jaw-tick input{width:18px;height:18px}
.mail{border:1px solid var(--line,#ddd);border-radius:10px;overflow:hidden;margin-top:8px;background:#fff;color:#222}.mail-h{background:#f6f6f6;padding:10px 14px;font-size:13px;line-height:1.7;border-bottom:1px solid #e5e5e5}.mail-h small{display:inline-block;width:56px;color:#888}
.mail-b{padding:14px 18px;font-size:14px}.mail-t{width:100%;border-collapse:collapse;font-size:13px}.mail-t td{padding:6px 8px;border-bottom:1px solid #eee;vertical-align:top}.mail-t td:first-child{color:#888;width:80px}`;document.head.appendChild(s);})();
