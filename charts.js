/* =========================================================
   Charts — SVG generators (no external lib)
   ========================================================= */

const fmtShort = (n) => {
  if (n >= 1e6) return (n/1e6).toFixed(n % 1e6 === 0 ? 0 : 1) + "tr";
  if (n >= 1e3) return Math.round(n/1e3) + "k";
  return String(n);
};

/* Grouped bar chart: income vs expense */
function groupedBarChart(labels, income, expense, opts = {}) {
  const W = 720, H = 300, pad = { l: 48, r: 12, t: 16, b: 34 };
  const cw = W - pad.l - pad.r, ch = H - pad.t - pad.b;
  const max = Math.max(...income, ...expense) * 1.12 || 1;
  const n = labels.length;
  const groupW = cw / n;
  const barW = Math.min(22, groupW * 0.28);
  const gap = 5;
  const y = (v) => pad.t + ch - (v / max) * ch;

  // gridlines (4)
  let grid = "";
  for (let i = 0; i <= 4; i++) {
    const gv = (max / 4) * i;
    const gy = y(gv);
    grid += `<line x1="${pad.l}" y1="${gy}" x2="${W-pad.r}" y2="${gy}" stroke="var(--border)" stroke-width="1"/>`;
    grid += `<text x="${pad.l-8}" y="${gy+4}" text-anchor="end" font-size="10.5" fill="var(--muted-2)" font-family="var(--mono)">${fmtShort(gv)}</text>`;
  }

  let bars = "";
  labels.forEach((lab, i) => {
    const cx = pad.l + groupW * i + groupW / 2;
    const inX = cx - barW - gap/2, exX = cx + gap/2;
    const inH = (income[i]/max)*ch, exH = (expense[i]/max)*ch;
    bars += `<rect x="${inX}" y="${y(income[i])}" width="${barW}" height="${Math.max(inH,0)}" rx="5" fill="url(#gIn)"/>`;
    bars += `<rect x="${exX}" y="${y(expense[i])}" width="${barW}" height="${Math.max(exH,0)}" rx="5" fill="url(#gEx)"/>`;
    bars += `<text x="${cx}" y="${H-12}" text-anchor="middle" font-size="11.5" fill="var(--muted)" font-weight="600">${lab}</text>`;
  });

  return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
    <defs>
      <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10B981"/><stop offset="1" stop-color="#34D399"/></linearGradient>
      <linearGradient id="gEx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F43F5E"/><stop offset="1" stop-color="#FB7185"/></linearGradient>
    </defs>
    ${grid}${bars}
  </svg>`;
}

/* Area line chart (single or dual) */
function areaLineChart(labels, series, opts = {}) {
  // series: [{values, color, id}]
  const W = 720, H = 280, pad = { l: 48, r: 14, t: 16, b: 32 };
  const cw = W - pad.l - pad.r, ch = H - pad.t - pad.b;
  const all = series.flatMap(s => s.values);
  const max = Math.max(...all) * 1.15 || 1;
  const n = labels.length;
  const x = (i) => pad.l + (cw/(n-1)) * i;
  const y = (v) => pad.t + ch - (v/max)*ch;

  let grid = "";
  for (let i = 0; i <= 4; i++) {
    const gv = (max/4)*i, gy = y(gv);
    grid += `<line x1="${pad.l}" y1="${gy}" x2="${W-pad.r}" y2="${gy}" stroke="var(--border)" stroke-width="1"/>`;
    grid += `<text x="${pad.l-8}" y="${gy+4}" text-anchor="end" font-size="10.5" fill="var(--muted-2)" font-family="var(--mono)">${fmtShort(gv)}</text>`;
  }
  let labs = labels.map((l,i)=>`<text x="${x(i)}" y="${H-10}" text-anchor="middle" font-size="11.5" fill="var(--muted)" font-weight="600">${l}</text>`).join("");

  let paths = "", defs = "";
  series.forEach((s, si) => {
    const pts = s.values.map((v,i)=>[x(i), y(v)]);
    const line = pts.map((p,i)=> (i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
    const area = line + ` L${x(n-1)} ${pad.t+ch} L${pad.l} ${pad.t+ch} Z`;
    defs += `<linearGradient id="ar${si}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".26"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`;
    paths += `<path d="${area}" fill="url(#ar${si})"/>`;
    paths += `<path d="${line}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    paths += pts.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="white" stroke="${s.color}" stroke-width="2.5"/>`).join("");
  });

  return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet"><defs>${defs}</defs>${grid}${paths}${labs}</svg>`;
}

/* Donut chart from categories [{name, amount, color}] */
function donutChart(items, opts = {}) {
  const size = 200, r = 78, sw = 26, cx = size/2, cy = size/2;
  const total = items.reduce((a,b)=>a+b.amount,0) || 1;
  const C = 2 * Math.PI * r;
  let off = 0;
  let segs = "";
  items.forEach((it) => {
    const frac = it.amount/total;
    const len = frac * C;
    segs += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${it.color}" stroke-width="${sw}" stroke-dasharray="${len.toFixed(2)} ${(C-len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})" stroke-linecap="butt"/>`;
    off += len;
  });
  const center = opts.centerLabel || "";
  const centerSub = opts.centerSub || "";
  return `<svg viewBox="0 0 ${size} ${size}" style="width:200px;height:200px;max-width:100%">
    ${segs}
    <text x="${cx}" y="${cy-2}" text-anchor="middle" font-size="22" font-weight="800" fill="var(--ink)" font-family="var(--mono)">${center}</text>
    <text x="${cx}" y="${cy+18}" text-anchor="middle" font-size="11.5" fill="var(--muted)" font-weight="600">${centerSub}</text>
  </svg>`;
}

window.charts = { groupedBarChart, areaLineChart, donutChart, fmtShort };
