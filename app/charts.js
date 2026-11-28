// Home Ledger — small SVG charts, drawn by hand. No library, no network.
// Every chart labels its values, so the numbers are readable without hovering.

// Horizontal bars: one row per category, spent vs budget, with the amount on the
// bar and the budget as a tick. Rows over budget turn red.
export function budgetBars(rows, width = 680) {
  const rowH = 34;
  const labelW = 118;
  const valueW = 118;
  const barW = width - labelW - valueW;
  const height = rows.length * rowH + 8;
  const max = Math.max(...rows.map((r) => Math.max(r.spent, r.budget)), 1);
  const body = rows
    .map((r, i) => {
      const y = 8 + i * rowH;
      const spentW = Math.max(2, (r.spent / max) * barW);
      const tickX = labelW + (r.budget / max) * barW;
      const over = r.spent > r.budget;
      return `<g>
  <text x="0" y="${y + 15}" class="chart-label" text-anchor="start">${r.label}</text>
  <rect x="${labelW}" y="${y + 4}" width="${spentW}" height="16" rx="3" fill="${over ? '#a63a2e' : r.color}"/>
  <line x1="${tickX}" y1="${y + 2}" x2="${tickX}" y2="${y + 22}" stroke="#1c2733" stroke-width="2"/>
  <text x="${labelW + barW + 8}" y="${y + 15}" class="chart-value" text-anchor="start">$${r.spent.toLocaleString('en-US', { maximumFractionDigits: 0 })} of $${r.budget.toLocaleString('en-US')}</text>
  <title>${r.label}: spent $${r.spent.toFixed(2)} of $${r.budget.toFixed(2)} budget${over ? ` — $${(r.spent - r.budget).toFixed(2)} over` : ''}</title>
</g>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Spending against budget by category">${body}</svg>`;
}

// Donut: share of total spending by category, with a legend and the total in the middle.
export function donut(rows, size = 240) {
  const total = rows.reduce((s, r) => s + r.spent, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 34;
  let a0 = -Math.PI / 2;
  const slices = rows
    .filter((row) => row.spent > 0)
    .map((row) => {
      const frac = row.spent / total;
      const a1 = a0 + frac * Math.PI * 2;
      const large = frac > 0.5 ? 1 : 0;
      const x0 = cx + r * Math.cos(a0);
      const y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      const xi1 = cx + inner * Math.cos(a1);
      const yi1 = cy + inner * Math.sin(a1);
      const xi0 = cx + inner * Math.cos(a0);
      const yi0 = cy + inner * Math.sin(a0);
      const d = `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} L ${xi1} ${yi1} A ${inner} ${inner} 0 ${large} 0 ${xi0} ${yi0} Z`;
      a0 = a1;
      return `<path d="${d}" fill="${row.color}"><title>${row.label}: $${row.spent.toFixed(2)} (${(frac * 100).toFixed(1)}%)</title></path>`;
    })
    .join('');
  const legend = rows
    .filter((row) => row.spent > 0)
    .map(
      (row) =>
        `<li><span class="dot-swatch" style="background:${row.color}"></span>${row.label} — $${row.spent.toLocaleString('en-US', { maximumFractionDigits: 0 })} (${((row.spent / total) * 100).toFixed(0)}%)</li>`,
    )
    .join('');
  return `<div class="donut-wrap">
  <svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Share of spending by category">
    ${slices}
    <text x="${cx}" y="${cy - 4}" class="donut-total" text-anchor="middle">$${total.toLocaleString('en-US', { maximumFractionDigits: 0 })}</text>
    <text x="${cx}" y="${cy + 16}" class="donut-caption" text-anchor="middle">spent in Nov</text>
  </svg>
  <ul class="donut-legend">${legend}</ul>
</div>`;
}

// Sparkline: a small line chart of monthly totals, with the last value as a dot.
export function sparkline(values, width = 120, height = 36) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const step = width / (values.length - 1);
  const pts = values.map((v, i) => [i * step, height - 4 - ((v - min) / span) * (height - 8)]);
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${width} ${height}" aria-hidden="true">
  <path d="${line}" fill="none" class="spark-line"/>
  <circle cx="${last[0]}" cy="${last[1]}" r="3" class="spark-dot"/>
</svg>`;
}

// Six-month bars: income vs spending side by side, labelled.
export function monthBars(months, income, spending, width = 640) {
  const height = 220;
  const padL = 44;
  const padB = 26;
  const padT = 22;
  const max = Math.max(...income, ...spending) * 1.08;
  const slot = (width - padL) / months.length;
  const bw = 22;
  const rows = months
    .map((m, i) => {
      const x = padL + i * slot + slot / 2;
      const hi = ((income[i] / max) * (height - padT - padB)).toFixed(1);
      const hs = ((spending[i] / max) * (height - padT - padB)).toFixed(1);
      return `<g>
  <rect x="${(x - bw - 3).toFixed(1)}" y="${(height - padB - hi).toFixed(1)}" width="${bw}" height="${hi}" fill="#2e7d5b"><title>${m}: income $${income[i].toLocaleString('en-US')}</title></rect>
  <rect x="${(x + 3).toFixed(1)}" y="${(height - padB - hs).toFixed(1)}" width="${bw}" height="${hs}" fill="#a63a2e"><title>${m}: spending $${spending[i].toLocaleString('en-US')}</title></rect>
  <text x="${x.toFixed(1)}" y="${height - 8}" class="chart-label" text-anchor="middle">${m}</text>
</g>`;
    })
    .join('');
  const grid = [0, 2500, 5000, 7500]
    .map((v) => {
      const y = height - padB - (v / max) * (height - padT - padB);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width}" y2="${y.toFixed(1)}" class="chart-grid"/><text x="${padL - 6}" y="${(y + 3).toFixed(1)}" class="chart-tick" text-anchor="end">$${(v / 1000).toFixed(0)}k</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Monthly income and spending, June to November 2026">
  ${grid}${rows}
  <g class="chart-legend"><rect x="${padL}" y="2" width="12" height="12" fill="#2e7d5b"/><text x="${padL + 16}" y="12" class="chart-label" text-anchor="start">Income</text>
  <rect x="${padL + 84}" y="2" width="12" height="12" fill="#a63a2e"/><text x="${padL + 100}" y="12" class="chart-label" text-anchor="start">Spending</text></g>
</svg>`;
}
