// Case chat: one thread per case, doctor ↔ lab (server: chat.gs, tab Messages).
// Uses the mockup's Messages card on the case page. While the page is open the thread refreshes every 20 s.

function bdlChatSide(role) { return role === 'doctor' ? 'dr' : 'lab'; }

function bdlChatThreadHTML(c, role) {
  const side = bdlChatSide(role);
  if (!c.msgs.length) return '<p class="muted" style="font-size:13px">No messages yet.<br>Ask the ' + (role === 'doctor' ? 'lab' : 'doctor') + ' anything about this case here.<br>Everyone on this case sees the same thread.</p>';
  return c.msgs.map(m => {
    const mine = m.from === side;
    const fresh = m.isNew && !mine;
    return '<div class="msg ' + (mine ? 'me' : 'lab') + (fresh ? ' new' : '') + '"><small>' + esc(m.who) + ' · ' + esc(m.when) + (fresh ? ' · NEW' : '') + '</small>' + esc(m.text) + '</div>';
  }).join('');
}

function bdlChatPaint(hostId, c, role) {
  const th = document.getElementById(hostId + '-thread');
  if (!th) return;
  th.innerHTML = bdlChatThreadHTML(c, role);
  th.scrollTop = th.scrollHeight;
}

function bdlChatBadge() {
  const b = document.getElementById('drMsgBadge');
  if (b && typeof drThreads === 'function') b.textContent = drThreads().reduce((a, t) => a + t.unread, 0) || '';
}

sendCaseMsg = async function (code, hostId, role) {
  const input = document.getElementById(hostId + '-input');
  const text = input ? input.value.trim() : '';
  if (!text) return;
  const c = findCase(code);
  const btn = input.parentElement.querySelector('button');
  if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
  try {
    const r = await BDL.api('caseSend', { caseId: code, text: text, side: bdlChatSide(role) });
    c.msgs = bdlUiMsgs(r.messages);
    input.value = '';
    bdlChatPaint(hostId, c, role);
  } catch (e) {
    alert('Message not sent: ' + e.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Send'; }
  }
};

// Mark as read on the server, then keep the thread fresh while the case page stays open.
let bdlChatTimer = null;
async function bdlChatSync(hostId, code, role) {
  const c = findCase(code);
  if (!c || !document.getElementById(hostId + '-thread')) return false;
  const r = await BDL.api('caseRead', { caseId: code, side: bdlChatSide(role) });
  const before = c.msgs.map(m => m.id).join();
  const fresh = bdlUiMsgs(r.messages);
  const other = bdlChatSide(role) === 'dr' ? 'lab' : 'dr';
  const seen = new Set(c.msgs.map(m => m.id));
  fresh.forEach(m => { if (m.from === other) m.isNew = !seen.has(m.id); });   // highlight only what just arrived
  c.msgs = fresh;
  if (fresh.map(m => m.id).join() !== before) bdlChatPaint(hostId, c, role);
  bdlChatBadge();
  return true;
}

const _bdlChatRcd = renderCaseDetail;
renderCaseDetail = function (hostId, code, role) {
  const c = findCase(code);
  const other = bdlChatSide(role) === 'dr' ? 'lab' : 'dr';
  const unread = c ? c.msgs.some(m => m.from === other && m.isNew) : false;
  _bdlChatRcd(hostId, code, role);
  const th = document.getElementById(hostId + '-thread');
  if (!th || !c) return;
  th.scrollTop = th.scrollHeight;
  bdlChatBadge();
  if (unread) bdlChatSync(hostId, code, role).catch(() => {});
  clearInterval(bdlChatTimer);
  bdlChatTimer = setInterval(() => {
    if (document.hidden) return;
    if (!document.getElementById(hostId + '-thread') || findCase(code) !== c) { clearInterval(bdlChatTimer); return; }
    bdlChatSync(hostId, code, role).catch(() => {});
  }, 20000);
};

// Lab: the ✉ Messages menu lists every case thread (mockup view), unread first; badge = unread doctor messages.
BDL_LAB_NAV.push('msgs');
function bdlLabMsgBadge() {
  const b = document.getElementById('stMsgBadge');
  if (b) b.textContent = CASES.reduce((a, c) => a + unreadForLab(c), 0) || '';
}
const _bdlChatLabFill = bdlLabFill;
bdlLabFill = function (r) { _bdlChatLabFill(r); bdlLabMsgBadge(); };
const _bdlChatStaffShow = staffShow;
staffShow = function (v) { _bdlChatStaffShow(v); bdlLabMsgBadge(); };
(function () {                                                    // ✉ Messages sits right under Work Board
  const m = document.getElementById('stNav-msgs'), b = document.getElementById('stNav-board');
  if (m && b) b.after(m);
})();
