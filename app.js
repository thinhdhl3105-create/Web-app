/* =========================================================
   APP — shell, điều hướng, dashboard, helpers, boot
   ========================================================= */

/* ---------- helpers ---------- */
function fmtVND(n) {
  return new Intl.NumberFormat('vi-VN').format(Math.round(n)) + ' ₫';
}
function pct(a, b) { if (!b) return 0; return Math.round((a - b) / b * 100); }
function subjectById(id) { return DATA.subjects.find(s => s.id === id); }
function hexA(hex, a) {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0,2),16), g = parseInt(h.substring(2,4),16), b = parseInt(h.substring(4,6),16);
  return `rgba(${r},${g},${b},${a})`;
}
function shade(hex, amt = -52) {
  const h = hex.replace('#', '');
  let r = parseInt(h.substring(0,2),16), g = parseInt(h.substring(2,4),16), b = parseInt(h.substring(4,6),16);
  r = Math.max(0, Math.min(255, r + amt)); g = Math.max(0, Math.min(255, g + amt)); b = Math.max(0, Math.min(255, b + amt));
  return `rgb(${r},${g},${b})`;
}
function mstat(ic, color, label, value, foot) {
  return `<div class="mstat">
    <div class="top"><div class="chip" style="background:${hexA(color,0.13)};color:${color}">${icon(ic)}</div><div class="label">${label}</div></div>
    <div class="value num">${value}</div>
    <div class="foot">${foot || ''}</div>
  </div>`;
}

/* ---------- navigation config ---------- */
const NAV = [
  { type: 'item', route: 'dashboard', label: 'Tổng quan', ic: 'grid' },
  { type: 'group', label: 'Giảng dạy' },
  { type: 'item', route: 'schedule', label: 'Lịch dạy', ic: 'calendar' },
  { type: 'item', route: 'subjects', label: 'Môn học', ic: 'book', badge: () => DATA.subjects.length },
  { type: 'item', route: 'capstone', label: 'Đồ án & đề án', ic: 'cap', badge: () => DATA.capstone.reduce((a, p) => a + p.tasks.filter(t => !t.done).length, 0) },
  { type: 'item', route: 'events', label: 'Sự kiện tổ chức', ic: 'award', badge: () => DATA.events.filter(e => e.status !== 'done' && e.status !== 'closed').length },
  { type: 'item', route: 'admin', label: 'Công việc hành chính', ic: 'clipboard', badge: () => DATA.admin.filter(t => t.status !== 'done').length },
  { type: 'item', route: 'research', label: 'Nghiên cứu khoa học', ic: 'flask' },
  { type: 'group', label: 'Chi tiêu' },
  { type: 'item', route: 'ledger', label: 'Sổ thu chi', ic: 'wallet' },
  { type: 'item', route: 'savings', label: 'Số tiết kiệm', ic: 'coins' },
  { type: 'item', route: 'analytics', label: 'Phân tích', ic: 'chart' },
];

const TITLES = {
  dashboard: ['Tổng quan', 'Chào buổi sáng, một tuần làm việc hiệu quả nhé!'],
  schedule: ['Lịch dạy', 'Giữ chỗ trước · tránh trùng lịch · xác nhận đi dạy'],
  subjects: ['Môn học', 'Các học phần đang phụ trách học kỳ này'],
  capstone: ['Đồ án & đề án', 'Theo dõi công việc lặp lại & ghi chú khi hướng dẫn'],
  events: ['Sự kiện tổ chức', 'Cuộc thi, showcase, talkshow & hợp tác thương hiệu bạn tổ chức'],
  admin: ['Công việc hành chính', 'Đề cương, chương trình đào tạo, báo cáo & hồ sơ chuyên môn'],
  research: ['Nghiên cứu khoa học', 'Đề tài, công bố và hội thảo khoa học'],
  ledger: ['Sổ thu chi', 'Ghi nhận các khoản thu và chi cá nhân'],
  savings: ['Số tiết kiệm', 'Quản lý tiền để dành — Ngân hàng, Tiền mặt, Vàng'],
  analytics: ['Phân tích chi tiêu', 'Biểu đồ và xu hướng tài chính'],
};

let currentRoute = 'dashboard';

function baseRoute(r) { return r.split(':')[0]; }

function navigate(route) {
  currentRoute = route;
  rerenderCurrent();
  // close mobile drawer
  document.body.classList.remove('nav-open');
  document.querySelector('.content').scrollTo?.(0, 0);
  window.scrollTo(0, 0);
}
window.navigate = navigate;

function rerenderCurrent() {
  const base = baseRoute(currentRoute);
  let html = '';
  let titleKey = base;

  if (base === 'dashboard') html = renderDashboard();
  else if (base === 'schedule') html = renderSchedule();
  else if (base === 'subjects') html = renderSubjects();
  else if (base === 'capstone') html = renderCapstone();
  else if (base === 'events') html = renderEvents();
  else if (base === 'admin') html = renderAdmin();
  else if (base === 'subject') { html = renderSubjectDetail(currentRoute.split(':')[1]); titleKey = 'subjects'; }
  else if (base === 'research') html = renderResearch();
  else if (base === 'ledger') html = renderLedger();
  else if (base === 'savings') html = renderSavings();
  else if (base === 'analytics') html = renderAnalytics();

  const main = document.getElementById('content');
  main.innerHTML = html;
  main.classList.remove('reanim'); void main.offsetWidth; main.classList.add('reanim');

  // title
  const [t, s] = TITLES[titleKey] || ['', ''];
  document.getElementById('pageTitle').textContent = t;
  document.getElementById('pageSub').textContent = s;

  // active nav state
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.route === titleKey));
  document.querySelectorAll('.tabbar button').forEach(n => n.classList.toggle('active', n.dataset.route === titleKey || (titleKey === 'subject' && n.dataset.route === 'subjects')));
}

/* ---------- DASHBOARD ---------- */
function renderDashboard() {
  const f = DATA.finance;
  const sc = DATA.schedule;
  const todayIdx = sc.days.findIndex(d => d.today);
  const todayClasses = sc.classes
    .filter(c => c.day === todayIdx)
    .sort((a, b) => a.start.localeCompare(b.start))
    .map(c => ({ ...c, time: c.start + ' – ' + c.end, subj: subjectById(c.s) }));

  const todayList = todayClasses.length ? todayClasses.map(c => `
    <div class="txn" style="cursor:pointer" onclick="navigate('subject:${c.subj.id}')">
      <div class="ico" style="background:${hexA(c.subj.color,0.13)};color:${c.subj.color}">${icon(c.mode==='on'?'video':'book')}</div>
      <div class="body"><div class="t">${c.subj.name}</div><div class="m">${icon(c.mode==='on'?'video':'pin')} ${c.room} · ${c.grp}</div></div>
      <div class="amt num" style="color:var(--ink-2);font-weight:600">${c.time}</div>
    </div>`).join("") : `<div class="hint" style="padding:20px 0;text-align:center">Hôm nay không có buổi dạy 🎉</div>`;

  const totalSessions = sc.classes.length;

  return `
    <div class="grid cols-4">
      <div class="stat indigo"><div class="ic-wrap">${icon('calendar')}</div><div class="label">Buổi dạy tuần này</div><div class="value num">${totalSessions}</div><div class="delta">${icon('clock')} ${todayClasses.length} buổi hôm nay</div></div>
      <div class="stat teal"><div class="ic-wrap">${icon('book')}</div><div class="label">Môn đang dạy</div><div class="value num">${DATA.subjects.filter(s=>s.type!=='project').length}</div><div class="delta">${icon('cap')} ${DATA.subjects.filter(s=>s.type==='project').length} môn điều phối</div></div>
      <div class="stat amber"><div class="ic-wrap">${icon('flask')}</div><div class="label">Đề tài NCKH</div><div class="value num">${DATA.projects.length}</div><div class="delta">${icon('award')} ${DATA.papers.length} công bố</div></div>
      <div class="stat green"><div class="ic-wrap">${icon('wallet')}</div><div class="label">Số dư hiện tại</div><div class="value num">${charts.fmtShort(f.balance)} ₫</div><div class="delta">${icon('trendUp')} Thu tháng ${charts.fmtShort(f.monthIncome)}₫</div></div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <div class="card-h"><div><h3>Lịch dạy hôm nay</h3><div class="sub">Thứ 4 · 03/06/2026</div></div><div class="right"><button class="btn" style="padding:7px 12px" onclick="navigate('schedule')">Xem TKB</button></div></div>
        ${todayList}
      </div>
      <div class="card">
        <div class="card-h"><div><h3>Thu chi tháng này</h3><div class="sub">Tháng 6/2026</div></div><div class="right"><button class="btn" style="padding:7px 12px" onclick="navigate('analytics')">Phân tích</button></div></div>
        <div style="display:flex;gap:16px;margin-bottom:18px">
          <div style="flex:1;background:${hexA('#10B981',0.08)};border-radius:14px;padding:14px 16px">
            <div class="hint" style="display:flex;align-items:center;gap:6px;color:#047857">${icon('arrowDown')} Thu nhập</div>
            <div class="num" style="font-size:20px;font-weight:800;color:#047857;margin-top:4px">${fmtVND(f.monthIncome)}</div>
          </div>
          <div style="flex:1;background:${hexA('#F43F5E',0.08)};border-radius:14px;padding:14px 16px">
            <div class="hint" style="display:flex;align-items:center;gap:6px;color:#BE123C">${icon('arrowUp')} Chi tiêu</div>
            <div class="num" style="font-size:20px;font-weight:800;color:#BE123C;margin-top:4px">${fmtVND(f.monthExpense)}</div>
          </div>
        </div>
        ${charts.areaLineChart(f.weekly.labels, [{ values: f.weekly.expense, color: '#F43F5E' }])}
        <div class="hint" style="margin-top:8px">Chi tiêu theo ngày trong tuần này</div>
      </div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <div class="card-h"><div><h3>Tiến độ môn học</h3></div><div class="right"><button class="btn" style="padding:7px 12px" onclick="navigate('subjects')">Tất cả</button></div></div>
        <div style="display:flex;flex-direction:column;gap:16px">
        ${DATA.subjects.filter(s=>s.type!=='project').map(s=>`<div style="cursor:pointer" onclick="navigate('subject:${s.id}')">
          <div style="display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:6px"><b style="font-weight:600">${s.name}</b><span class="num" style="color:${s.color};font-weight:700">${s.progress}%</span></div>
          <div class="bar"><i style="width:${s.progress}%;background:linear-gradient(90deg,${s.color},${s.color2})"></i></div>
        </div>`).join("")}
        </div>
      </div>
      <div class="card">
        <div class="card-h"><div><h3>Đề tài nghiên cứu nổi bật</h3></div><div class="right"><button class="btn" style="padding:7px 12px" onclick="navigate('research')">Xem thêm</button></div></div>
        ${DATA.projects.map(p=>`<div style="padding:14px 0;border-top:1px solid var(--border)">
          <div style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap"><span class="pill tint-research">${p.level}</span><span class="pill tint-grey num">${p.code}</span></div>
          <div style="font-weight:700;font-size:14.5px;line-height:1.35;margin-bottom:8px">${p.title}</div>
          <div class="bar"><i style="width:${p.progress}%;background:linear-gradient(90deg,#F59E0B,#FBBF24)"></i></div>
        </div>`).join("")}
      </div>
    </div>`;
}

/* ---------- BUILD SHELL ---------- */
function buildSidebar() {
  let html = `<div class="brand"><div class="brand-mark">TG</div><div class="brand-text"><b>Trợ Lý Giảng Viên</b><span>Quản lý công tác cá nhân</span></div></div>`;
  NAV.forEach(n => {
    if (n.type === 'group') { html += `<div class="nav-group-label">${n.label}</div>`; return; }
    const badge = n.badge ? `<span class="badge">${n.badge()}</span>` : '';
    html += `<button class="nav-item" data-route="${n.route}" onclick="navigate('${n.route}')">${icon(n.ic)}<span>${n.label}</span>${badge}</button>`;
  });
  html += `<div class="sidebar-foot"><div class="profile"><div class="avatar">${DATA.user.initials}</div><div><b>${DATA.user.name}</b><span>${DATA.user.role}</span></div></div></div>`;
  document.querySelector('.sidebar').innerHTML = html;
}

function buildTabbar() {
  const items = [
    { route: 'dashboard', label: 'Tổng quan', ic: 'grid' },
    { route: 'schedule', label: 'Lịch dạy', ic: 'calendar' },
    { route: 'subjects', label: 'Môn học', ic: 'book' },
    { route: 'admin', label: 'Hành chính', ic: 'clipboard' },
    { route: 'research', label: 'NCKH', ic: 'flask' },
    { route: 'ledger', label: 'Thu chi', ic: 'wallet' },
  ];
  document.querySelector('.tabbar').innerHTML = items.map(i =>
    `<button data-route="${i.route}" onclick="navigate('${i.route}')">${icon(i.ic)}<span>${i.label}</span></button>`
  ).join("");
}

function boot() {
  buildSidebar();
  buildTabbar();
  document.getElementById('menuBtn').addEventListener('click', () => document.body.classList.toggle('nav-open'));
  document.querySelector('.nav-scrim').addEventListener('click', () => document.body.classList.remove('nav-open'));
  navigate('dashboard');
}

document.addEventListener('DOMContentLoaded', boot);
