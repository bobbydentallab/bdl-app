// ===================== V37 — short invoice numbers, remarks = invoice numbers, T-account ledger =====================
// 1) Short invoice numbers: INV0041, INV0042 … (running number, no month inside)
(function(){
 const order=s=>{const [d,m]=(s||'0 Nov').split(' ');return ({'Oct':10,'Nov':11,'Dec':12}[m]||0)*100+(+d||0);};
 const map={};let n=41;
 INVOICES.slice().sort((a,b)=>order(a.issued)-order(b.issued)).forEach(i=>{const nn='INV'+String(n++).padStart(4,'0');map[i.no]=nn;i.no=nn;});
 PAYMENTS.forEach(p=>p.invoices=p.invoices.map(x=>map[x]||x));
 invSeq=n;
})();
// new invoices (issued when QC passes) follow the same short format
const _v32qcPass=qcPass;
qcPass=function(code,hostId,role){const before=INVOICES.length;_v32qcPass(code,hostId,role);if(INVOICES.length>before){const i=INVOICES[INVOICES.length-1];const old=i.no;i.no='INV'+String(invSeq-1).padStart(4,'0');NOTI.forEach(x=>x.text=x.text.replace(old,i.no));renderCaseDetail(hostId,code,role);}};

// 2) Upload receipt: remarks = the selected invoice numbers (copy button)
const _v35upload=uploadReceipt;
uploadReceipt=function(no){
 _v35upload(no);
 const sel=INVOICES.filter(i=>PAY_SEL.has(i.no)&&i.status==='Unpaid');if(!sel.length)return;
 const remark=sel.map(i=>i.no).join(' ');
 const box=document.querySelector('#v32ModalCard .remark-box');
 if(box){box.innerHTML=`<code>${remark}</code>${copyBtn(remark,'Copy invoice numbers')}`;const note=box.parentElement.querySelector('small');if(note)note.textContent='Copy the invoice number'+(sel.length>1?'s':'')+' into the remarks so the lab can match your payment.';}
};

// 3) Ledger in classic T-account format (Dr left · Cr right), always sorted by date
const MON={'Jan':1,'Feb':2,'Mar':3,'Apr':4,'May':5,'Jun':6,'Jul':7,'Aug':8,'Sep':9,'Oct':10,'Nov':11,'Dec':12};
const dKey=s=>{const [d,m]=(s||'').split(' ');return (MON[m]||0)*100+(+d||0);};
const byDate=(a,b)=>dKey(a.date)-dKey(b.date)||(a.seq||0)-(b.seq||0);
let LSEQ=0;
function bankEntries(){
 const dr=[],cr=[];
 PAYMENTS.filter(p=>p.status==='Verified').forEach(p=>dr.push({date:p.verifiedOn||'20 Nov',part:`Debtors — ${p.doctor}`,ref:p.invoices.join(' '),amt:p.total,receipt:p.receipt,auto:true}));
 INVOICES.filter(i=>i.status==='Paid'&&!i.payId&&dKey(i.paidOn)>=dKey(OPENING.date)).forEach(i=>dr.push({date:i.paidOn,part:`Debtors — ${i.doctor}`,ref:i.no,amt:i.amt,auto:true}));
 MANUAL.forEach(m=>cr.push({date:m.date,part:`${m.cat} — ${m.desc}`,ref:m.ref,amt:m.out,receipt:m.receipt,seq:m.seq}));
 return {dr:dr.sort(byDate),cr:cr.sort(byDate)};
}
function debtorEntries(){
 const dr=[],cr=[];
 INVOICES.filter(i=>dKey(i.issued)>=dKey(OPENING.date)).forEach(i=>dr.push({date:i.issued,part:`Sales — ${i.doctor}`,ref:i.no,amt:i.amt,auto:true}));
 PAYMENTS.filter(p=>p.status==='Verified').forEach(p=>cr.push({date:p.verifiedOn||'20 Nov',part:'Bank (Maybank)',ref:p.invoices.join(' '),amt:p.total,auto:true}));
 INVOICES.filter(i=>i.status==='Paid'&&!i.payId&&dKey(i.paidOn)>=dKey(OPENING.date)).forEach(i=>cr.push({date:i.paidOn,part:'Bank (Maybank)',ref:i.no,amt:i.amt,auto:true}));
 return {dr:dr.sort(byDate),cr:cr.sort(byDate)};
}
const DEBTORS_BD=INVOICES.filter(i=>dKey(i.issued)<dKey('1 Nov')&&!(i.status==='Paid'&&dKey(i.paidOn)<dKey('1 Nov'))).reduce((n,i)=>n+i.amt,0);
function tAccount(title,sub,bd,e){
 const tdr=bd+e.dr.reduce((n,x)=>n+x.amt,0),tcr=e.cr.reduce((n,x)=>n+x.amt,0);
 const cdBal=tdr-tcr,side=cdBal>=0?'cr':'dr',total=cdBal>=0?tdr:tcr;
 const line=x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.part)}${x.auto?' <span class="tag auto">auto</span>':''}${x.receipt?` <a href="#" title="Receipt in Drive" onclick="alert('Opens Drive › BDL Receipts › 2026-11 › ${esc(x.receipt)}');return false">📎</a>`:''}</td><td class="muted">${esc(x.ref||'')}</td><td class="amt">${rm(x.amt)}</td></tr>`;
 const bdRow=bd?`<tr class="bal"><td>${OPENING.date}</td><td>Balance b/d</td><td></td><td class="amt">${rm(bd)}</td></tr>`:'';
 const cdRow=`<tr class="bal"><td>30 Nov</td><td>Balance c/d</td><td></td><td class="amt">${rm(Math.abs(cdBal))}</td></tr>`;
 return `<div class="taccount"><div class="t-title"><b>${title}</b><span class="muted">${sub}</span></div><div class="t-sides">
  <div class="t-side"><div class="t-head">Dr <span>(debit)</span></div><table><thead><tr><th>Date</th><th>Particulars</th><th>Ref</th><th class="amt">RM</th></tr></thead><tbody>${bdRow}${e.dr.map(line).join('')}${side==='dr'?cdRow:''}</tbody><tfoot><tr><td colspan="3"></td><td class="amt">${rm(total)}</td></tr></tfoot></table></div>
  <div class="t-side"><div class="t-head">Cr <span>(credit)</span></div><table><thead><tr><th>Date</th><th>Particulars</th><th>Ref</th><th class="amt">RM</th></tr></thead><tbody>${e.cr.map(line).join('')}${side==='cr'?cdRow:''}</tbody><tfoot><tr><td colspan="3"></td><td class="amt">${rm(total)}</td></tr></tfoot></table></div>
 </div><div class="t-foot">Balance b/d 1 Dec: <b>${rm(Math.abs(cdBal))}</b> ${cdBal>=0?'Dr':'Cr'}</div></div>`;
}
let LEDGER_TAB='bank';
ownerLedger=function(){
 const b=bankEntries(),d=debtorEntries();
 const bankBal=OPENING.bal+b.dr.reduce((n,x)=>n+x.amt,0)-b.cr.reduce((n,x)=>n+x.amt,0);
 const debtBal=DEBTORS_BD+d.dr.reduce((n,x)=>n+x.amt,0)-d.cr.reduce((n,x)=>n+x.amt,0);
 const tabs=[['bank','Bank (Maybank)'],['debtors','Debtors (owed to lab)']].map(([k,l])=>`<button class="mc-pill ${LEDGER_TAB===k?'on':''}" onclick="LEDGER_TAB='${k}';ownerShow('ledger')">${l}</button>`).join('');
 return `<div class="eyebrow">OWNER PORTAL</div><div class="dash-head"><div><h1 style="margin:6px 0">Lab Ledger · November 2026</h1><p class="muted" style="margin:0">Classic T-accounts — Dr on the left, Cr on the right. Entries sort by date automatically. “auto” lines are posted by the system.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="addExpense()">＋ Money out</button><button class="btn primary" onclick="exportCSV()">⬇ Export for accountant</button></div></div>
 <div class="dash-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="dash-card" style="background:#111;border-color:#111"><span class="dash-label" style="color:#bdbdbd">Bank balance</span><strong style="color:var(--gold)">${rm(bankBal)}</strong><small style="color:#bdbdbd">Should match the Maybank statement</small></div><div class="dash-card"><span class="dash-label">Debtors (owed to lab)</span><strong>${rm(debtBal)}</strong><small>Unpaid invoices</small></div><div class="dash-card"><span class="dash-label">Sales this month</span><strong>${rm(d.dr.reduce((n,x)=>n+x.amt,0))}</strong><small>Invoices issued in Nov</small></div></div>
 <div class="mc-pills" style="margin:18px 0 0">${tabs}</div>
 <div class="card" style="max-width:none">${LEDGER_TAB==='bank'?tAccount('Bank Account — Maybank 5560 1113 0244','Cash book of the lab',OPENING.bal,b):tAccount('Debtors Account','All doctors · invoices (Dr) and payments received (Cr)',DEBTORS_BD,d)}</div>
 <div class="cd-grid"><div class="card" style="margin:0;max-width:none"><h3 style="margin-top:0">Double entry, done for you</h3><div class="kv"><span>Invoice issued (QC passed)</span><b>Dr Debtors · Cr Sales</b></div><div class="kv"><span>Payment verified</span><b>Dr Bank · Cr Debtors</b></div><div class="kv"><span>Expense entered</span><b>Dr Expense · Cr Bank</b></div><div class="kv"><span>Receipt rejected</span><b>No entry</b></div></div>
 <div class="card" style="margin:0;max-width:none"><h3 style="margin-top:0">Month-end</h3><p class="muted" style="margin-top:0">Compare the Bank balance c/d with the Maybank statement. If they match, close the month and export one file for the accountant.</p></div></div>`;
};
// expense form: real date picker so new entries sort correctly
addExpense=function(){openModal(`<div class="eyebrow">MONEY OUT</div><h2 style="margin:4px 0 10px">Add expense</h2><div class="grid"><div class="field"><label for="exDate">Date</label><input id="exDate" type="date" value="2026-11-20"></div><div class="field"><label for="exAmt">Amount (RM)</label><input id="exAmt" type="number" placeholder="0.00"></div></div><div class="field" style="margin-top:12px"><label for="exDesc">Description</label><input id="exDesc" placeholder="e.g. Resin, burs, courier"></div><div class="grid" style="margin-top:12px"><div class="field"><label for="exCat">Category</label><select id="exCat"><option>Materials</option><option>Courier</option><option>Equipment</option><option>Outsourced work</option><option>Other</option></select></div><div class="field"><label for="exFile">Receipt</label><input type="file" accept="image/*,.pdf" id="exFile"></div></div><p class="muted" style="font-size:12px">It will be placed in the ledger by date automatically.</p><div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="saveExpense()">Save</button></div>`);};
saveExpense=function(){const amt=+document.getElementById('exAmt').value;if(!amt){alert('Enter the amount.');return;}const v=document.getElementById('exDate').value;let date='20 Nov';if(v){const dt=new Date(v+'T00:00');date=dt.getDate()+' '+Object.keys(MON)[dt.getMonth()];}const f=document.getElementById('exFile');MANUAL.push({date,desc:document.getElementById('exDesc').value||'Expense',cat:document.getElementById('exCat').value,out:amt,ref:'',receipt:f.files&&f.files[0]?f.files[0].name:'',seq:++LSEQ});closeModal();LEDGER_TAB='bank';ownerShow('ledger');toast('Expense added — placed by date in the Bank account.');};
