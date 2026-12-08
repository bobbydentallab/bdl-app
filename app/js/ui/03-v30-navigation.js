// Revised navigation and workflow routing for the BDL Doctor Portal mockup.
function toggleCaseMenu(){const m=document.getElementById('caseMenu');m.style.display=m.style.display==='none'?'block':'none';document.getElementById('navCases').classList.toggle('active',m.style.display!=='none');}
function hideMainViews(){['dashboardView','newCaseView','alignerWorkspace'].forEach(id=>document.getElementById(id)?.classList.add('hidden'));document.getElementById('alignerWorkspace')?.classList.remove('active');}
function showDashboard(){hideMainViews();document.getElementById('dashboardView').classList.remove('hidden');document.getElementById('navDashboard').classList.add('active');document.getElementById('navCases').classList.remove('active');document.getElementById('caseMenu').style.display='block';}
function openService(service,mode){$('alignerParent')?.classList.remove('active');hideMainViews();document.getElementById('newCaseView').classList.remove('hidden');document.getElementById('navDashboard').classList.remove('active');document.getElementById('navCases').classList.add('active');document.getElementById('caseMenu').style.display='block';startNewCase();showStep('patient',1);window.pendingService=service;window.pendingMode=mode;document.querySelector('#newCaseView h1').textContent=mode==='Redo'?'Submit Redo Case':'Submit New Case';document.querySelector('#newCaseView .eyebrow').textContent='CASES / '+service.toUpperCase()+' / '+mode.toUpperCase();document.getElementById('redoModeNotice').classList.toggle('hidden',mode!=='Redo');}
function startNewCase(){hideMainViews();document.getElementById('newCaseView').classList.remove('hidden');showStep('patient',1);document.getElementById('navDashboard').classList.remove('active');document.getElementById('navCases').classList.add('active');}
function nextSelection(){if(!$('pid').value.trim()||!$('pname').value.trim()){alert('Enter Patient ID and Patient Full Name first.');return}showStep('selection',2);if(window.pendingService){$('cat').value=window.pendingService;categoryChange();}}
function openAlignerWorkspace(tab){closeAllServiceMenus();document.getElementById('pageDirectory').innerHTML='<b>CASES / CLEAR ALIGNER / '+(tab==='production'?'SHIPMENT':tab.toUpperCase())+'</b>';hideMainViews();document.getElementById('alignerWorkspace').classList.remove('hidden');document.getElementById('alignerWorkspace').classList.add('active');document.getElementById('navDashboard').classList.remove('active');document.getElementById('navCases').classList.add('active');['planning','production','refinement'].forEach(x=>{document.getElementById('aw'+x[0].toUpperCase()+x.slice(1)).classList.toggle('hidden',x!==tab);document.getElementById('aw'+x[0].toUpperCase()+x.slice(1)+'Tab').classList.toggle('active',x===tab);});}
function launchAlignerPlanning(){window.pendingService='Clear Aligner';window.pendingMode='New Case';startNewCase();document.querySelector('#newCaseView h1').textContent='Clear Aligner · Treatment Plan';}
function launchRefinement(){startNewCase();showRefinement();}
function openBatchPayment(n){const p=document.getElementById('awPaymentPanel');p.classList.add('open');document.getElementById('awPayBatchNo').textContent=n;if(n===1){document.getElementById('awPayProduction').textContent='RM1,000';document.getElementById('awPayAccessories').textContent='RM400 · first shipment only';document.getElementById('awPayTotal').textContent='RM1,400';document.getElementById('awPayAmount').textContent='RM1,400';}else{document.getElementById('awPayProduction').textContent='RM1,000';document.getElementById('awPayAccessories').textContent='RM0 · already charged in first shipment';document.getElementById('awPayTotal').textContent='RM1,000';document.getElementById('awPayAmount').textContent='RM1,000';}p.scrollIntoView({behavior:'smooth',block:'start'});}
function closeBatchPayment(){document.getElementById('awPaymentPanel').classList.remove('open');}

// V5 navigation and existing-record entry workflow. Existing clinical modules remain the baseline.
function toggleServiceMenu(id){const ids=['fixedMenu','removableMenu','alignerMenu'];const parents={fixedMenu:'fixedParent',removableMenu:'removableParent',alignerMenu:'alignerParent'};ids.forEach(x=>{const open=x===id&&document.getElementById(x).style.display!=='block';document.getElementById(x).style.display=open?'block':'none';document.getElementById(parents[x]).classList.toggle('expanded',open);});}
function closeAllServiceMenus(){[['fixedMenu','fixedParent'],['removableMenu','removableParent'],['alignerMenu','alignerParent']].forEach(([m,b])=>{document.getElementById(m).style.display='none';document.getElementById(b).classList.remove('expanded');});}
function toggleCaseMenu(){const m=document.getElementById('caseMenu');const opening=m.style.display==='none';m.style.display=opening?'block':'none';document.getElementById('navCases').classList.toggle('active',opening);if(!opening)closeAllServiceMenus();}
function hideMainViews(){['dashboardView','newCaseView','alignerWorkspace','refinementView','alignerCasesDashboard'].forEach(id=>document.getElementById(id)?.classList.add('hidden'));document.getElementById('alignerWorkspace')?.classList.remove('active');document.getElementById('alignerCasesDashboard')?.classList.remove('active');}
function showDashboard(){hideMainViews();document.getElementById('dashboardView').classList.remove('hidden');document.getElementById('navDashboard').classList.add('active');document.getElementById('navCases').classList.remove('active');}
function setDirectory(service,mode){const label='CASES / '+service.toUpperCase()+' / '+mode.toUpperCase();document.getElementById('pageDirectory').innerHTML='<b>'+label+'</b>';}
function openService(service,mode){$('alignerParent')?.classList.remove('active');hideMainViews();document.getElementById('newCaseView').classList.remove('hidden');document.getElementById('navDashboard').classList.remove('active');document.getElementById('navCases').classList.add('active');document.getElementById('caseMenu').style.display='block';window.pendingService=service;window.pendingMode=mode;setDirectory(service,mode);document.getElementById('redoModeNotice').classList.add('hidden');document.getElementById('redoSearchPanel').classList.toggle('hidden',mode!=='Redo');document.querySelector('#newCaseView .steps').classList.toggle('hidden',mode==='Redo');document.getElementById('patient').classList.toggle('hidden',mode==='Redo');document.querySelector('#newCaseView > h1').classList.add('hidden');document.querySelector('#newCaseView > p.muted').classList.add('hidden');if(mode==='Redo'){document.getElementById('redoSearchInput').value='';clearRedoResult();['fixed','removableModule','alignerPlanning','generic','review'].forEach(id=>document.getElementById(id)?.classList.add('hidden'));}else{document.getElementById('redoSearchPanel').classList.add('hidden');document.querySelector('#newCaseView .steps').classList.remove('hidden');document.getElementById('patient').classList.remove('hidden');showStep('patient',1);}}

function clearRedoResult(){document.getElementById('redoSearchResult').classList.add('hidden');document.getElementById('redoSearchMessage').classList.add('hidden');}
function searchRedoPatient(){const q=document.getElementById('redoSearchInput').value.trim().toLowerCase();clearRedoResult();if(!q){const m=document.getElementById('redoSearchMessage');m.textContent='Enter a patient name or Patient ID to search.';m.classList.remove('hidden');return;}const ok=['ahmad bin ali','pt00123','900101065432'].some(x=>x.includes(q)||q.includes(x));const m=document.getElementById('redoSearchMessage');if(ok){document.getElementById('redoSearchResult').classList.remove('hidden');}else{m.textContent='No matching demo record found. Try Ahmad Bin Ali or PT00123.';m.classList.remove('hidden');}}
function selectRedoPatient(){document.getElementById('redoSearchPanel').classList.add('hidden');document.getElementById('pid').value='PT00123';document.getElementById('pname').value='Ahmad Bin Ali';document.getElementById('patient').classList.add('hidden');document.querySelector('#newCaseView .steps').classList.add('hidden');const service=window.pendingService;category=service;$('cat').value=service;if(service==='Fixed Prosthodontic'){showStep('fixed',2);}else if(service==='Removable Prosthodontic'){showStep('removableModule',2);}else if(service==='Clear Aligner'){initAlignerForm();showStep('alignerPlanning',2);}document.getElementById('pageDirectory').innerHTML='<b>CASES / '+service.toUpperCase()+' / REDO</b>';document.querySelector('#newCaseView > h1').classList.add('hidden');document.querySelector('#newCaseView > p.muted').classList.add('hidden');}

function launchRefinementSearch(){document.getElementById('pageDirectory').innerHTML='<b>CASES / CLEAR ALIGNER / REFINEMENT</b>';hideMainViews();document.getElementById('refinementView').classList.remove('hidden');document.getElementById('navDashboard').classList.remove('active');document.getElementById('navCases').classList.add('active');document.getElementById('caseMenu').style.display='block';document.getElementById('refPatientId').value='';document.getElementById('refSearchResults').classList.add('hidden');document.getElementById('refForm').classList.add('hidden');document.getElementById('refSearchError').classList.add('hidden');}
function refSearchPatient(){const q=document.getElementById('refPatientId').value.trim().toLowerCase();$('refSearchError').classList.add('hidden');$('refSearchResults').classList.add('hidden');$('refForm').classList.add('hidden');refSelected=false;if(!q){$('refSearchError').textContent='Enter a patient name or Patient ID.';$('refSearchError').classList.remove('hidden');return}if(['nur aisyah binti azman','900101065432','bdl-ca-260812'].some(x=>x.includes(q)||q.includes(x))){$('refSearchResults').classList.remove('hidden');}else{$('refSearchError').textContent='No matching Clear Aligner record found. Try NUR AISYAH BINTI AZMAN or 900101065432.';$('refSearchError').classList.remove('hidden');}}
function openAlignerWorkspace(tab){
 document.getElementById('alignerParent')?.classList.add('active');
 document.getElementById('navDashboard').classList.remove('active');
 document.getElementById('navCases').classList.add('active');
 document.getElementById('caseMenu').style.display='block';
 hideMainViews();
 const pricingPanel=document.getElementById('alignerPricingDemo');
 pricingPanel.style.display='none';
 if(tab==='planning'){
   window.pendingService='Clear Aligner';window.pendingMode='New Case';
   document.getElementById('pageDirectory').innerHTML='<b>CASES / CLEAR ALIGNER / PLANNING</b>';
   document.getElementById('newCaseView').classList.remove('hidden');
   
   document.querySelector('#newCaseView > h1').classList.add('hidden');
   document.querySelector('#newCaseView > p.muted').classList.add('hidden');
   document.getElementById('redoSearchPanel').classList.add('hidden');
   document.querySelector('#newCaseView .steps').classList.remove('hidden');
   document.getElementById('patient').classList.remove('hidden');
   startNewCase();initAlignerForm();showStep('patient',1);
   return;
 }
 if(tab==='production'){
   document.getElementById('pageDirectory').innerHTML='<b>CASES / CLEAR ALIGNER / SHIPMENT</b>';
   const content=document.querySelector('main.main > .content');
   if(pricingPanel.parentElement!==content) content.appendChild(pricingPanel);
   pricingPanel.style.display='block';
   pricingPanel.style.position='static';pricingPanel.style.inset='auto';pricingPanel.style.background='transparent';
   pricingPanel.style.zIndex='auto';pricingPanel.style.padding='0';pricingPanel.style.overflow='visible';
   const inner=pricingPanel.firstElementChild;inner.style.margin='0';inner.style.maxWidth='1050px';inner.style.width='100%';inner.style.boxShadow='none';
   apTab('production');apCalc();apShipCalc();
   return;
 }
 document.getElementById('pageDirectory').innerHTML='<b>CASES / CLEAR ALIGNER / '+tab.toUpperCase()+'</b>';
 document.getElementById('alignerWorkspace').classList.remove('hidden');
 document.getElementById('alignerWorkspace').classList.add('active');
 ['planning','production','refinement'].forEach(x=>{
   document.getElementById('aw'+x[0].toUpperCase()+x.slice(1)).classList.toggle('hidden',x!==tab);
   document.getElementById('aw'+x[0].toUpperCase()+x.slice(1)+'Tab').classList.toggle('active',x===tab);
 });
}
function launchRefinement(){launchRefinementSearch();}
// Service is already selected from the sidebar, so skip the old Case Selection screen.
function nextSelection(){if(!$('pid').value.trim()||!$('pname').value.trim()){alert('Enter Patient ID and Patient Full Name first.');return;}if(window.pendingService==='Fixed Prosthodontic'){category='Fixed Prosthodontic';$('cat').value=category;showStep('fixed',2);}else if(window.pendingService==='Removable Prosthodontic'){category='Removable Prosthodontic';$('cat').value=category;showStep('removableModule',2);}else if(window.pendingService==='Clear Aligner'){$('cat').value='Clear Aligner';category='Clear Aligner';showStep('alignerPlanning',2);}else{showStep('selection',2);}}
