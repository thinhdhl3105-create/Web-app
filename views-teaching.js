/* =========================================================
   VIEWS — Mảng Giảng dạy
   ========================================================= */

/* -------- LỊCH DẠY (lưới theo giờ) -------- */
function toMin(t) { const [h, m] = t.split(':').map(Number); return h * 60 + m; }

/* phát hiện trùng lịch: cùng ngày + chồng giờ (bất kể trường — không thể ở 2 nơi cùng lúc) */
function slotConflicts(day, sMin, eMin, exceptId) {
  return DATA.schedule.classes.filter(c =>
    c.id !== exceptId && c.day === day &&
    sMin < toMin(c.end) && eMin > toMin(c.start)
  );
}
function schoolColor(name) {
  const s = (DATA.schedule.schools || []).find(x => x.name === name);
  return s ? s.color : '#94A3B8';
}

function renderSchedule() {
  const sc = DATA.schedule;
  const { start, end, rowMin } = sc.hours;
  const rowsPerHour = 60 / rowMin;
  const base = start * 60;

  // head
  let head = `<div class="corner"></div>`;
  sc.days.forEach(d => {
    head += `<div class="dhead ${d.today ? 'today' : ''}"><b>${d.label}</b><span>${d.date}${d.today ? ' · Hôm nay' : ''}</span></div>`;
  });

  // body: hour lines + labels + day columns + events
  let body = "";
  for (let h = start; h <= end; h++) {
    const row = (h - start) * rowsPerHour + 1;
    body += `<div class="cal-hour" style="grid-row:${row}">${String(h).padStart(2, '0')}:00</div>`;
    body += `<div class="cal-line" style="grid-row:${row}"></div>`;
  }
  sc.days.forEach((d, di) => {
    body += `<div class="cal-col ${d.today ? 'today' : ''}" style="grid-column:${di + 2}"></div>`;
  });
  sc.classes.forEach(c => {
    const s = subjectById(c.s);
    const rowStart = (toMin(c.start) - base) / rowMin + 1;
    const span = (toMin(c.end) - toMin(c.start)) / rowMin;
    const tint = s.color;
    const reserved = c.status === 'reserved';
    const style = reserved
      ? `grid-column:${c.day + 2};grid-row:${rowStart} / span ${span};color:${shade(tint)};border:1px dashed ${hexA(tint,0.55)};border-left:3px dashed ${tint};background:repeating-linear-gradient(45deg,${hexA(tint,0.14)},${hexA(tint,0.14)} 6px,${hexA(tint,0.03)} 6px,${hexA(tint,0.03)} 12px)`
      : `grid-column:${c.day + 2};grid-row:${rowStart} / span ${span};background:${hexA(tint, 0.11)};border-left-color:${tint};color:${shade(tint)}`;
    body += `<div class="cal-ev ${reserved ? 'reserved' : ''}" style="${style}" onclick="openSlotDetail('${c.id}')">
      ${reserved ? `<span class="ce-tag">${icon('lock')} Giữ chỗ</span>` : ''}
      <div class="ce-time">${c.start} – ${c.end}</div>
      <div class="ce-name">${s.name}</div>
      <div class="ce-meta">${icon(c.mode === 'on' ? 'video' : 'pin')} ${c.room} · ${c.grp}</div>
      ${reserved && fmtRange(c) ? `<div class="ce-range">${icon('calendar')} ${fmtDMY(c.dateFrom)} – ${fmtDMY(c.dateTo)}</div>` : ''}
      <div class="ce-school"><span class="dot" style="background:${schoolColor(c.school)}"></span>${c.school}</div>
    </div>`;
  });

  const confirmed = sc.classes.filter(c => c.status !== 'reserved');
  const reservedList = sc.classes.filter(c => c.status === 'reserved');
  const schoolsUsed = [...new Set(sc.classes.map(c => c.school))];
  const confirmedHours = confirmed.reduce((a, c) => a + (toMin(c.end) - toMin(c.start)), 0) / 60;

  const schoolLegend = (sc.schools || []).filter(s => schoolsUsed.includes(s.name))
    .map(s => `<span class="sch-leg"><span class="dot" style="background:${s.color}"></span>${s.name}</span>`).join("");

  return `
    <div class="grid cols-4">
      ${mstat('calendar', '#6366F1', 'Buổi đã xác nhận', confirmed.length, 'Chắc chắn lên lớp tuần này')}
      ${mstat('lock', '#F59E0B', 'Slot đang giữ chỗ', reservedList.length, 'Chờ xác nhận phân công')}
      ${mstat('layers', '#0EA5A4', 'Số trường giảng dạy', schoolsUsed.length, schoolsUsed.join(' · '))}
      ${mstat('clock', '#EC4899', 'Giờ dạy đã chốt', confirmedHours.toFixed(1).replace('.', ','), 'Tổng thời lượng đã xác nhận')}
    </div>

    <div class="card">
      <div class="card-h">
        <div><h3>Thời khóa biểu tuần này</h3><div class="sub">01/06 – 06/06/2026 · ${DATA.term}</div></div>
        <div class="right">
          <button class="btn btn-primary" style="padding:9px 14px" onclick="openClassForm()">${icon('plus')} Thêm / giữ chỗ</button>
        </div>
      </div>
      <div class="cal-legend">
        <span class="cl-item"><span class="cl-sw solid"></span>Đã xác nhận đi dạy</span>
        <span class="cl-item"><span class="cl-sw hatch"></span>Giữ chỗ (chưa chắc chắn)</span>
        <span class="cl-sep"></span>
        ${schoolLegend}
        <span class="cl-hint">${icon('pin')} Chạm vào buổi để xác nhận hoặc chỉnh sửa</span>
      </div>
      <div class="cal-wrap">
        <div class="cal-head">${head}</div>
        <div class="cal-body">${body}</div>
      </div>
    </div>`;
}

/* -------- MÔN HỌC (lưới) -------- */
function coordStat(s) {
  const list = s.coord || [];
  const done = list.filter(t => t.done).length;
  const total = list.length;
  return { done, total, pct: total ? Math.round(done / total * 100) : 0, next: list.find(t => !t.done) };
}
function renderSubjects() {
  const cards = DATA.subjects.map(s => {
    if (s.type === 'project') {
      const cs = coordStat(s);
      return `<div class="subj-card project" onclick="navigate('subject:${s.id}')">
        <div class="top" style="background:linear-gradient(135deg, ${s.color}, ${s.color2})">
          <span class="subj-badge">${icon('cap')} Điều phối</span>
          <div class="code">${s.code} · ${s.credits} tín chỉ</div>
          <div class="name">${s.name}</div>
        </div>
        <div class="bot">
          <div class="row">${icon('users')} ${s.students} sinh viên · ${s.groups} GVHD</div>
          <div class="row">${icon('layers')} ${s.school}</div>
          <div>
            <div class="cr-top" style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;color:var(--muted)">
              <span>Đầu việc điều phối</span><b class="num" style="color:${s.color}">${cs.done}/${cs.total}</b>
            </div>
            <div class="bar"><i style="width:${cs.pct}%;background:linear-gradient(90deg,${s.color},${s.color2})"></i></div>
            ${cs.next ? `<div class="subj-next" style="color:${shade(s.color,-20)};background:${hexA(s.color,0.09)}">${icon('target')} Tiếp theo: <b>${cs.next.t}</b></div>` : `<div class="subj-next done">${icon('checkCircle')} Đã hoàn tất điều phối</div>`}
          </div>
        </div>
      </div>`;
    }
    return `
    <div class="subj-card" onclick="navigate('subject:${s.id}')">
      <div class="top" style="background:linear-gradient(135deg, ${s.color}, ${s.color2})">
        <div class="code">${s.code} · ${s.credits} tín chỉ</div>
        <div class="name">${s.name}</div>
      </div>
      <div class="bot">
        <div class="row">${icon('users')} ${s.students} sinh viên · ${s.groups} nhóm</div>
        <div class="row">${icon('layers')} ${s.school}</div>
        <div class="row">${icon('book')} ${s.books.length} tài liệu giảng dạy</div>
        <div>
          <div class="cr-top" style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;color:var(--muted)">
            <span>Tiến độ · ${s.weeks}</span><b class="num" style="color:${s.color}">${s.progress}%</b>
          </div>
          <div class="bar"><i style="width:${s.progress}%;background:linear-gradient(90deg,${s.color},${s.color2})"></i></div>
        </div>
      </div>
    </div>`;
  }).join("");

  return `
    <div class="card-h" style="padding:0 2px 4px">
      <div><h3>Học phần đang phụ trách</h3><div class="sub">Môn giảng dạy & các môn đồ án/đề án bạn điều phối</div></div>
      <div class="right"><button class="btn btn-primary" style="padding:9px 14px" onclick="openSubjectForm()">${icon('plus')} Thêm môn học</button></div>
    </div>
    <div class="grid cols-2">${cards}</div>`;
}

/* -------- CHI TIẾT MÔN HỌC -------- */
/* danh sách lớp đang dạy của một môn — lấy trực tiếp từ thời khóa biểu */
function subjectClassList(s) {
  const cls = DATA.schedule.classes.filter(c => c.s === s.id);
  if (!cls.length) return `<div class="hint" style="padding:10px 0">Chưa có lớp nào trong thời khóa biểu cho môn này.</div>`;
  return cls.map(c => {
    const day = DATA.schedule.days[c.day] ? DATA.schedule.days[c.day].label : '';
    const reserved = c.status === 'reserved';
    return `<div class="cls-item" onclick="navigate('schedule')">
      <div class="cls-grp" style="background:${hexA(s.color,0.12)};color:${shade(s.color,-20)}">${c.grp}</div>
      <div class="cls-body">
        <div class="cls-top"><b>${day} · ${c.start}–${c.end}</b>${reserved ? `<span class="pill tint-on" style="padding:2px 8px">${icon('lock')} Giữ chỗ</span>` : ''}</div>
        <div class="cls-meta">${icon(c.mode === 'on' ? 'video' : 'pin')} ${c.room} · <span class="dot" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${schoolColor(c.school)};margin:0 5px -1px"></span>${c.school}</div>
      </div>
    </div>`;
  }).join('');
}
function renderSubjectDetail(id) {
  const s = subjectById(id);
  if (!s) return `<div class="card">Không tìm thấy môn học.</div>`;

  if (s.type === 'project') return renderProjectSubjectDetail(s);

  const books = s.books.map(b => `
    <div class="doc-item">
      <div class="di-ico" style="background:${hexA(s.color,0.12)};color:${s.color}">${icon('doc2')}</div>
      <div class="body"><div class="t">${b.t}</div><div class="m">${b.m}</div></div>
      <button class="di-act" title="Tải về">${icon('download')}</button>
    </div>`).join("");

  return `
    <a class="back-link" onclick="navigate('subjects')">${icon('arrowLeft')} Tất cả môn học</a>
    <div class="detail-hero" style="background:linear-gradient(135deg, ${s.color}, ${s.color2})">
      <div class="code">${s.code} · ${s.credits} tín chỉ</div>
      <h2>${s.name}</h2>
      <p style="opacity:.92;max-width:560px;font-size:14.5px;margin-bottom:16px">${s.desc}</p>
      <div class="hero-meta">
        <div class="hm">${icon('users')} ${s.students} sinh viên</div>
        <div class="hm">${icon('layers')} ${s.groups} nhóm lớp</div>
        <div class="hm">${icon('calendar')} ${s.weeks}</div>
      </div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <div class="card-h"><h3>Thông tin môn học</h3></div>
        <div class="kv">
          <div class="kv-row"><div class="k">Mã môn học</div><div class="v num">${s.code}</div></div>
          <div class="kv-row"><div class="k">Số tín chỉ</div><div class="v">${s.credits} tín chỉ</div></div>
          <div class="kv-row"><div class="k">Sĩ số</div><div class="v">${s.students} sinh viên · ${s.groups} nhóm</div></div>
          <div class="kv-row"><div class="k">Học kỳ</div><div class="v">${DATA.term}</div></div>
          <div class="kv-row"><div class="k">Tiến độ</div><div class="v" style="flex:1">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px"><span>${s.weeks}</span><b class="num" style="color:${s.color}">${s.progress}%</b></div>
            <div class="bar"><i style="width:${s.progress}%;background:linear-gradient(90deg,${s.color},${s.color2})"></i></div>
          </div></div>
        </div>
      </div>
      <div class="card">
        <div class="card-h"><h3>Tài liệu & giáo trình</h3><div class="right"><button class="btn" style="padding:7px 12px">${icon('plus')} Thêm</button></div></div>
        ${books}
      </div>
    </div>

    <div class="card">
      <div class="card-h">
        <div><h3>Danh sách lớp đang dạy</h3><div class="sub">${s.groups} nhóm lớp · đồng bộ với thời khóa biểu</div></div>
        <div class="right"><button class="btn" style="padding:7px 12px" onclick="openClassForm()">${icon('plus')} Thêm lớp</button></div>
      </div>
      <div class="cls-list">${subjectClassList(s)}</div>
    </div>

    <div class="grid cols-2">
      <div class="card" style="border-top:3px solid ${s.color}">
        <div class="card-h"><div class="di-ico" style="background:${hexA(s.color,0.12)};color:${s.color};width:36px;height:36px;border-radius:10px">${icon('edit')}</div><h3>Nội dung thi Giữa kỳ</h3></div>
        <p style="font-size:14.5px;color:var(--ink-2);line-height:1.65">${s.midterm}</p>
      </div>
      <div class="card" style="border-top:3px solid ${s.color2}">
        <div class="card-h"><div class="di-ico" style="background:${hexA(s.color2,0.14)};color:${s.color2};width:36px;height:36px;border-radius:10px">${icon('award')}</div><h3>Nội dung thi Cuối kỳ</h3></div>
        <p style="font-size:14.5px;color:var(--ink-2);line-height:1.65">${s.final}</p>
      </div>
    </div>`;
}

/* -------- CHI TIẾT MÔN ĐỒ ÁN / ĐỀ ÁN (điều phối) -------- */
function coordDue(iso, done) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const due = new Date(y, m - 1, d);
  const today = new Date(2026, 5, 3); // 03/06/2026
  const txt = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
  if (done) return { txt: `Đã xong`, cls: 'done', ic: 'checkCircle' };
  const n = Math.round((due - today) / 86400000);
  if (n < 0) return { txt: `Quá hạn ${Math.abs(n)} ngày`, cls: 'over', ic: 'alert' };
  if (n === 0) return { txt: 'Đến hạn hôm nay', cls: 'over', ic: 'alert' };
  if (n <= 5) return { txt: `Còn ${n} ngày`, cls: 'soon', ic: 'clock' };
  return { txt: `Hạn ${txt}`, cls: 'ok', ic: 'calendar' };
}
function renderProjectSubjectDetail(s) {
  const cs = coordStat(s);
  const docs = (s.books || []).map(b => `
    <div class="doc-item">
      <div class="di-ico" style="background:${hexA(s.color,0.12)};color:${s.color}">${icon('doc2')}</div>
      <div class="body"><div class="t">${b.t}</div><div class="m">${b.m}</div></div>
      <button class="di-act" title="Tải về">${icon('download')}</button>
    </div>`).join("");

  const checklist = s.coord.map((t, i) => {
    const due = coordDue(t.due, t.done);
    return `
    <div class="coord-task ${t.done ? 'done' : ''}">
      <button type="button" class="ct-check" onclick="toggleCoordTask('${s.id}',${i})" title="${t.done ? 'Bỏ hoàn thành' : 'Đánh dấu hoàn thành'}">
        <span class="cap-box" style="${t.done ? `background:${s.color};border-color:${s.color}` : ''}">${t.done ? icon('check') : ''}</span>
      </button>
      <div class="ct-main">
        <span class="cap-tt">${t.t}</span>
        ${due ? `<span class="ct-due ${due.cls}">${icon(due.ic)} ${due.txt}</span>` : ''}
      </div>
      <div class="ct-acts">
        <label class="ct-datebtn" title="Đặt / sửa hạn hoàn thành">${icon('calendar')}
          <input type="date" value="${t.due || ''}" onchange="setCoordDue('${s.id}',${i},this.value)">
        </label>
        <button class="ct-act" onclick="editCoordTask('${s.id}',${i})" title="Sửa nội dung">${icon('edit')}</button>
        <button class="ct-act danger" onclick="deleteCoordTask('${s.id}',${i})" title="Xoá đầu việc">${icon('trash')}</button>
      </div>
    </div>`;
  }).join("");

  return `
    <a class="back-link" onclick="navigate('subjects')">${icon('arrowLeft')} Tất cả môn học</a>
    <div class="detail-hero" style="background:linear-gradient(135deg, ${s.color}, ${s.color2})">
      <div class="code">${s.code} · ${s.credits} tín chỉ · ${s.role || 'Giảng viên điều phối'}</div>
      <h2>${s.name}</h2>
      <p style="opacity:.92;max-width:600px;font-size:14.5px;margin-bottom:16px">${s.desc}</p>
      <div class="hero-meta">
        <div class="hm">${icon('users')} ${s.students} sinh viên</div>
        <div class="hm">${icon('cap')} ${s.groups} GVHD</div>
        <div class="hm">${icon('layers')} ${s.school}</div>
        <div class="hm">${icon('calendar')} ${s.weeks}</div>
      </div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <div class="card-h"><h3>Thông tin điều phối</h3></div>
        <div class="kv">
          <div class="kv-row"><div class="k">Mã học phần</div><div class="v num">${s.code}</div></div>
          <div class="kv-row"><div class="k">Vai trò</div><div class="v">${s.role || 'Giảng viên điều phối'}</div></div>
          <div class="kv-row"><div class="k">Trường</div><div class="v">${s.school}</div></div>
          <div class="kv-row"><div class="k">Quy mô</div><div class="v">${s.students} sinh viên · ${s.groups} GV hướng dẫn</div></div>
          <div class="kv-row"><div class="k">Học kỳ</div><div class="v">${s.weeks}</div></div>
          <div class="kv-row"><div class="k">Tiến độ</div><div class="v" style="flex:1">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px"><span>${cs.done}/${cs.total} đầu việc</span><b class="num" style="color:${s.color}">${cs.pct}%</b></div>
            <div class="bar"><i style="width:${cs.pct}%;background:linear-gradient(90deg,${s.color},${s.color2})"></i></div>
          </div></div>
        </div>
      </div>
      <div class="card">
        <div class="card-h"><h3>Biểu mẫu & quy định</h3><div class="right"><button class="btn" style="padding:7px 12px">${icon('plus')} Thêm</button></div></div>
        ${docs || '<div class="hint" style="padding:10px 0">Chưa có biểu mẫu.</div>'}
      </div>
    </div>

    <div class="card" style="border-top:3px solid ${s.color}">
      <div class="card-h">
        <div class="di-ico" style="background:${hexA(s.color,0.12)};color:${s.color};width:36px;height:36px;border-radius:10px">${icon('cap')}</div>
        <div><h3>Danh sách đề tài sinh viên</h3><div class="sub">${(s.topics || []).length} đề tài / nhóm · phân công GV hướng dẫn</div></div>
        <div class="right"><button class="btn" style="padding:7px 12px" onclick="navigate('capstone')">${icon('arrowRight')} Theo dõi đồ án</button></div>
      </div>
      ${(s.topics && s.topics.length) ? `<div class="topic-list">${s.topics.map(t => {
        const tint = t.status === 'Đang thực hiện' ? 'tint-on' : (t.status === 'Chờ đề cương' ? 'tint-research' : 'tint-grey');
        return `<div class="topic-row">
          <div class="topic-main">
            <div class="topic-title">${t.title}</div>
            <div class="topic-meta">${icon('users')} ${t.student} · <span class="num">${t.code}</span> · ${icon('cap')} ${t.advisor}</div>
          </div>
          <span class="pill ${tint}"><span class="dot"></span>${t.status}</span>
        </div>`;
      }).join('')}</div>` : '<div class="hint" style="padding:10px 0">Chưa có đề tài nào được đăng ký.</div>'}
    </div>

    <div class="card" style="border-top:3px solid ${s.color}">
      <div class="card-h">
        <div class="di-ico" style="background:${hexA(s.color,0.12)};color:${s.color};width:36px;height:36px;border-radius:10px">${icon('checkSquare')}</div>
        <div><h3>Đầu việc điều phối</h3><div class="sub">Phân công GV, tài khoản Turnitin, hội đồng bảo vệ… — tick khi hoàn thành</div></div>
      </div>
      ${cs.next ? `<div class="cap-next" style="background:${hexA(s.color,0.08)};color:${shade(s.color,-30)}">${icon('target')} Tiếp theo: <b>${cs.next.t}</b></div>` : `<div class="cap-next done">${icon('checkCircle')} Đã hoàn tất tất cả đầu việc điều phối</div>`}
      <div class="coord-list">${checklist}</div>
      <div class="cap-add coord-add">
        <input id="coordadd-${s.id}" type="text" placeholder="Thêm đầu việc điều phối…" onkeydown="if(event.key==='Enter'){event.preventDefault();addCoordTask('${s.id}')}">
        <input id="coorddue-${s.id}" type="date" title="Hạn hoàn thành (tuỳ chọn)">
        <button class="btn" onclick="addCoordTask('${s.id}')">${icon('plus')}</button>
      </div>
      <div class="cap-note-wrap">
        <label>${icon('note')} Ghi chú điều phối</label>
        <textarea class="cap-note" placeholder="VD: nhắc GV nộp phiếu chấm, hạn mở Turnitin…" onchange="saveSubjectNote('${s.id}', this.value)">${s.note || ''}</textarea>
      </div>
    </div>`;
}
function toggleCoordTask(id, i) {
  const s = subjectById(id);
  if (!s || !s.coord || !s.coord[i]) return;
  s.coord[i].done = !s.coord[i].done;
  rerenderCurrent();
}
function addCoordTask(id) {
  const inp = document.getElementById('coordadd-' + id);
  const dueEl = document.getElementById('coorddue-' + id);
  const v = inp ? inp.value.trim() : '';
  if (!v) return;
  const s = subjectById(id);
  if (!s) return;
  if (!s.coord) s.coord = [];
  s.coord.push({ t: v, done: false, due: dueEl ? dueEl.value : '' });
  rerenderCurrent();
}
function editCoordTask(id, i) {
  const s = subjectById(id);
  if (!s || !s.coord || !s.coord[i]) return;
  const v = prompt('Sửa nội dung đầu việc:', s.coord[i].t);
  if (v === null) return;
  const t = v.trim();
  if (!t) return;
  s.coord[i].t = t;
  rerenderCurrent();
}
function deleteCoordTask(id, i) {
  const s = subjectById(id);
  if (!s || !s.coord || !s.coord[i]) return;
  if (!confirm('Xoá đầu việc "' + s.coord[i].t + '"?')) return;
  s.coord.splice(i, 1);
  rerenderCurrent();
}
function setCoordDue(id, i, val) {
  const s = subjectById(id);
  if (!s || !s.coord || !s.coord[i]) return;
  s.coord[i].due = val;
  rerenderCurrent();
}
function saveSubjectNote(id, val) { const s = subjectById(id); if (s) s.note = val; }
window.toggleCoordTask = toggleCoordTask;
window.addCoordTask = addCoordTask;
window.editCoordTask = editCoordTask;
window.deleteCoordTask = deleteCoordTask;
window.setCoordDue = setCoordDue;
window.saveSubjectNote = saveSubjectNote;

/* -------- NGHIÊN CỨU KHOA HỌC -------- */

/* ===== Theo dõi tiến trình bài báo (gửi tạp chí / hội nghị) ===== */
const PAPER_TODAY = new Date(2026, 5, 3); // 03/06/2026 — đồng bộ với toàn app
/* liên kết bài báo: ưu tiên link thủ công → DOI → tìm trên Google Scholar theo tên bài */
function paperLink(p) {
  if (p.link && p.link.trim()) return p.link.trim();
  if (p.doi && p.doi.trim()) return 'https://doi.org/' + p.doi.trim();
  return 'https://scholar.google.com/scholar?q=' + encodeURIComponent(p.title);
}
function paperLinkLabel(p) {
  if (p.doi && p.doi.trim()) return 'Xem qua DOI';
  if (p.link && p.link.trim()) return 'Mở liên kết bài báo';
  return 'Tìm trên Google Scholar';
}
function paperParseDate(s) { const [d, m, y] = s.split('/').map(Number); return new Date(y, m - 1, d); }
function paperDaysSince(s) { return Math.round((PAPER_TODAY - paperParseDate(s)) / 86400000); }
function paperDaysUntil(s) { return Math.round((paperParseDate(s) - PAPER_TODAY) / 86400000); }
function paperRel(s) {
  const n = paperDaysSince(s);
  if (n <= 0) return 'hôm nay';
  if (n === 1) return 'hôm qua';
  if (n < 30) return `${n} ngày trước`;
  if (n < 60) return 'hơn 1 tháng trước';
  return `${Math.round(n / 30)} tháng trước`;
}
const PAPER_STATUS = ['Đã nộp', 'Chờ biên tập', 'Đang phản biện', 'Cần chỉnh sửa', 'Chờ phản biện lại', 'Đã chấp nhận', 'Đã xuất bản'];
function paperStatusLabel(cur) { return cur < 0 ? 'Bản thảo' : (PAPER_STATUS[cur] || '—'); }
function paperStatusTint(cur) {
  if (cur < 0) return 'tint-grey';
  if (cur >= 5) return 'tint-income';
  if (cur === 3) return 'tint-research';
  if (cur === 2) return 'tint-research';
  return 'tint-on';
}
/* event mới nhất theo ngày */
function paperLastEvent(p) {
  const ev = p.track.events;
  if (!ev || !ev.length) return null;
  return [...ev].sort((a, b) => paperParseDate(b.date) - paperParseDate(a.date))[0];
}
/* tình huống hiện tại + “có thay đổi nào không” */
function paperSituation(p) {
  const cur = p.track.current;
  const last = paperLastEvent(p);
  const C = { ok: '#047857', warn: '#B45309', info: '#475569', alert: '#BE123C' };
  let tone = 'info', ic = 'clock', text = '';
  if (cur === 6) { tone = 'ok'; ic = 'award'; text = 'Đã xuất bản'; }
  else if (cur === 5) { tone = 'ok'; ic = 'checkCircle'; text = 'Đã được chấp nhận đăng'; }
  else if (cur === 4) { tone = 'info'; ic = 'clock'; text = 'Đã nộp bản chỉnh sửa — chờ phản biện lại'; }
  else if (cur === 3) {
    tone = 'warn'; ic = 'edit';
    const due = p.track.next && p.track.next.due;
    const n = due ? paperDaysUntil(due) : null;
    text = 'Cần chỉnh sửa theo phản biện' + (n != null ? (n < 0 ? ` · quá hạn ${Math.abs(n)} ngày` : ` · còn ${n} ngày đến hạn ${due}`) : '');
  } else if (cur === 2) {
    const n = last ? paperDaysSince(last.date) : 0;
    if (n > 75) { tone = 'alert'; ic = 'alert'; text = `Đang phản biện · đã ${n} ngày chưa có phản hồi — nên hỏi tạp chí`; }
    else { tone = 'info'; ic = 'users'; text = 'Đang trong quá trình phản biện'; }
  } else if (cur === 1 || cur === 0) { tone = 'info'; ic = 'doc2'; text = 'Đã nộp — chờ ban biên tập xử lý'; }
  else { // bản thảo
    tone = 'info'; ic = 'edit';
    const due = p.track.next && p.track.next.due;
    const n = due ? paperDaysUntil(due) : null;
    text = 'Bản thảo — chưa nộp' + (n != null ? (n < 0 ? ` · đã quá hạn ${p.track.next.label}` : ` · ${p.track.next.label} còn ${n} ngày`) : '');
    if (n != null && n >= 0 && n <= 14) tone = 'warn';
  }
  return { tone, ic, color: C[tone], text, last };
}
/* mini-stepper ngang thể hiện vị trí trong pipeline */
function paperStepper(cur, big) {
  const st = DATA.paperStages;
  return `<div class="pstep ${big ? 'big' : ''}">${st.map((s, i) => {
    const state = i < cur ? 'done' : (i === cur ? (cur >= 5 ? 'done' : 'cur') : 'todo');
    const lineDone = i <= cur && cur >= 0;
    return `<div class="pstep-i ${state}">
      ${i > 0 ? `<span class="pstep-bar" style="background:${lineDone ? '#10B981' : 'var(--bg-2)'}"></span>` : ''}
      <span class="pstep-dot">${state === 'done' ? icon('check') : (state === 'cur' ? '' : '')}</span>
      <span class="pstep-lb">${s.short}</span>
    </div>`;
  }).join('')}</div>`;
}

let researchTab = 'projects';
function renderResearch() {
  const tabs = [
    { k: 'projects', label: `Đề tài / Dự án`, n: DATA.projects.length },
    { k: 'papers', label: `Bài báo / Công bố`, n: DATA.papers.length },
    { k: 'conf', label: `Hội thảo / Hội nghị`, n: DATA.conferences.length },
  ];
  const tabbar = `<div class="tabs">${tabs.map(t => `<button class="tab ${researchTab===t.k?'active':''}" onclick="setResearchTab('${t.k}')">${t.label} · ${t.n}</button>`).join("")}</div>`;

  let body = "";
  if (researchTab === 'projects') {
    body = `<div class="grid" style="gap:18px">${DATA.projects.map(p => {
      const statusTint = p.status === 'Đang thực hiện' ? 'tint-research' : 'tint-income';
      return `<div class="proj-card">
        <div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap">
          <div style="flex:1;min-width:240px">
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
              <span class="pill tint-research">${p.level}</span>
              <span class="pill ${statusTint}"><span class="dot"></span>${p.status}</span>
              <span class="pill tint-grey num">${p.code}</span>
            </div>
            <h4 style="font-size:17px;font-weight:800;letter-spacing:-.02em;line-height:1.3;margin-bottom:6px">${p.title}</h4>
            <div class="hint">${p.role} · Kinh phí <b class="num" style="color:var(--ink-2)">${p.fund}</b> · ${p.start} → ${p.end}</div>
          </div>
          <div style="text-align:right">
            <div class="num" style="font-size:26px;font-weight:800;color:var(--c-research)">${p.progress}%</div>
            <div class="hint">tiến độ</div>
          </div>
        </div>
        <div class="bar" style="margin:14px 0 16px"><i style="width:${p.progress}%;background:linear-gradient(90deg,#F59E0B,#FBBF24)"></i></div>
        <div style="display:flex;flex-wrap:wrap;gap:18px;font-size:13px;color:var(--ink-2)">
          <div style="display:flex;align-items:center;gap:7px">${icon('target')} ${p.milestone}</div>
        </div>
        <div style="margin-top:14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="hint" style="display:flex;align-items:center;gap:6px">${icon('users')} Nhóm:</span>
          ${p.members.map(m => `<span class="pill tint-grey">${m}</span>`).join("")}
        </div>
      </div>`;
    }).join("")}</div>`;
  } else if (researchTab === 'papers') {
    const list = DATA.papers;
    const cards = list.map(p => {
      const cur = p.track.current;
      const sit = paperSituation(p);
      const recent = sit.last && paperDaysSince(sit.last.date) <= 7;
      return `<div class="paper-card">
        <div class="pc-top">
          <div class="pc-tags">
            <span class="pill tint-research">${p.type}</span>
            <span class="pill ${paperStatusTint(cur)}"><span class="dot"></span>${paperStatusLabel(cur)}</span>
            ${(p.track.submissions && p.track.submissions.length > 1) ? `<span class="pill tint-grey">${icon('layers')} Đã nộp ${p.track.submissions.length} tạp chí</span>` : ''}
            ${recent ? `<span class="pill pill-new">${icon('bell')} Mới cập nhật</span>` : ''}
          </div>
          <button class="pc-track" onclick="openPaperTrack('${p.id}')">${icon('target')} Theo dõi tiến trình</button>
        </div>
        <h4 class="pc-title">${p.title}</h4>
        <div class="pc-meta"><i>${p.venue}</i> · ${p.year}</div>
        <div class="pc-authors">
          <span class="pca-lb">${icon('users')} Đồng tác giả</span>
          ${(p.coauthors && p.coauthors.length ? p.coauthors : [p.authors]).map((a, idx) => `<span class="pill ${idx === 0 ? 'tint-on' : 'tint-grey'}">${a}</span>`).join('')}
          ${p.role ? `<span class="pca-role">${p.role}</span>` : ''}
        </div>
        <div class="pc-links">
          <a class="pc-link" href="${paperLink(p)}" target="_blank" rel="noopener" title="${paperLinkLabel(p)}">${icon('external')} ${paperLinkLabel(p)}</a>
          ${p.doi && p.doi.trim() ? `<span class="pc-doi num" title="Mã DOI">DOI: ${p.doi}</span>` : ''}
        </div>
        ${paperStepper(cur)}
        <div class="p-update tone-${sit.tone}">
          <span class="pu-ic" style="color:${sit.color}">${icon(sit.ic)}</span>
          <div class="pu-body">
            <div class="pu-main">${sit.text}</div>
            ${sit.last ? `<div class="pu-sub">${icon('clock')} Cập nhật cuối: <b>${sit.last.title}</b> · ${sit.last.date} (${paperRel(sit.last.date)})</div>` : ''}
          </div>
        </div>
      </div>`;
    }).join('');
    body = `
      <div class="card-h" style="padding:2px 2px 0">
        <div><h3>Theo dõi gửi bài & công bố</h3><div class="sub">Tiến trình từng bài từ lúc nộp đến khi xuất bản · ghi nhận mọi thay đổi</div></div>
        <div class="right"><button class="btn btn-primary" style="padding:9px 14px" onclick="openPaperForm()">${icon('plus')} Thêm bài báo</button></div>
      </div>
      <div class="paper-grid">${cards}</div>`;
  } else {
    body = `<div class="card">${DATA.conferences.map(c => {
      const upcoming = c.status === 'Sắp tới';
      return `<div class="research-item">
        <div class="rail" style="background:${upcoming ? '#6366F1' : '#94A3B8'}"></div>
        <div class="ri-body">
          <h4>${c.name}</h4>
          <div class="ri-meta">${icon('pin')} ${c.place} · ${icon('calendar')} ${c.date}</div>
          <div class="ri-tags">
            <span class="pill tint-teach">${c.role}</span>
            <span class="pill ${upcoming ? 'tint-on' : 'tint-grey'}"><span class="dot"></span>${c.status}</span>
          </div>
        </div>
      </div>`;
    }).join("")}</div>`;
  }

  const pubCount = DATA.papers.filter(p => p.track.current === 6).length;
  const trackingCount = DATA.papers.filter(p => p.track.current >= 0 && p.track.current < 6).length;
  return `
    <div class="grid cols-3">
      ${mstat('flask','#F59E0B','Đề tài chủ trì / hướng dẫn', DATA.projects.length, 'Euréka & đề tài cấp Trường')}
      ${mstat('award','#10B981','Công bố khoa học', DATA.papers.length, `${pubCount} đã đăng · ${trackingCount} đang xử lý`)}
      ${mstat('users','#6366F1','Hội thảo / hội đồng', DATA.conferences.length, 'AUN-QA · Euréka · hội thảo')}
    </div>
    ${tabbar}
    ${body}`;
}
function setResearchTab(k) { researchTab = k; rerenderCurrent(); }
window.setResearchTab = setResearchTab;

/* ---- chi tiết theo dõi tiến trình 1 bài báo ---- */
function paperById(id) { return DATA.papers.find(p => p.id === id); }
function paperEventColor(ev) {
  if (ev.checkOnly || ev.stage < 0) return '#94A3B8';
  if (ev.stage === 3) return '#F59E0B';
  if (ev.stage >= 5) return '#10B981';
  return '#6366F1';
}
function openPaperTrack(id) {
  const p = paperById(id);
  if (!p) return;
  const cur = p.track.current;
  const sit = paperSituation(p);
  const st = DATA.paperStages;

  // nhật ký: mới nhất lên trên
  const log = [...p.track.events].sort((a, b) => paperParseDate(b.date) - paperParseDate(a.date));
  const logHTML = log.map((ev, idx) => {
    const c = paperEventColor(ev);
    const isLast = idx === 0;
    return `<div class="ptl-row ${isLast ? 'latest' : ''}">
      <div class="ptl-gutter"><span class="ptl-dot" style="background:${c};box-shadow:0 0 0 4px ${hexA(c,0.16)}">${ev.checkOnly ? '' : icon('check')}</span></div>
      <div class="ptl-body">
        <div class="ptl-head"><span class="ptl-title">${ev.title}</span><span class="ptl-date num">${ev.date}</span></div>
        ${ev.note ? `<div class="ptl-note">${ev.note}</div>` : ''}
        <div class="ptl-rel">${paperRel(ev.date)}${ev.checkOnly ? ' · đã kiểm tra, không có thay đổi' : ''}</div>
      </div>
    </div>`;
  }).join('');

  // chọn giai đoạn cho cập nhật mới
  const startSel = Math.min(Math.max(cur, -1) + 1, 6);
  const stageOpts = `<option value="">— Chỉ ghi nhận đã kiểm tra (không đổi giai đoạn) —</option>` +
    st.map((s, i) => `<option value="${i}" ${i === startSel ? 'selected' : ''}>${i + 1}. ${s.label}</option>`).join('');

  // hành trình nộp các tạp chí (nếu bị từ chối thì nộp sang nơi khác)
  const subs = p.track.submissions || [];
  const oc = DATA.submissionOutcomes;
  const subsHTML = subs.map((sm, i) => {
    const o = oc[sm.outcome] || oc.current;
    return `<div class="psub ${sm.outcome === 'current' ? 'active' : ''}">
      <span class="psub-n num">${i + 1}</span>
      <div class="psub-body">
        <div class="psub-venue">${sm.venue}</div>
        <div class="psub-meta">${sm.type ? sm.type + ' · ' : ''}nộp ${sm.from || '—'}${sm.note ? ' · ' + sm.note : ''}</div>
      </div>
      <span class="pill ${o.tint}">${o.label}</span>
    </div>`;
  }).join('');
  const typeOpts = DATA.paperTypes.map(t => `<option value="${t}">${t}</option>`).join('');

  openModal(`
    <div class="modal modal-wide">
      <div class="modal-h">
        <div class="m-ico" style="background:${hexA('#F59E0B',0.14)};color:#F59E0B">${icon('flask')}</div>
        <div style="min-width:0"><h3 class="m-clip">${p.title}</h3><div class="m-sub">${p.type} · <i>${p.venue}</i> · ${p.year}</div></div>
        <button class="close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-b">
        <div class="p-banner tone-${sit.tone}" style="--bc:${sit.color}">
          <span class="pu-ic">${icon(sit.ic)}</span>
          <div><b>${paperStatusLabel(cur)}</b> — ${sit.text}</div>
        </div>

        <div class="ptrack-authors">
          <div class="pta-row"><span class="pta-k">${icon('users')} Đồng tác giả</span>
            <span class="pta-v">${(p.coauthors && p.coauthors.length ? p.coauthors : [p.authors]).join(' · ')}${p.role ? ` <span class="pca-role">${p.role}</span>` : ''}</span></div>
          <div class="pta-row"><span class="pta-k">${icon('external')} Liên kết</span>
            <span class="pta-v"><a href="${paperLink(p)}" target="_blank" rel="noopener">${paperLinkLabel(p)} ↗</a>${p.doi && p.doi.trim() ? ` · <span class="num">DOI: ${p.doi}</span>` : ''}</span></div>
        </div>

        <div class="ptrack-sec">
          <div class="ptrack-lb">${icon('layers')} Hành trình nộp tạp chí <span class="hint" style="font-weight:500">· đã nộp ${subs.length} nơi</span></div>
          <div class="psub-list">${subsHTML || '<div class="hint" style="padding:6px 0">Chưa ghi nhận nơi nộp nào.</div>'}</div>
          <details class="psub-resub">
            <summary>${icon('plus')} Tạp chí này từ chối → nộp sang tạp chí khác</summary>
            <div class="psub-form">
              <div class="field"><label>Tạp chí / hội thảo mới</label><input id="pr-venue" type="text" placeholder="VD: Asia Pacific Journal of Marketing"></div>
              <div class="field-row">
                <div class="field"><label>Loại</label><select id="pr-type">${typeOpts}</select></div>
                <div class="field"><label>Ngày nộp</label><input id="pr-date" type="date" value="2026-06-03"></div>
              </div>
              <div class="field"><label>Kết quả ở nơi đang nộp</label>
                <select id="pr-prev">
                  <option value="rejected">Bị từ chối (sau phản biện)</option>
                  <option value="desk">Desk-reject (từ chối sớm)</option>
                  <option value="withdrawn">Tự rút bài</option>
                </select>
              </div>
              <button class="btn btn-primary" style="align-self:flex-start" onclick="submitPaperResubmit('${p.id}')">${icon('arrowRight')} Ghi nhận & nộp nơi mới</button>
            </div>
          </details>
        </div>

        <div class="ptrack-sec">
          <div class="ptrack-lb">${icon('layers')} Tiến trình nộp bài</div>
          ${paperStepper(cur, true)}
        </div>

        <div class="ptrack-sec">
          <div class="ptrack-lb">${icon('note')} Nhật ký cập nhật <span class="hint" style="font-weight:500">· ${log.length} mốc</span></div>
          <div class="ptl">${logHTML || '<div class="hint" style="padding:8px 0">Chưa có cập nhật nào.</div>'}</div>
        </div>

        <div class="ptrack-sec pu-add">
          <div class="ptrack-lb">${icon('plus')} Ghi nhận thay đổi mới</div>
          <div class="field"><label>Giai đoạn / kết quả</label><select id="pu-stage">${stageOpts}</select></div>
          <div class="field-row">
            <div class="field"><label>Ngày</label><input id="pu-date" type="date" value="2026-06-03"></div>
            <div class="field"><label>Ghi chú</label><input id="pu-note" type="text" placeholder="VD: nhận nhận xét phản biện, gửi mail hỏi BBT…"></div>
          </div>
        </div>
      </div>
      <div class="modal-f">
        <button class="btn" onclick="closeModal()">Đóng</button>
        <button class="btn btn-primary" onclick="submitPaperUpdate('${p.id}')">${icon('check')} Ghi nhận cập nhật</button>
      </div>
    </div>`);
}
function isoToVN(v) { if (!v) return null; const [y, m, d] = v.split('-'); return `${d}/${m}/${y}`; }
function submitPaperUpdate(id) {
  const p = paperById(id);
  if (!p) return;
  const stageV = document.getElementById('pu-stage').value;
  const date = isoToVN(document.getElementById('pu-date').value) || `${String(PAPER_TODAY.getDate()).padStart(2,'0')}/${String(PAPER_TODAY.getMonth()+1).padStart(2,'0')}/${PAPER_TODAY.getFullYear()}`;
  const note = document.getElementById('pu-note').value.trim();
  if (stageV === '') {
    p.track.events.push({ date, stage: p.track.current, title: 'Kiểm tra trạng thái', note: note || 'Đã kiểm tra, chưa có thay đổi', checkOnly: true });
    toast('✓ Đã ghi nhận lần kiểm tra');
  } else {
    const stage = Number(stageV);
    p.track.events.push({ date, stage, title: DATA.paperStages[stage].label, note });
    if (stage > p.track.current) p.track.current = stage;
    if (stage >= 5) p.track.next = null;
    toast('✓ Đã cập nhật tiến trình: ' + DATA.paperStages[stage].label);
  }
  rerenderCurrent();
  openPaperTrack(id); // mở lại để thấy ngay
}
window.openPaperTrack = openPaperTrack;
window.submitPaperUpdate = submitPaperUpdate;

/* ---- nộp bài sang một tạp chí khác (khi bị từ chối) ---- */
function submitPaperResubmit(id) {
  const p = paperById(id);
  if (!p) return;
  const venue = document.getElementById('pr-venue').value.trim();
  if (!venue) { alert('Vui lòng nhập tên tạp chí / hội thảo mới.'); return; }
  const type = document.getElementById('pr-type').value;
  const dateIso = document.getElementById('pr-date').value;
  const date = isoToVN(dateIso) || `${String(PAPER_TODAY.getDate()).padStart(2,'0')}/${String(PAPER_TODAY.getMonth()+1).padStart(2,'0')}/${PAPER_TODAY.getFullYear()}`;
  const prev = document.getElementById('pr-prev').value;
  if (!p.track.submissions) p.track.submissions = [{ venue: p.venue, type: p.type, from: '—', outcome: 'current' }];
  const active = [...p.track.submissions].reverse().find(s => s.outcome === 'current' || s.outcome === 'accepted');
  const prevVenue = active ? active.venue : p.venue;
  if (active) active.outcome = prev;
  const from = dateIso ? (() => { const [y, m] = dateIso.split('-'); return `${m}/${y}`; })() : date;
  p.track.submissions.push({ venue, type, from, outcome: 'current' });
  p.venue = venue; p.type = type;
  p.track.current = 0; p.track.next = null;
  const ocLabel = ((DATA.submissionOutcomes[prev] || {}).label || 'Bị từ chối').toLowerCase();
  p.track.events.push({ date, stage: 0, title: `Nộp sang ${venue}`, note: `Sau khi ${ocLabel} tại ${prevVenue}` });
  toast('✓ Đã ghi nhận nộp sang tạp chí mới');
  rerenderCurrent();
  openPaperTrack(id);
}
window.submitPaperResubmit = submitPaperResubmit;

/* ---- thêm bài báo mới để theo dõi ---- */
function openPaperForm() {
  const typeOpts = DATA.paperTypes.map(t => `<option value="${t}">${t}</option>`).join('');
  const stageOpts = `<option value="-1" selected>Bản thảo (chưa nộp)</option>` +
    DATA.paperStages.map((s, i) => `<option value="${i}">${s.label}</option>`).join('');
  openModal(`
    <div class="modal">
      <div class="modal-h">
        <div class="m-ico" style="background:${hexA('#F59E0B',0.14)};color:#F59E0B">${icon('award')}</div>
        <div><h3>Thêm bài báo theo dõi</h3><div class="m-sub">Tạo hồ sơ theo dõi tiến trình từ lúc nộp đến xuất bản</div></div>
        <button class="close" onclick="closeModal()">${icon('x')}</button>
      </div>
      <div class="modal-b">
        <div class="field"><label>Tên bài báo</label><input id="bp-title" type="text" placeholder="VD: A Lightweight CNN-Transformer for…"></div>
        <div class="field"><label>Đồng tác giả <span class="lbl-hint">· phân tách bằng dấu phẩy</span></label><input id="bp-authors" type="text" placeholder="VD: Đỗ Huỳnh Lâm Thịnh, Nguyễn Thanh Tùng"></div>
        <div class="field"><label>Vai trò của bạn</label>
          <select id="bp-role">
            <option value="Tác giả chính">Tác giả chính</option>
            <option value="Tác giả liên hệ">Tác giả liên hệ</option>
            <option value="Đồng tác giả" selected>Đồng tác giả</option>
            <option value="Tác giả thứ 2">Tác giả thứ 2</option>
          </select>
        </div>
        <div class="field"><label>Nơi gửi / xuất bản (tạp chí, hội nghị)</label><input id="bp-venue" type="text" placeholder="VD: Journal of Information & Telecommunication"></div>
        <div class="field-row">
          <div class="field"><label>Loại</label><select id="bp-type">${typeOpts}</select></div>
          <div class="field"><label>Năm</label><input id="bp-year" type="text" placeholder="2026" value="2026"></div>
        </div>
        <div class="field"><label>DOI / Liên kết bài báo <span class="lbl-hint">· tuỳ chọn — bỏ trống sẽ tự tìm trên Google Scholar</span></label><input id="bp-doi" type="text" placeholder="VD: 10.1108/IJIS-03-2024-0061 hoặc https://…"></div>
        <div class="field"><label>Giai đoạn hiện tại</label><select id="bp-stage">${stageOpts}</select></div>
        <div class="cf-warn ok">${icon('target')} Có thể bấm <b>Theo dõi tiến trình</b> sau để ghi nhận từng thay đổi (phản biện, chỉnh sửa, chấp nhận…).</div>
      </div>
      <div class="modal-f">
        <button class="btn" onclick="closeModal()">Huỷ</button>
        <button class="btn btn-primary" onclick="submitPaper()">${icon('plus')} Thêm & theo dõi</button>
      </div>
    </div>`);
}
function submitPaper() {
  const title = document.getElementById('bp-title').value.trim();
  const authorsRaw = document.getElementById('bp-authors').value.trim();
  const coauthors = authorsRaw ? authorsRaw.split(',').map(s => s.trim()).filter(Boolean) : [];
  const authors = authorsRaw || '—';
  const role = document.getElementById('bp-role').value;
  const venue = document.getElementById('bp-venue').value.trim() || '—';
  const type = document.getElementById('bp-type').value;
  const year = document.getElementById('bp-year').value.trim() || '—';
  const doiRaw = document.getElementById('bp-doi').value.trim();
  const isUrl = /^https?:\/\//i.test(doiRaw);
  const doi = isUrl ? '' : doiRaw;
  const link = isUrl ? doiRaw : '';
  const stage = Number(document.getElementById('bp-stage').value);
  if (!title) { alert('Vui lòng nhập tên bài báo.'); return; }
  const today = `${String(PAPER_TODAY.getDate()).padStart(2,'0')}/${String(PAPER_TODAY.getMonth()+1).padStart(2,'0')}/${PAPER_TODAY.getFullYear()}`;
  const events = stage >= 0 ? [{ date: today, stage, title: DATA.paperStages[stage].label, note: 'Tạo hồ sơ theo dõi' }] : [{ date: today, stage: -1, title: 'Khởi tạo bản thảo', note: 'Tạo hồ sơ theo dõi' }];
  const submissions = stage >= 0 ? [{ venue, type, from: today, outcome: stage >= 6 ? 'published' : 'current' }] : [];
  DATA.papers.unshift({ id: 'pp' + Date.now(), title, authors, role, coauthors, doi, link, venue, type, year, track: { current: stage, next: null, submissions, events } });
  closeModal();
  researchTab = 'papers';
  navigate('research');
  toast('✓ Đã thêm bài báo vào danh sách theo dõi');
}
window.openPaperForm = openPaperForm;
window.submitPaper = submitPaper;

/* -------- SỰ KIỆN TỔ CHỨC -------- */
function eventStat(e) {
  const list = e.tasks || [];
  const done = list.filter(t => t.done).length;
  const total = list.length;
  return { done, total, pct: total ? Math.round(done / total * 100) : 0, next: list.find(t => !t.done) };
}
function eventStatusMeta(st) {
  if (st === 'closed') return { label: 'Đã hoàn tất & đóng', tint: 'tint-income', ic: 'checkCircle' };
  if (st === 'done') return { label: 'Đã tổ chức', tint: 'tint-grey', ic: 'checkCircle' };
  if (st === 'planning') return { label: 'Đang lên kế hoạch', tint: 'tint-research', ic: 'edit' };
  return { label: 'Sắp tới', tint: 'tint-on', ic: 'clock' };
}
/* tự động đóng sự kiện khi đã tick hết đầu việc; mở lại nếu còn việc dở */
function syncEventClosed(e) {
  const list = e.tasks || [];
  const allDone = list.length > 0 && list.every(t => t.done);
  if (allDone && e.status !== 'closed' && e.status !== 'done') { e.status = 'closed'; return 'closed'; }
  if (!allDone && e.status === 'closed') { e.status = 'upcoming'; return 'reopened'; }
  return null;
}
function eventById(id) { return DATA.events.find(e => e.id === id); }
function renderEvents() {
  const list = DATA.events;
  const upcoming = list.filter(e => e.status !== 'done' && e.status !== 'closed').length;
  const done = list.filter(e => e.status === 'done' || e.status === 'closed').length;
  const closed = list.filter(e => e.status === 'closed').length;
  const tcolors = DATA.eventTypes;

  const cards = list.map(e => {
    const col = tcolors[e.type] || '#6366F1';
    const sm = eventStatusMeta(e.status);
    const es = eventStat(e);
    const hasTasks = es.total > 0;
    const checklist = (e.tasks || []).map((t, i) => {
      const due = coordDue(t.due, t.done);
      return `<div class="coord-task ${t.done ? 'done' : ''}">
        <button type="button" class="ct-check" onclick="toggleEventTask('${e.id}',${i})" title="${t.done ? 'Bỏ hoàn thành' : 'Đánh dấu hoàn thành'}">
          <span class="cap-box" style="${t.done ? `background:${col};border-color:${col}` : ''}">${t.done ? icon('check') : ''}</span>
        </button>
        <div class="ct-main"><span class="cap-tt">${t.t}</span>${due ? `<span class="ct-due ${due.cls}">${icon(due.ic)} ${due.txt}</span>` : ''}</div>
        <div class="ct-acts">
          <label class="ct-datebtn" title="Đặt / sửa hạn">${icon('calendar')}<input type="date" value="${t.due || ''}" onchange="setEventDue('${e.id}',${i},this.value)"></label>
          <button class="ct-act danger" onclick="deleteEventTask('${e.id}',${i})" title="Xoá">${icon('trash')}</button>
        </div>
      </div>`;
    }).join('');

    return `<div class="cap-card${e.status === 'closed' ? ' ev-closed' : ''}" style="border-top:3px solid ${col}">
      <div class="cap-head">
        <div style="min-width:0">
          <div class="cap-pills">
            <span class="pill" style="background:${hexA(col,0.13)};color:${shade(col,-30)}">${e.type}</span>
            <span class="pill ${sm.tint}"><span class="dot"></span>${sm.label}</span>
          </div>
          <h4 class="cap-title">${e.title}</h4>
          <div class="cap-meta">${icon('users')} ${e.role}</div>
          <div class="cap-meta">${icon('pin')} ${e.place} · ${icon('calendar')} ${e.date}</div>
        </div>
        ${hasTasks ? `<div class="cap-ring"><div class="num" style="font-size:24px;font-weight:800;color:${col}">${es.pct}%</div><div class="hint">${es.done}/${es.total} việc</div></div>` : ''}
      </div>
      ${hasTasks ? `
        <div class="bar" style="margin:4px 0 14px"><i style="width:${es.pct}%;background:linear-gradient(90deg,${col},${shade(col,40)})"></i></div>
        ${es.next ? `<div class="cap-next" style="background:${hexA(col,0.08)};color:${shade(col,-30)}">${icon('target')} Tiếp theo: <b>${es.next.t}</b></div>` : `<div class="cap-next done">${icon('checkCircle')} Đã hoàn tất công tác tổ chức${e.status === 'closed' ? ` · <button type="button" class="ev-reopen" onclick="reopenEvent('${e.id}')">Mở lại</button>` : ''}</div>`}
        <div class="coord-list">${checklist}</div>
        <div class="cap-add coord-add">
          <input id="evadd-${e.id}" type="text" placeholder="Thêm đầu việc tổ chức…" onkeydown="if(event.key==='Enter'){event.preventDefault();addEventTask('${e.id}')}">
          <input id="evdue-${e.id}" type="date" title="Hạn (tuỳ chọn)">
          <button class="btn" onclick="addEventTask('${e.id}')">${icon('plus')}</button>
        </div>` : ''}
      ${e.note ? `<div class="ev-note">${icon('note')} ${e.note}</div>` : ''}
    </div>`;
  }).join('');

  return `
    <div class="grid cols-3">
      ${mstat('award', '#7C3AED', 'Tổng sự kiện', list.length, 'Cuộc thi · showcase · talkshow…')}
      ${mstat('clock', '#6366F1', 'Sắp tới / đang chuẩn bị', upcoming, 'Cần theo dõi công tác tổ chức')}
      ${mstat('checkCircle', '#10B981', 'Đã tổ chức / hoàn tất', done, closed ? `${closed} sự kiện tự động đóng` : 'Đã hoàn thành')}
    </div>
    <div class="card" style="background:transparent;border:none;box-shadow:none;padding:0">
      <div class="card-h" style="padding:0 2px">
        <div><h3>Sự kiện tổ chức</h3><div class="sub">Cuộc thi, showcase, talkshow & hợp tác thương hiệu · theo dõi công tác tổ chức</div></div>
        <div class="right"><button class="btn btn-primary" style="padding:9px 14px" onclick="openEventForm()">${icon('plus')} Thêm sự kiện</button></div>
      </div>
    </div>
    <div class="cap-grid">${cards}</div>`;
}
function toggleEventTask(id, i) {
  const e = eventById(id);
  if (e && e.tasks && e.tasks[i]) {
    e.tasks[i].done = !e.tasks[i].done;
    const r = syncEventClosed(e);
    rerenderCurrent();
    if (r === 'closed') toast('🎉 Đã xong tất cả đầu việc — sự kiện được tự động đóng');
    else if (r === 'reopened') toast('Đã mở lại sự kiện do còn đầu việc chưa xong');
  }
}
function addEventTask(id) {
  const inp = document.getElementById('evadd-' + id); const dueEl = document.getElementById('evdue-' + id);
  const v = inp ? inp.value.trim() : ''; if (!v) return;
  const e = eventById(id); if (!e) return;
  if (!e.tasks) e.tasks = [];
  e.tasks.push({ t: v, done: false, due: dueEl ? dueEl.value : '' });
  syncEventClosed(e);
  rerenderCurrent();
}
function deleteEventTask(id, i) {
  const e = eventById(id); if (!e || !e.tasks || !e.tasks[i]) return;
  if (!confirm('Xoá đầu việc "' + e.tasks[i].t + '"?')) return;
  e.tasks.splice(i, 1);
  const r = syncEventClosed(e);
  rerenderCurrent();
  if (r === 'closed') toast('🎉 Mọi đầu việc còn lại đã xong — sự kiện được tự động đóng');
}
function setEventDue(id, i, val) { const e = eventById(id); if (e && e.tasks && e.tasks[i]) { e.tasks[i].due = val; rerenderCurrent(); } }
function reopenEvent(id) { const e = eventById(id); if (!e) return; e.status = 'upcoming'; rerenderCurrent(); toast('Đã mở lại sự kiện'); }
window.renderEvents = renderEvents;
window.toggleEventTask = toggleEventTask;
window.addEventTask = addEventTask;
window.deleteEventTask = deleteEventTask;
window.setEventDue = setEventDue;
window.reopenEvent = reopenEvent;

/* -------- CÔNG VIỆC HÀNH CHÍNH (bảng nhiệm vụ) -------- */
const ADMIN_TODAY = new Date(2026, 5, 3); // 03/06/2026
const ADMIN_COLS = [
  { k: 'todo',   label: 'Cần làm',     accent: '#94A3B8' },
  { k: 'doing',  label: 'Đang thực hiện', accent: '#6366F1' },
  { k: 'review', label: 'Chờ duyệt',   accent: '#F59E0B' },
  { k: 'done',   label: 'Hoàn thành',  accent: '#10B981' },
];
function admDaysLeft(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const due = new Date(y, m - 1, d);
  return Math.round((due - ADMIN_TODAY) / 86400000);
}
function admDue(iso, done) {
  const [y, m, d] = iso.split('-').map(Number);
  const txt = `${String(d).padStart(2,'0')}/${String(m).padStart(2,'0')}`;
  if (done) return { txt: `Đã nộp ${txt}`, cls: 'done' };
  const n = admDaysLeft(iso);
  if (n < 0)  return { txt: `Quá hạn ${Math.abs(n)} ngày`, cls: 'over' };
  if (n === 0) return { txt: 'Đến hạn hôm nay', cls: 'over' };
  if (n <= 3) return { txt: `Còn ${n} ngày`, cls: 'soon' };
  return { txt: `Hạn ${txt} · còn ${n} ngày`, cls: 'ok' };
}
function admPriorityTint(p) { return p === 'Cao' ? 'tint-expense' : p === 'Trung bình' ? 'tint-research' : 'tint-grey'; }

function renderAdmin() {
  const items = DATA.admin;
  const tcolors = DATA.adminTypes;
  const total = items.length;
  const open = items.filter(t => t.status !== 'done').length;
  const dueSoon = items.filter(t => t.status !== 'done' && admDaysLeft(t.due) <= 3).length;
  const done = items.filter(t => t.status === 'done').length;

  const card = (t) => {
    const col = tcolors[t.type] || '#94A3B8';
    const due = admDue(t.due, t.status === 'done');
    const next = t.status === 'done' ? null : (t.status === 'todo' ? 'doing' : t.status === 'doing' ? 'review' : 'done');
    return `<div class="adm-card" style="border-left-color:${col}">
      <div class="adm-top">
        <span class="pill" style="background:${hexA(col,0.13)};color:${shade(col,-30)}">${t.type}</span>
        <span class="pill ${admPriorityTint(t.priority)}">${t.priority}</span>
      </div>
      <div class="adm-title">${t.title}</div>
      ${t.note ? `<div class="adm-note">${t.note}</div>` : ''}
      <div class="adm-foot">
        <span class="adm-due ${due.cls}">${icon(due.cls==='over'?'alert':due.cls==='done'?'checkCircle':'clock')} ${due.txt}</span>
        ${next ? `<button class="adm-adv" title="Chuyển sang bước tiếp theo" onclick="advanceAdmin('${t.id}')">${icon('arrowRight')}</button>`
               : `<button class="adm-adv done" title="Mở lại nhiệm vụ" onclick="reopenAdmin('${t.id}')">${icon('check')}</button>`}
      </div>
      ${t.status !== 'todo' ? `<div class="bar" style="margin-top:11px"><i style="width:${t.progress}%;background:linear-gradient(90deg,${col},${shade(col,40)})"></i></div>` : ''}
    </div>`;
  };

  const board = ADMIN_COLS.map(c => {
    const list = items.filter(t => t.status === c.k);
    return `<div class="adm-col">
      <div class="adm-col-h">
        <span class="dot" style="background:${c.accent}"></span>
        <b>${c.label}</b>
        <span class="adm-count">${list.length}</span>
      </div>
      <div class="adm-list">
        ${list.length ? list.map(card).join('') : `<div class="adm-empty">Không có nhiệm vụ</div>`}
      </div>
    </div>`;
  }).join('');

  return `
    <div class="grid cols-4">
      ${mstat('clipboard', '#7C3AED', 'Tổng nhiệm vụ', total, 'Đề cương · CTĐT · báo cáo…')}
      ${mstat('edit', '#6366F1', 'Đang xử lý', open, 'Chưa hoàn thành')}
      ${mstat('alert', '#F43F5E', 'Sắp đến hạn', dueSoon, 'Trong 3 ngày tới')}
      ${mstat('checkCircle', '#10B981', 'Đã hoàn thành', done, 'Tháng này')}
    </div>

    <div class="card">
      <div class="card-h">
        <div><h3>Bảng công việc hành chính</h3><div class="sub">Soạn thảo, rà soát đề cương · chương trình đào tạo · hồ sơ chuyên môn</div></div>
        <div class="right">
          <button class="btn btn-primary" style="padding:9px 14px" onclick="openAdminForm()">${icon('plus')} Thêm công việc</button>
        </div>
      </div>
      <div class="adm-board">${board}</div>
    </div>`;
}

function advanceAdmin(id) {
  const t = DATA.admin.find(x => x.id === id);
  if (!t) return;
  const order = ['todo', 'doing', 'review', 'done'];
  const i = order.indexOf(t.status);
  if (i < order.length - 1) t.status = order[i + 1];
  t.progress = { todo: 0, doing: 50, review: 85, done: 100 }[t.status];
  rerenderCurrent();
  if (t.status === 'done') toast('✓ Đã hoàn thành: ' + t.title);
}
function reopenAdmin(id) {
  const t = DATA.admin.find(x => x.id === id);
  if (!t) return;
  t.status = 'doing'; t.progress = 50;
  rerenderCurrent();
}
window.advanceAdmin = advanceAdmin;
window.reopenAdmin = reopenAdmin;

/* -------- ĐỒ ÁN & ĐỀ ÁN (theo dõi công việc lặp lại) -------- */
function renderCapstone() {
  const list = DATA.capstone;
  const tcolors = DATA.capstoneTypes;
  const totalTasks = list.reduce((a, p) => a + p.tasks.length, 0);
  const doneTasks = list.reduce((a, p) => a + p.tasks.filter(t => t.done).length, 0);
  const pendingTasks = totalTasks - doneTasks;
  const finished = list.filter(p => p.tasks.every(t => t.done)).length;

  const cards = list.map(p => {
    const col = tcolors[p.type] || '#6366F1';
    const done = p.tasks.filter(t => t.done).length;
    const prog = p.tasks.length ? Math.round(done / p.tasks.length * 100) : 0;
    const nextTask = p.tasks.find(t => !t.done);

    const checklist = p.tasks.map((t, i) => `
      <button type="button" class="cap-task ${t.done ? 'done' : ''}" onclick="toggleCapstoneTask('${p.id}',${i})">
        <span class="cap-box" style="${t.done ? `background:${col};border-color:${col}` : ''}">${t.done ? icon('check') : ''}</span>
        <span class="cap-tt">${t.t}</span>
      </button>`).join("");

    return `<div class="cap-card" style="border-top:3px solid ${col}">
      <div class="cap-head">
        <div style="min-width:0">
          <div class="cap-pills">
            <span class="pill" style="background:${hexA(col,0.13)};color:${shade(col,-30)}">${p.type}</span>
            <span class="pill tint-grey num">${p.code}</span>
          </div>
          <h4 class="cap-title">${p.title}</h4>
          <div class="cap-meta">${icon('users')} ${p.student} · ${p.term}</div>
        </div>
        <div class="cap-ring">
          <div class="num" style="font-size:24px;font-weight:800;color:${col}">${prog}%</div>
          <div class="hint">${done}/${p.tasks.length} việc</div>
        </div>
      </div>
      <div class="bar" style="margin:2px 0 14px"><i style="width:${prog}%;background:linear-gradient(90deg,${col},${shade(col,40)})"></i></div>

      ${nextTask ? `<div class="cap-next" style="background:${hexA(col,0.08)};color:${shade(col,-30)}">${icon('target')} Tiếp theo: <b>${nextTask.t}</b></div>` : `<div class="cap-next done">${icon('checkCircle')} Đã hoàn tất tất cả các mốc</div>`}

      <div class="cap-checklist">${checklist}</div>
      <div class="cap-add">
        <input id="capadd-${p.id}" type="text" placeholder="Thêm việc cần làm…" onkeydown="if(event.key==='Enter'){event.preventDefault();addCapstoneTask('${p.id}')}">
        <button class="btn" onclick="addCapstoneTask('${p.id}')">${icon('plus')}</button>
      </div>

      <div class="cap-note-wrap">
        <label>${icon('note')} Ghi chú / nhật ký hướng dẫn</label>
        <textarea class="cap-note" placeholder="Ghi lại đã trao đổi gì, cần nhắc SV làm gì…" onchange="saveCapstoneNote('${p.id}', this.value)">${p.note || ''}</textarea>
      </div>
    </div>`;
  }).join("");

  return `
    <div class="grid cols-4">
      ${mstat('cap', '#6366F1', 'Đang hướng dẫn', list.length, 'Đồ án · đề án · NCKH')}
      ${mstat('square', '#F59E0B', 'Việc cần làm', pendingTasks, 'Mốc chưa hoàn thành')}
      ${mstat('checkSquare', '#10B981', 'Việc đã xong', doneTasks, `Trên tổng ${totalTasks} mốc`)}
      ${mstat('award', '#0EA5A4', 'Đã hoàn tất', finished, 'Đủ tất cả các mốc')}
    </div>

    <div class="card" style="background:transparent;border:none;box-shadow:none;padding:0">
      <div class="card-h" style="padding:0 2px">
        <div><h3>Đồ án & đề án đang hướng dẫn</h3><div class="sub">Theo dõi các mốc lặp lại của từng SV/HV · ghi chú việc đã làm và cần làm</div></div>
        <div class="right"><button class="btn btn-primary" style="padding:9px 14px" onclick="openCapstoneForm()">${icon('plus')} Thêm đồ án / đề án</button></div>
      </div>
    </div>
    <div class="cap-grid">${cards}</div>`;
}

function toggleCapstoneTask(id, i) {
  const p = DATA.capstone.find(x => x.id === id);
  if (!p || !p.tasks[i]) return;
  p.tasks[i].done = !p.tasks[i].done;
  rerenderCurrent();
}
function addCapstoneTask(id) {
  const inp = document.getElementById('capadd-' + id);
  const v = inp ? inp.value.trim() : '';
  if (!v) return;
  const p = DATA.capstone.find(x => x.id === id);
  if (!p) return;
  p.tasks.push({ t: v, done: false });
  rerenderCurrent();
}
function saveCapstoneNote(id, val) {
  const p = DATA.capstone.find(x => x.id === id);
  if (p) p.note = val;
}
window.renderCapstone = renderCapstone;
window.toggleCapstoneTask = toggleCapstoneTask;
window.addCapstoneTask = addCapstoneTask;
window.saveCapstoneNote = saveCapstoneNote;
