// ===================== V34 — Billing / Payment: bank details, invoice links, multi-invoice payment =====================
const BANK={name:'Maybank',acc:'5560 1113 0244',holder:'Bobby Dental Lab'};

// demo data: Dr A has a few small unpaid invoices so a month-end "pay several at once" can be tried
(function(){const i9=INVOICES.find(i=>i.no==='INV-2611-0007');i9.amt=455;findCase('BDL-2026-0109').fee=455;
 const i95=INVOICES.find(i=>i.code==='BDL-2026-0095');Object.assign(i95,{status:'Unpaid',age:24,paidOn:undefined});
})();

// Payments: one receipt can settle several invoices (whole invoices only — no partial payment)
const PAYMENTS=[{id:'PAY-0031',doctor:'Dr Kamal',invoices:['INV-2611-0006'],total:270,receipt:'maybank_receipt_1811.jpg',ref:'MBB 18/11 7731',when:'18 Nov, 21:14',status:'Verifying'}];
let paySeq=32;
INVOICES.forEach(i=>{if(i.status==='Verifying')i.payId='PAY-0031';});
const dueDate=i=>{if(!i.issued)return '—';const m={'Oct':9,'Nov':10,'Dec':11};const [d,mo]=i.issued.split(' ');const dt=new Date(2026,m[mo],+d+CREDIT.maxDays);return dt.getDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][dt.getMonth()];};
let PAY_SEL=new Set();

// ---------- doctor billing page ----------
renderDoctorBilling=function(){
 const mine=INVOICES.filter(i=>i.doctor===CURRENT_DOCTOR).sort((a,b)=>(a.status==='Paid')-(b.status==='Paid')||b.age-a.age),cr=creditOf(CURRENT_DOCTOR);
 const unpaid=mine.filter(i=>i.status==='Unpaid');
 PAY_SEL=new Set([...PAY_SEL].filter(no=>unpaid.some(i=>i.no===no)));
 const selTotal=unpaid.filter(i=>PAY_SEL.has(i.no)).reduce((n,i)=>n+i.amt,0);
 const pend=PAYMENTS.filter(p=>p.doctor===CURRENT_DOCTOR&&p.status==='Verifying');
 document.getElementById('docBilling').innerHTML=`<div class="eyebrow">BILLING / PAYMENT</div><h1 style="margin:6px 0">Invoices &amp; Payment</h1><p class="muted">Invoices are issued automatically when your case is ready. Tick the invoices you are paying, transfer the total, then upload one receipt — no WhatsApp needed.</p>
 ${docBanner()}
 <div class="dash-grid"><div class="dash-card"><span class="dash-label">Outstanding</span><strong>${rm(cr.out)}</strong><small>${cr.count} invoice(s)</small></div><div class="dash-card"><span class="dash-label">Credit limit</span><strong>${rm(CREDIT.maxRM)}</strong><small>or ${CREDIT.maxDays} days per invoice</small></div><div class="dash-card bank-card"><span class="dash-label">Bank transfer</span><strong style="font-size:17px">${BANK.name} · ${BANK.acc}</strong><small>${BANK.holder} · <a href="#" onclick="navigator.clipboard&&navigator.clipboard.writeText('${BANK.acc.replace(/ /g,'')}');toast('Account number copied');return false">Copy account no.</a></small></div><div class="dash-card"><span class="dash-label">Monthly statement</span><strong style="font-size:17px">Nov 2026</strong><small><a href="#" onclick="viewStatement('${CURRENT_DOCTOR}');return false">View statement</a></small></div></div>
 ${pend.length?`<div class="notice" style="margin-top:16px">${pend.map(p=>`<b>${p.id}</b> · ${rm(p.total)} for ${p.invoices.join(', ')} — receipt received, the lab is verifying.`).join('<br>')}</div>`:''}
 <div class="card" style="max-width:none"><div class="dash-head"><h3 style="margin:0">Invoices</h3>${unpaid.length?`<button class="btn" onclick="${unpaid.every(i=>PAY_SEL.has(i.no))?'PAY_SEL.clear()':`PAY_SEL=new Set(${JSON.stringify(unpaid.map(i=>i.no)).replace(/"/g,"'")})`};renderDoctorBilling()">${unpaid.every(i=>PAY_SEL.has(i.no))?'Clear selection':'Select all unpaid'}</button>`:''}</div>
 <div style="overflow-x:auto;margin-top:8px"><table class="otable pay-table"><thead><tr><th style="width:34px"></th><th>Invoice</th><th>Case</th><th>Issued</th><th>Due</th><th>Amount</th><th>Status</th></tr></thead><tbody>${mine.map(i=>{const can=i.status==='Unpaid';return `<tr class="${PAY_SEL.has(i.no)?'sel':''}">
  <td>${can?`<input type="checkbox" aria-label="Pay ${i.no}" ${PAY_SEL.has(i.no)?'checked':''} onchange="this.checked?PAY_SEL.add('${i.no}'):PAY_SEL.delete('${i.no}');renderDoctorBilling()">`:''}</td>
  <td><a href="#" class="inv-link" onclick="viewInvoice('${i.no}');return false">${i.no}</a></td><td><a href="#" onclick="openCaseDetail('${i.code}');return false">${i.code}</a></td><td>${i.issued}</td><td>${dueDate(i)}</td><td><b>${rm(i.amt)}</b></td><td>${invPill(i)}${i.payId&&i.status!=='Unpaid'?`<br><small class="muted">${i.payId}</small>`:''}</td></tr>`}).join('')}</tbody></table></div>
 <div class="paybar ${PAY_SEL.size?'':'off'}"><div><small>SELECTED TO PAY</small><b>${PAY_SEL.size} invoice${PAY_SEL.size===1?'':'s'} · ${rm(selTotal)}</b></div><button class="btn primary" ${PAY_SEL.size?'':'disabled'} onclick="uploadReceipt()">Upload receipt →</button></div>
 <p class="muted" style="font-size:12px;margin:10px 0 0">Whole invoices only — partial payment is not accepted. One receipt can cover several invoices.</p></div>`;
};
// single-invoice shortcuts (case detail, etc.) pre-select that invoice
uploadReceipt=function(no){
 if(no){PAY_SEL=new Set([no]);}
 const sel=INVOICES.filter(i=>PAY_SEL.has(i.no)&&i.status==='Unpaid');if(!sel.length){alert('Tick at least one invoice first.');return;}
 const total=sel.reduce((n,i)=>n+i.amt,0);
 openModal(`<div class="eyebrow">UPLOAD RECEIPT</div><h2 style="margin:4px 0 6px">Pay ${sel.length} invoice${sel.length>1?'s':''} · ${rm(total)}</h2>
 <table class="otable" style="margin:10px 0"><tbody>${sel.map(i=>`<tr><td>${i.no}</td><td class="muted">${i.code}</td><td style="text-align:right"><b>${rm(i.amt)}</b></td></tr>`).join('')}<tr><td colspan="2"><b>Total to transfer</b></td><td style="text-align:right"><b style="font-size:18px">${rm(total)}</b></td></tr></tbody></table>
 <div class="notice">Transfer <b>exactly ${rm(total)}</b> to <b>${BANK.name} ${BANK.acc}</b> (${BANK.holder}).</div>
 <div class="field" style="margin-top:12px"><label for="rcptFile">Receipt (image or PDF) *</label><input type="file" accept="image/*,.pdf" id="rcptFile"></div>
 <div class="field" style="margin-top:12px"><label for="rcptRef">Bank reference <span class="muted" style="font-weight:normal">(optional)</span></label><input id="rcptRef" placeholder="e.g. MBB 20/11 4471"></div>
 <label class="tx-payment-confirm" style="margin-top:14px"><input type="checkbox" id="rcptConfirm" onchange="document.getElementById('rcptSubmit').disabled=!this.checked"><span>I transferred exactly ${rm(total)} for the ${sel.length} invoice${sel.length>1?'s':''} listed above.</span></label>
 <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" id="rcptSubmit" disabled onclick="submitReceipt()">Submit receipt</button></div>`);
};
submitReceipt=function(){
 const f=document.getElementById('rcptFile');const name=f&&f.files&&f.files[0]?f.files[0].name:'';
 if(!name&&!confirm('Demo: no file chosen — continue with a sample receipt?'))return;
 const sel=INVOICES.filter(i=>PAY_SEL.has(i.no)&&i.status==='Unpaid'),total=sel.reduce((n,i)=>n+i.amt,0),id='PAY-'+String(paySeq++).padStart(4,'0');
 PAYMENTS.unshift({id,doctor:CURRENT_DOCTOR,invoices:sel.map(i=>i.no),total,receipt:name||'receipt_sample.jpg',ref:document.getElementById('rcptRef').value,when:'Just now',status:'Verifying'});
 sel.forEach(i=>{i.status='Verifying';i.payId=id;});PAY_SEL.clear();closeModal();
 notify('Telegram · Owner',`${CURRENT_DOCTOR} uploaded a receipt ${id}: ${rm(total)} for ${sel.map(i=>i.no).join(', ')} — please verify.`);
 if(document.getElementById('caseDetailView').classList.contains('hidden'))renderDoctorBilling();else showDoctorBilling();
};
const _v32viewInvoice=viewInvoice;
viewInvoice=function(no){_v32viewInvoice(no);const card=document.getElementById('v32ModalCard');card.innerHTML=card.innerHTML.replace(/\[BANK NAME\] · \[ACCOUNT NO\]/g,`${BANK.name} · ${BANK.acc}`).replace(/Due within \d+ days/,'Due '+dueDate(INVOICES.find(i=>i.no===no))+' 2026');};

// ---------- staff: verify a whole payment (all invoices on one receipt) ----------
staffPayHTML=function(){
 const ver=PAYMENTS.filter(p=>p.status==='Verifying'),overdue=INVOICES.filter(i=>i.status==='Unpaid'&&i.age>CREDIT.maxDays-7);
 return `<div class="eyebrow">STAFF PORTAL</div><h1 style="margin:6px 0">Payments</h1><p class="muted">Reminders go out automatically by email. Staff only check that the receipt amount equals the total, then verify.</p>
 <div class="card" style="max-width:none"><h3 style="margin-top:0">Receipts to verify (${ver.length})</h3>${ver.length?`<div style="overflow-x:auto"><table class="otable"><thead><tr><th>Payment</th><th>Doctor</th><th>Invoices covered</th><th>Must equal</th><th>Receipt</th><th></th></tr></thead><tbody>${ver.map(p=>`<tr><td><b>${p.id}</b><br><small class="muted">${esc(p.when)}${p.ref?' · '+esc(p.ref):''}</small></td><td>${p.doctor}</td><td>${p.invoices.map(no=>{const i=INVOICES.find(x=>x.no===no);return `${no} · ${rm(i.amt)}`}).join('<br>')}</td><td><b style="font-size:16px">${rm(p.total)}</b></td><td><a href="#" onclick="alert('Opens ${esc(p.receipt)}');return false">${esc(p.receipt)}</a></td><td style="text-align:right;white-space:nowrap"><select id="rej-${p.id}" aria-label="Reject reason"><option>Amount does not match</option><option>Receipt unclear</option><option>Payment not found in bank</option></select> <button class="btn" onclick="rejectPayment('${p.id}')">Reject</button> <button class="btn primary" onclick="verifyPaymentId('${p.id}','staff')">✓ Verify</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">Nothing to verify. 🎉</p>'}</div>
 <div class="card" style="max-width:none"><h3 style="margin-top:0">Due soon / overdue</h3><p class="muted" style="margin-top:0;font-size:12px">Auto reminders: on issue · 7 days before due · on due date · every 7 days after. Use WhatsApp only if needed.</p><table class="otable"><thead><tr><th>Invoice</th><th>Doctor</th><th>Amount</th><th>Age</th><th>Reminders sent</th><th></th></tr></thead><tbody>${overdue.map(i=>`<tr><td><b>${i.no}</b></td><td>${i.doctor}</td><td>${rm(i.amt)}</td><td>${invPill(i)}</td><td>${i.reminders} email(s)</td><td style="text-align:right"><a class="btn" href="${waLink(i)}" target="_blank" rel="noopener">WhatsApp</a></td></tr>`).join('')||'<tr><td colspan="6" class="muted">None</td></tr>'}</tbody></table></div>`;
};
function verifyPaymentId(id,role){const p=PAYMENTS.find(x=>x.id===id);p.status='Verified';p.invoices.forEach(no=>{const i=INVOICES.find(x=>x.no===no);i.status='Paid';i.paidOn='20 Nov';});notify('Email → '+p.doctor,`Payment ${id} (${rm(p.total)}) verified — ${p.invoices.length} invoice(s) paid. Official receipt attached.`);role==='staff'?staffShow('pay'):ownerShow('billing');}
function rejectPayment(id){const p=PAYMENTS.find(x=>x.id===id),r=document.getElementById('rej-'+id)?.value||'Receipt rejected';p.status='Rejected';p.invoices.forEach(no=>{const i=INVOICES.find(x=>x.no===no);i.status='Unpaid';delete i.payId;});notify('Email → '+p.doctor,`Receipt ${id} could not be verified (${r}). Your invoices are back to unpaid — please check and re-upload.`);staffShow('pay');}
// owner billing "Verify" button passes an invoice number → verify its whole payment
verifyPayment=function(no,role){const i=INVOICES.find(x=>x.no===no);if(i.payId){verifyPaymentId(i.payId,role);return;}i.status='Paid';i.paidOn='20 Nov';notify('Email → '+i.doctor,`Payment for ${no} (${rm(i.amt)}) recorded. Official receipt attached.`);role==='staff'?staffShow('pay'):ownerShow('billing');};
staffBadges=function(){const m=CASES.reduce((n,c)=>n+unreadForLab(c),0),p=PAYMENTS.filter(x=>x.status==='Verifying').length;const a=document.getElementById('stMsgBadge'),b=document.getElementById('stPayBadge');a.textContent=m;a.style.display=m?'':'none';b.textContent=p;b.style.display=p?'':'none';};
showDashboard();
