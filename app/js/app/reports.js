// Owner: 📊 Reports & commission (server: reports.gs) + live numbers on the owner Dashboard.
let RPT = { month: '', d: null };
const rptMonth = () => RPT.month || new Date().toISOString().slice(0, 7);
bdlPage({ id: 'reports', portal: 'owner', icon: '📊', label: 'Reports', after: 'prices', show: async () => { RPT.d = await BDL.api('report', { month: rptMonth() }); rptDraw(); } });

function bdlCsv(name, rows) {
  const q = v => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
function rptTable(obj, money) {
  const rows = Object.entries(obj).sort((a, b) => b[1] - a[1]);
  return rows.length ? `<table class="otable"><tbody>${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td style="text-align:right"><b>${money ? bdlRM(v) : v}</b></td></tr>`).join('')}</tbody></table>` : '<p class="muted">Nothing this month.</p>';
}
function rptDraw() {
  const d = RPT.d, el = document.getElementById('staffContent'); if (!d || STAFF_VIEW !== 'reports') return;
  const t = d.totals, g = d.target, tile = (l, v) => `<div class="dash-card"><span class="dash-label">${l}</span><strong>${v}</strong></div>`;
  el.innerHTML = `<div class="eyebrow">OWNER PORTAL</div><div class="dash-head"><h1 style="margin:6px 0">Reports</h1>
      <input type="month" value="${esc(d.month)}" onchange="RPT.month=this.value;staffShow('reports')" style="padding:8px;border:1px solid var(--line);border-radius:8px"></div>
    <p class="muted" style="margin:0">Sales count on the dispatch date (aligner batches: ship date), not the payment date.</p>
    <div class="comm-card" style="margin:12px 0"><div class="dash-head"><div><small>LAB SALES · ${esc(d.month)}</small><b>${bdlRM(g.sales)} <span>/ ${bdlRM(g.target)}</span></b></div>
      <div style="text-align:right"><small>COMMISSION</small><b>${bdlRM(g.bonus)}</b></div></div><div class="meter big"><i style="width:${g.pct}%"></i></div>
      <p>${g.reached ? '🎉 Target reached — each lab staff gets ' + bdlRM(g.bonus) + ' with salary.' : '<b>' + bdlRM(Math.max(0, g.target - g.sales)) + '</b> more to reach the target · ' + g.pct + '%'}</p></div>
    <div class="dash-grid">${tile('Cases dispatched', t.cases)}${tile('On time', t.onTime + '%')}${tile('New cases in', t.received)}${tile('Aligner batches shipped', t.batches)}
      ${tile('Invoiced this month', bdlRM(t.issued))}${tile('Paid this month', bdlRM(t.paid))}${tile('Owing now', bdlRM(t.owing))}${tile('Overdue invoices', t.overdue)}</div>
    <div class="card" style="max-width:none"><h3 style="margin-top:0">💰 Commission · ${esc(d.month)}</h3>${d.commission.length ? `<table class="otable"><tbody>${d.commission.map(c => `<tr><td>${esc(c.name)}</td><td style="text-align:right"><b>${bdlRM(c.amount)}</b></td></tr>`).join('')}</tbody></table>` : '<p class="muted">No active lab staff.</p>'}
      <small class="muted">Change the target and amount in ⚙ Settings → Commission. Paid with the salary in the PROSmile app.</small></div>
    <div class="card" style="max-width:none"><h3 style="margin-top:0">Sales by service</h3>${rptTable(d.byService, true)}</div>
    <div class="card" style="max-width:none"><h3 style="margin-top:0">Sales by clinic</h3>${rptTable(d.byClinic, true)}</div>
    <div class="card" style="max-width:none"><h3 style="margin-top:0">Team work (cases dispatched)</h3>${Object.keys(d.work).length ? `<table class="otable"><thead><tr><th>Staff</th><th>Design</th><th>Print</th><th>Finish</th></tr></thead><tbody>${Object.entries(d.work).map(([n, w]) => `<tr><td>${esc(n)}</td><td>${w.Designer}</td><td>${w.Printer}</td><td>${w.Finisher}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">No Designer / Printer / Finisher set on this month’s cases.</p>'}</div>
    <div class="card" style="max-width:none"><div class="dash-head"><h3 style="margin:0">Sales lines (${d.lines.length})</h3><button class="btn sm" onclick="rptCsv()">⬇ CSV</button></div>
      ${d.lines.length ? `<table class="otable"><tbody>${d.lines.slice(0, 200).map(l => `<tr><td>${esc(bdlD(l.when))}<br><small>${esc(l.inv)}</small></td><td>${esc(l.desc)}</td><td style="text-align:right">${bdlRM(l.amt)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">No sales this month.</p>'}</div>`;
}
function rptCsv() { const d = RPT.d; bdlCsv('BDL sales ' + d.month + '.csv', [['Date', 'Invoice', 'Case', 'Description', 'Amount (RM)']].concat(d.lines.map(l => [bdlD(l.when), l.inv, l.caseId, l.desc, l.amt.toFixed(2)]))); }

// Owner Dashboard: live numbers instead of "Coming next".
const _rptDash = bdlOwnerDashHTML;
bdlOwnerDashHTML = function () {
  setTimeout(rptDashFill, 30);
  return _rptDash().replace(/<div class="card" style="max-width:none"><h3 style="margin-top:0">Coming next here<\/h3>[\s\S]*?<\/p><\/div>/, '') +
    '';
};
async function rptDashFill() {
  const host = document.querySelector('#staffContent .dash-grid'); if (!host || STAFF_VIEW !== 'owdash') return;
  let s; try { s = await BDL.api('ownerSummary'); } catch (e) { return; }
  if (STAFF_VIEW !== 'owdash' || document.getElementById('owSum')) return;
  const g = s.target, t = (l, v, go) => `<div class="dash-card"><span class="dash-label">${l}</span><strong>${v}</strong>${go ? `<button class="btn sm" onclick="${go}">Open</button>` : ''}</div>`;
  host.insertAdjacentHTML('afterend', `<div id="owSum"><div class="comm-card" style="margin:0 0 12px"><div class="dash-head"><div><small>LAB SALES · THIS MONTH</small><b>${bdlRM(g.sales)} <span>/ ${bdlRM(g.target)}</span></b></div><button class="btn sm" onclick="staffShow('reports')">📊 Reports</button></div><div class="meter big"><i style="width:${g.pct}%"></i></div></div>
    <div class="dash-grid" style="margin-top:0">${t('Owing (unpaid)', bdlRM(s.owing))}${t('Overdue invoices', s.overdue)}${t('Receipts to verify', s.verifying, s.verifying ? "staffShow('pay')" : '')}${t('New doctors to approve', s.pendingDoctors, s.pendingDoctors ? "PPL.tab='doctors';staffShow('people')" : '')}
      ${t('Aligner batches at QC', s.batchesQC, s.batchesQC ? "bdlSwitchSide('lab')" : '')}${t('Low stock items', s.lowStock, s.lowStock ? "staffShow('stock')" : '')}${t('Stock to buy', s.toBuy, s.toBuy ? "STK.tab='buy';staffShow('stock')" : '')}</div></div>`);
}
