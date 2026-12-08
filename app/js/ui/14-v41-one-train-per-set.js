// ===================== V41 — one train per SET (U + L share it), arrows only, Label step before Done =====================
const ST2=['Awaiting STL','Downloading STL','Printing model','Thermoforming','Trimming','Polishing','Label','Done'];
const ST2_SHORT=['Await STL','Download','Print model','Thermoform','Trim','Polish','Label','Done'];
const S_LABEL=6,S_DONE=7;
window.TDONE_IDX=S_DONE;
// migrate V40 data (Done was 6) → Label is now 6, Done is 7
AL_BATCHES.forEach(b=>{['U','L'].forEach(j=>b.trays[j]=b.trays[j].map(s=>s>=6?S_DONE:s));b.split=b.split||{};});
const setNums=b=>{const n=[];const len=Math.max(b.trays.U.length,b.trays.L.length);for(let p=0;p<len;p++)n.push(b.from+p);return n;};
const jawsIn=(b,k)=>['U','L'].filter(j=>b.trays[j].length>k-b.from);
const stOf=(b,j,k)=>b.trays[j][k-b.from];
const setStage=(b,k)=>Math.min(...jawsIn(b,k).map(j=>stOf(b,j,k)));
const labelled=(b,k,jaws)=>(jaws||jawsIn(b,k)).every(j=>b.lab[j+k]);
// a batch's “Labelling” stage is skipped automatically when every set was labelled on the line
syncStage=function(b){if(b.st===2&&allSets(b).every(x=>b.lab[x.j+x.k]))b.st=3;b.stage=b.st===7?'Shipped':BST[b.st];};
AL_BATCHES.forEach(b=>syncStage(b));
const VIEW2=role=>role==='owner'?"ownerShow('aligner')":"staffShow('aligner')";

function train2(s){return `<div class="ttrain2">${ST2.map((n,i)=>`<span class="tst2 ${i<s?'past':i===s?'cur':''}" title="${n}">${ST2_SHORT[i]}</span>`).join('')}</div>`;}
function setRow(b,i,k,role,can,showSel){const jaws=jawsIn(b,k),split=!!b.split[k]&&jaws.length>1;const key='S'+k;
 const arrows=(jaw,s)=>{const lab=s===S_LABEL;return {back:`<button class="arrow big" aria-label="Back one stage" title="${can?'Back one stage':'Not your batch'}" ${can&&s>0?'':'disabled'} onclick="stepSet(${i},${k},'${jaw}',-1,'${role}')">‹</button>`,fwd:`<button class="arrow big ${lab&&!labelled(b,k,jaw==='both'?null:[jaw])?'lbl':''}" aria-label="Forward one stage" title="${!can?'Not your batch':lab?'Print label, then Done':'Next stage'}" ${can&&s<S_DONE?'':'disabled'} onclick="stepSet(${i},${k},'${jaw}',1,'${role}')">${lab&&!labelled(b,k,jaw==='both'?null:[jaw])?'🖨':'›'}</button>`};};
 const chips=jaws.map(j=>`<span class="jchip">${j}</span>`).join('');
 const tools=`${jaws.length>1&&can?`<button class="icon-btn" title="${split?'Join U and L again':'Split U and L (only if one jaw needs redoing)'}" onclick="toggleSplit(${i},${k},'${role}')">${split?'⇄':'⇅'}</button>`:''}<button class="icon-btn ${labelled(b,k)?'done':''}" title="${labelled(b,k)?'Labels printed — reprint':'Print label(s) for this set'}" aria-label="Print label set ${k}" onclick="printSetLabels(${i},jawsIn(AL_BATCHES[${i}],${k}).map(j=>j+${k}),'${role}')">🖨</button>`;
 if(!split){const s=setStage(b,k),a=arrows('both',s);
  return `<div class="srow ${s===S_DONE?'fin':''}">${showSel?`<input type="checkbox" class="tchk" ${AL_SEL.has(key)?'checked':''} aria-label="Select set ${k}" onchange="this.checked?AL_SEL.add('${key}'):AL_SEL.delete('${key}');${VIEW2(role)}">`:''}<div class="skey"><b>Set ${k}</b><div>${chips}</div></div>${a.back}${train2(s)}${a.fwd}<div class="stools">${tools}</div></div>`;}
 return `<div class="srow split">${showSel?`<input type="checkbox" class="tchk" ${AL_SEL.has(key)?'checked':''} aria-label="Select set ${k}" onchange="this.checked?AL_SEL.add('${key}'):AL_SEL.delete('${key}');${VIEW2(role)}">`:''}<div class="skey"><b>Set ${k}</b><small class="muted">split</small></div><div class="split-lines">${jaws.map(j=>{const s=stOf(b,j,k),a=arrows(j,s);return `<div class="sline"><span class="jchip">${j}</span>${a.back}${train2(s)}${a.fwd}</div>`}).join('')}</div><div class="stools">${tools}</div></div>`;}
traysHTML=function(b,i,role,mine,readOnly){const can=DEMO_UNLOCK||(mine&&!readOnly&&b.st===0);const showSel=DEMO_UNLOCK||(role==='owner'&&b.st===1)||(mine&&b.st<=2);
 const nums=setNums(b),allSel=nums.every(k=>AL_SEL.has('S'+k));
 const early=[...AL_SEL].filter(key=>setStage(b,+key.slice(1))<=TBULK).length;
 const jawsTxt=b.trays.U.length&&b.trays.L.length?'2 jaws — each set = U + L, moving together':b.trays.U.length?'Upper only':'Lower only';
 return `${showSel?`<div class="bulk"><label class="sel-all" style="order:0"><input type="checkbox" ${allSel?'checked':''} onchange="${nums.map(k=>`AL_SEL[this.checked?'add':'delete']('S${k}')`).join(';')};${VIEW2(role)}"> Select all ${nums.length} sets</label><span class="muted" style="font-size:12px">${AL_SEL.size} selected${can?` · ${early} can move together (Await STL → Print model)`:''}</span><div style="display:flex;gap:6px;flex-wrap:wrap">${can?`<button class="btn primary sm" ${early?'':'disabled'} onclick="bulkMove(${i},'${role}')">Move selected ›</button>`:''}<button class="btn sm" ${AL_SEL.size?'':'disabled'} onclick="printSetLabels(${i},[...AL_SEL].flatMap(s=>jawsIn(AL_BATCHES[${i}],+s.slice(1)).map(j=>j+s.slice(1))),'${role}')">🖨 Print selected</button></div></div>`:''}
 <p class="muted" style="font-size:12px;margin:4px 0 8px">${jawsTxt}. Use <b>‹</b> and <b>›</b> to change the stage — black = done, gold = now, grey = next.</p>
 <div class="sets">${nums.map(k=>setRow(b,i,k,role,can,showSel)).join('')}</div>`;};
function stepSet(i,k,jaw,dir,role){const b=AL_BATCHES[i];const jaws=jaw==='both'?jawsIn(b,k):[jaw];
 const s=jaw==='both'?setStage(b,k):stOf(b,jaw,k);
 if(dir>0&&s===S_LABEL&&!labelled(b,k,jaws)){printSetLabels(i,jaws.map(j=>j+k),role,()=>{jaws.forEach(j=>b.trays[j][k-b.from]=S_DONE);afterSet(b,role);});return;}
 jaws.forEach(j=>{const p=k-b.from;b.trays[j][p]=Math.max(0,Math.min(S_DONE,(jaw==='both'?s:b.trays[j][p])+dir));});afterSet(b,role);}
function toggleSplit(i,k,role){const b=AL_BATCHES[i];if(b.split[k]){const s=setStage(b,k);jawsIn(b,k).forEach(j=>b.trays[j][k-b.from]=s);delete b.split[k];}else b.split[k]=true;rer(role);}
bulkMove=function(i,role){const b=AL_BATCHES[i];[...AL_SEL].forEach(key=>{const k=+key.slice(1);if(setStage(b,k)<=TBULK)jawsIn(b,k).forEach(j=>b.trays[j][k-b.from]=setStage(b,k)+1);});afterSet(b,role);};
function afterSet(b,role){if(b.st===0&&doneOf(b)===setsOf(b)){b.st=1;syncStage(b);AL_SEL.clear();notify('Telegram · Owner',`All ${setsOf(b)} sets done for ${b.name} — batch #${b.batch} ready for your QC.`);}rer(role);}
qcReturn=function(i,role){const b=AL_BATCHES[i];[...AL_SEL].forEach(key=>{const k=+key.slice(1);jawsIn(b,k).forEach(j=>{b.trays[j][k-b.from]=5;delete b.lab[j+k];});});b.st=0;syncStage(b);notify('Telegram · BDL Lab',`QC: ${AL_SEL.size} set(s) of ${b.name} sent back to Polishing.`);AL_SEL.clear();rer(role);};
const _v40print=printSetLabels;
printSetLabels=function(i,keys,role,after){const b=AL_BATCHES[i];if(!keys.length)return;const labels=keys.map(key=>{const j=key[0],k=+key.slice(1),tot=j==='U'?b.totU:b.totL;return labelHTML({name:b.name.toUpperCase(),clinician:(CLINICIAN[b.doctor]||b.doctor.toUpperCase()),code:b.code,lines:[`<span>${j==='U'?'UPPER':'LOWER'}</span> ${k} / ${tot}<small>START DATE :</small>`]});});
 openLabelSheet(labels,`Set label${keys.length>1?'s':''} · ${b.name} · ${keys.join(', ')}`,()=>{keys.forEach(k=>b.lab[k]=true);if(after)after();else{syncStage(b);AL_SEL.clear();setTimeout(()=>rer(role),0);}});};
alignerLabels=function(i){printSetLabels(i,allSets(AL_BATCHES[i]).map(x=>x.j+x.k),ROLE);};
// clearer message when the batch belongs to someone else
const _v40detail=alignerDetail;alignerDetail=function(b,role){let h=_v40detail(b,role);if(role!=='owner'&&b.owner&&b.owner!==CURRENT_STAFF)h=h.replace('<div class="notice">',`<div class="notice warn-notice">🔒 You are viewing <b>${b.owner}</b>'s batch, so the arrows are locked. `);return h;};
