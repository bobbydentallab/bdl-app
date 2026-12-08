const $=id=>document.getElementById(id);let category='',aligner='',linked='',teeth=new Set();
const fixedArch={upper:{service:'Design',shadeGuide:'VITA Classical A1–D4',shade:'',material:''},lower:{service:'Design',shadeGuide:'VITA Classical A1–D4',shade:'',material:''}};
function showStep(id,n){['patient','selection','fixed','alignerPlanning','generic','review','removableModule'].forEach(x=>$(x).classList.add('hidden'));$('dashboardView').classList.add('hidden');$('refinementView')?.classList.add('hidden');$('newCaseView').classList.remove('hidden');$(id).classList.remove('hidden');const stage=n===1?1:(n===4?3:2);['s1','s2','s4'].forEach((x,i)=>$(x).className='step '+(i+1<stage?'done':i+1===stage?'active':''));setNav('cases')}
function setNav(which){$('navDashboard').classList.toggle('active',which==='dashboard');$('navCases').classList.toggle('active',which==='cases')}
function showDashboard(){ $('alignerParent')?.classList.remove('active');$('newCaseView').classList.add('hidden');$('refinementView')?.classList.add('hidden');$('dashboardView').classList.remove('hidden');setNav('dashboard'); }
function startNewCase(){ $('alignerParent')?.classList.remove('active');$('dashboardView').classList.add('hidden');$('refinementView')?.classList.add('hidden');$('newCaseView').classList.remove('hidden');showStep('patient',1);setNav('cases');$('navAligner')?.classList.add('active');$('navAlignerNew')?.classList.add('active');$('navAlignerRefinement')?.classList.remove('active'); }
function demoNav(name){alert(name+' page will be added in a later mockup.');}
function nextSelection(){if(!$('pid').value.trim()||!$('pname').value.trim()){alert('Enter Patient ID and Patient Full Name first.');return}showStep('selection',2)}
function hasSubmissionMethod(){return !!document.querySelector('input[name="submissionMethod"]:checked')}
function submissionMethodChange(){let chosen=document.querySelector('input[name="submissionMethod"]:checked');let method=chosen?chosen.value:'';$('courierDetails').classList.toggle('hidden',method!=='Stone Model (through courier)');updateSelectionContinue();}
function updateSelectionContinue(){
  const methodSelected = document.querySelector('input[name="submissionMethod"]:checked')?.value || '';
  const selectedCategory = $('cat')?.value || '';
  const subType = $('subType')?.value || '';
  const supported = ['Fixed Prosthodontic','Removable Prosthodontic','Clear Aligner'].includes(selectedCategory);
  const needsSubtype = ['Retainer','Others'].includes(selectedCategory);
  const ready = !!methodSelected && !!selectedCategory && (supported || (needsSubtype && !!subType));
  $('continue').disabled = !ready;
  $('continue').setAttribute('aria-disabled', String(!ready));
  return ready;
}
function openFormFromSelection(){
  // Always read the live controls at click time; do not rely on a stale cached value.
  category = $('cat')?.value || '';
  aligner = '';
  updateSelectionContinue();
  if (!updateSelectionContinue()) return;
  openForm();
}
function categoryChange(){category=$('cat').value;$('subservice').classList.toggle('hidden',!['Retainer','Others'].includes(category));$('lookup').classList.add('hidden');$('planResult').innerHTML='';linked='';aligner='';if(['Retainer','Others'].includes(category)){let a=category==='Retainer'?['Essix Retainer','Hawley Retainer','Other Retainer']:['Night Guard','Special Tray','Bite Rim','Miscellaneous'];$('subType').innerHTML='<option value="">Choose service</option>'+a.map(x=>`<option>${x}</option>`).join('');$('subLabel').textContent='Select Service Type';}else{$('subType').innerHTML='<option value="">Choose service</option>';}$('subType').value='';updateSelectionContinue()}
function checkContinue(){updateSelectionContinue()}
function alignerChange(){aligner=$('alignerType').value;$('lookup').classList.toggle('hidden',aligner!=='Aligner Production');linked='';$('planResult').innerHTML='';updateSelectionContinue()}
function searchPlan(){let q=$('searchPlan').value.trim().toLowerCase();let demo=[['BDL-2026-0108','PT00123','Ahmad Bin Ali','Planning Completed'],['BDL-2026-0096','PT00076','Aisyah Binti Omar','Planning Submitted']];let found=demo.filter(x=>x[0].toLowerCase()===q||x[1].toLowerCase()===q);$('planResult').innerHTML=found.length?found.map(x=>`<div class="result"><div><b>${x[0]}</b><br>${x[2]} · ${x[1]}<br><small>${x[3]}</small></div><button class="btn primary" onclick="choosePlan('${x[0]}')">Select</button></div>`).join(''):'<div class="notice">No matching Aligner Planning case. Try BDL-2026-0108 or PT00123.</div>'}
function choosePlan(x){linked=x;$('planResult').innerHTML=`<div class="result"><b>Linked Planning Case: ${x}</b><b style="color:#286a49">Selected ✓</b></div>`;updateSelectionContinue()}
document.addEventListener('DOMContentLoaded',()=>{
  const sync = () => updateSelectionContinue();
  document.querySelectorAll('input[name="submissionMethod"]').forEach(el=>{
    el.addEventListener('input', sync);
    el.addEventListener('change', sync);
    el.addEventListener('click', sync);
  });
  $('cat').addEventListener('input', sync);
  $('cat').addEventListener('change', sync);
  $('subType').addEventListener('input', sync);
  $('subType').addEventListener('change', sync);
  sync();
});
function openForm(){if(!hasSubmissionMethod()){alert('Please select how you are submitting this case first.');return}if(!category){alert('Please select a case category first.');return}if(category==='Fixed Prosthodontic'){showStep('fixed',3);return}if(category==='Removable Prosthodontic'){showStep('removableModule',3);return}if(category==='Clear Aligner'){initAlignerForm();showStep('alignerPlanning',3);return}let sub=$('subType').value;$('genericTitle').textContent=category+(sub?' · '+sub:'')+(aligner?' · '+aligner:'');$('genericNote').textContent=aligner==='Aligner Production'?'Linked to Aligner Planning case '+linked+'.':'Starter form placeholder — this service-specific form will be refined separately.';showStep('generic',3)}

const alignerUpper=[17,16,15,14,13,12,11,21,22,23,24,25,26,27],alignerLower=[47,46,45,44,43,42,41,31,32,33,34,35,36,37];
const alignerConditions=['No Movement','No Attachment','Planned Extraction','Existing Fixed Prosthesis'];
let alignerCaseType='New Case',alignerIPR='',alignerRegistered={upper:{},lower:{}},alignerActiveTooth=null;
const alignerCopySource={upper:null,lower:null};
const alignerObjectives=['Alignment / Crowding','Spacing','Overjet Correction','Overbite / Deep Bite Correction','Open Bite Correction','Crossbite Correction','Midline Correction'];

function setAlignerCaseType(v){alignerCaseType=v;$('alignerNew').classList.toggle('active',v==='New Case');$('alignerRefine').classList.toggle('active',v==='Refinement');$('alignerNewCaseFields').classList.toggle('hidden',v!=='New Case');$('refinementView').classList.toggle('hidden',v!=='Refinement');if(v==='Refinement'){ $('refReview').classList.add('hidden');$('refSuccess').classList.add('hidden');$('refForm').classList.toggle('hidden',!refSelected); }}
function setIPR(v){alignerIPR=v;$('iprYes').classList.toggle('active',v==='Yes');$('iprNo').classList.toggle('active',v==='No')}
function initAlignerForm(){
 $('alignerObjectives').innerHTML=alignerObjectives.map((x,i)=>`<label class="aligner-condition"><input type="checkbox" name="alignerObjective" value="${x}"> ${x}</label>`).join('');
 renderAlignerTeeth();toggleAlignerCaseDetails();
}
function toggleAlignerCaseDetails(){const ok=$('alignerPhotoConsent').checked;$('alignerCaseDetailsFields').disabled=!ok;$('alignerCaseDetailsCard').classList.toggle('aligner-details-locked',!ok);$('alignerCaseDetailsHint').classList.toggle('hidden',ok);}
function updateAlignerJaws(){renderAlignerTeeth();}
const alignerConditionColors=['#f59e0b','#3b82f6','#ef4444','#8b5cf6'];
function renderAlignerTeeth(){[['upper',alignerUpper],['lower',alignerLower]].forEach(([a,nums])=>{let enabled=$(a==='upper'?'jawUpper':'jawLower').checked;let panel=$('aligner'+(a==='upper'?'Upper':'Lower')+'Panel');panel.classList.toggle('off',!enabled);$('aligner'+(a==='upper'?'Upper':'Lower')+'Status').textContent=enabled?Object.keys(alignerRegistered[a]).length+' teeth registered':'Not selected';$('aligner'+(a==='upper'?'Upper':'Lower')+'Teeth').innerHTML=nums.map(n=>{let chosen=alignerRegistered[a][n]||[];let markers=alignerConditions.map((c,i)=>`<i class=\"aligner-marker ${chosen.includes(c)?'on':''}\" style=\"${chosen.includes(c)?'background:'+alignerConditionColors[i]:''}\" title=\"${c}\"></i>`).join('');return `<div class=\"aligner-tooth-wrap\"><button type=\"button\" id=\"aligner-tooth-${a}-${n}\" class=\"aligner-tooth ${chosen.length?'active':''}\" ${enabled?'':'disabled'} onclick=\"editAlignerTooth('${a}',${n},event)\"><svg viewBox=\"0 0 40 48\"><path d=\"M8 5 C3 8 3 17 6 24 C8 29 10 31 11 39 C12 45 16 45 18 38 L20 31 L22 38 C24 45 28 45 29 39 C30 31 32 29 34 24 C37 17 37 8 32 5 C27 1 23 5 20 6 C17 5 13 1 8 5Z\"/></svg><small>${n}</small></button><span class=\"aligner-tooth-markers\">${markers}</span></div>`}).join('');let legend=$('aligner'+(a==='upper'?'Upper':'Lower')+'Legend');if(legend)legend.innerHTML=alignerConditions.map((c,i)=>`<span><i style=\"background:${alignerConditionColors[i]}\"></i>${c}</span>`).join('')})}
function editAlignerTooth(a,n,event){
  if(event&&event.ctrlKey){
    const source=alignerCopySource[a];
    if(source===null||source===n||!(alignerRegistered[a][source]||[]).length){alert('Register a tooth in this arch first, then hold Ctrl and click the tooth you want to copy to.');return}
    alignerRegistered[a][n]=[...(alignerRegistered[a][source]||[])];
    renderAlignerTeeth();
    return;
  }
  alignerActiveTooth={arch:a,tooth:n};
  const selected=alignerRegistered[a][n]||[];
  const pop=$('alignerToothEditor');
  pop.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px"><b>${a==='upper'?'Upper':'Lower'} Tooth ${n} – Registration</b><button class="btn" type="button" onclick="closeAlignerTooth()">Done</button></div>${alignerConditions.map((c,i)=>`<label class="aligner-condition"><input type="checkbox" ${selected.includes(c)?'checked':''} onchange="toggleAlignerCondition('${a}',${n},'${c}',this.checked)"><span><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${alignerConditionColors[i]};margin-right:6px"></i>${c}</span></label>`).join('')}<p class="muted" style="font-size:11px;margin:9px 0 0">More than one registration type can be selected for the same tooth.</p>`;
  pop.classList.add('open');pop.setAttribute('aria-hidden','false');
  if(window.innerWidth>700){const tooth=$('aligner-tooth-'+a+'-'+n);if(tooth){const r=tooth.getBoundingClientRect(),w=290,h=Math.min(pop.scrollHeight||250,window.innerHeight-24);let left=r.right+10;if(left+w>window.innerWidth-12)left=r.left-w-10;if(left<12)left=Math.max(12,Math.min(r.left,window.innerWidth-w-12));let top=Math.max(12,Math.min(r.top-8,window.innerHeight-h-12));pop.style.left=left+'px';pop.style.top=top+'px';}}
}

function toggleAlignerCondition(a,n,c,on){let arr=alignerRegistered[a][n]||[];arr=on?[...new Set([...arr,c])]:arr.filter(x=>x!==c);if(arr.length){alignerRegistered[a][n]=arr;alignerCopySource[a]=n}else{delete alignerRegistered[a][n];if(alignerCopySource[a]===n)alignerCopySource[a]=null}renderAlignerTeeth();editAlignerTooth(a,n)}
function closeAlignerTooth(){const pop=$('alignerToothEditor');pop.classList.remove('open');pop.setAttribute('aria-hidden','true');alignerActiveTooth=null}
function reviewAligner(){let upperOn=$('jawUpper').checked,lowerOn=$('jawLower').checked;if(!upperOn&&!lowerOn){alert('Please select Upper and/or Lower jaw.');return}if(!alignerIPR){alert('Please select IPR Tolerance.');return}if(!$('alignerPhotoConsent').checked){alert('Please acknowledge the photo requirements first.');return}let objectives=[...document.querySelectorAll('input[name="alignerObjective"]:checked')].map(x=>x.value);if(!objectives.length&&!$('alignerOther').value.trim()){alert('Please select at least one Case Detail.');return}let toothLines=[];['upper','lower'].forEach(a=>Object.entries(alignerRegistered[a]).forEach(([n,v])=>toothLines.push(`${a.toUpperCase()} ${n}: ${v.join(' + ')}`)));$('reviewData').innerHTML=`<p><b>Patient:</b> ${$('pname').value} (${ $('pid').value })</p><p><b>Category:</b> Clear Aligner – Planning</p><p><b>Jaw Selection:</b> ${(upperOn?'Upper ':'')+(lowerOn?'Lower':'')}</p><p><b>Tooth Registration:</b> ${toothLines.join('; ')||'None'}</p><p><b>IPR Tolerance:</b> ${alignerIPR}</p><p><b>Case Requirement:</b> Acknowledged – all required photos will be sent through WhatsApp.</p><p><b>Chief Complaint / Treatment Objective:</b> ${[...objectives,$('alignerOther').value.trim()].filter(Boolean).join(', ')||'—'}</p><p><b>Additional Instructions:</b> ${$('alignerInstructions').value||'—'}</p>`;showStep('review',4)}

const upperRows=[[17,16,15,14,13,12,11,21,22,23,24,25,26,27]];
const lowerRows=[[47,46,45,44,43,42,41,31,32,33,34,35,36,37]];
const upper=upperRows.flat(),lower=lowerRows.flat();
const toothTypes=['Crown','Wing','Inlay / Onlay / Overlay','Veneer','Pontic','Mockup','Abutment'];
let toothRestorations={},connectors=new Set(),activeTooth=null,toothNotes={};
const typeColors={'Crown':'#9b75d6','Wing':'#4e91df','Inlay / Onlay / Overlay':'#54aaa2','Veneer':'#e989b6','Pontic':'#efa347','Mockup':'#202124','Abutment':'#777777'};
function buildTeeth(){
  [['upper',upperRows],['lower',lowerRows]].forEach(([id,rows])=>{
    $(id).innerHTML=rows.map(row=>row.map((n,i)=>{
      let pair=i<row.length-1?[n,row[i+1]].sort((a,b)=>a-b).join('-'):'';
      return `<div class="tooth-wrap"><button class="tooth" id="t${n}" onclick="toggleTooth(${n},event)" title="Select tooth ${n}"><svg class="tooth-svg" viewBox="0 0 40 48" aria-hidden="true"><path d="M8 5 C3 8 3 17 6 24 C8 29 10 31 11 39 C12 45 16 45 18 38 L20 31 L22 38 C24 45 28 45 29 39 C30 31 32 29 34 24 C37 17 37 8 32 5 C27 1 23 5 20 6 C17 5 13 1 8 5Z" /></svg><span class="tooth-number">${n}</span></button>${pair?`<button type="button" class="connector-dot" id="c${pair}" onclick="toggleConnector('${pair}')" title="Register connector between teeth ${pair.replace('-', ' and ')}" aria-label="Register connector between teeth ${pair.replace('-', ' and ')}"></button>`:''}</div>`;
    }).join('')).join('');
  });
  $('legend').innerHTML=Object.entries(typeColors).map(([name,color])=>`<span><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${color};margin-right:4px"></i>${name}</span>`).join('')+'<span><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#28a66a;margin-right:4px"></i>Wing / connector marker</span>';
}
function toggleTooth(n,event){
  // Shift + click applies the last registered restoration type across the selected range.
  if(event && event.shiftKey && rangeAnchor!==null && rangeType){
    const order=upper.includes(n)&&upper.includes(rangeAnchor)?upper:lower.includes(n)&&lower.includes(rangeAnchor)?lower:null;
    if(!order){alert('SHIFT selection must start and end on the same arch.');return;}
    const a=order.indexOf(rangeAnchor),b=order.indexOf(n),lo=Math.min(a,b),hi=Math.max(a,b);
    order.slice(lo,hi+1).forEach(toothNo=>{teeth.add(toothNo);toothRestorations[toothNo]=rangeType;});
    rangeAnchor=n;updateToothUI();return;
  }
  if(teeth.has(n)){teeth.delete(n);delete toothRestorations[n];if(rangeAnchor===n){rangeAnchor=null;rangeType=null;}if(activeTooth===n)closeToothPopover();updateToothUI();return;}
  activeTooth=n;showToothPopover(n);
}
function showToothPopover(n){
  activeTooth=n;
  const pop=$('toothPopover');
  pop.innerHTML=`<h4>Tooth ${n} – Prosthetic type</h4><p>Choose the restoration for this tooth, then confirm.</p><select id="popoverType"><option value="">Select prosthetic type</option>${toothTypes.map(t=>`<option ${toothRestorations[n]===t?'selected':''}>${t}</option>`).join('')}</select><div class="popover-actions"><button class="confirm" onclick="confirmTooth(${n})">Register</button><button onclick="closeToothPopover()">Cancel</button></div>`;
  pop.classList.add('open');pop.setAttribute('aria-hidden','false');
  const tooth=$('t'+n),r=tooth.getBoundingClientRect();
  if(window.innerWidth>700){
    const width=260,left=Math.min(Math.max(12,r.left-20),window.innerWidth-width-12);
    const top=Math.min(r.bottom+12,window.innerHeight-190);
    pop.style.left=left+'px';pop.style.top=top+'px';
  }
  updateToothUI();
}
function closeToothPopover(){
  const pop=$('toothPopover');pop.classList.remove('open');pop.setAttribute('aria-hidden','true');activeTooth=null;updateToothUI();
}
function confirmTooth(n){
  const type=$('popoverType').value;
  if(!type){$('popoverType').focus();return}
  toothRestorations[n]=type;teeth.add(n);rangeAnchor=n;rangeType=type;closeToothPopover();updateToothUI();
}
function typeClass(type){return ({'Crown':'tooth-type-crown','Abutment':'tooth-type-abutment','Wing':'tooth-type-wing','Pontic':'tooth-type-pontic','Veneer':'tooth-type-veneer','Inlay / Onlay / Overlay':'tooth-type-inlay','Mockup':'tooth-type-mockup'})[type]||''}
function toggleConnector(pair){
  if(connectors.has(pair)){connectors.delete(pair)}else{connectors.add(pair)}
  const dot=$('c'+pair);
  if(dot){dot.classList.toggle('active',connectors.has(pair));dot.setAttribute('aria-pressed',connectors.has(pair)?'true':'false')}
  updateSummary();
}
function updateToothUI(){[...upper,...lower].forEach(n=>{let el=$('t'+n);if(!el)return;el.className='tooth '+(typeClass(toothRestorations[n])||'')+(activeTooth===n?' selected':'')});document.querySelectorAll('.connector-dot').forEach(dot=>{let pair=dot.id.slice(1);dot.classList.toggle('active',connectors.has(pair));dot.setAttribute('aria-pressed',connectors.has(pair)?'true':'false')});updateSummary();renderArchConfigs();renderFixedPrice()}
function updateSummary(){
  const upperOrder=[17,16,15,14,13,12,11,21,22,23,24,25,26,27];
  const lowerOrder=[47,46,45,44,43,42,41,31,32,33,34,35,36,37];
  const makeArch=(label,order)=>{
    const selected=order.filter(n=>teeth.has(n));
    if(!selected.length)return '';
    const bits=[];
    selected.forEach((n,i)=>{
      bits.push(`<span class="summary-tooth-chip"><span class="summary-tooth-no">${n}</span><span class="summary-tooth-type">${toothRestorations[n]||'Type pending'}</span></span>`);
      if(i<selected.length-1){
        const next=selected[i+1];
        const pair=[n,next].sort((a,b)=>a-b).join('-');
        if(connectors.has(pair))bits.push('<span class="summary-connector-link" title="Registered connector"></span>');
      }
    });
    return `<div class="summary-arch"><div class="summary-arch-head">${label} arch</div><div class="summary-arch-track">${bits.join('')}</div></div>`;
  };
  const content=makeArch('Upper',upperOrder)+makeArch('Lower',lowerOrder);
  $('selected').innerHTML=content||'<div class="summary-empty">No teeth selected yet.</div>';
}
const classical=['A1','A2','A3','A3.5','A4','B1','B2','B3','B4','C1','C2','C3','C4','D2','D3','D4'],master=['1M1','1M2','2L1.5','2L2.5','2M1','2M2','2M3','2R1.5','2R2.5','3L1.5','3L2.5','3M1','3M2','3M3','3R1.5','3R2.5','4L1.5','4L2.5','4M1','4M2','4M3','4R1.5','4R2.5','5M1','5M2','5M3'];
const mats=['3D Printed','Zirconia','Emax','PFZ','PFM','All Metal'];
function setArchConfig(arch,key,value){fixedArch[arch][key]=value;if(key==='service'&&value==='Design'){fixedArch[arch].shade='';fixedArch[arch].material=''}renderArchConfigs();renderFixedPrice()}
function renderArchConfigs(){['upper','lower'].forEach(a=>{const chosen=(a==='upper'?upper:lower).filter(n=>teeth.has(n));const panel=$(a+'Config'),body=$(a+'ConfigBody'),status=$(a+'ConfigStatus'),cfg=fixedArch[a];panel.classList.toggle('off',!chosen.length);status.textContent=chosen.length?chosen.length+' teeth registered':'Waiting for registration';if(!chosen.length){body.innerHTML=`<span class="muted">Register a ${a} tooth to enable this configuration.</span>`;return;}const shades=cfg.shadeGuide.includes('Classical')?classical:master;body.innerHTML=`<div class="field"><label>Service</label><div class="toggle"><button class="${cfg.service==='Design'?'active':''}" onclick="setArchConfig('${a}','service','Design')">Design</button><button class="${cfg.service==='Fabricate'?'active':''}" onclick="setArchConfig('${a}','service','Fabricate')">Fabricate</button></div></div>${cfg.service==='Fabricate'?`<div class="field"><label>VITA Shade Guide</label><select onchange="setArchConfig('${a}','shadeGuide',this.value)"><option ${cfg.shadeGuide.includes('Classical')?'selected':''}>VITA Classical A1–D4</option><option ${cfg.shadeGuide.includes('3D-MASTER')?'selected':''}>VITA 3D-MASTER</option></select><div class="options">${shades.map(x=>`<button class="shade ${cfg.shade===x?'active':''}" onclick="setArchConfig('${a}','shade','${x}')">${x}</button>`).join('')}</div></div><div class="field"><label>Material</label><div class="options">${mats.map(x=>`<button class="material ${cfg.material===x?'active':''}" onclick="setArchConfig('${a}','material','${x}')">${x}</button>`).join('')}</div></div>`:`<div class="notice">Design-only fee: RM50 / registered tooth.</div>`}`;});}
const fixedRates={
 '3D Printed':{'Veneer':100,'Crown':100,'Inlay / Onlay / Overlay':100,'Bridge':100,'Wing':35},
 'Zirconia':{'Veneer':250,'Crown':250,'Inlay / Onlay / Overlay':250,'Bridge':250,'Wing':70},
 'PFZ':{'Veneer':325,'Crown':325,'Inlay / Onlay / Overlay':325,'Bridge':325,'Wing':70},
 'Emax':{'Veneer':325,'Crown':325,'Inlay / Onlay / Overlay':325},
 'PFM':{'Crown':195,'Bridge':195},
 'All Metal':{'Crown':150,'Wing':70}
};
const priceListRates={
 '3D Printed':{'Veneer':100,'Crown':100,'Onlay / Overlay':100,'Bridge':100,'Wing':35},
 'Zirconia':{'Veneer':250,'Crown':250,'Onlay / Overlay':250,'Bridge':250,'Wing':70},
 'PFZ':{'Veneer':325,'Crown':325,'Onlay / Overlay':325,'Bridge':325,'Wing':70},
 'Emax':{'Veneer':325,'Crown':325,'Onlay / Overlay':325},
 'PFM':{'Crown':195,'Bridge':195},
 'All Metal':{'Crown':150,'Wing':70}
};
let priceListMaterial='3D Printed';
function renderPriceList(){const tabs=$('priceListTabs'),content=$('priceListContent');if(!tabs||!content)return;tabs.className='price-list-tabs';tabs.innerHTML=Object.keys(priceListRates).map(m=>`<button type="button" class="price-list-tab ${priceListMaterial===m?'active':''}" onclick="priceListMaterial='${m}';renderPriceList()">${m}</button>`).join('');const types=['Veneer','Crown','Onlay / Overlay','Bridge','Wing'];content.innerHTML=`<table class="price-list-table"><thead><tr><th>Restoration</th><th style="text-align:right">Price / unit</th></tr></thead><tbody>${types.map(t=>{const v=priceListRates[priceListMaterial][t];return `<tr><td>${t}</td><td class="${v===undefined?'price-na':''}">${v===undefined?'N/A':'RM '+v.toFixed(2)}</td></tr>`}).join('')}</tbody></table>`}
function money(n){return 'RM '+Number(n).toFixed(2)}
function fixedEstimate(){let rows=[{label:'3D Printed Model (Upper + Lower)',amount:20}],total=20;['upper','lower'].forEach(a=>{const archTeeth=(a==='upper'?upper:lower).filter(n=>teeth.has(n));if(!archTeeth.length)return;const cfg=fixedArch[a],prefix=a==='upper'?'Upper':'Lower';if(cfg.service==='Design'){rows.push({label:`${prefix} Design (${archTeeth.length} pcs × RM50)`,amount:archTeeth.length*50});return;}if(!cfg.material){rows.push({label:`${prefix} Fabrication material not selected`,amount:0,na:true});return;}const counts={};archTeeth.forEach(n=>{const type=toothRestorations[n];if(type)counts[type]=(counts[type]||0)+1});Object.entries(counts).forEach(([type,count])=>{const rate=fixedRates[cfg.material]?.[type];if(rate!==undefined)rows.push({label:`${prefix} ${cfg.material} ${type} (${count} × RM${rate})`,amount:count*rate});else rows.push({label:`${prefix} ${cfg.material} ${type} (${count} pcs) – Not available`,amount:0,na:true});});});total=rows.reduce((sum,r)=>sum+(r.na?0:r.amount),0);return{rows,total};}
function renderFixedPrice(){const box=$('fixedPriceBreakdown');if(!box)return;const est=fixedEstimate();box.innerHTML=est.rows.map(r=>`<div class="price-row"><span>${r.label}</span><b>${r.na?'N/A':money(r.amount)}</b></div>`).join('');$('fixedPriceTotal').textContent=money(est.total);}
function review(){let extra=category==='Fixed Prosthodontic'?`<p><b>Teeth selection:</b> ${[...teeth].sort((a,b)=>a-b).map(n=>n+' – '+(toothRestorations[n]||'Type not selected')+(toothNotes[n]?' ('+toothNotes[n]+')':'')).join('; ')||'Not selected'}</p><p><b>Connectors:</b> ${[...connectors].join(', ')||'None'}</p><p><b>Upper Arch:</b> ${fixedArch.upper.service}${fixedArch.upper.service==='Fabricate'?' · '+(fixedArch.upper.material||'Material not selected')+' · Shade '+(fixedArch.upper.shade||'Not selected'):''}</p><p><b>Lower Arch:</b> ${fixedArch.lower.service}${fixedArch.lower.service==='Fabricate'?' · '+(fixedArch.lower.material||'Material not selected')+' · Shade '+(fixedArch.lower.shade||'Not selected'):''}</p><p><b>Fixed Prostho Estimated Fee:</b> ${fixedEstimate().rows.map(r=>r.label+': '+(r.na?'N/A':money(r.amount))).join(' | ')}</p><p><b>Fixed Prostho Total:</b> ${money(fixedEstimate().total)}</p>`:category==='Removable Prosthodontic'?(()=>{try{let r=$('removableFrame').contentWindow.getRemovableSummary();return '<p><b>Removable details:</b> '+(r.lines.join(' | ')||'No teeth selected')+'</p><p><b>Estimated fee:</b> RM '+r.total.toFixed(2)+'</p>'}catch(e){return '<p>Removable form summary unavailable.</p>'}})():`<p><b>Sub-service:</b> ${aligner||$('subType').value||'—'}</p><p><b>Linked Planning Case:</b> ${linked||'—'}</p>`;let submission=document.querySelector('input[name=\"submissionMethod\"]:checked');let submissionInfo=submission?`<p><b>Submission Method:</b> ${submission.value}</p>`:'';if(submission&&submission.value==='Stone Model (through courier)'){submissionInfo+=`<p><b>Courier Name:</b> ${$('courierName').value||'—'}</p><p><b>Tracking No:</b> ${$('trackingNo').value||'—'}</p>`;} $('reviewData').innerHTML=`<p><b>Patient:</b> ${$('pname').value} (${ $('pid').value })</p>${submissionInfo}<p><b>Category:</b> ${category}</p>${extra}`;showStep('review',4)}
function backForm(){showStep(category==='Fixed Prosthodontic'?'fixed':category==='Removable Prosthodontic'?'removableModule':category==='Clear Aligner'?'alignerPlanning':'generic',3)}
buildTeeth();renderArchConfigs();renderPriceList();renderFixedPrice();showDashboard();

let refSelected=false;let refDemo={id:'900101065432',name:'NUR AISYAH BINTI AZMAN',case:'BDL-CA-260812',upper:20,lower:20};
function showRefinement(){showStep('alignerPlanning',3);setAlignerCaseType('Refinement')}
function refSearchPatient(){const id=$('refPatientId').value.trim();$('refSearchError').classList.add('hidden');$('refSearchResults').classList.add('hidden');$('refForm').classList.add('hidden');refSelected=false;if(!/^\d{12}$/.test(id)){$('refSearchError').textContent='Please enter a valid 12-digit Patient ID.';$('refSearchError').classList.remove('hidden');return}if(id!==refDemo.id){$('refSearchError').textContent='No matching Clear Aligner record found. Try the demo Patient ID 900101065432.';$('refSearchError').classList.remove('hidden');return}$('refSearchResults').classList.remove('hidden')}
function refSelectPatient(){refSelected=true;$('refForm').classList.remove('hidden');$('refPatientName').textContent=refDemo.name;$('refPatientIdDisplay').textContent=refDemo.id;$('refCaseCode').textContent=refDemo.case;$('refJawInvolved').textContent='Upper '+refDemo.upper+' sets · Lower '+refDemo.lower+' sets';refFillSets('refUpperSet',refDemo.upper);refFillSets('refLowerSet',refDemo.lower);$('refReview').classList.add('hidden');$('refSuccess').classList.add('hidden')}
function refFillSets(id,total){const el=$(id);el.innerHTML='<option value="">Select set</option>';for(let i=1;i<=total;i++){const o=document.createElement('option');o.value=i;o.textContent='Set '+i;el.appendChild(o)}}
function refUpdateNote(jaw){const upper=jaw==='upper',id=upper?'refUpperSet':'refLowerSet',note=upper?'refUpperNote':'refLowerNote',v=$(id).value,next=v?Number(v)+1:'—';$(note).innerHTML='If Set <b>'+(v||'—')+'</b> is selected, it means the patient is currently wearing that set and is unable to proceed with Set <b>'+next+'</b> onwards.'}
function refToggleCourier(){const method=document.querySelector('input[name="refMethod"]:checked').value;$('refCourierFields').classList.toggle('hidden',method!=='Silicone Impression')}
function refOpenReview(){if(!refSelected)return;const upper=$('refUpperSet').value,lower=$('refLowerSet').value;if(refDemo.upper&&!upper||refDemo.lower&&!lower){alert('Please select the current set for each jaw involved.');return}if(!$('refReason').value){alert('Please select a reason for refinement.');return}const method=document.querySelector('input[name="refMethod"]:checked').value;$('refRevPatient').textContent=refDemo.name;$('refRevId').textContent=refDemo.id;$('refRevCase').textContent=refDemo.case;$('refRevJaws').textContent=$('refJawInvolved').textContent;$('refRevUpper').textContent=upper?'Set '+upper+' / '+refDemo.upper:'Not involved';$('refRevLower').textContent=lower?'Set '+lower+' / '+refDemo.lower:'Not involved';$('refRevMethod').textContent=method;$('refRevCourier').textContent=method==='Silicone Impression'?($('refCourier').value||'Not provided'):'Not applicable';$('refRevTracking').textContent=method==='Silicone Impression'?($('refTracking').value||'Not provided'):'Not applicable';$('refRevReason').textContent=$('refReason').value;$('refRevNotes').textContent=$('refNotes').value||'—';$('refRevPhotos').textContent=$('refPhotoConsent').checked?'Will send via WhatsApp':'Not applicable';$('refForm').classList.add('hidden');$('refReview').classList.remove('hidden');}
function refBackToForm(){$('refReview').classList.add('hidden');$('refForm').classList.remove('hidden')}
function refSubmit(){$('refReview').classList.add('hidden');$('refSuccess').classList.remove('hidden')}
