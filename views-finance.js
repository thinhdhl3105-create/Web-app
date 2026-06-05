/* =========================================================
   VIEWS — Mảng Chi tiêu
   ========================================================= */

const CAT_ICON = {
  "Ăn uống": "food", "Di chuyển": "car", "Hóa đơn & tiện ích": "zap",
  "Mua sắm": "bag", "Sức khỏe": "heart", "Giải trí": "music", "Giáo dục": "cap",
  "Lương": "wallet", "Thu nhập khác": "coins", "Khác": "more",
};
const catColor = (name) => DATA.finance.catColors[name] || (name === "Lương" || name === "Thu nhập khác" ? "#10B981" : "#94A3B8");

/* -------- SỔ THU CHI -------- */
function renderLedger() {
  const f = DATA.finance;
  const txns = f.transactions.map(tx => {
    const c = catColor(tx.cat);
    const ic = CAT_ICON[tx.cat] || (tx.type === 'in' ? 'coins' : 'more');
    return `<div class="txn">
      <div class="ico" style="background:${hexA(c,0.13)};color:${c}">${icon(ic)}</div>
      <div class="body">
        <div class="t">${tx.t}</div>
        <div class="m">${tx.cat} · ${tx.note} · ${tx.date}</div>
      </div>
      <div class="amt ${tx.type === 'in' ? 'in' : 'out'} num">${tx.type === 'in' ? '+' : '–'}${fmtVND(tx.amount)}</div>
    </div>`;
  }).join("");

  // Khoản thu dự đoán
  const expTotal = f.expected.reduce((a, e) => a + e.amount, 0);
  const walletBal = Math.max(0, f.balance);
  const savingBal = f.savingBalance || 0;
  const totalAssets = walletBal + savingBal;
  const projected = totalAssets + expTotal;
  const confTint = { "Chắc chắn": "tint-income", "Khả năng cao": "tint-on", "Dự kiến": "tint-research" };
  const expList = f.expected.map(e => `
    <div class="exp-item">
      <div class="ico">${icon('coins')}</div>
      <div class="body">
        <div class="t">${e.t}</div>
        <div class="m">${e.cat} · ${e.note}</div>
      </div>
      <div class="amt">
        <div class="v num">+${fmtVND(e.amount)}</div>
        <div class="d">${e.date} · <span class="pill ${confTint[e.confidence] || 'tint-grey'}" style="padding:1px 7px;font-size:10.5px">${e.confidence}</span></div>
      </div>
      <button class="exp-realize" title="Ghi nhận số tiền thực tế đã nhận" onclick="openTxnForm('in','${e.id}')">${icon('check')} Ghi nhận</button>
    </div>`).join("");

  const creditAvail = (f.creditLimit || 0) - (f.creditDebt || 0);
  return `
    <div class="grid cols-3">
      <div class="stat indigo"><div class="ic-wrap">${icon('wallet')}</div><div class="label">Ví chính</div><div class="value num">${fmtVND(walletBal)}</div><div class="delta">${icon('trendUp')} Cập nhật hôm nay</div></div>
      <div class="stat green"><div class="ic-wrap">${icon('coins')}</div><div class="label">Tiết kiệm</div><div class="value num">${fmtVND(f.savingBalance || 0)}</div><div class="delta">${icon('trendUp')} Tổng tích lũy</div></div>
      <div class="stat rose"><div class="ic-wrap">${icon('zap')}</div><div class="label">Dư nợ tín dụng</div><div class="value num">${fmtVND(f.creditDebt || 0)}</div><div class="delta">${icon('trendDown')} Hạn mức còn lại ${fmtVND(creditAvail)}</div></div>
    </div>
    <div class="grid cols-2">
      <div class="stat green"><div class="ic-wrap">${icon('arrowDown')}</div><div class="label">Thu nhập tháng 6</div><div class="value num">${fmtVND(f.monthIncome)}</div><div class="delta">${icon('trendUp')} Lương + đề tài + nhuận bút</div></div>
      <div class="stat rose"><div class="ic-wrap">${icon('arrowUp')}</div><div class="label">Chi tiêu tháng 6</div><div class="value num">${fmtVND(f.monthExpense)}</div><div class="delta">${icon('trendUp')} +${pct(f.monthExpense,f.prevExpense)}% so với T5</div></div>
    </div>

    <div class="card">
      <div class="card-h">
        <div><h3>Giao dịch gần đây</h3><div class="sub">${f.transactions.length} giao dịch · tháng 6/2026</div></div>
        <div class="right">
          <button class="btn" onclick="openTxnForm('in')">${icon('arrowDown')} Thu thực tế</button>
          <button class="btn btn-primary" onclick="openTxnForm('out')">${icon('arrowUp')} Chi thực tế</button>
        </div>
      </div>
      ${txns}
    </div>

    <div class="card" style="border-top:3px solid var(--c-income)">
      <div class="card-h">
        <div style="display:flex;align-items:center;gap:11px">
          <div class="di-ico" style="background:${hexA('#10B981',0.13)};color:#10B981;width:36px;height:36px;border-radius:10px">${icon('target')}</div>
          <div><h3>Khoản thu dự đoán</h3><div class="sub">Thu nhập dự kiến sẽ nhận sắp tới</div></div>
        </div>
        <div class="right"><button class="btn" onclick="openExpectedForm()">${icon('plus')} Thêm dự đoán</button></div>
      </div>
      <div class="sub" style="margin:-4px 0 14px">Bấm <b>“Ghi nhận”</b> khi nhận được tiền — khoản sẽ chuyển thành thu thực tế (số tiền có thể chênh lệch).</div>
      <div class="proj-balance" style="margin-bottom:8px">
        <div class="pb-block">
          <span class="lbl">Tổng tài sản hiện tại</span>
          <span class="val num">${fmtVND(totalAssets)}</span>
          <span class="lbl" style="font-size:11px;opacity:0.65;margin-top:2px">Ví ${fmtVND(walletBal)} + TK ${fmtVND(savingBal)}</span>
        </div>
        <div class="pb-arrow">${icon('plus')}</div>
        <div class="pb-block"><span class="lbl">Dự kiến thu thêm</span><span class="val num" style="color:var(--c-income)">${fmtVND(expTotal)}</span></div>
        <div class="pb-arrow">${icon('equals')}</div>
        <div class="pb-block"><span class="lbl">Dự kiến có</span><span class="val num" style="color:var(--primary)">${fmtVND(projected)}</span></div>
      </div>
      ${expList}
    </div>`;
}

/* -------- SỐ TIẾT KIỆM -------- */
function renderSavings() {
  const f = DATA.finance;
  const accounts = f.savingAccounts || [];
  const total = accounts.reduce((s, a) => s + a.balance, 0);

  const TYPE_ICON = { "Ngân hàng": "bank", "Tiền mặt": "wallet", "Vàng": "coins" };
  const TYPE_COLOR = { "Ngân hàng": "#6366F1", "Tiền mặt": "#10B981", "Vàng": "#F59E0B" };

  const accountCards = accounts.map(a => {
    const color = TYPE_COLOR[a.type] || "#94A3B8";
    const ic = TYPE_ICON[a.type] || "coins";
    return `
    <div class="card sv-card" style="border-left:4px solid ${color}">
      <div class="card-h" style="align-items:center">
        <div style="display:flex;align-items:center;gap:12px;flex:1">
          <div class="di-ico" style="background:${hexA(color,0.13)};color:${color};width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center">${icon(ic)}</div>
          <div>
            <div style="font-weight:700;font-size:15px">${a.name}</div>
            <div style="display:flex;gap:6px;margin-top:3px">
              <span class="pill" style="background:${hexA(color,0.13)};color:${color};padding:2px 9px;font-size:11px;border-radius:999px">${a.type}</span>
              ${a.note ? `<span class="hint" style="font-size:12px;align-self:center">${a.note}</span>` : ''}
            </div>
          </div>
        </div>
        <div style="text-align:right">
          <div class="num" style="font-size:18px;font-weight:800;color:${color}">${fmtVND(a.balance)}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
        <button class="btn btn-primary" style="font-size:13px;padding:8px 14px" onclick="openDepositForm('${a.id}')">${icon('arrowDown')} Chuyển vào</button>
        <button class="btn" style="font-size:13px;padding:8px 14px" onclick="openWithdrawForm('${a.id}')">${icon('arrowUp')} Rút ra</button>
        <button class="btn" style="font-size:13px;padding:8px 14px;color:#F43F5E;border-color:#F43F5E;margin-left:auto" onclick="deleteSavingAccount('${a.id}')">Xoá sổ</button>
      </div>
    </div>`;
  }).join("");

  const emptyState = accounts.length === 0 ? `
    <div style="text-align:center;padding:48px 24px;color:var(--muted)">
      <div style="font-size:40px;margin-bottom:12px">💰</div>
      <div style="font-weight:600;font-size:15px;margin-bottom:6px">Chưa có sổ tiết kiệm nào</div>
      <div style="font-size:13px">Bấm "+ Tạo sổ" để thêm tài khoản tiết kiệm đầu tiên</div>
    </div>` : accountCards;

  return `
    <div class="grid cols-2">
      <div class="mstat">
        <div class="top"><div class="chip" style="background:${hexA('#F59E0B',0.14)};color:#F59E0B">${icon('coins')}</div><div class="label">Tổng đã tiết kiệm</div></div>
        <div class="value num" style="color:#D97706">${fmtVND(total)}</div>
        <div class="foot">Tổng cộng ${accounts.length} sổ</div>
      </div>
      <div class="mstat">
        <div class="top"><div class="chip" style="background:${hexA('#6366F1',0.14)};color:#6366F1">${icon('wallet')}</div><div class="label">Ví chính (số dư hiện tại)</div></div>
        <div class="value num">${fmtVND(DATA.finance.balance)}</div>
        <div class="foot">Có thể chuyển vào tiết kiệm</div>
      </div>
    </div>

    <div class="card">
      <div class="card-h">
        <div><h3>Danh sách sổ tiết kiệm</h3><div class="sub">${accounts.length} sổ · tổng ${fmtVND(total)}</div></div>
        <div class="right"><button class="btn btn-primary" onclick="openCreateSavingForm()">${icon('plus')} Tạo sổ</button></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px">
        ${emptyState}
      </div>
    </div>`;
}
window.renderSavings = renderSavings;

/* -------- PHÂN TÍCH -------- */
let financePeriod = 'week';
function renderAnalytics() {
  const f = DATA.finance;
  const isWeek = financePeriod === 'week';
  const set = isWeek ? f.weekly : f.monthly;
  const sumIn = set.income.reduce((a,b)=>a+b,0);
  const sumEx = set.expense.reduce((a,b)=>a+b,0);
  const net = sumIn - sumEx;

  // categories with color, sorted
  const cats = [...f.categories].sort((a,b)=>b.amount-a.amount).map(c => ({...c, color: catColor(c.name)}));
  const totalCat = cats.reduce((a,b)=>a+b.amount,0);

  const seg = `<div class="seg">
    <button class="${isWeek?'active':''}" onclick="setFinancePeriod('week')">Theo tuần</button>
    <button class="${!isWeek?'active':''}" onclick="setFinancePeriod('month')">Theo tháng</button>
  </div>`;

  const catRows = cats.map(c => {
    const p = Math.round(c.amount/totalCat*100);
    return `<div class="cat-row">
      <div class="ico" style="background:${hexA(c.color,0.14)};color:${c.color}">${icon(CAT_ICON[c.name]||'more')}</div>
      <div class="cr-body">
        <div class="cr-top"><b>${c.name}</b><span class="num">${fmtVND(c.amount)}</span></div>
        <div class="bar"><i style="width:${p}%;background:${c.color}"></i></div>
      </div>
      <div class="num" style="font-weight:700;color:var(--muted);width:38px;text-align:right">${p}%</div>
    </div>`;
  }).join("");

  return `
    <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
      <div><h3 style="font-size:17px;font-weight:800">Phân tích thu chi</h3><div class="hint">${isWeek ? 'Tuần 01/06 – 07/06/2026' : '6 tháng gần nhất · 2026'}</div></div>
      <div style="margin-left:auto">${seg}</div>
    </div>

    <div class="grid cols-3">
      ${mstat('arrowDown','#10B981', isWeek?'Thu trong tuần':'Thu (6 tháng)', fmtVND(sumIn), 'Tổng dòng tiền vào')}
      ${mstat('arrowUp','#F43F5E', isWeek?'Chi trong tuần':'Chi (6 tháng)', fmtVND(sumEx), 'Tổng dòng tiền ra')}
      ${mstat(net>=0?'trendUp':'trendDown', net>=0?'#6366F1':'#F43F5E','Chênh lệch ròng', (net>=0?'+':'–')+fmtVND(Math.abs(net)), net>=0?'Tiết kiệm dương':'Chi vượt thu')}
    </div>

    <div class="card">
      <div class="card-h">
        <div><h3>${isWeek ? 'Thu chi theo ngày trong tuần' : 'Thu chi theo tháng'}</h3><div class="sub">So sánh dòng tiền vào và ra</div></div>
      </div>
      ${charts.groupedBarChart(set.labels, set.income, set.expense)}
      <div class="legend">
        <div class="lg"><span class="sw" style="background:#10B981"></span>Thu nhập · <b>${fmtVND(sumIn)}</b></div>
        <div class="lg"><span class="sw" style="background:#F43F5E"></span>Chi tiêu · <b>${fmtVND(sumEx)}</b></div>
      </div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <div class="card-h"><div><h3>Cơ cấu chi tiêu</h3><div class="sub">Theo danh mục · tháng 6</div></div></div>
        <div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap;justify-content:center">
          ${charts.donutChart(cats, { centerLabel: charts.fmtShort(totalCat), centerSub: 'tổng chi' })}
          <div class="legend" style="flex-direction:column;gap:10px">
            ${cats.slice(0,4).map(c=>`<div class="lg"><span class="sw" style="background:${c.color}"></span>${c.name} · <b>${Math.round(c.amount/totalCat*100)}%</b></div>`).join("")}
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-h"><div><h3>Chi tiết danh mục chi</h3><div class="sub">Sắp xếp theo giá trị</div></div></div>
        ${catRows}
      </div>
    </div>

    <div class="card">
      <div class="card-h"><div><h3>Xu hướng 6 tháng</h3><div class="sub">Diễn biến thu nhập và chi tiêu</div></div></div>
      ${charts.areaLineChart(f.monthly.labels, [
        { values: f.monthly.income, color: '#10B981' },
        { values: f.monthly.expense, color: '#F43F5E' },
      ])}
      <div class="legend">
        <div class="lg"><span class="sw" style="background:#10B981"></span>Thu nhập</div>
        <div class="lg"><span class="sw" style="background:#F43F5E"></span>Chi tiêu</div>
      </div>
    </div>`;
}
function setFinancePeriod(p) { financePeriod = p; rerenderCurrent(); }
window.setFinancePeriod = setFinancePeriod;
