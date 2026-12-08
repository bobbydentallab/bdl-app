// ===================== V42 — view & play with the set trains in every batch stage (demo unlock)
let DEMO_UNLOCK=true;
const _v41canNav=canBatchNav;canBatchNav=function(b,dir,role){const to=b.st+dir;if(DEMO_UNLOCK)return to>=0&&to<=BST.length-1;return _v41canNav(b,dir,role);};
const _v41detail=alignerDetail;alignerDetail=function(b,role){let h=_v41detail(b,role);const i=AL_BATCHES.indexOf(b);
 if(DEMO_UNLOCK)h=h.replace(/<div class="notice warn-notice">[\s\S]*?<\/div>/,'');
 if(b.st>=3)h=h.replace(/<\/div>\s*$/,`<details class="sets-view" ${DEMO_UNLOCK?'open':''}><summary>Production · sets in this batch (${doneOf(b)}/${setsOf(b)} done)</summary>${traysHTML(b,i,role,true,!DEMO_UNLOCK)}</details></div>`);
 return h;};
const _v41html=alignerHTML;alignerHTML=function(role){return _v41html(role).replace('<h1 style="margin:6px 0">Clear Aligner · Production</h1>',`<div class="dash-head"><h1 style="margin:6px 0">Clear Aligner · Production</h1><label class="demo-toggle"><input type="checkbox" ${DEMO_UNLOCK?'checked':''} onchange="DEMO_UNLOCK=this.checked;${role==='owner'?"ownerShow('aligner')":"staffShow('aligner')"}"> 🧪 Demo: unlock all trains</label></div>`);};
