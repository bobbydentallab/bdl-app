// Clear aligner Tx plan: reads the ArchForm IPR report, plans the IPR visits and builds the Tx plan PDF.
// All in the browser (pdf.js reads + draws, pdf-lib writes). Both libraries are in app/vendor (loaded only when needed).
// IPR rule (Dr Bobby): do the IPR at the visit that starts before the expected collision ("<#4" = before set 4).
window.TX = (function () {
  const T = {};
  const VENDOR = new URL('vendor/', document.baseURI).href;
  let pdfjs = null;
  T.pdfjs = async () => {
    if (pdfjs) return pdfjs;
    pdfjs = await import(VENDOR + 'pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = VENDOR + 'pdf.worker.min.mjs';
    return pdfjs;
  };
  T.pdflib = () => window.PDFLib ? Promise.resolve(window.PDFLib) : new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = VENDOR + 'pdf-lib.min.js';
    s.onload = () => ok(window.PDFLib); s.onerror = () => no(new Error('Could not load the PDF tool')); document.head.appendChild(s);
  });

  // ---- 1. read the ArchForm IPR report ----
  // Tooth numbers and the "0.3" / "#5" labels are text with positions: each label sits between two teeth.
  T.parseArchForm = async function (bytes) {
    const lib = await T.pdfjs();
    const doc = await lib.getDocument({ data: bytes.slice(0) }).promise;
    const pg = await doc.getPage(1);
    const items = (await pg.getTextContent()).items.filter(i => i.str.trim())
      .map(i => ({ s: i.str.trim(), x: i.transform[4], y: i.transform[5], w: i.width, h: i.height || 20 }));
    const out = { patient: '', U: 0, L: 0, ipr: [], page: pg.view };
    const big = items.filter(i => /^[A-Z][A-Z .'@-]{3,}$/.test(i.s) && !/^IPR|ArchForm/.test(i.s)).sort((a, b) => b.h - a.h)[0];
    if (big) out.patient = big.s;
    const after = label => { const i = items.findIndex(z => z.s === label); const n = i >= 0 && items[i + 1] ? items[i + 1].s.match(/(\d+)\s*$/) : null; return n ? +n[1] : 0; };
    out.U = after('Upper Stages:'); out.L = after('Lower Stages:');
    const teeth = items.filter(i => /^[1-4][1-8]$/.test(i.s)).map(i => ({ n: i.s, cx: i.x + i.w / 2, y: i.y }));
    const up = teeth.filter(t => /^[12]/.test(t.n)), lo = teeth.filter(t => /^[34]/.test(t.n));
    if (up.length < 10 || lo.length < 10) return out;
    const yU = up[0].y, yL = lo[0].y, mid = (yU + yL) / 2;
    const legendY = (items.find(i => /IPR at Final Stage/.test(i.s)) || { y: 1e9 }).y;
    const amounts = items.filter(i => /^\d\.\d{1,2}$/.test(i.s) && Math.abs(i.y - legendY) > 30 && Math.abs(i.y - mid) < Math.abs(yU - yL) * 1.6);
    const tags = items.filter(i => /^#\d+$/.test(i.s));
    amounts.forEach(a => {
      const cx = a.x + a.w / 2;
      const tag = tags.filter(t => Math.abs(t.x + t.w / 2 - cx) < 40 && Math.abs(t.y - a.y) < 90).sort((p, q) => Math.abs(p.y - a.y) - Math.abs(q.y - a.y))[0];
      const row = a.y > mid ? up : lo;
      const sorted = row.slice().sort((p, q) => p.cx - q.cx);
      let k = sorted.findIndex(t => t.cx > cx); if (k <= 0) k = 1;
      const l = sorted[k - 1], r = sorted[Math.min(k, sorted.length - 1)];
      out.ipr.push({ c: l.n + '/' + r.n, arch: a.y > mid ? 'U' : 'L', mm: +a.s, col: tag ? +tag.s.slice(1) : 0,
        pos: { a: [a.x, a.y, a.w, a.h], t: tag ? [tag.x, tag.y, tag.w, tag.h] : null } });
    });
    out.ipr.sort((p, q) => p.col - q.col);
    return out;
  };

  // ---- 2. plan the visits ----
  // Visit k gives sets from[k] .. from[k+1]-1. IPR goes to the visit whose range holds its collision.
  T.schedule = function (p) {
    const total = Math.max(+p.U || 0, +p.L || 0) || 1;
    const starts = (p.visits || []).map(v => +v.from).filter(n => n >= 1).sort((a, b) => a - b);
    if (!starts.length || starts[0] !== 1) starts.unshift(1);
    const uniq = starts.filter((n, i) => starts.indexOf(n) === i && n <= total);
    return uniq.map((from, k) => {
      const to = k + 1 < uniq.length ? uniq[k + 1] - 1 : total;
      const ipr = (p.ipr || []).filter(x => x.c && +x.col >= 1 && +x.col >= from && (k + 1 === uniq.length || +x.col < uniq[k + 1]))
        .slice().sort((a, b) => a.col - b.col);
      return { name: k === 0 ? 'Visit 1 - Bonding' : 'Visit ' + (k + 1) + ' - Collection ' + k, from, to, ipr };
    });
  };
  // Fewest "too early" IPR: choose n visit starts (first is set 1, each visit gives at most max sets)
  // so the IPR is done as close to its collision as possible.
  T.autoVisits = function (p, n, max) {
    const total = Math.max(+p.U || 0, +p.L || 0); max = Math.max(1, +max || 6);
    if (!total) return [{ from: 1 }];
    n = Math.max(Math.ceil(total / max), Math.min(+n || 1, total));
    const cols = (p.ipr || []).map(x => +x.col).filter(c => c >= 1);
    const cost = (a, b) => cols.reduce((s, c) => s + (c >= a && c <= b ? c - a : 0), 0);
    const memo = {};
    const f = (k, s) => {                 // visit k starts at set s; best cost for visits k..n-1
      const key = k + ',' + s; if (key in memo) return memo[key];
      let best = { c: Infinity, next: null };
      if (k === n - 1) { if (total - s + 1 <= max) best = { c: cost(s, total), next: null }; }
      else for (let t = s + 1; t <= Math.min(total, s + max); t++) {
        const r = f(k + 1, t); const c = cost(s, t - 1) + r.c;
        if (c < best.c || (c === best.c && t > best.next)) best = { c, next: t };
      }
      return memo[key] = best;
    };
    const out = [{ from: 1 }]; let s = 1;
    for (let k = 0; k < n - 1; k++) { const r = f(k, s); if (!r.next) break; out.push({ from: r.next }); s = r.next; }
    return out;
  };
  T.rowKey = (v, x) => [v.name, v.from, v.to, x ? x.c + x.mm + x.col : ''].join('|');
  T.archOf = c => /^\s*[12]/.test(String(c || '')) ? 'U' : 'L';     // 11–28 upper, 31–48 lower
  T.totals = p => { const s = { U: 0, L: 0 }; (p.ipr || []).forEach(x => s[T.archOf(x.c)] += +x.mm || 0); return { U: Math.round(s.U * 10) / 10, L: Math.round(s.L * 10) / 10 }; };

  // ---- 3. build the Tx plan PDF ----
  // With the ArchForm report: its labels become "0.3mm <#4" in blue and the schedule goes under the chart.
  // Without it: a plain page with the same schedule. info: { ver, patient, doctor, clinic, caseId, prev (plan of the last version) }
  T.buildPdf = async function (archBytes, p, info) {
    const L = await T.pdflib();
    const { rgb, StandardFonts } = L;
    let doc, page, W, H, k;
    if (archBytes) { doc = await L.PDFDocument.load(archBytes.slice(0)); page = doc.getPage(0); ({ width: W, height: H } = page.getSize()); }
    else { doc = await L.PDFDocument.create(); page = doc.addPage([595, 842]); W = 595; H = 842; }
    k = W / 595;                                            // ArchForm pages are drawn at about 3.4× A4
    const f = await doc.embedFont(StandardFonts.Helvetica), fb = await doc.embedFont(StandardFonts.HelveticaBold);
    const blue = rgb(0.10, 0.40, 0.82), red = rgb(0.85, 0.15, 0.15), ink = rgb(0.1, 0.1, 0.1), grey = rgb(0.45, 0.45, 0.45);
    const sch = T.schedule(p);
    const doBefore = {}; sch.forEach(v => v.ipr.forEach(x => doBefore[x.c + '|' + x.col] = v.from));
    // sizes are A4 points; k scales them to this page
    const text = (s, x, y, size, font, color) => page.drawText(String(s).replace(/·/g, '-'), { x, y, size: size * k, font: font || f, color: color || ink });
    const wid = (s, size, font) => (font || f).widthOfTextAtSize(String(s), size * k);
    let y;
    if (archBytes) {
      (p.ipr || []).forEach(x => {
        if (!x.pos) return;
        const box = r => r && page.drawRectangle({ x: r[0] - 8, y: r[1] - 8, width: r[2] + 16, height: r[3] + 12, color: rgb(1, 1, 1) });
        box(x.pos.a); box(x.pos.t);
        const cx = x.pos.a[0] + x.pos.a[2] / 2, a = String(x.mm), b = '<#' + (doBefore[x.c + '|' + x.col] || x.col);
        text(a, cx - wid(a, 8.5, fb) / 2, x.pos.a[1], 8.5, fb, blue);
        if (x.pos.t) text(b, cx - wid(b, 8.5, fb) / 2, x.pos.t[1], 8.5, fb, blue);
      });
      const ys = (p.ipr || []).filter(x => x.pos).map(x => Math.min(x.pos.a[1], x.pos.t ? x.pos.t[1] : 1e9));
      y = (ys.length ? Math.min(...ys) : H * 0.55) - 40 * k;
      text('0.3 <#4', 30 * k, y, 7, fb, blue); text('= IPR amount (mm), do BEFORE patient starts that set', 30 * k + wid('0.3 <#4  ', 7, fb), y, 7, f, ink);
      y -= 36 * k;
    } else {
      text('CLEAR ALIGNER TREATMENT PLAN', 30, H - 50, 15, fb);
      text((info.patient || '') + '   -   ' + (info.doctor || '') + '   -   ' + (info.clinic || ''), 30, H - 72, 9, f, grey);
      text('Upper sets: ' + (p.U || 0) + '    Lower sets: ' + (p.L || 0), 30, H - 88, 9, f, grey);
      y = H - 125;
    }
    const tag = (info.caseId || '') + ' · Tx plan v' + (info.ver || 1) + (info.draft ? ' · DRAFT' : '');
    if (archBytes) text(tag, 30 * k, H - 92 * k, 8, fb, info.draft ? red : grey); else text(tag, W - 30 - wid(tag, 8), H - 30, 8, f, info.draft ? red : grey);
    // the schedule table (same columns as Dr Bobby's IPR plan)
    const X = [0.05, 0.27, 0.405, 0.505, 0.585, 0.69].map(r => r * W), lh = 14 * k, x0 = X[0] - 4 * k, x1 = W - X[0] + 4 * k;
    text('IPR Visit Schedule', X[0], y, 11, fb); y -= lh * 1.5;
    page.drawRectangle({ x: x0, y: y - 4 * k, width: x1 - x0, height: lh, color: rgb(0.91, 0.93, 0.97) });
    ['Visit', 'Aligners given', 'IPR contact', 'IPR', 'Do before', 'Expected collision'].forEach((h, i) => text(h, X[i], y, 8, fb));
    y -= lh * 1.1;
    const prevKeys = info.prev ? (() => { const st = new Set(); T.schedule(info.prev).forEach(v => { st.add(T.rowKey(v)); v.ipr.forEach(x => st.add(T.rowKey(v, x))); }); return st; })() : null;
    sch.forEach(v => {
      (v.ipr.length ? v.ipr : [null]).forEach((x, j) => {
        if (prevKeys && !prevKeys.has(T.rowKey(v, x))) page.drawRectangle({ x: x0, y: y - 4 * k, width: x1 - x0, height: lh, color: rgb(1, 0.95, 0.8) });
        if (j === 0) { text(v.name, X[0], y, 8, fb); text('Set ' + v.from + (v.to > v.from ? '-' + v.to : ''), X[1], y, 8); }
        if (x) {
          text(x.c + ' (' + (T.archOf(x.c) === 'U' ? 'Upper' : 'Lower') + ')', X[2], y, 8);
          text(x.mm + 'mm', X[3], y, 8, fb, blue); text('<#' + v.from, X[4], y, 8, fb, blue); text('#' + x.col, X[5], y, 8, fb, red);
        } else text('No IPR at this visit', X[2], y, 8, f, grey);
        y -= lh;
      });
      page.drawLine({ start: { x: x0, y: y + lh - 5 * k }, end: { x: x1, y: y + lh - 5 * k }, thickness: 0.5 * k, color: rgb(0.6, 0.6, 0.6) });
    });
    const tt = T.totals(p), max = Math.max(...sch.map(v => v.to - v.from + 1), 0);
    y -= lh * 0.4;
    text('Total IPR: Upper ' + tt.U + 'mm  |  Lower ' + tt.L + 'mm  -  ' + sch.length + ' visit' + (sch.length === 1 ? '' : 's') + ', max ' + max + ' sets per collection.', X[0], y, 7.5);
    if (p.extra) { y -= lh; text(String(p.extra).slice(0, 160), X[0], y, 7.5, f, grey); }
    if (prevKeys) { y -= lh; text('Highlighted rows changed since version ' + (info.ver - 1) + '.', X[0], y, 7.5, f, rgb(0.48, 0.35, 0)); }
    return await doc.save();
  };

  // ---- 4. draw a PDF on screen (pages as pictures; works on every phone) ----
  T.render = async function (bytes, box) {
    const lib = await T.pdfjs();
    const doc = await lib.getDocument({ data: bytes.slice(0) }).promise;
    const frag = document.createElement('div');
    for (let i = 1; i <= doc.numPages; i++) {
      const pg = await doc.getPage(i);
      const w = Math.max(280, box.clientWidth || 360), v1 = pg.getViewport({ scale: 1 });
      const vp = pg.getViewport({ scale: (w / v1.width) * Math.min(2, window.devicePixelRatio || 1) });
      const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      c.style.cssText = 'width:100%;display:block;margin:0 0 8px;background:#fff;box-shadow:0 1px 6px #0003';
      await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      frag.appendChild(c);
    }
    box.innerHTML = ''; box.appendChild(frag);
  };
  T.b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  return T;
})();
