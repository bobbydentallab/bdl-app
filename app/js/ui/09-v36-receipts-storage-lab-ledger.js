// ===================== V36 — Receipts storage + Lab Ledger (auto-posted) =====================
// Where receipts go: Google Drive › BDL Receipts › YYYY-MM › PAY-xxxx_<file>. The Payments sheet keeps the link.
// When a payment is VERIFIED it posts automatically to the ledger as Money In (Bank).
const OPENING={date:'1 Nov',bal:2000};
const MANUAL=[ // money out — entered by owner/staff (dummy)
 {date:'4 Nov',desc:'Resin — RayForm Permanent C&B 1kg',cat:'Materials',out:420,ref:'Shopee #241104',receipt:'shopee_241104.pdf'},
 {date:'11 Nov',desc:'Courier top-up (J&T)',cat:'Courier',out:100,ref:'J&T wallet',receipt:''},
 {date:'15 Nov',desc:'Zirconia discs ×2',cat:'Materials',out:560,ref:'INV DS-8812',receipt:'dentsply_8812.pdf'}
];
function ledgerRows(){
 const rows=[];
 // payments recorded through the portal
 PAYMENTS.filter(p=>p.status==='Verified').forEach(p=>rows.push({date:(p.verifiedOn||'20 Nov'),desc:`Payment from ${p.doctor} · ${p.invoices.join(', ')}`,cat:'Lab income',in:p.total,ref:p.id,receipt:p.receipt,auto:true}));
 // older invoices already paid before the portal existed (demo)
 INVOICES.filter(i=>i.status==='Paid'&&!i.payId).forEach(i=>rows.push({date:i.paidOn||'—',desc:`Payment from ${i.doctor} · ${i.no}`,cat:'Lab income',in:i.amt,ref:i.no,receipt:'',auto:true}));
 MANUAL.forEach(m=>rows.push({...m,auto:false}));
 const order=s=>{const [d,m]=(s||'0 Nov').split(' ');return ({'Oct':10,'Nov':11,'Dec':12}[m]||0)*100+(+d||0);};
 const kept=rows.filter(r=>order(r.date)>=order(OPENING.date)).sort((a,b)=>order(a.date)-order(b.date));
 let bal=OPENING.bal;kept.forEach(r=>{bal+=(r.in||0)-(r.out||0);r.bal=bal;});
 return kept;
}
// remember the verification date on payments
const _v34verifyId=verifyPaymentId;
verifyPaymentId=function(id,role){const p=PAYMENTS.find(x=>x.id===id);if(p)p.verifiedOn='20 Nov';_v34verifyId(id,role);notify('Telegram · Owner',`Ledger: +${rm(p.total)} posted (${id}).`);};

// ---------- owner ledger page ----------
function ownerLedger(){
 const rows=ledgerRows(),tin=rows.reduce((n,r)=>n+(r.in||0),0),tout=rows.reduce((n,r)=>n+(r.out||0),0);
 const invoiced=INVOICES.filter(i=>i.issued.includes('Nov')).reduce((n,i)=>n+i.amt,0),ar=INVOICES.filter(i=>i.status!=='Paid').reduce((n,i)=>n+i.amt,0);
 return `<div class="eyebrow">OWNER PORTAL</div><div class="dash-head"><div><h1 style="margin:6px 0">Lab Ledger · November 2026</h1><p class="muted" style="margin:0">Money in is posted automatically when a payment is verified. Money out is entered here. Each line links to its receipt in Google Drive.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="addExpense()">＋ Money out</button><button class="btn primary" onclick="exportCSV()">⬇ Export for accountant</button></div></div>
 <div class="dash-grid" style="grid-template-columns:repeat(5,minmax(0,1fr))"><div class="dash-card"><span class="dash-label">Opening (${OPENING.date})</span><strong>${rm(OPENING.bal)}</strong><small>Maybank · lab account</small></div><div class="dash-card"><span class="dash-label">Money in</span><strong style="color:#237343">+${rm(tin)}</strong><small>Verified payments</small></div><div class="dash-card"><span class="dash-label">Money out</span><strong style="color:#9b1c1c">−${rm(tout)}</strong><small>Materials, courier…</small></div><div class="dash-card" style="background:#111;border-color:#111"><span class="dash-label" style="color:#bdbdbd">Balance now</span><strong style="color:var(--gold)">${rm(OPENING.bal+tin-tout)}</strong><small style="color:#bdbdbd">Should match the bank</small></div><div class="dash-card"><span class="dash-label">Owed to lab</span><strong>${rm(ar)}</strong><small>Invoiced ${rm(invoiced)} this month</small></div></div>
 <div class="card" style="max-width:none"><div style="overflow-x:auto"><table class="otable ledger"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Ref</th><th style="text-align:right">Money in</th><th style="text-align:right">Money out</th><th style="text-align:right">Balance</th><th>Receipt</th></tr></thead><tbody>
 <tr class="muted"><td>${OPENING.date}</td><td>Opening balance</td><td>—</td><td>—</td><td></td><td></td><td style="text-align:right">${rm(OPENING.bal)}</td><td></td></tr>
 ${rows.map(r=>`<tr><td>${esc(r.date)}</td><td>${esc(r.desc)} ${r.auto?'<span class="tag auto">auto</span>':'<span class="tag">manual</span>'}</td><td>${esc(r.cat)}</td><td>${esc(r.ref||'—')}</td><td style="text-align:right;color:#237343">${r.in?'+'+rm(r.in):''}</td><td style="text-align:right;color:#9b1c1c">${r.out?'−'+rm(r.out):''}</td><td style="text-align:right"><b>${rm(r.bal)}</b></td><td>${r.receipt?`<a href="#" onclick="alert('Opens Drive › BDL Receipts › 2026-11 › ${esc(r.receipt)}');return false">📎 ${esc(r.receipt)}</a>`:'<span class="muted">—</span>'}</td></tr>`).join('')}
 </tbody></table></div><p class="muted" style="font-size:12px;margin:12px 0 0">Tip: verify a receipt in Staff › Payments, then come back — a new “auto” line appears here.</p></div>
 <div class="cd-grid"><div class="card" style="margin:0;max-width:none"><h3 style="margin-top:0">How it posts</h3><div class="kv"><span>Case passes QC</span><b>Invoice issued → “Owed to lab” goes up</b></div><div class="kv"><span>Doctor uploads receipt</span><b>Saved to Drive · waits for verification</b></div><div class="kv"><span>Staff / owner verifies</span><b>Money in posted · invoice Paid</b></div><div class="kv"><span>Receipt rejected</span><b>Nothing posted · invoices back to Unpaid</b></div></div>
 <div class="card" style="margin:0;max-width:none"><h3 style="margin-top:0">Month-end</h3><p class="muted" style="margin-top:0">Compare “Balance now” with the Maybank statement. If they match, the month is closed. Export the month as one file for the accountant (sales, payments received and expenses).</p></div></div>`;
}
function addExpense(){openModal(`<div class="eyebrow">MONEY OUT</div><h2 style="margin:4px 0 10px">Add expense</h2><div class="grid"><div class="field"><label>Date</label><input id="exDate" value="20 Nov"></div><div class="field"><label>Amount (RM)</label><input id="exAmt" type="number" placeholder="0.00"></div></div><div class="field" style="margin-top:12px"><label>Description</label><input id="exDesc" placeholder="e.g. Resin, burs, courier"></div><div class="grid" style="margin-top:12px"><div class="field"><label>Category</label><select id="exCat"><option>Materials</option><option>Courier</option><option>Equipment</option><option>Outsourced work</option><option>Other</option></select></div><div class="field"><label>Receipt</label><input type="file" accept="image/*,.pdf" id="exFile"></div></div><div class="actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="saveExpense()">Save</button></div>`);}
function saveExpense(){const amt=+document.getElementById('exAmt').value;if(!amt){alert('Enter the amount.');return;}const f=document.getElementById('exFile');MANUAL.push({date:document.getElementById('exDate').value||'20 Nov',desc:document.getElementById('exDesc').value||'Expense',cat:document.getElementById('exCat').value,out:amt,ref:'',receipt:f.files&&f.files[0]?f.files[0].name:''});closeModal();ownerShow('ledger');}

// owner nav: add Ledger
OW_TITLES.ledger='LEDGER';
ownerShow=function(v){Object.keys(OW_TITLES).forEach(x=>document.getElementById('owNav-'+x)?.classList.toggle('active',x===v));document.getElementById('owTop').textContent='OWNER PORTAL / '+OW_TITLES[v];document.getElementById('ownerContent').innerHTML=({dash:ownerDash,billing:ownerBilling,ledger:ownerLedger,credit:ownerCredit,intake:ownerIntake,access:ownerAccess,commission:ownerCommission,settings:ownerSettings})[v]();window.scrollTo(0,0);};
(function(){const billingBtn=document.getElementById('owNav-billing');if(billingBtn&&!document.getElementById('owNav-ledger'))billingBtn.insertAdjacentHTML('afterend','<button class="nav" id="owNav-ledger" onclick="ownerShow(\'ledger\')">▥ <span>Ledger</span></button>');})();

// accountant export now includes payments and expenses
exportCSV=function(){const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 const inv=INVOICES.map(i=>{const c=findCase(i.code)||{};return ['SALES',i.issued+' 2026',i.no,i.doctor,DOCTORS[i.doctor].clinic,(c.service||'')+' - '+(c.detail||''),i.amt,'',i.status].map(q).join(',')});
 const led=ledgerRows().map(r=>[r.in?'RECEIPT':'EXPENSE',r.date+' 2026',r.ref,'',r.cat,r.desc,r.in||'',r.out||'',r.receipt].map(q).join(','));
 openModal(`<div class="eyebrow">EXPORT FOR ACCOUNTANT</div><h2 style="margin:4px 0 8px">BDL_Nov2026.csv</h2><p class="muted">One file with sales (invoices), payments received and expenses. In the real app this downloads as CSV. Preview:</p><pre style="background:#f6f6f3;border:1px solid var(--line);border-radius:8px;padding:12px;font-size:11px;overflow:auto;max-height:320px">${esc('Type,Date,Ref,Doctor,Clinic/Category,Description,Amount In (RM),Amount Out (RM),Status/Receipt\n'+inv.concat(led).join('\n'))}</pre><div class="actions"><button class="btn" onclick="closeModal()">Close</button></div>`);};

// staff payments: show where the receipt is stored
const _v34staffPay=staffPayHTML;
staffPayHTML=function(){return _v34staffPay().replace('Staff only check that the receipt amount equals the total, then verify.','Staff only check that the receipt amount equals the total, then verify. Receipts are saved to Drive › BDL Receipts › 2026-11, and verified payments post to the Ledger automatically.');};
