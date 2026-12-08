const alignerDemoCases=[
 {name:'Aina binti Rahman',pid:'PT00101',code:'BDL-CA-260101',group:'new',status:'Submitted',cls:'submitted',detail:'Submitted · Waiting for staff acceptance',batch:'Not started',ref:'—',date:'6 Nov 2026',note:'Case submitted by doctor. Waiting for lab staff to review and accept.'},
 {name:'Daniel Lim',pid:'PT00102',code:'BDL-CA-260102',group:'new',status:'Accepted',cls:'accepted',detail:'Accepted · Verified by lab staff',batch:'Not started',ref:'—',date:'6 Nov 2026',note:'Lab staff accepted the case. It is queued for treatment planning.'},
 {name:'Nur Izzati',pid:'PT00103',code:'BDL-CA-260103',group:'tx',status:'Planning',cls:'planning',detail:'Planning · Lab preparing treatment plan',batch:'Not started',ref:'—',date:'5 Nov 2026',note:'Treatment planning is in progress at the lab.'},
 {name:'Muhammad Haris',pid:'PT00104',code:'BDL-CA-260104',group:'tx',status:'Approved',cls:'approved',detail:'Approved · Plan sent and approved by doctor',batch:'Awaiting production clearance',ref:'—',date:'5 Nov 2026',note:'Treatment plan has been approved. Production will start after doctor clearance.'},
 {name:'Siti Hajar',pid:'PT00105',code:'BDL-CA-260105',group:'tx',status:'Approved',cls:'approved',detail:'Approved · Plan approved',batch:'Awaiting production slot',ref:'—',date:'4 Nov 2026',note:'Approved treatment plan. No production batch has started yet.'},
 {name:'Jason Wong',pid:'PT00106',code:'BDL-CA-260106',group:'production',status:'Production · Ongoing',cls:'ongoing',detail:'Production · Batch 1 ongoing',batch:'Batch 1 · Upper 10 / Lower 10 · In production',ref:'—',date:'6 Nov 2026',note:'Batch 1 is currently being produced. No payment is due until the batch is ready.'},
 {name:'Farah Nadia',pid:'PT00107',code:'BDL-CA-260107',group:'production',status:'Production · Ongoing',cls:'ongoing',detail:'Production · Batch 2 ongoing',batch:'Batch 1 shipped · Batch 2 in production',ref:'—',date:'6 Nov 2026',note:'Batch 1 has shipped. Batch 2 is currently in production.'},
 {name:'Ahmad Firdaus',pid:'PT00108',code:'BDL-CA-260108',group:'production',status:'Pending Payment',cls:'payment',detail:'Production · Batch 1 ready, payment pending',batch:'Batch 1 · Ready for payment · Batch 2 not started',ref:'—',date:'5 Nov 2026',note:'Batch 1 production is complete. Payment is required before the lab posts out the shipment.'},
 {name:'Lee Mei Xuan',pid:'PT00109',code:'BDL-CA-260109',group:'production',status:'Pending Payment',cls:'payment',detail:'Production · Batch 2 ready, payment pending',batch:'Batch 1 paid & shipped · Batch 2 ready for payment',ref:'—',date:'5 Nov 2026',note:'Batch 1 has been paid and shipped. Batch 2 is ready but payment is outstanding.'},
 {name:'Nur Syafiqah',pid:'PT00110',code:'BDL-CA-260110',group:'production',status:'Production · Mixed batches',cls:'ongoing',detail:'Batch 1 shipped · Batch 2 ongoing',batch:'Batch 1 shipped · Batch 2 in production',ref:'—',date:'4 Nov 2026',note:'Different batches can have different statuses. This case remains under Production until treatment shipment begins.'},
 {name:'Kumar Raj',pid:'PT00111',code:'BDL-CA-260111',group:'production',status:'Pending Payment',cls:'payment',detail:'Batch 1 shipped · Batch 2 payment pending',batch:'Batch 1 shipped · Batch 2 ready for payment',ref:'—',date:'3 Nov 2026',note:'Batch 1 already shipped. Batch 2 payment is still pending; the case remains under Production.'},
 {name:'Ahmad Bin Ali',pid:'PT00123',code:'BDL-CA-260108',group:'treatment',status:'On Treatment',cls:'treatment',detail:'On Treatment · No refinement',batch:'Batch 1 & 2 shipped',ref:'No refinement',date:'2 Nov 2026',note:'Treatment is ongoing. No refinement request has been recorded.'},
 {name:'Nur Aisyah binti Azman',pid:'PT00124',code:'BDL-CA-260112',group:'treatment',status:'On Treatment',cls:'treatment',detail:'On Treatment · Refinement available',batch:'All current batches shipped',ref:'Available · Not submitted',date:'2 Nov 2026',note:'Treatment is ongoing. A refinement can be submitted; previous case records are available.'},
 {name:'Amirul Hakim',pid:'PT00125',code:'BDL-CA-260113',group:'treatment',status:'On Treatment',cls:'treatment',detail:'On Treatment · Refinement submitted',batch:'All current batches shipped',ref:'Submitted · Under lab review',date:'1 Nov 2026',note:'Refinement request has been submitted and is awaiting lab review.'},
 {name:'Chloe Tan',pid:'PT00126',code:'BDL-CA-260114',group:'treatment',status:'On Treatment',cls:'treatment',detail:'On Treatment · Refinement completed',batch:'All current batches shipped',ref:'Completed · 1 previous refinement',date:'31 Oct 2026',note:'One refinement cycle has been completed. The previous refinement record can be opened from this case.'}
];
function openAlignerCasesDashboard(){hideMainViews();document.getElementById('alignerCasesDashboard').classList.remove('hidden');document.getElementById('alignerCasesDashboard').classList.add('active');document.getElementById('alignerParent').classList.add('active');document.getElementById('pageDirectory').innerHTML='<b>CASES / CLEAR ALIGNER</b>';document.getElementById('navDashboard').classList.remove('active');document.getElementById('navCases').classList.add('active');renderAlignerCaseList();}
function caPill(value,type){if(!value||value==='—')return '<span class="ca-status-pill empty">—</span>';const cls=type==='tx'?(value==='Submitted'?'submitted':value==='Approved'?'approved':'paid'):(value==='Producing'?'production':value==='Pending Payment'||value==='Unpaid'?'approved':'dispatched');return `<span class="ca-status-pill ${cls}">${value}</span>`;}
function caSetCount(c){const m={'PT00101':[24,30],'PT00102':[20,24],'PT00103':[28,30],'PT00104':[24,24],'PT00105':[18,20],'PT00106':[24,30],'PT00107':[30,30],'PT00108':[24,28],'PT00109':[20,24],'PT00110':[28,30],'PT00111':[24,24],'PT00123':[24,30],'PT00124':[22,26],'PT00125':[26,30],'PT00126':[24,28]};const v=m[c.pid]||[0,0];return `<div class="ca-set-count"><div><b>U</b><span>${v[0]}</span></div><div><b>L</b><span>${v[1]}</span></div></div>`;}
function caStatusFor(c){const map={
'PT00101':{d1:'Incomplete Submission',l1:'Pending Acceptance',d2:'—',l2:'—',d3:'—',l3:'—',b1:'—',b2:'—',b3:'—'},
'PT00102':{d1:'Submitted',l1:'Accepted',d2:'—',l2:'—',d3:'—',l3:'—',b1:'—',b2:'—',b3:'—'},
'PT00103':{d1:'Submitted',l1:'Accepted',d2:'Request Patient Approval',l2:'Under Planning',d3:'—',l3:'—',b1:'—',b2:'—',b3:'—'},
'PT00104':{d1:'Submitted',l1:'Accepted',d2:'Patient Approved',l2:'Plan Sent',d3:'Paying Invoice',l3:'Verify Payment',b1:'—',b2:'—',b3:'—'},
'PT00105':{d1:'Submitted',l1:'Accepted',d2:'Patient Approved',l2:'Plan Sent',d3:'Invoice Paid',l3:'Payment Verified',b1:'—',b2:'—',b3:'—'},
'PT00106':{d1:'Submitted',l1:'Accepted',d2:'Patient Approved',l2:'Plan Sent',d3:'Invoice Paid',l3:'Payment Verified',b1:'Producing',b2:'—',b3:'—'},
'PT00107':{d1:'Submitted',l1:'Accepted',d2:'Patient Approved',l2:'Plan Sent',d3:'Invoice Paid',l3:'Payment Verified',b1:'Dispatching',b2:'Producing',b3:'—'},
'PT00108':{d1:'Submitted',l1:'Accepted',d2:'Patient Approved',l2:'Plan Sent',d3:'Invoice Paid',l3:'Payment Verified',b1:'Pending Payment',b2:'—',b3:'—'},
'PT00109':{d1:'Submitted',l1:'Accepted',d2:'Patient Approved',l2:'Plan Sent',d3:'Invoice Paid',l3:'Payment Verified',b1:'Dispatching',b2:'Pending Payment',b3:'—'},
'PT00110':{d1:'Submitted',l1:'Accepted',d2:'Patient Approved',l2:'Plan Sent',d3:'Invoice Paid',l3:'Payment Verified',b1:'Dispatching',b2:'Producing',b3:'—'},
'PT00111':{d1:'Submitted',l1:'Accepted',d2:'Patient Approved',l2:'Plan Sent',d3:'Invoice Paid',l3:'Payment Verified',b1:'Dispatching',b2:'Pending Payment',b3:'—'},
'PT00123':{d1:'Submitted',l1:'Accepted',d2:'Patient Approved',l2:'Plan Sent',d3:'Invoice Paid',l3:'Payment Verified',b1:'Dispatching',b2:'Dispatching',b3:'—'},
'PT00124':{d1:'Submitted',l1:'Accepted',d2:'Patient Approved',l2:'Plan Sent',d3:'Invoice Paid',l3:'Payment Verified',b1:'Dispatching',b2:'Dispatching',b3:'—'},
'PT00125':{d1:'Submitted',l1:'Accepted',d2:'Patient Approved',l2:'Plan Sent',d3:'Invoice Paid',l3:'Payment Verified',b1:'Dispatching',b2:'Dispatching',b3:'—'},
'PT00126':{d1:'Submitted',l1:'Accepted',d2:'Patient Approved',l2:'Plan Sent',d3:'Invoice Paid',l3:'Payment Verified',b1:'Dispatching',b2:'Dispatching',b3:'—'}};
const v=map[c.pid]||{};for(let i=1;i<=7;i++)if(!('b'+i in v))v['b'+i]='—';return v;}
function caTxStatusCell(value,side,pid,step){if(!value||value==='—')return '<span class="ca-status-pill empty">—</span>';const firstOption=['Incomplete Submission','Pending Acceptance','Request Patient Approval','Under Planning','Paying Invoice','Verify Payment'];const cls=firstOption.includes(value)?'submitted':'complete';const labels={'Incomplete Submission':'Draft','Pending Acceptance':'Pending','Request Patient Approval':'Patient Approval','Patient Approved':'Approved','Under Planning':'Planning','Paying Invoice':'Pay Invoice','Invoice Paid':'Invoice Paid','Verify Payment':'Verify Pymt','Payment Verified':'Pymt Verified'};const display=labels[value]||value;const clickable=(side==='dr'&&value==='Paying Invoice');if(clickable)return `<button class="ca-status-pill ${cls} action" onclick="event.stopPropagation();openTxInvoice('${pid}')" title="Open planning fee invoice">${display} ↗</button>`;return `<span class="ca-status-pill ${cls}">${display}</span>`;}
function caTxFlow(value){return caPill(value,'tx');}
function caBatchCell(value,pid,batch){if(!value||value==='—')return '<span class="ca-status-pill empty">—</span>';const clickable=value==='Pending Payment'||value==='Dispatching'||value==='Unpaid'||value==='Dispatch';const tag=clickable?'button':'span';const action=clickable?`onclick="event.stopPropagation();openCaBatchAction('${pid}',${batch},'${value}')" title="${value==='Pending Payment'||value==='Unpaid'?'Update batch payment':'View shipment details'}"`:'';const raw=value==='Unpaid'?'Pending Payment':value==='Dispatch'?'Dispatching':value;const display=raw==='Producing'?'Produc.':raw==='Pending Payment'?'Unpaid':raw==='Dispatching'?'Shipped':raw;const cls=(raw==='Producing'?'production':raw==='Pending Payment'?'approved':'paid');return `<${tag} class="ca-status-pill ${cls} ${clickable?'batch-action-step':''}" ${action}>${display}</${tag}>`;}
function caStepCell(dr,lab,pid,step){
 const drText=(!dr||dr==='—')?'—':dr;
 const labText=(!lab||lab==='—')?'—':lab;
 return `<div class="ca-step-stack"><div class="ca-step-line"><span class="ca-step-who">DR</span>${caTxStatusCell(drText,'dr',pid,step)}</div><div class="ca-step-line"><span class="ca-step-who">LAB</span>${caTxStatusCell(labText,'lab',pid,step)}</div></div>`;
}
function caProductionStack(st,pid){
 return `<div class="ca-production-stack">${Array.from({length:7},(_,i)=>{const v=st['b'+(i+1)];if(!v||v==='—')return '';return `<div class="ca-batch-line"><span class="ca-batch-label">B${i+1}</span>${caBatchCell(v,pid,i+1)}</div>`;}).join('')||'<span class="ca-status-pill empty">Not started</span>'}</div>`;
}
function renderAlignerCaseList(){
 const q=(document.getElementById('caCaseSearch')?.value||'').toLowerCase();
 const f=document.getElementById('caStatusFilter')?.value||'all';
 const rows=alignerDemoCases.filter(c=>(f==='all'||c.group===f)&&[c.name,c.pid,c.code,c.status,c.detail,c.batch,c.ref].join(' ').toLowerCase().includes(q));
 document.getElementById('caListCount').textContent=rows.length+' of '+alignerDemoCases.length+' cases';
 document.getElementById('caCaseRows').innerHTML=rows.map(c=>{
  const st=caStatusFor(c);
  return `<tr onclick="showAlignerCaseDetail('${c.pid}')">
   <td class="ca-patient" data-label="Patient"><button type="button" class="ca-patient-name" onclick="event.stopPropagation();showAlignerCaseDetail('${c.pid}')">${c.name}</button><small>${c.pid}</small><small class="ca-case-code">${c.code}</small></td>
   <td data-label="Case Submission">${caStepCell(st.d1,st.l1,c.pid,1)}</td>
   <td data-label="Tx Plan">${caStepCell(st.d2,st.l2,c.pid,2)}</td>
   <td data-label="Payment">${caStepCell(st.d3,st.l3,c.pid,3)}</td>
   <td data-label="No. of Sets">${caSetCount(c)}</td>
   <td data-label="Production">${caProductionStack(st,c.pid)}</td>
  </tr>`;
 }).join('')||'<tr><td colspan="6" style="text-align:center;padding:28px;color:#7b8798">No matching cases found.</td></tr>';
}
function openTxInvoice(pid){const c=alignerDemoCases.find(x=>x.pid===pid);if(!c)return;const modal=document.getElementById('caActionModal');document.getElementById('caActionEyebrow').textContent='CASES / CLEAR ALIGNER / TX PLAN INVOICE';document.getElementById('caActionTitle').textContent='Treatment Plan Invoice';document.getElementById('caActionSubtitle').textContent=`${c.name} · ${c.pid} · ${c.code}`;document.getElementById('caActionBody').innerHTML=`<div class="ca-action-meta"><div><small>Invoice</small><b>Planning Fee</b></div><div><small>Amount due</small><b>RM300.00</b></div></div><div class="notice">After making payment, please send your payment proof to BDL via WhatsApp.</div><label class="tx-payment-confirm"><input type="checkbox" id="txPaymentConfirm" onchange="document.getElementById('txPaymentConfirmBtn').disabled=!this.checked"><span>I have paid the invoice and sent the payment proof to BDL via WhatsApp.</span></label><div class="actions"><button class="btn" onclick="closeCaActionModal()">Cancel</button><button class="btn primary" id="txPaymentConfirmBtn" disabled onclick="submitTxInvoicePayment('${pid}')">Confirm Payment</button></div>`;modal.classList.add('open');}
function submitTxInvoicePayment(pid){const c=alignerDemoCases.find(x=>x.pid===pid);if(!c||!document.getElementById('txPaymentConfirm')?.checked)return;c.d3='Invoice Paid';c.l3='Verify Payment';alert('Payment declaration submitted. BDL staff will verify the payment manually.');closeCaActionModal();renderAlignerCaseList();}
function openCaBatchAction(pid,batch,status){const c=alignerDemoCases.find(x=>x.pid===pid);if(!c)return;const modal=document.getElementById('caActionModal');document.getElementById('caActionEyebrow').textContent=`CASES / CLEAR ALIGNER / BATCH ${batch}`;document.getElementById('caActionTitle').textContent=(status==='Unpaid'||status==='Pending Payment')?'Update Batch Payment':'Shipment Details';document.getElementById('caActionSubtitle').textContent=`${c.name} · ${c.pid} · ${c.code}`;const body=document.getElementById('caActionBody');if((status==='Unpaid'||status==='Pending Payment')){body.innerHTML=`<div class="ca-action-meta"><div><small>Batch</small><b>Batch ${batch}</b></div><div><small>Payment status</small><b>Unpaid</b></div><div><small>Amount due</small><b>${batch===1?'RM1,400':'RM1,000'}</b></div><div><small>Courier</small><b>BTR · Paid by receiver</b></div></div><div class="notice">After making payment, please send the payment proof to BDL via WhatsApp.</div><label class="tx-payment-confirm"><input type="checkbox" id="caBatchPaymentConfirm" onchange="document.getElementById('caBatchPaymentConfirmBtn').disabled=!this.checked"><span>I have paid this batch invoice and sent the payment proof to BDL via WhatsApp.</span></label><div class="actions"><button class="btn" onclick="closeCaActionModal()">Cancel</button><button class="btn primary" id="caBatchPaymentConfirmBtn" disabled onclick="submitCaPaymentUpdate('${pid}',${batch})">Confirm Payment</button></div>`;}else{body.innerHTML=`<div class="ca-action-meta"><div><small>Batch</small><b>Batch ${batch}</b></div><div><small>Shipment status</small><b>Dispatch</b></div><div><small>Courier</small><b>BTR · Born to Receiver</b></div><div><small>Payment</small><b>Verified by BDL</b></div></div><section class="card"><h3>Shipment Information</h3><p class="muted">This batch has been dispatched. Tracking details will appear here once recorded by the lab.</p><div class="field"><label>Courier</label><input value="BTR (Born to Receiver)" readonly></div><div class="field"><label>Tracking number</label><input value="Awaiting lab update" readonly></div><div class="field"><label>Dispatch date</label><input value="To be updated by BDL" readonly></div></section><div class="actions"><button class="btn primary" onclick="closeCaActionModal()">Close Details</button></div>`;}modal.classList.add('open');}
function submitCaPaymentUpdate(pid,batch){if(!document.getElementById('caBatchPaymentConfirm')?.checked)return;alert(`Demo only: payment declaration for Batch ${batch} submitted. BDL staff will verify the payment manually; batch remains Unpaid until verified.`);closeCaActionModal();}
function closeCaActionModal(){document.getElementById('caActionModal')?.classList.remove('open');}
function closeAlignerCaseDetail(){
 const panel=document.getElementById('caCaseDetail');
 if(!panel)return;
 panel.classList.remove('open');
 const list=document.getElementById('caCaseRows');
 if(list) list.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function showAlignerCaseDetail(pid){
 const c=alignerDemoCases.find(x=>x.pid===pid);if(!c)return;
 document.getElementById('caDetailName').textContent=c.name;
 document.getElementById('caDetailMeta').textContent=c.pid+' · '+c.code;
 const st=caStatusFor(c), date=c.date||'Date not recorded';
 const done=v=>!!v&&v!=='—'&&!/pending|planning|producing|paying|verify|incomplete|not started/i.test(v);
 const current=v=>!!v&&v!=='—'&&!done(v);
 const ev=(label,status,when)=>({label,status:status??'',when:when||'Awaiting update',cls:done(status)?'done':current(status)?'current':''});
 const view=(name,items)=>`<div class="ca-step-view"><h4>${name}</h4>${items.map(e=>`<div class="ca-step-event ${e.cls}"><i class="ca-step-mark"></i><div><strong>${e.label}</strong><small>${e.when}</small></div></div>`).join('')}</div>`;
 const row=(n,title,hint,dr,lab)=>`<div class="ca-step-row"><div class="ca-step-trigger"><span class="ca-step-no">${n}</span><span class="ca-step-label">${title}</span><span class="ca-step-hint">${hint}</span></div><div class="ca-step-dropdown"><div class="ca-step-views">${view('By Dr',dr)}${view('By Lab',lab)}</div></div></div>`;
 const planRequested=st.d2!=='—',planSent=st.l2==='Plan Sent',approved=st.d2==='Patient Approved';
 const invoicePaid=st.d3==='Invoice Paid',verified=st.l3==='Payment Verified';
 const planDate=planRequested?date:'';
 const batches=[st.b1,st.b2,st.b3,st.b4,st.b5,st.b6,st.b7];
 const progressMap={
  'PT00106':[65], 'PT00107':[100,35], 'PT00108':[100], 'PT00109':[100,100],
  'PT00110':[100,55], 'PT00111':[100,100], 'PT00123':[100,100],
  'PT00124':[100,100], 'PT00125':[100,100], 'PT00126':[100,100]
 };
 const progress=progressMap[pid]||[];
 const batchRows=batches.map((status,i)=>{
  if(!status||status==='—')return '';
  const pct=progress[i]??(status==='Producing'?65:100);
  const isPaid=status==='Dispatching';
  const isShipped=status==='Dispatching';
  const canPay=pct>=100&&!isPaid;
  const canShip=isPaid;
  const payLabel=isPaid?'Paid':canPay?'Pay':'Unpaid';
  const shipLabel=isShipped?'Shipped':'Shipped';
  const payAction=canPay?`onclick="openCaBatchAction('${pid}',${i+1},'Pending Payment')"`:'';
  const shipAction=canShip?`onclick="openCaBatchAction('${pid}',${i+1},'Dispatching')"`:'';
  return `<div class="ca-batch-progress-row"><span class="ca-batch-progress-name">Batch ${i+1}</span><div class="ca-progress-track"><div class="ca-progress-fill" style="width:${pct}%"></div></div><span class="ca-progress-value">${pct}%</span><button class="ca-batch-state ${isPaid?'done':canPay?'ready':''}" ${canPay?'':'disabled'} ${payAction}>${payLabel}</button><button class="ca-batch-state ${isShipped?'done':canShip?'ready':''}" ${canShip?'':'disabled'} ${shipAction}>${shipLabel}</button></div>`;
 }).join('');
 const production=`<div class="ca-step-row"><div class="ca-step-trigger"><span class="ca-step-no">04</span><span class="ca-step-label">Production & Shipment</span><span class="ca-step-hint">Batch progress</span></div><div class="ca-step-dropdown"><div class="ca-batch-progress-list">${batchRows||'<div class="muted" style="font-size:11px;padding:8px">Production has not started.</div>'}</div></div></div>`;
 document.getElementById('caDetailGrid').innerHTML='<div class="ca-step-list">'+
 row('01','Case Submission','2 events',[ev('Case submitted','',date)],[ev('Case accepted',st.l1,st.l1==='Accepted'?date:'')])+
 row('02','Treatment Plan','4 events',[ev('Treatment plan submitted',planRequested?'Submitted':'—',planDate),ev('Patient approval',st.d2,approved?date:'')],[ev('Planning started',st.l2,st.l2==='Under Planning'?date:''),ev('Plan sent to doctor',st.l2,planSent?date:'')])+
 row('03','Payment','3 events',[ev('Invoice received',st.d3,st.d3!=='—'?date:''),ev('Payment declared',st.d3,invoicePaid?date:'')],[ev('Payment verification',st.l3,verified?date:'')])+
 production+'</div>';
 document.getElementById('caDetailNote').textContent=(c.note||'')+' Dates shown are sample dates for layout discussion.';
 const panel=document.getElementById('caCaseDetail');panel.classList.add('open');
 panel.scrollIntoView({behavior:'smooth',block:'start'});
}

// Refinement search and selection demo data (live filtering by patient name or ID).
const refDemoPatients=[
 {id:'900101065432',name:'NUR AISYAH BINTI AZMAN',case:'BDL-CA-260812',upper:20,lower:20},
 {id:'880512065421',name:'AHMAD BIN ALI',case:'BDL-CA-260808',upper:24,lower:0},
 {id:'950223065432',name:'SITI NUR AINA',case:'BDL-CA-260805',upper:0,lower:18},
 {id:'920714065678',name:'DANIEL LIM',case:'BDL-CA-260802',upper:20,lower:20},
 {id:'900305065432',name:'NUR IZZATI',case:'BDL-CA-260803',upper:28,lower:30}
];
refDemo=refDemoPatients[0];
function refSearchPatient(){
 const q=$('refPatientId').value.trim().toLowerCase(),box=$('refSearchResultList');
 $('refSearchError').classList.add('hidden');$('refSearchResults').classList.toggle('hidden',!q);
 $('refForm').classList.add('hidden');$('refReview').classList.add('hidden');$('refSuccess').classList.add('hidden');refSelected=false;
 if(!q){$('refSearchResults').classList.add('hidden');if(box)box.innerHTML='';return}
 const matches=refDemoPatients.filter(p=>p.name.toLowerCase().includes(q)||p.id.includes(q)||p.case.toLowerCase().includes(q));
 if(!matches.length){$('refSearchResults').classList.add('hidden');$('refSearchError').textContent='No matching Clear Aligner patient found.';$('refSearchError').classList.remove('hidden');return}
 box.innerHTML=matches.map((p,i)=>`<div class="ref-search-hit" role="button" tabindex="0" onclick="refSelectPatientByIndex(${refDemoPatients.indexOf(p)})"><div><b>${p.name}</b><br><small>Patient ID: ${p.id} · ${p.case}</small></div><span class="pill ready">Select →</span></div>`).join('');
}
function refSelectPatientByIndex(i){refDemo=refDemoPatients[i];refSelectPatient();}
function refSelectPatient(){
 refSelected=true;$('refForm').classList.remove('hidden');$('refPatientName').textContent=refDemo.name;$('refPatientIdDisplay').textContent=refDemo.id;$('refCaseCode').textContent=refDemo.case;
 $('refJawInvolved').textContent=[refDemo.upper?'Upper '+refDemo.upper+' sets':null,refDemo.lower?'Lower '+refDemo.lower+' sets':null].filter(Boolean).join(' · ');
 $('refUpperCheck').checked=!!refDemo.upper;$('refLowerCheck').checked=!!refDemo.lower;
 $('refUpperCheck').disabled=!refDemo.upper;$('refLowerCheck').disabled=!refDemo.lower;
 $('refUpperChoice').classList.toggle('off',!refDemo.upper);$('refLowerChoice').classList.toggle('off',!refDemo.lower);
 refFillSets('refUpperSet',refDemo.upper);refFillSets('refLowerSet',refDemo.lower);refArchChange();
 $('refReview').classList.add('hidden');$('refSuccess').classList.add('hidden');
}
function refArchChange(){
 const u=$('refUpperCheck').checked&&!!refDemo.upper,l=$('refLowerCheck').checked&&!!refDemo.lower;
 $('refUpperPanel').classList.toggle('off',!u);$('refLowerPanel').classList.toggle('off',!l);
 $('refUpperSet').disabled=!u;$('refLowerSet').disabled=!l;
 $('refUpperNote').classList.toggle('hidden',!u);$('refLowerNote').classList.toggle('hidden',!l);
}
function refOpenReview(){
 if(!refSelected)return;
 const useU=$('refUpperCheck').checked&&!!refDemo.upper,useL=$('refLowerCheck').checked&&!!refDemo.lower;
 if(!useU&&!useL){alert('Please select at least one affected arch.');return}
 const upper=useU?$('refUpperSet').value:'',lower=useL?$('refLowerSet').value:'';
 if(useU&&!upper||useL&&!lower){alert('Please select the last set currently being worn for each affected arch.');return}
 if(!$('refReason').value){alert('Please select a reason for refinement.');return}
 const method=document.querySelector('input[name="refMethod"]:checked').value;
 $('refRevPatient').textContent=refDemo.name;$('refRevId').textContent=refDemo.id;$('refRevCase').textContent=refDemo.case;
 $('refRevJaws').textContent=[useU?'Upper '+refDemo.upper+' sets':null,useL?'Lower '+refDemo.lower+' sets':null].filter(Boolean).join(' · ');
 $('refRevUpper').textContent=useU?'Set '+upper+' / '+refDemo.upper:'Not selected / not applicable';
 $('refRevLower').textContent=useL?'Set '+lower+' / '+refDemo.lower:'Not selected / not applicable';
 $('refRevMethod').textContent=method;$('refRevCourier').textContent=method==='Silicone Impression'?($('refCourier').value||'Not provided'):'Not applicable';
 $('refRevTracking').textContent=method==='Silicone Impression'?($('refTracking').value||'Not provided'):'Not applicable';
 $('refRevReason').textContent=$('refReason').value;$('refRevNotes').textContent=$('refNotes').value||'—';
 $('refRevPhotos').textContent=$('refPhotoConsent').checked?'Will send via WhatsApp':'Not applicable';
 $('refForm').classList.add('hidden');$('refReview').classList.remove('hidden');
}


// V29: Clear Aligner entry routing and inline case submission.
function showRefinement(){
  hideMainViews();
  document.getElementById('refinementView').classList.remove('hidden');
  document.getElementById('navDashboard').classList.remove('active');
  document.getElementById('navCases').classList.add('active');
  document.getElementById('navAligner')?.classList.add('active');
  document.getElementById('navAlignerRefinement')?.classList.add('active');
  document.getElementById('navAlignerNew')?.classList.remove('active');
  document.getElementById('pageDirectory').innerHTML='<b>CASES / CLEAR ALIGNER / REFINEMENT</b>';
  $('refPatientId').value='';
  $('refSearchError').classList.add('hidden');
  $('refSearchResults').classList.add('hidden');
  $('refSearchResultList').innerHTML='';
  $('refForm').classList.add('hidden');
  $('refReview').classList.add('hidden');
  $('refSuccess').classList.add('hidden');
}
function launchRefinement(){showRefinement();}

(function mountClearAlignerSubmission(){
  const selection=document.getElementById('selection');
  const mount=document.getElementById('caSubmissionMount');
  if(!selection||!mount)return;
  const submissionField=selection.querySelector('.field');
  const courier=document.getElementById('courierDetails');
  if(submissionField)mount.appendChild(submissionField);
  if(courier)mount.appendChild(courier);
  const catField=document.getElementById('cat')?.closest('.field');
  const subtype=document.getElementById('subservice');
  if(catField)catField.remove();
  if(subtype)subtype.remove();
  const actions=selection.querySelector('.actions');
  if(actions)actions.remove();
  selection.classList.add('hidden');
  document.getElementById('alignerNewCaseFields')?.classList.remove('hidden');
})();
const originalNextSelection=nextSelection;
nextSelection=function(){
  if(!$('pid').value.trim()||!$('pname').value.trim()){
    alert('Enter Patient ID and Patient Full Name first.');
    return;
  }
  if(window.pendingService==='Clear Aligner'){
    category='Clear Aligner';
    aligner='';
    showStep('alignerPlanning',2);
    document.querySelector('#newCaseView h1').textContent='Clear Aligner · Treatment Plan';
    document.querySelector('#newCaseView .muted').textContent='Patient details → case submission → aligner treatment form.';
    $('s1').className='step done';$('s2').className='step active';$('s4').className='step';
    document.getElementById('caSubmissionInline').classList.remove('hidden');
    document.getElementById('alignerNewCaseFields').classList.remove('hidden');
    return;
  }
  return originalNextSelection();
};
function submissionMethodChange(){
  let chosen=document.querySelector('input[name="submissionMethod"]:checked');
  let method=chosen?chosen.value:'';
  $('courierDetails').classList.toggle('hidden',method!=='Stone Model (through courier)');
  if(window.pendingService==='Clear Aligner'){
    document.getElementById('alignerNewCaseFields').classList.toggle('hidden',!method);
    return;
  }
  updateSelectionContinue();
}


// V30 FIX: Refinement was nested inside the hidden Treatment Plan panel.
// Detach it into the main content area so it can render independently.
(function detachRefinementView(){
  const view = document.getElementById('refinementView');
  const content = document.querySelector('.content');
  const newCase = document.getElementById('newCaseView');
  if (view && content && view.parentElement !== content) {
    if (newCase && newCase.parentElement === content) {
      content.insertBefore(view, newCase.nextSibling);
    } else {
      content.appendChild(view);
    }
  }
  if (view) view.classList.add('hidden');
})();

function showRefinement(){
  hideMainViews();
  document.getElementById('dashboardView')?.classList.add('hidden');
  document.getElementById('newCaseView')?.classList.add('hidden');
  const view = document.getElementById('refinementView');
  if (view) view.classList.remove('hidden');

  document.getElementById('navDashboard')?.classList.remove('active');
  document.getElementById('navCases')?.classList.add('active');
  document.getElementById('navAligner')?.classList.add('active');
  document.getElementById('navAlignerRefinement')?.classList.add('active');
  document.getElementById('navAlignerNew')?.classList.remove('active');

  const directory = document.getElementById('pageDirectory');
  if (directory) directory.innerHTML = '<b>CASES / CLEAR ALIGNER / REFINEMENT</b>';

  const search = document.getElementById('refPatientId');
  if (search) search.value = '';
  document.getElementById('refSearchError')?.classList.add('hidden');
  document.getElementById('refSearchResults')?.classList.add('hidden');
  document.getElementById('refSearchResultList').innerHTML = '';
  document.getElementById('refForm')?.classList.add('hidden');
  document.getElementById('refReview')?.classList.add('hidden');
  document.getElementById('refSuccess')?.classList.add('hidden');
  refSelected = false;
}
function launchRefinement(){ showRefinement(); }
