// ===================== V35 — Billing: select-all box, copy invoice numbers, remarks helper =====================
const COPY_ICON='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
function copyText(t){try{navigator.clipboard.writeText(t);}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(_){}a.remove();}toast('Copied: '+t);}
const copyBtn=(t,label)=>`<button type="button" class="copy-btn" aria-label="${label||'Copy '+t}" title="Copy" onclick="event.stopPropagation();copyText('${t}')">${COPY_ICON}</button>`;

renderDoctorBilling=function(){
 const mine=INVOICES.filter(i=>i.doctor===CURRENT_DOCTOR).sort((a,b)=>(a.status==='Paid')-(b.status==='Paid')||b.age-a.age),cr=creditOf(CURRENT_DOCTOR);
 const unpaid=mine.filter(i=>i.status==='Unpaid');
 PAY_SEL=new Set([...PAY_SEL].filter(no=>unpaid.some(i=>i.no===no)));
 const all=unpaid.length&&unpaid.every(i=>PAY_SEL.has(i.no)),some=PAY_SEL.size>0&&!all;
 const selTotal=unpaid.filter(i=>PAY_SEL.has(i.no)).reduce((n,i)=>n+i.amt,0);
 const pend=PAYMENTS.filter(p=>p.doctor===CURRENT_DOCTOR&&p.status==='Verifying');
 document.getElementById('docBilling').innerHTML=`<div class="eyebrow">BILLING / PAYMENT</div><h1 style="margin:6px 0">Invoices &amp; Payment</h1><p class="muted">Invoices are issued automatically when your case is ready. Tick the invoices you are paying, transfer the total, then upload one receipt — no WhatsApp needed.</p>
 ${docBanner()}
 <div class="dash-grid"><div class="dash-card"><span class="dash-label">Outstanding</span><strong>${rm(cr.out)}</strong><small>${cr.count} invoice(s)</small></div><div class="dash-card"><span class="dash-label">Credit limit</span><strong>${rm(CREDIT.maxRM)}</strong><small>or ${CREDIT.maxDays} days per invoice</small></div><div class="dash-card bank-card"><span class="dash-label">Bank transfer</span><strong style="font-size:17px">${BANK.name} · ${BANK.acc}</strong><small>${BANK.holder} · <a href="#" onclick="copyText('${BANK.acc.replace(/ /g,'')}');return false">Copy account no.</a></small></div><div class="dash-card"><span class="dash-label">Monthly statement</span><strong style="font-size:17px">Nov 2026</strong><small><a href="#" onclick="viewStatement('${CURRENT_DOCTOR}');return false">View statement</a></small></div></div>
 ${pend.length?`<div class="notice" style="margin-top:16px">${pend.map(p=>`<b>${p.id}</b> · ${rm(p.total)} for ${p.invoices.join(', ')} — receipt received, the lab is verifying.`).join('<br>')}</div>`:''}
 <div class="card" style="max-width:none"><h3 style="margin:0">Invoices</h3>
 <div style="overflow-x:auto;margin-top:8px"><table class="otable pay-table"><thead><tr><th style="width:34px">${unpaid.length?`<input type="checkbox" id="payAll" aria-label="Select all unpaid invoices" title="Select all unpaid" ${all?'checked':''} onchange="PAY_SEL=this.checked?new Set(INVOICES.filter(i=>i.doctor===CURRENT_DOCTOR&&i.status==='Unpaid').map(i=>i.no)):new Set();renderDoctorBilling()">`:''}</th><th>Invoice</th><th>Case</th><th>Issued</th><th>Due</th><th>Amount</th><th>Status</th></tr></thead><tbody>${mine.map(i=>{const can=i.status==='Unpaid';return `<tr class="${PAY_SEL.has(i.no)?'sel':''}">
  <td>${can?`<input type="checkbox" aria-label="Pay ${i.no}" ${PAY_SEL.has(i.no)?'checked':''} onchange="this.checked?PAY_SEL.add('${i.no}'):PAY_SEL.delete('${i.no}');renderDoctorBilling()">`:''}</td>
  <td><span class="inv-cell"><a href="#" class="inv-link" onclick="viewInvoice('${i.no}');return false">${i.no}</a></span></td><td><a href="#" onclick="openCaseDetail('${i.code}');return false">${i.code}</a></td><td>${i.issued}</td><td>${dueDate(i)}</td><td><b>${rm(i.amt)}</b></td><td>${invPill(i)}${i.payId&&i.status!=='Unpaid'?`<br><small class="muted">${i.payId}</small>`:''}</td></tr>`}).join('')}</tbody></table></div>
 <div class="paybar ${PAY_SEL.size?'':'off'}"><div><small>SELECTED TO PAY</small><b>${PAY_SEL.size} invoice${PAY_SEL.size===1?'':'s'} · ${rm(selTotal)}</b></div><button class="btn primary" ${PAY_SEL.size?'':'disabled'} onclick="uploadReceipt()">Upload receipt →</button></div>
 <p class="muted" style="font-size:12px;margin:10px 0 0">Whole invoices only — partial payment is not accepted. One receipt can cover several invoices.</p></div>`;
 const pa=document.getElementById('payAll');if(pa)pa.indeterminate=some;
};
uploadReceipt=function(no){
 if(no){PAY_SEL=new Set([no]);}
 const sel=INVOICES.filter(i=>PAY_SEL.has(i.no)&&i.status==='Unpaid');if(!sel.length){alert('Tick at least one invoice first.');return;}
 const total=sel.reduce((n,i)=>n+i.amt,0),remark='PAY-'+String(paySeq).padStart(4,'0');
 openModal(`<div class="eyebrow">UPLOAD RECEIPT</div><h2 style="margin:4px 0 6px">Pay ${sel.length} invoice${sel.length>1?'s':''} · ${rm(total)}</h2>
 <table class="otable" style="margin:10px 0"><tbody>${sel.map(i=>`<tr><td><b>${i.no}</b></td><td class="muted">${i.code}</td><td style="text-align:right"><b>${rm(i.amt)}</b></td></tr>`).join('')}<tr><td colspan="2"><b>Total to transfer</b></td><td style="text-align:right"><b style="font-size:18px">${rm(total)}</b></td></tr></tbody></table>
 <div class="notice">Transfer <b>exactly ${rm(total)}</b> to <b>${BANK.name} ${BANK.acc}</b> (${BANK.holder}). ${copyBtn(BANK.acc.replace(/ /g,''),'Copy account number')}
  <div class="remark-row"><span>Put this in the transfer <b>remarks / reference</b>:</span><span class="remark-box"><code>${remark}</code>${copyBtn(remark,'Copy payment reference')}</span><small class="muted" style="flex-basis:100%">This one short code covers all ${sel.length} invoice${sel.length>1?'s':''} above — it fits any bank's remarks field.</small></div></div>
 <div class="field" style="margin-top:12px"><label for="rcptFile">Receipt (image or PDF) *</label><input type="file" accept="image/*,.pdf" id="rcptFile"></div>
 <div class="field" style="margin-top:12px"><label for="rcptRef">Bank reference <span class="muted" style="font-weight:normal">(optional)</span></label><input id="rcptRef" placeholder="e.g. MBB 20/11 4471"></div>
 <label class="tx-payment-confirm" style="margin-top:14px"><input type="checkbox" id="rcptConfirm" onchange="document.getElementById('rcptSubmit').disabled=!this.checked"><span>I transferred exactly ${rm(total)} for the ${sel.length} invoice${sel.length>1?'s':''} listed above.</span></label>
 <div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" id="rcptSubmit" disabled onclick="submitReceipt()">Submit receipt</button></div>`);
};
