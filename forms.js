/* =========================================================
   FORMS — modal nhập liệu (lịch dạy, thu chi, thu dự đoán)
   Thao tác thật trên DATA rồi re-render.
   ========================================================= */

/* ---------- modal infra ---------- */
function openModal(html) {
  closeModal();
  const s = document.createElement('div');
  s.className = 'modal-scrim';
  s.id = 'modalScrim';
  s.innerHTML = html;
  document.body.appendChild(s);
  s.addEventListener('mousedown', (e) => { if (e.target === s) closeModal(); });
  document.addEventListener('keydown', escClose);
  // focus first field
  const first = s.querySelector('input, select, textarea');
  if (first) setTimeout(() => first.focus(), 60);
}
function escClose(e) { if (e.key === 'Escape') closeModal(); }
function closeModal() {
  const s = document.getElementById('modalScrim');
  if (s) s.remove();
  document.removeEventListener('keydown', escClose);
}
window.openModal = openModal;
window.closeModal = closeModal;

/* segmented picker inside forms */
function pickSeg(btn, group) {
  document.querySelectorAll(`[data-seg="${group}"]`).forEach(b => b.classList.remove('active', 'in', 'out'));
  const v = btn.dataset.val;
  btn.classList.add('active');
  document.getElementById(group).value = v;
  if (group === 'txnType') {
    btn.classList.add(v === 'in' ? 'in' : 'out');
    updateTxnCats(v);
    const w = document.getElementById('tf-expwrap');
    if (w) {
      if (v === 'in') { w.style.display = ''; }
      else {
        w.style.display = 'none';
        const l = document.getElementById('tf-explink'); if (l) l.value = '';
        const p = document.getElementById('tf-pred'); if (p) p.value = '';
        document.querySelectorAll('.exp-chip').forEach(b => b.classList.remove('active'));
        updateTxnDiff();
      }
    }
  }
}
window.pickSeg = pickSeg;

function toast(msg) {
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:var(--ink);color:#fff;padding:12px 22px;border-radius:12px;font-size:14px;font-weight:600;z-index:400;box-shadow:var(--shadow-lg);animation:pop .25s';
  document.body.appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; }, 1800);
  setTimeout(() => t.remove(), 2200);
}

function fmtDateInput(v) {
  if (!v) return 'Hôm nay';
  const [y, m, d] = v.split('-');
  return `${d}/${m}/${y}`;
}
function modeIcon(m) { return icon(m === 'on' ? 'video' : 'pin'); }
function fmtDMY(iso) { if (!iso) return ''; const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; }
function fmtRange(c) {
  if (c.dateFrom && c.dateTo) return `${fmtDMY(c.dateFrom)} → ${fmtDMY(c.dateTo)}`;
  if (c.dateFrom) return `từ ${fmtDMY(c.dateFrom)}`;
  if (c.dateTo) return `đến ${fmtDMY(c.dateTo)}`;
  return '';
}

/* ================= FORM: LỊCH DẠY (thêm / giữ chỗ / sửa) ================= */
function checkClassConflict(editId) {
  const day = parseInt(document.getElementById('cf-day').value);
  const start = document.getElementById('cf-start').value;
  const end = document.getElementById('cf-end').value;
  const warn = document.getElementById('cf-warn');
  const submit = document.getElementById('cf-submit');
  if (!warn || !submit) return;
  if (!start || !end || toMin(end) <= toMin(start)) {
    warn.className = 'cf-warn err'; warn.innerHTML = `${icon('alert')} Giờ kết thúc phải sau giờ bắt đầu.`;
    submit.disabled = true; return;
  }
  const cf = slotConflicts(day, toMin(start), toMin(end), editId || undefined);
  if (cf.length) {
    const items = cf.map(c => { const s = subjectById(c.s); return `<li>${c.start}–${c.end} · ${s.name} <span style="color:var(--muted)">(${c.school})</span></li>`; }).join('');
    warn.className = 'cf-warn err';
    warn.innerHTML = `${icon('alert')} <b>Trùng lịch — không thể ở hai nơi cùng lúc!</b><ul>${items}</ul>`;
    submit.disabled = true;
  } else {
    warn.className = 'cf-warn ok';
    warn.innerHTML = `${icon('check')} Khung giờ còn trống — có thể giữ chỗ an toàn.`;
    submit.disabled = false;
  }
}
window.checkClassConflict = checkClassConflict;

function openClassForm(editId) {
  const ed = editId ? DATA.schedule.classes.find(c => c.id === editId) : null;
  const subjOpts = DATA.subjects.map(s => `<option value="${s.id}" ${ed && ed.s === s.id ? 'selected' : ''}>${s.code} — ${s.name}</option>`).join("");
  const dayOpts = DATA.schedule.days.map((d, i) => `<option value="${i}" ${ed ? (ed.day === i ? 'selected' : '') : (d.today ? 'selected' : '')}>${d.label} (${d.date})</option>`).join("");
  const schoolOpts = (DATA.schedule.schools || []).map(s => `<option value="${s.name}">`).join("");
  const st = ed ? ed.status : 'reserved';
  const md = ed ? ed.mode : 'off';
  openModal(`
    <div class="modal">
      <div class="modal-h">
        <div class="m-ico" style="background:${hexA('#6366F1',0.13)};color:#6366F1">${icon('calendar')}</div>
        <div><h3>${ed ? 'Chỉnh sửa buổi dạy' : 'Thêm / giữ chỗ buổi dạy'}</h3><div class="m-sub">Giữ chỗ trước để tránh trùng lịch giữa các trường</div></div>
        <button class="close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-b">
        <div class="field"><label>Môn học</label><select id="cf-subj">${subjOpts}</select></div>
        <div class="field"><label>Trường</label><input id="cf-school" list="cf-schoollist" type="text" placeholder="VD: ĐH Bách Khoa" value="${ed ? ed.school : 'ĐH Bách Khoa'}"><datalist id="cf-schoollist">${schoolOpts}</datalist></div>
        <div class="field-row">
          <div class="field"><label>Thứ trong tuần</label><select id="cf-day" onchange="checkClassConflict('${editId||''}')">${dayOpts}</select></div>
          <div class="field"><label>Nhóm lớp</label><input id="cf-grp" type="text" placeholder="VD: Nhóm 01" value="${ed ? ed.grp : 'Nhóm 01'}"></div>
        </div>
        <div class="field-row">
          <div class="field"><label>Giờ bắt đầu</label><input id="cf-start" type="time" value="${ed ? ed.start : '07:00'}" step="900" onchange="checkClassConflict('${editId||''}')"></div>
          <div class="field"><label>Giờ kết thúc</label><input id="cf-end" type="time" value="${ed ? ed.end : '09:30'}" step="900" onchange="checkClassConflict('${editId||''}')"></div>
        </div>
        <div id="cf-warn" class="cf-warn"></div>
        <div class="field-row">
          <div class="field"><label>Áp dụng từ ngày</label><input id="cf-from" type="date" value="${ed && ed.dateFrom ? ed.dateFrom : ''}"></div>
          <div class="field"><label>Đến ngày</label><input id="cf-to" type="date" value="${ed && ed.dateTo ? ed.dateTo : ''}"></div>
        </div>
        <div class="lbl-hint" style="margin-top:-6px;font-size:12px">Khoảng thời gian buổi học lặp lại hằng tuần (đợt giảng / học kỳ). Để trống nếu chưa rõ.</div>
        <div class="field">
          <label>Trạng thái</label>
          <input type="hidden" id="cf-status" value="${st}">
          <div class="seg-field">
            <button type="button" class="seg-opt ${st==='reserved'?'active':''}" data-seg="cf-status" data-val="reserved" onclick="pickSeg(this,'cf-status')">${icon('lock')} Giữ chỗ</button>
            <button type="button" class="seg-opt ${st==='confirmed'?'active':''}" data-seg="cf-status" data-val="confirmed" onclick="pickSeg(this,'cf-status')">${icon('check')} Xác nhận đi dạy</button>
          </div>
        </div>
        <div class="field">
          <label>Hình thức</label>
          <input type="hidden" id="cf-mode" value="${md}">
          <div class="seg-field">
            <button type="button" class="seg-opt ${md==='off'?'active':''}" data-seg="cf-mode" data-val="off" onclick="pickSeg(this,'cf-mode')">${icon('pin')} Trực tiếp</button>
            <button type="button" class="seg-opt ${md==='on'?'active':''}" data-seg="cf-mode" data-val="on" onclick="pickSeg(this,'cf-mode')">${icon('video')} Online</button>
          </div>
        </div>
        <div class="field"><label>Phòng học / Link</label><input id="cf-room" type="text" placeholder="VD: D9-401 hoặc Google Meet" value="${ed ? ed.room : 'D9-401'}"></div>
        <div class="field"><label>Ghi chú (tuỳ chọn)</label><textarea id="cf-note" placeholder="VD: Nội dung buổi học, chương mục…">${ed ? (ed.note || '') : ''}</textarea></div>
      </div>
      <div class="modal-f">
        <button class="btn" onclick="closeModal()">Huỷ</button>
        <button class="btn btn-primary" id="cf-submit" onclick="submitClass('${editId||''}')">${icon('plus')} ${ed ? 'Lưu thay đổi' : 'Lưu vào TKB'}</button>
      </div>
    </div>`);
  checkClassConflict(editId);
}
function submitClass(editId) {
  const s = document.getElementById('cf-subj').value;
  const day = parseInt(document.getElementById('cf-day').value);
  const start = document.getElementById('cf-start').value;
  const end = document.getElementById('cf-end').value;
  const room = document.getElementById('cf-room').value.trim() || '—';
  const grp = document.getElementById('cf-grp').value.trim() || 'Nhóm 01';
  const school = document.getElementById('cf-school').value.trim() || 'ĐH Bách Khoa';
  const mode = document.getElementById('cf-mode').value;
  const status = document.getElementById('cf-status').value;
  const note = document.getElementById('cf-note').value.trim();
  const dateFrom = document.getElementById('cf-from').value;
  const dateTo = document.getElementById('cf-to').value;
  if (!start || !end || toMin(end) <= toMin(start)) { alert('Giờ kết thúc phải sau giờ bắt đầu.'); return; }
  if (dateFrom && dateTo && dateTo < dateFrom) { alert('Ngày kết thúc phải sau ngày bắt đầu của đợt giảng.'); return; }
  if (slotConflicts(day, toMin(start), toMin(end), editId || undefined).length) {
    alert('Khung giờ này bị trùng với một buổi khác. Vui lòng chọn giờ khác để tránh đăng ký nhầm.'); return;
  }
  if (editId) {
    const c = DATA.schedule.classes.find(x => x.id === editId);
    if (c) Object.assign(c, { s, day, start, end, room, grp, school, mode, status, note, dateFrom, dateTo });
    toast('✓ Đã cập nhật buổi dạy');
  } else {
    DATA.schedule.classes.push({ id: 'c' + Date.now(), s, day, start, end, room, grp, school, mode, status, note, dateFrom, dateTo });
    toast(status === 'reserved' ? '✓ Đã giữ chỗ trong thời khóa biểu' : '✓ Đã thêm buổi dạy đã xác nhận');
  }
  closeModal();
  navigate('schedule');
}
window.openClassForm = openClassForm;
window.submitClass = submitClass;

/* ----- chi tiết 1 buổi: xác nhận / chuyển giữ chỗ / sửa / xoá ----- */
function openSlotDetail(id) {
  const c = DATA.schedule.classes.find(x => x.id === id);
  if (!c) return;
  const s = subjectById(c.s); const tint = s.color;
  const reserved = c.status === 'reserved';
  const dayLabel = DATA.schedule.days[c.day].label;
  openModal(`
    <div class="modal">
      <div class="modal-h">
        <div class="m-ico" style="background:${hexA(tint,0.14)};color:${tint}">${icon(reserved ? 'lock' : 'calendar')}</div>
        <div><h3>${s.name}</h3><div class="m-sub">${dayLabel} · ${c.start} – ${c.end}</div></div>
        <button class="close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-b">
        <div class="slot-status ${reserved ? 'reserved' : 'confirmed'}">${icon(reserved ? 'lock' : 'check')} ${reserved ? 'Đang giữ chỗ — chưa xác nhận đi dạy' : 'Đã xác nhận đi dạy'}</div>
        <div class="kv">
          <div class="kv-row"><div class="k">Trường</div><div class="v"><span class="dot" style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${schoolColor(c.school)};margin-right:7px;vertical-align:middle"></span>${c.school}</div></div>
          <div class="kv-row"><div class="k">Phòng / Link</div><div class="v">${icon(c.mode === 'on' ? 'video' : 'pin')} ${c.room}</div></div>
          <div class="kv-row"><div class="k">Nhóm lớp</div><div class="v">${c.grp}</div></div>
          ${fmtRange(c) ? `<div class="kv-row"><div class="k">Đợt giảng</div><div class="v">${icon('calendar')} ${fmtRange(c)}</div></div>` : ''}
          ${c.note ? `<div class="kv-row"><div class="k">Ghi chú</div><div class="v">${c.note}</div></div>` : ''}
        </div>
      </div>
      <div class="modal-f" style="justify-content:space-between">
        <button class="btn" onclick="deleteSlot('${c.id}')" style="color:#BE123C">${icon('trash')} Xoá</button>
        <div style="display:flex;gap:10px">
          <button class="btn" onclick="openClassForm('${c.id}')">${icon('edit')} Sửa</button>
          ${reserved
            ? `<button class="btn btn-primary" onclick="confirmSlot('${c.id}')">${icon('check')} Xác nhận đi dạy</button>`
            : `<button class="btn" onclick="revertSlot('${c.id}')">${icon('lock')} Chuyển về giữ chỗ</button>`}
        </div>
      </div>
    </div>`);
}
function confirmSlot(id) { const c = DATA.schedule.classes.find(x => x.id === id); if (c) c.status = 'confirmed'; closeModal(); navigate('schedule'); toast('✓ Đã xác nhận đi dạy buổi này'); }
function revertSlot(id) { const c = DATA.schedule.classes.find(x => x.id === id); if (c) c.status = 'reserved'; closeModal(); navigate('schedule'); toast('Đã chuyển buổi này về giữ chỗ'); }
function deleteSlot(id) { DATA.schedule.classes = DATA.schedule.classes.filter(x => x.id !== id); closeModal(); navigate('schedule'); toast('Đã xoá khỏi thời khóa biểu'); }
window.openSlotDetail = openSlotDetail;
window.confirmSlot = confirmSlot;
window.revertSlot = revertSlot;
window.deleteSlot = deleteSlot;

/* ================= FORM: THU / CHI ================= */
const TXN_CATS = {
  out: ["Ăn uống", "Hóa đơn & tiện ích", "Di chuyển", "Mua sắm", "Giải trí", "Sức khỏe", "Giáo dục", "Thanh toán thẻ tín dụng", "Chuyển tiết kiệm", "Khác"],
  in: ["Lương", "Thu nhập khác"],
};
function updateTxnCats(type) {
  const sel = document.getElementById('tf-cat');
  if (!sel) return;
  sel.innerHTML = TXN_CATS[type].map(c => `<option value="${c}">${c}</option>`).join("");
}

/* danh sách khoản thu dự đoán để chọn khi ghi thu thực tế */
function expectedPickerHTML() {
  const exp = DATA.finance.expected;
  if (!exp.length) {
    return `<div class="exp-pick-empty">${icon('target')} Chưa có khoản thu dự đoán nào.</div>`;
  }
  return `<div class="exp-pick">${exp.map(e => `
    <button type="button" class="exp-chip" data-exp="${e.id}" onclick="pickExpected('${e.id}')">
      <span class="ec-name">${e.t}</span>
      <span class="ec-meta"><b class="num">+${fmtVND(e.amount)}</b> · ${e.date}</span>
    </button>`).join("")}</div>`;
}
/* chọn một khoản dự đoán -> điền sẵn form (số tiền có thể sửa lại theo thực tế) */
function pickExpected(id) {
  const e = DATA.finance.expected.find(x => x.id === id);
  if (!e) return;
  const link = document.getElementById('tf-explink');
  const pred = document.getElementById('tf-pred');
  const btn = document.querySelector(`.exp-chip[data-exp="${id}"]`);
  const already = link.value === id;
  document.querySelectorAll('.exp-chip').forEach(b => b.classList.remove('active'));
  if (already) { link.value = ''; pred.value = ''; updateTxnDiff(); return; }
  link.value = id;
  pred.value = e.amount;
  if (btn) btn.classList.add('active');
  document.getElementById('tf-name').value = e.t;
  const cat = document.getElementById('tf-cat');
  if ([...cat.options].some(o => o.value === e.cat)) cat.value = e.cat;
  document.getElementById('tf-amt').value = e.amount;
  const note = document.getElementById('tf-note');
  if (!note.value) note.value = e.note && e.note !== '—' ? e.note : '';
  updateTxnDiff();
  document.getElementById('tf-amt').focus();
  document.getElementById('tf-amt').select();
}
/* hiển thị chênh lệch giữa thực tế và dự đoán */
function updateTxnDiff() {
  const el = document.getElementById('tf-diff');
  if (!el) return;
  const link = document.getElementById('tf-explink').value;
  const pred = parseInt(document.getElementById('tf-pred').value || '0');
  if (!link || !pred) { el.innerHTML = ''; el.className = 'tf-diff'; return; }
  const amt = parseInt(document.getElementById('tf-amt').value || '0');
  const d = amt - pred;
  if (!amt) { el.innerHTML = `${icon('target')} Dự đoán: <b class="num">${fmtVND(pred)}</b>`; el.className = 'tf-diff'; return; }
  if (d === 0) { el.innerHTML = `${icon('equals')} Khớp với dự đoán <b class="num">${fmtVND(pred)}</b>`; el.className = 'tf-diff same'; }
  else if (d > 0) { el.innerHTML = `${icon('trendUp')} Cao hơn dự đoán <b class="num">${fmtVND(d)}</b> · dự đoán ${fmtVND(pred)}`; el.className = 'tf-diff up'; }
  else { el.innerHTML = `${icon('trendDown')} Thấp hơn dự đoán <b class="num">${fmtVND(Math.abs(d))}</b> · dự đoán ${fmtVND(pred)}`; el.className = 'tf-diff down'; }
}
window.pickExpected = pickExpected;
window.updateTxnDiff = updateTxnDiff;

function openTxnForm(type, preExpId) {
  openModal(`
    <div class="modal">
      <div class="modal-h">
        <div class="m-ico" style="background:${hexA(type==='in'?'#10B981':'#F43F5E',0.14)};color:${type==='in'?'#10B981':'#F43F5E'}">${icon(type==='in'?'arrowDown':'arrowUp')}</div>
        <div><h3>Ghi giao dịch</h3><div class="m-sub">Thêm một khoản thu hoặc chi thực tế</div></div>
        <button class="close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-b">
        <div class="field">
          <label>Loại giao dịch</label>
          <input type="hidden" id="txnType" value="${type}">
          <div class="seg-field">
            <button type="button" class="seg-opt ${type==='in'?'active in':''}" data-seg="txnType" data-val="in" onclick="pickSeg(this,'txnType')">${icon('arrowDown')} Thu thực tế</button>
            <button type="button" class="seg-opt ${type==='out'?'active out':''}" data-seg="txnType" data-val="out" onclick="pickSeg(this,'txnType')">${icon('arrowUp')} Chi thực tế</button>
          </div>
        </div>
        <div class="field" id="tf-expwrap" style="${type==='in'?'':'display:none'}">
          <label>Ghi nhận từ khoản thu dự đoán <span class="lbl-hint">· chọn để điền sẵn, số tiền có thể chênh lệch</span></label>
          ${expectedPickerHTML()}
        </div>
        <input type="hidden" id="tf-explink" value="">
        <input type="hidden" id="tf-pred" value="">
        <div class="field"><label>Tên giao dịch</label><input id="tf-name" type="text" placeholder="VD: Siêu thị, tiền điện, nhuận bút…"></div>
        <div class="field-row">
          <div class="field"><label>Danh mục</label><select id="tf-cat"></select></div>
          <div class="field"><label>Số tiền thực nhận (₫)</label><input id="tf-amt" type="number" min="0" step="1000" placeholder="0" oninput="updateTxnDiff()"></div>
        </div>
        <div id="tf-diff" class="tf-diff"></div>
        <div class="field-row">
          <div class="field"><label>Ngày</label><input id="tf-date" type="date"></div>
          <div class="field"><label>Ghi chú (tuỳ chọn)</label><input id="tf-note" type="text" placeholder="Mô tả ngắn"></div>
        </div>
      </div>
      <div class="modal-f">
        <button class="btn" onclick="closeModal()">Huỷ</button>
        <button class="btn btn-primary" onclick="submitTxn()">${icon('plus')} Lưu giao dịch</button>
      </div>
    </div>`);
  updateTxnCats(type);
  if (type === 'in' && preExpId) pickExpected(preExpId);
}
function submitTxn() {
  const type = document.getElementById('txnType').value;
  const t = document.getElementById('tf-name').value.trim();
  const cat = document.getElementById('tf-cat').value;
  const amount = parseInt(document.getElementById('tf-amt').value || '0');
  const date = fmtDateInput(document.getElementById('tf-date').value);
  const note = document.getElementById('tf-note').value.trim() || cat;
  const link = document.getElementById('tf-explink') ? document.getElementById('tf-explink').value : '';
  if (!t) { alert('Vui lòng nhập tên giao dịch.'); return; }
  if (!amount || amount <= 0) { alert('Vui lòng nhập số tiền hợp lệ.'); return; }
  const f = DATA.finance;
  f.transactions.unshift({ t, cat, note, date, amount, type });
  if (type === 'in') {
    f.balance += amount; f.monthIncome += amount;
    if (link) f.expected = f.expected.filter(e => e.id !== link); // dự đoán đã thành thực tế -> bỏ khỏi danh sách
  } else {
    f.balance -= amount;
    if (cat === 'Thanh toán thẻ tín dụng') {
      // Trả nợ thẻ: ví chính giảm, dư nợ tín dụng giảm — không tính vào chi tiêu tháng
      if (f.creditDebt !== undefined) f.creditDebt = Math.max(0, f.creditDebt - amount);
    } else if (cat === 'Chuyển tiết kiệm') {
      // Chuyển tiết kiệm: ví chính giảm, tiết kiệm tăng — không tính vào chi tiêu tháng
      if (f.savingBalance !== undefined) f.savingBalance += amount;
    } else {
      // Chi tiêu thông thường
      f.monthExpense += amount;
      const ex = f.categories.find(c => c.name === cat);
      if (ex) ex.amount += amount; else if (cat !== 'Khác') f.categories.push({ name: cat, amount });
    }
  }
  closeModal();
  navigate('ledger');
  const toastMsg = type === 'in'
    ? (link ? '✓ Đã ghi nhận khoản thu dự đoán thành thực tế' : '✓ Đã ghi khoản thu')
    : cat === 'Thanh toán thẻ tín dụng' ? '✓ Đã ghi thanh toán thẻ — dư nợ giảm'
    : cat === 'Chuyển tiết kiệm' ? '✓ Đã chuyển vào tiết kiệm'
    : '✓ Đã ghi khoản chi';
  toast(toastMsg);
}
window.openTxnForm = openTxnForm;
window.submitTxn = submitTxn;

/* ================= FORM: THU DỰ ĐOÁN ================= */
function openExpectedForm() {
  openModal(`
    <div class="modal">
      <div class="modal-h">
        <div class="m-ico" style="background:${hexA('#10B981',0.14)};color:#10B981">${icon('target')}</div>
        <div><h3>Thêm khoản thu dự đoán</h3><div class="m-sub">Thu nhập bạn dự kiến sẽ nhận trong tương lai</div></div>
        <button class="close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-b">
        <div class="field"><label>Tên khoản thu</label><input id="ef-name" type="text" placeholder="VD: Lương tháng tới, thù lao chấm thi…"></div>
        <div class="field-row">
          <div class="field"><label>Danh mục</label><select id="ef-cat"><option>Lương</option><option>Thu nhập khác</option></select></div>
          <div class="field"><label>Số tiền dự kiến (₫)</label><input id="ef-amt" type="number" min="0" step="1000" placeholder="0"></div>
        </div>
        <div class="field"><label>Ngày dự kiến nhận</label><input id="ef-date" type="date"></div>
        <div class="field">
          <label>Độ chắc chắn</label>
          <input type="hidden" id="ef-conf" value="Khả năng cao">
          <div class="seg-field">
            <button type="button" class="seg-opt" data-seg="ef-conf" data-val="Chắc chắn" onclick="pickSeg(this,'ef-conf')">Chắc chắn</button>
            <button type="button" class="seg-opt active" data-seg="ef-conf" data-val="Khả năng cao" onclick="pickSeg(this,'ef-conf')">Khả năng cao</button>
            <button type="button" class="seg-opt" data-seg="ef-conf" data-val="Dự kiến" onclick="pickSeg(this,'ef-conf')">Dự kiến</button>
          </div>
        </div>
        <div class="field"><label>Ghi chú (tuỳ chọn)</label><input id="ef-note" type="text" placeholder="Nguồn / lý do dự đoán"></div>
      </div>
      <div class="modal-f">
        <button class="btn" onclick="closeModal()">Huỷ</button>
        <button class="btn btn-primary" onclick="submitExpected()">${icon('plus')} Thêm dự đoán</button>
      </div>
    </div>`);
}
function submitExpected() {
  const t = document.getElementById('ef-name').value.trim();
  const cat = document.getElementById('ef-cat').value;
  const amount = parseInt(document.getElementById('ef-amt').value || '0');
  const date = fmtDateInput(document.getElementById('ef-date').value);
  const confidence = document.getElementById('ef-conf').value;
  const note = document.getElementById('ef-note').value.trim() || '—';
  if (!t) { alert('Vui lòng nhập tên khoản thu.'); return; }
  if (!amount || amount <= 0) { alert('Vui lòng nhập số tiền hợp lệ.'); return; }
  DATA.finance.expected.push({ id: 'e' + Date.now(), t, cat, amount, date, confidence, note });
  closeModal();
  navigate('ledger');
  toast('✓ Đã thêm khoản thu dự đoán');
}
window.openExpectedForm = openExpectedForm;
window.submitExpected = submitExpected;

/* ================= FORM: ĐỒ ÁN / ĐỀ ÁN ================= */
function openCapstoneForm() {
  const typeOpts = Object.keys(DATA.capstoneTypes).map(t => `<option value="${t}">${t}</option>`).join("");
  openModal(`
    <div class="modal">
      <div class="modal-h">
        <div class="m-ico" style="background:${hexA('#6366F1',0.13)};color:#6366F1">${icon('cap')}</div>
        <div><h3>Thêm đồ án / đề án</h3><div class="m-sub">Tự áp dụng sẵn các mốc công việc lặp lại</div></div>
        <button class="close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-b">
        <div class="field"><label>Tên đề tài</label><input id="pf-title" type="text" placeholder="VD: Nhận dạng chữ viết tay tiếng Việt…"></div>
        <div class="field-row">
          <div class="field"><label>Sinh viên / Học viên</label><input id="pf-student" type="text" placeholder="VD: Lê Thu Hà"></div>
          <div class="field"><label>Mã SV / lớp</label><input id="pf-code" type="text" placeholder="VD: 20020045"></div>
        </div>
        <div class="field-row">
          <div class="field"><label>Loại</label><select id="pf-type">${typeOpts}</select></div>
          <div class="field"><label>Học kỳ / khóa</label><input id="pf-term" type="text" placeholder="VD: HK2 · 2025–2026"></div>
        </div>
        <div class="cf-warn ok">${icon('checkSquare')} Sẽ tự thêm ${DATA.capstoneStages.length} mốc công việc chuẩn (chốt đề tài, đề cương, tiến độ, bảo vệ…) — bạn có thể tick dần.</div>
      </div>
      <div class="modal-f">
        <button class="btn" onclick="closeModal()">Huỷ</button>
        <button class="btn btn-primary" onclick="submitCapstone()">${icon('plus')} Thêm & áp dụng mốc</button>
      </div>
    </div>`);
}
function submitCapstone() {
  const title = document.getElementById('pf-title').value.trim();
  const student = document.getElementById('pf-student').value.trim();
  const code = document.getElementById('pf-code').value.trim() || '—';
  const type = document.getElementById('pf-type').value;
  const term = document.getElementById('pf-term').value.trim() || DATA.term;
  if (!title) { alert('Vui lòng nhập tên đề tài.'); return; }
  if (!student) { alert('Vui lòng nhập tên sinh viên / học viên.'); return; }
  const tasks = DATA.capstoneStages.map(t => ({ t, done: false }));
  DATA.capstone.unshift({ id: 'cap' + Date.now(), student, code, type, title, term, tasks, note: '' });
  closeModal();
  navigate('capstone');
  toast('✓ Đã thêm và áp dụng các mốc công việc');
}
window.openCapstoneForm = openCapstoneForm;
window.submitCapstone = submitCapstone;

/* ================= FORM: CÔNG VIỆC HÀNH CHÍNH ================= */
function openAdminForm() {
  const typeOpts = Object.keys(DATA.adminTypes).map(t => `<option value="${t}">${t}</option>`).join("");
  openModal(`
    <div class="modal">
      <div class="modal-h">
        <div class="m-ico" style="background:${hexA('#7C3AED',0.13)};color:#7C3AED">${icon('clipboard')}</div>
        <div><h3>Thêm công việc hành chính</h3><div class="m-sub">Đề cương, chương trình đào tạo, báo cáo, hồ sơ…</div></div>
        <button class="close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-b">
        <div class="field"><label>Tên công việc</label><input id="af-title" type="text" placeholder="VD: Chỉnh sửa đề cương môn…"></div>
        <div class="field-row">
          <div class="field"><label>Loại công việc</label><select id="af-type">${typeOpts}</select></div>
          <div class="field"><label>Hạn hoàn thành</label><input id="af-due" type="date"></div>
        </div>
        <div class="field">
          <label>Mức ưu tiên</label>
          <input type="hidden" id="af-prio" value="Trung bình">
          <div class="seg-field">
            <button type="button" class="seg-opt" data-seg="af-prio" data-val="Cao" onclick="pickSeg(this,'af-prio')">Cao</button>
            <button type="button" class="seg-opt active" data-seg="af-prio" data-val="Trung bình" onclick="pickSeg(this,'af-prio')">Trung bình</button>
            <button type="button" class="seg-opt" data-seg="af-prio" data-val="Thấp" onclick="pickSeg(this,'af-prio')">Thấp</button>
          </div>
        </div>
        <div class="field">
          <label>Trạng thái</label>
          <input type="hidden" id="af-status" value="todo">
          <div class="seg-field">
            <button type="button" class="seg-opt active" data-seg="af-status" data-val="todo" onclick="pickSeg(this,'af-status')">Cần làm</button>
            <button type="button" class="seg-opt" data-seg="af-status" data-val="doing" onclick="pickSeg(this,'af-status')">Đang thực hiện</button>
            <button type="button" class="seg-opt" data-seg="af-status" data-val="review" onclick="pickSeg(this,'af-status')">Chờ duyệt</button>
          </div>
        </div>
        <div class="field"><label>Ghi chú (tuỳ chọn)</label><textarea id="af-note" placeholder="VD: Cập nhật chuẩn đầu ra, nộp phòng đào tạo…"></textarea></div>
      </div>
      <div class="modal-f">
        <button class="btn" onclick="closeModal()">Huỷ</button>
        <button class="btn btn-primary" onclick="submitAdmin()">${icon('plus')} Thêm công việc</button>
      </div>
    </div>`);
}
function submitAdmin() {
  const title = document.getElementById('af-title').value.trim();
  const type = document.getElementById('af-type').value;
  const dueRaw = document.getElementById('af-due').value;
  const priority = document.getElementById('af-prio').value;
  const status = document.getElementById('af-status').value;
  const note = document.getElementById('af-note').value.trim();
  if (!title) { alert('Vui lòng nhập tên công việc.'); return; }
  if (!dueRaw) { alert('Vui lòng chọn hạn hoàn thành.'); return; }
  const progress = { todo: 0, doing: 50, review: 85, done: 100 }[status];
  DATA.admin.unshift({ id: 'a' + Date.now(), title, type, status, priority, due: dueRaw, progress, note });
  closeModal();
  navigate('admin');
  toast('✓ Đã thêm công việc hành chính');
}
window.openAdminForm = openAdminForm;
window.submitAdmin = submitAdmin;

/* ================= FORM: THÊM MÔN HỌC (giảng dạy hoặc đồ án điều phối) ================= */
const SUBJECT_PALETTE = [
  ["#6366F1", "#8B5CF6"], ["#0EA5A4", "#22D3EE"], ["#F59E0B", "#F97316"],
  ["#EC4899", "#F43F5E"], ["#7C3AED", "#A855F7"], ["#2563EB", "#06B6D4"],
];
const SCHOOL_PALETTE = ["#6366F1", "#0EA5A4", "#F59E0B", "#EC4899", "#7C3AED", "#2563EB", "#10B981"];
function ensureSchool(name) {
  if (!name) return;
  const list = DATA.schedule.schools || (DATA.schedule.schools = []);
  if (list.some(x => x.name === name)) return;
  list.push({ name, color: SCHOOL_PALETTE[list.length % SCHOOL_PALETTE.length] });
}
function pickSubjType(t) {
  document.getElementById('sf-type').value = t;
  document.querySelectorAll('[data-seg="sf-type"]').forEach(b => b.classList.toggle('active', b.dataset.val === t));
  const cr = document.getElementById('sf-creditdef');
  if (cr) cr.value = t === 'project' ? '6' : '3';
}
function pickSubjColor(i) {
  document.getElementById('sf-color').value = SUBJECT_PALETTE[i][0];
  document.getElementById('sf-color2').value = SUBJECT_PALETTE[i][1];
  document.querySelectorAll('.sf-sw').forEach((b, idx) => b.classList.toggle('active', idx === i));
}
window.pickSubjType = pickSubjType;
window.pickSubjColor = pickSubjColor;
function openSubjectForm() {
  const schoolOpts = (DATA.schedule.schools || []).map(s => `<option value="${s.name}">`).join("");
  const swatches = SUBJECT_PALETTE.map((p, i) =>
    `<button type="button" class="sf-sw ${i === 0 ? 'active' : ''}" style="background:linear-gradient(135deg,${p[0]},${p[1]})" onclick="pickSubjColor(${i})" aria-label="Màu ${i + 1}"></button>`).join("");
  openModal(`
    <div class="modal">
      <div class="modal-h">
        <div class="m-ico" style="background:${hexA('#6366F1',0.13)};color:#6366F1">${icon('book')}</div>
        <div><h3>Thêm môn học</h3><div class="m-sub">Môn giảng dạy hoặc môn đồ án/đề án bạn điều phối</div></div>
        <button class="close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-b">
        <div class="field">
          <label>Loại học phần</label>
          <input type="hidden" id="sf-type" value="course">
          <div class="seg-field">
            <button type="button" class="seg-opt active" data-seg="sf-type" data-val="course" onclick="pickSubjType('course')">${icon('book')} Môn giảng dạy</button>
            <button type="button" class="seg-opt" data-seg="sf-type" data-val="project" onclick="pickSubjType('project')">${icon('cap')} Đồ án / đề án</button>
          </div>
        </div>
        <div class="field-row">
          <div class="field"><label>Mã học phần</label><input id="sf-code" type="text" placeholder="VD: IT4999"></div>
          <div class="field"><label>Số tín chỉ</label><input id="sf-credits" type="number" min="1" max="12" value="3"><input type="hidden" id="sf-creditdef"></div>
        </div>
        <div class="field"><label>Tên học phần</label><input id="sf-name" type="text" placeholder="VD: Đồ án tốt nghiệp"></div>
        <div class="field">
          <label>Trường <span class="lbl-hint">· chọn trường có sẵn hoặc gõ tên trường mới</span></label>
          <input id="sf-school" list="sf-schoollist" type="text" placeholder="VD: ĐH Bách Khoa" value="ĐH Bách Khoa">
          <datalist id="sf-schoollist">${schoolOpts}</datalist>
        </div>
        <div class="field-row">
          <div class="field"><label>Số sinh viên</label><input id="sf-students" type="number" min="0" value="0"></div>
          <div class="field"><label id="sf-grouplb">Số nhóm</label><input id="sf-groups" type="number" min="0" value="1"></div>
        </div>
        <div class="field">
          <label>Màu nhận diện</label>
          <input type="hidden" id="sf-color" value="${SUBJECT_PALETTE[0][0]}">
          <input type="hidden" id="sf-color2" value="${SUBJECT_PALETTE[0][1]}">
          <div class="sf-swatches">${swatches}</div>
        </div>
        <div class="cf-warn ok" id="sf-hint" style="display:none">${icon('checkSquare')} Sẽ tự thêm ${DATA.subjectCoordStages.length} đầu việc điều phối chuẩn (phân công GV, Turnitin, hội đồng…) — bạn có thể tick dần.</div>
      </div>
      <div class="modal-f">
        <button class="btn" onclick="closeModal()">Huỷ</button>
        <button class="btn btn-primary" onclick="submitSubject()">${icon('plus')} Thêm môn học</button>
      </div>
    </div>`);
  // cập nhật nhãn + gợi ý theo loại
  const typeWatch = () => {
    const t = document.getElementById('sf-type').value;
    document.getElementById('sf-grouplb').textContent = t === 'project' ? 'Số GV hướng dẫn' : 'Số nhóm';
    document.getElementById('sf-hint').style.display = t === 'project' ? '' : 'none';
  };
  document.querySelectorAll('[data-seg="sf-type"]').forEach(b => b.addEventListener('click', () => setTimeout(typeWatch, 0)));
}
function submitSubject() {
  const type = document.getElementById('sf-type').value;
  const code = document.getElementById('sf-code').value.trim() || '—';
  const name = document.getElementById('sf-name').value.trim();
  const credits = parseInt(document.getElementById('sf-credits').value || '3');
  const school = document.getElementById('sf-school').value.trim() || 'ĐH Bách Khoa';
  const students = parseInt(document.getElementById('sf-students').value || '0');
  const groups = parseInt(document.getElementById('sf-groups').value || '0');
  const color = document.getElementById('sf-color').value;
  const color2 = document.getElementById('sf-color2').value;
  if (!name) { alert('Vui lòng nhập tên học phần.'); return; }
  ensureSchool(school);
  const id = (code !== '—' ? code.toLowerCase().replace(/[^a-z0-9]/g, '') : 'sub') + Date.now().toString().slice(-4);
  if (type === 'project') {
    DATA.subjects.push({
      id, code, name, type: 'project', school, role: 'Giảng viên điều phối',
      color, color2, credits, students, groups, weeks: DATA.term.replace('Học kỳ ', 'HK').replace(' · Năm học', ' ·'),
      desc: `Điều phối học phần ${name}: phân công hướng dẫn & phản biện, quản lý Turnitin, tổ chức báo cáo và bảo vệ.`,
      books: [], coord: DATA.subjectCoordStages.map(t => ({ t, done: false, due: '' })), note: '',
    });
    toast('✓ Đã thêm môn đồ án/đề án & áp dụng đầu việc điều phối');
  } else {
    DATA.subjects.push({
      id, code, name, type: 'course', school,
      color, color2, credits, students, groups, progress: 0, weeks: 'Tuần 1 / 15',
      desc: 'Học phần giảng dạy học kỳ này.',
      books: [], midterm: 'Chưa cập nhật nội dung thi giữa kỳ.', final: 'Chưa cập nhật nội dung thi cuối kỳ.',
    });
    toast('✓ Đã thêm môn học');
  }
  closeModal();
  navigate('subject:' + id);
}
window.openSubjectForm = openSubjectForm;
window.submitSubject = submitSubject;

/* ================= FORM: SỰ KIỆN TỔ CHỨC ================= */
function openEventForm() {
  const typeOpts = Object.keys(DATA.eventTypes).map(t => `<option value="${t}">${t}</option>`).join("");
  openModal(`
    <div class="modal">
      <div class="modal-h">
        <div class="m-ico" style="background:${hexA('#7C3AED',0.13)};color:#7C3AED">${icon('award')}</div>
        <div><h3>Thêm sự kiện tổ chức</h3><div class="m-sub">Cuộc thi, showcase, talkshow, workshop, hợp tác thương hiệu…</div></div>
        <button class="close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-b">
        <div class="field"><label>Tên sự kiện</label><input id="evf-title" type="text" placeholder="VD: TVCreate 2026 — Cuộc thi phim quảng cáo"></div>
        <div class="field-row">
          <div class="field"><label>Loại sự kiện</label><select id="evf-type">${typeOpts}</select></div>
          <div class="field"><label>Vai trò</label><input id="evf-role" type="text" placeholder="VD: Cố vấn chuyên môn / MC"></div>
        </div>
        <div class="field-row">
          <div class="field"><label>Địa điểm</label><input id="evf-place" type="text" placeholder="VD: ĐH Hoa Sen"></div>
          <div class="field"><label>Thời gian</label><input id="evf-date" type="text" placeholder="VD: Quý 2 · 2026"></div>
        </div>
        <div class="field">
          <label>Trạng thái</label>
          <input type="hidden" id="evf-status" value="upcoming">
          <div class="seg-field">
            <button type="button" class="seg-opt" data-seg="evf-status" data-val="planning" onclick="pickSeg(this,'evf-status')">Lên kế hoạch</button>
            <button type="button" class="seg-opt active" data-seg="evf-status" data-val="upcoming" onclick="pickSeg(this,'evf-status')">Sắp tới</button>
            <button type="button" class="seg-opt" data-seg="evf-status" data-val="done" onclick="pickSeg(this,'evf-status')">Đã tổ chức</button>
          </div>
        </div>
        <div class="cf-warn ok">${icon('checkSquare')} Sự kiện <b>sắp tới / đang lên kế hoạch</b> sẽ tự thêm ${DATA.eventStages.length} đầu việc tổ chức chuẩn (concept, ngân sách, truyền thông, tổng duyệt…).</div>
      </div>
      <div class="modal-f">
        <button class="btn" onclick="closeModal()">Huỷ</button>
        <button class="btn btn-primary" onclick="submitEvent()">${icon('plus')} Thêm sự kiện</button>
      </div>
    </div>`);
}
function submitEvent() {
  const title = document.getElementById('evf-title').value.trim();
  const type = document.getElementById('evf-type').value;
  const role = document.getElementById('evf-role').value.trim() || 'Tổ chức';
  const place = document.getElementById('evf-place').value.trim() || '—';
  const date = document.getElementById('evf-date').value.trim() || '—';
  const status = document.getElementById('evf-status').value;
  if (!title) { alert('Vui lòng nhập tên sự kiện.'); return; }
  const tasks = status === 'done' ? [] : DATA.eventStages.map(t => ({ t, done: false, due: '' }));
  DATA.events.unshift({ id: 'ev' + Date.now(), title, type, role, place, date, when: '', status, tasks, note: '' });
  closeModal();
  navigate('events');
  toast('✓ Đã thêm sự kiện tổ chức');
}
window.openEventForm = openEventForm;
window.submitEvent = submitEvent;

/* ================= FORMS: SỐ TIẾT KIỆM ================= */

/* --- Tạo sổ mới --- */
function openCreateSavingForm() {
  openModal(`
    <div class="modal">
      <div class="modal-h">
        <div class="m-ico" style="background:rgba(245,158,11,0.14);color:#F59E0B">💰</div>
        <div><h3>Tạo sổ tiết kiệm</h3><div class="m-sub">Ngân hàng, tiền mặt, hoặc vàng</div></div>
        <button class="close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-b">
        <div class="field"><label>Tên sổ</label><input id="svf-name" type="text" placeholder="VD: Tiết kiệm Techcombank, Vàng SJC…"></div>
        <div class="field-row">
          <div class="field">
            <label>Loại</label>
            <select id="svf-type">
              <option>Ngân hàng</option>
              <option>Tiền mặt</option>
              <option>Vàng</option>
            </select>
          </div>
          <div class="field"><label>Số dư ban đầu (₫)</label><input id="svf-balance" type="number" min="0" step="1000" placeholder="0"></div>
        </div>
        <div class="field"><label>Ghi chú (tuỳ chọn)</label><input id="svf-note" type="text" placeholder="VD: Kỳ hạn 6 tháng · lãi 5.8%/năm"></div>
      </div>
      <div class="modal-f">
        <button class="btn" onclick="closeModal()">Huỷ</button>
        <button class="btn btn-primary" onclick="submitCreateSaving()">${icon('plus')} Tạo sổ</button>
      </div>
    </div>`);
}
function submitCreateSaving() {
  const name = document.getElementById('svf-name').value.trim();
  const type = document.getElementById('svf-type').value;
  const balance = parseInt(document.getElementById('svf-balance').value || '0');
  const note = document.getElementById('svf-note').value.trim();
  if (!name) { alert('Vui lòng nhập tên sổ.'); return; }
  if (!DATA.finance.savingAccounts) DATA.finance.savingAccounts = [];
  DATA.finance.savingAccounts.push({ id: 'sv' + Date.now(), name, type, balance, note });
  closeModal();
  navigate('savings');
  toast('✓ Đã tạo sổ tiết kiệm');
}
window.openCreateSavingForm = openCreateSavingForm;
window.submitCreateSaving = submitCreateSaving;

/* --- Chuyển vào (deposit) --- */
function openDepositForm(savingId) {
  const acc = DATA.finance.savingAccounts.find(a => a.id === savingId);
  if (!acc) return;
  openModal(`
    <div class="modal">
      <div class="modal-h">
        <div class="m-ico" style="background:rgba(99,102,241,0.14);color:#6366F1">${icon('arrowDown')}</div>
        <div><h3>Chuyển vào tiết kiệm</h3><div class="m-sub">${acc.name}</div></div>
        <button class="close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-b">
        <div class="field">
          <label>Nguồn tiền</label>
          <select id="dep-source">
            <option value="wallet">Ví chính (${fmtVND(DATA.finance.balance)})</option>
            <option value="external">Nguồn bên ngoài (không trừ ví)</option>
          </select>
        </div>
        <div class="field"><label>Số tiền (₫)</label><input id="dep-amount" type="number" min="1" step="1000" placeholder="0"></div>
        <div class="field"><label>Ghi chú (tuỳ chọn)</label><input id="dep-note" type="text" placeholder="VD: Tiết kiệm tháng 6"></div>
      </div>
      <div class="modal-f">
        <button class="btn" onclick="closeModal()">Huỷ</button>
        <button class="btn btn-primary" onclick="submitDeposit('${savingId}')">${icon('arrowDown')} Chuyển vào</button>
      </div>
    </div>`);
}
function submitDeposit(savingId) {
  const acc = DATA.finance.savingAccounts.find(a => a.id === savingId);
  if (!acc) return;
  const source = document.getElementById('dep-source').value;
  const amount = parseInt(document.getElementById('dep-amount').value || '0');
  const note = document.getElementById('dep-note').value.trim() || 'Chuyển vào tiết kiệm';
  if (!amount || amount <= 0) { alert('Vui lòng nhập số tiền hợp lệ.'); return; }
  if (source === 'wallet') {
    if (amount > DATA.finance.balance) { alert('Số tiền vượt quá số dư ví chính.'); return; }
    // Trừ ví chính
    DATA.finance.balance -= amount;
    // Ghi vào lịch sử giao dịch (không tính vào chi tiêu tháng)
    DATA.finance.transactions.unshift({
      t: `Chuyển vào ${acc.name}`,
      cat: 'Chuyển tiết kiệm',
      note,
      date: 'Hôm nay',
      amount,
      type: 'out'
    });
  }
  // Cộng vào sổ tiết kiệm
  acc.balance += amount;
  closeModal();
  navigate('savings');
  toast(`✓ Đã chuyển ${fmtVND(amount)} vào ${acc.name}`);
}
window.openDepositForm = openDepositForm;
window.submitDeposit = submitDeposit;

/* --- Rút ra (withdraw) --- */
function openWithdrawForm(savingId) {
  const acc = DATA.finance.savingAccounts.find(a => a.id === savingId);
  if (!acc) return;
  openModal(`
    <div class="modal">
      <div class="modal-h">
        <div class="m-ico" style="background:rgba(244,63,94,0.14);color:#F43F5E">${icon('arrowUp')}</div>
        <div><h3>Rút ra từ tiết kiệm</h3><div class="m-sub">${acc.name} · ${fmtVND(acc.balance)}</div></div>
        <button class="close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-b">
        <div class="field">
          <label>Chuyển về</label>
          <select id="wd-dest">
            <option value="wallet">Ví chính</option>
            <option value="external">Nơi khác (không cộng ví)</option>
          </select>
        </div>
        <div class="field"><label>Số tiền (₫)</label><input id="wd-amount" type="number" min="1" step="1000" placeholder="0"></div>
        <div class="field"><label>Ghi chú (tuỳ chọn)</label><input id="wd-note" type="text" placeholder="VD: Rút tiêu dùng"></div>
      </div>
      <div class="modal-f">
        <button class="btn" onclick="closeModal()">Huỷ</button>
        <button class="btn" style="background:var(--c-expense);color:#fff;border-color:var(--c-expense)" onclick="submitWithdraw('${savingId}')">${icon('arrowUp')} Rút ra</button>
      </div>
    </div>`);
}
function submitWithdraw(savingId) {
  const acc = DATA.finance.savingAccounts.find(a => a.id === savingId);
  if (!acc) return;
  const dest = document.getElementById('wd-dest').value;
  const amount = parseInt(document.getElementById('wd-amount').value || '0');
  const note = document.getElementById('wd-note').value.trim() || 'Rút từ tiết kiệm';
  if (!amount || amount <= 0) { alert('Vui lòng nhập số tiền hợp lệ.'); return; }
  if (amount > acc.balance) { alert('Số tiền vượt quá số dư sổ tiết kiệm.'); return; }
  // Trừ sổ tiết kiệm
  acc.balance -= amount;
  if (dest === 'wallet') {
    // Cộng vào ví chính
    DATA.finance.balance += amount;
    DATA.finance.transactions.unshift({
      t: `Rút từ ${acc.name}`,
      cat: 'Thu nhập khác',
      note,
      date: 'Hôm nay',
      amount,
      type: 'in'
    });
  }
  closeModal();
  navigate('savings');
  toast(`✓ Đã rút ${fmtVND(amount)} từ ${acc.name}`);
}
window.openWithdrawForm = openWithdrawForm;
window.submitWithdraw = submitWithdraw;

/* --- Xoá sổ --- */
function deleteSavingAccount(savingId) {
  const acc = DATA.finance.savingAccounts.find(a => a.id === savingId);
  if (!acc) return;
  if (!confirm(`Xoá sổ "${acc.name}"? Hành động này không thể hoàn tác.`)) return;
  DATA.finance.savingAccounts = DATA.finance.savingAccounts.filter(a => a.id !== savingId);
  navigate('savings');
  toast('✓ Đã xoá sổ tiết kiệm');
}
window.deleteSavingAccount = deleteSavingAccount;
