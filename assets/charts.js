/* BIU Intelligence — SVG chart primitives.
   Colors come from the design-system accent palette (see styles.css tokens). */

const PALETTE = {
  orange: '#ff8000',
  teal:   '#23c4b2',
  purple: '#a855f7',
  blue:   '#5b9dff',
  green:  '#63c132',
  olive:  '#8a9a5b',
  red:    '#e5484d',
  grey:   '#c4c4c0',
};


/* ---------- hover tooltip (single shared node) ---------- */
let TIP;
function tipEl() {
  if (!TIP) {
    TIP = document.createElement('div');
    TIP.className = 'chart-tip';
    TIP.hidden = true;
    document.body.appendChild(TIP);
  }
  return TIP;
}
function showTip(html, x, y) {
  const t = tipEl();
  t.innerHTML = html;
  t.hidden = false;
  // Flip to the left of the cursor near the right edge so it never clips.
  const r = t.getBoundingClientRect();
  const left = x + 14 + r.width > window.innerWidth ? x - r.width - 14 : x + 14;
  const top = Math.max(8, y - r.height - 10);
  t.style.left = `${left}px`;
  t.style.top = `${top}px`;
}
function hideTip() { if (TIP) TIP.hidden = true; }
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const svgEl = (tag, attrs = {}) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

function makeSvg(w, h) {
  const s = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', preserveAspectRatio: 'xMidYMid meet' });
  s.style.overflow = 'visible';
  return s;
}

/* ---------- donut ---------- */
function donut(host, { data, centerBig, centerCap, size = 190, thickness = 22 }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = size / 2 - thickness / 2;
  const c = size / 2;
  const s = makeSvg(size, size);
  let angle = -90;

  data.forEach(d => {
    const sweep = (d.value / total) * 360;
    const gap = 2;
    const a0 = (angle + gap / 2) * Math.PI / 180;
    const a1 = (angle + sweep - gap / 2) * Math.PI / 180;
    const large = sweep > 180 ? 1 : 0;
    const seg = svgEl('path', {
      d: `M ${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)}`,
      stroke: d.color, 'stroke-width': thickness, fill: 'none', 'stroke-linecap': 'round',
    });
    seg.style.cursor = 'pointer';
    seg.style.transition = 'stroke-width 140ms cubic-bezier(.22,.61,.36,1)';
    seg.addEventListener('mousemove', e => {
      seg.setAttribute('stroke-width', thickness + 4);
      const pct = Math.round((d.value / total) * 100);
      showTip(`<div class="tip-row"><span class="tip-dot" style="background:${d.color}"></span>${d.label || ''}<span class="tip-val">${pct}%</span></div>`, e.clientX, e.clientY);
    });
    seg.addEventListener('mouseleave', () => { seg.setAttribute('stroke-width', thickness); hideTip(); });
    s.appendChild(seg);
    angle += sweep;
  });

  if (centerBig) {
    const g = svgEl('g', { class: 'donut-center' });
    const t = svgEl('text', { x: c, y: c + (centerCap ? 2 : 7), class: 'big' });
    t.textContent = centerBig;
    g.appendChild(t);
    if (centerCap) {
      const cap = svgEl('text', { x: c, y: c + 16, class: 'cap' });
      cap.textContent = centerCap;
      g.appendChild(cap);
    }
    s.appendChild(g);
  }
  host.appendChild(s);
}

/* ---------- line chart (multi-series, with grid + axes) ---------- */
function lineChart(host, { series, xLabels, yTicks, w = 720, h = 260, yMax, yFmt = v => v, dots = true, annotations }) {
  const pad = { t: 14, r: 16, b: 30, l: 46 };
  const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const max = yMax ?? Math.max(...series.flatMap(s => s.values)) * 1.15;
  const n = xLabels.length;
  const X = i => pad.l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
  const Y = v => pad.t + ih - (v / max) * ih;
  const s = makeSvg(w, h);

  (yTicks || [0, max / 4, max / 2, (max * 3) / 4, max]).forEach(v => {
    s.appendChild(svgEl('line', { x1: pad.l, x2: w - pad.r, y1: Y(v), y2: Y(v), class: 'grid-line' }));
    const t = svgEl('text', { x: pad.l - 10, y: Y(v) + 3.5, 'text-anchor': 'end' });
    t.textContent = yFmt(v);
    s.appendChild(t);
  });

  series.forEach((ser, si) => {
    const pts = ser.values.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
    const line = svgEl('polyline', {
      points: pts, fill: 'none', stroke: ser.color, 'stroke-width': ser.width || 2,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      ...(ser.dashed ? { 'stroke-dasharray': '4 4' } : {}),
    });
    s.appendChild(line);
    // Draw the stroke in by animating its dash offset. getTotalLength() only
    // works once the node is in the document, so defer to the next frame.
    if (!ser.dashed && !reduceMotion()) {
      requestAnimationFrame(() => {
        const len = line.getTotalLength?.() || 0;
        if (!len) return;
        line.setAttribute('stroke-dasharray', len);
        line.setAttribute('stroke-dashoffset', len);
        line.classList.add('animate-draw');
        line.style.animationDelay = `${si * 90}ms`;
      });
    }
    if (dots) ser.values.forEach((v, i) => {
      const c = svgEl('circle', {
        cx: X(i), cy: Y(v), r: 3, fill: '#fff', stroke: ser.color, 'stroke-width': 1.8,
      });
      if (!reduceMotion()) {
        c.classList.add('animate-dot');
        c.style.animationDelay = `${300 + i * 24}ms`;
      }
      s.appendChild(c);
    });
  });

  // One hover column per x-position: shows every series at that point.
  const guide = svgEl('line', { class: 'hover-guide', y1: pad.t, y2: pad.t + ih, x1: 0, x2: 0 });
  s.appendChild(guide);
  xLabels.forEach((lb, i) => {
    const hit = svgEl('rect', {
      class: 'hit', x: X(i) - iw / (n - 1) / 2, y: pad.t,
      width: iw / (n - 1) || 30, height: ih,
    });
    hit.addEventListener('mousemove', e => {
      guide.setAttribute('x1', X(i)); guide.setAttribute('x2', X(i));
      guide.classList.add('on');
      const rows = series.map(ser => `<div class="tip-row"><span class="tip-dot" style="background:${ser.color}"></span>${ser.label || ''}<span class="tip-val">${yFmt(ser.values[i])}</span></div>`).join('');
      showTip(`<b>${lb}</b>${rows}`, e.clientX, e.clientY);
    });
    hit.addEventListener('mouseleave', () => { guide.classList.remove('on'); hideTip(); });
    s.appendChild(hit);
  });

  (annotations || []).forEach(a => {
    const t = svgEl('text', { x: X(a.i), y: Y(a.v) - 12, 'text-anchor': 'middle', class: 'annot' });
    t.textContent = a.text;
    s.appendChild(t);
  });

  xLabels.forEach((lb, i) => {
    const t = svgEl('text', { x: X(i), y: h - 8, 'text-anchor': 'middle' });
    t.textContent = lb;
    s.appendChild(t);
  });
  host.appendChild(s);
}

/* ---------- stacked area chart ---------- */
function areaChart(host, { series, xLabels, w = 620, h = 230, yFmt = v => v + '%' }) {
  const pad = { t: 14, r: 12, b: 28, l: 42 };
  const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const n = xLabels.length;
  const totals = Array.from({ length: n }, (_, i) => series.reduce((sum, s) => sum + s.values[i], 0));
  const max = Math.max(...totals) * 1.1;
  const X = i => pad.l + (i / (n - 1)) * iw;
  const Y = v => pad.t + ih - (v / max) * ih;
  const s = makeSvg(w, h);

  [0, max / 4, max / 2, (max * 3) / 4, max].forEach(v => {
    s.appendChild(svgEl('line', { x1: pad.l, x2: w - pad.r, y1: Y(v), y2: Y(v), class: 'grid-line' }));
    const t = svgEl('text', { x: pad.l - 8, y: Y(v) + 3.5, 'text-anchor': 'end' });
    t.textContent = yFmt(Math.round(v));
    s.appendChild(t);
  });

  const base = new Array(n).fill(0);
  series.forEach(ser => {
    const top = ser.values.map((v, i) => base[i] + v);
    const d = top.map((v, i) => `${i ? 'L' : 'M'} ${X(i)} ${Y(v)}`).join(' ') +
      ' ' + base.map((v, i) => `L ${X(n - 1 - i)} ${Y(base[n - 1 - i])}`).join(' ') + ' Z';
    s.appendChild(svgEl('path', { d, fill: ser.color, 'fill-opacity': 0.85 }));
    top.forEach((v, i) => base[i] = v);
  });

  xLabels.forEach((lb, i) => {
    const t = svgEl('text', { x: X(i), y: h - 8, 'text-anchor': 'middle' });
    t.textContent = lb;
    s.appendChild(t);
  });
  host.appendChild(s);
}

/* ---------- horizontal bar rows ----------
   A row carrying a `label` opens a new group; unlabeled rows below it belong to that
   group. `groupGap` adds breathing room between groups, and the label is centered
   against the group rather than its first bar. */
function barsH(host, { rows, w = 340, rowH = 26, max, fmt = v => v, groupGap = 0, labelW }) {
  // Reserve label space from the longest label so wide ones aren't clipped.
  const longest = Math.max(0, ...rows.map(r => (r.label || '').length));
  labelW = labelW ?? Math.min(150, Math.max(70, longest * 6.2 + 12));
  const m = max ?? Math.max(...rows.map(r => r.value));

  const ys = [];
  let y = 4;
  rows.forEach((r, i) => {
    if (groupGap && r.label && i > 0) y += groupGap;
    ys.push(y);
    y += rowH;
  });
  const s = makeSvg(w, y + 4);

  rows.forEach((r, i) => {
    if (r.label) {
      const span = rows.findIndex((n, j) => j > i && n.label);
      const last = (span === -1 ? rows.length : span) - 1;
      const t = svgEl('text', {
        x: labelW - 8,
        y: (ys[i] + ys[last] + rowH) / 2 + 1,
        'text-anchor': 'end',
      });
      t.textContent = r.label;
      s.appendChild(t);
    }
    const bw = Math.max(2, (r.value / m) * (w - labelW - 46));
    const bar = svgEl('rect', {
      x: labelW, y: ys[i] + 3, width: bw, height: rowH - 10, rx: 3,
      fill: r.color || PALETTE.green, class: 'bar',
    });
    if (!reduceMotion()) {
      bar.classList.add('animate-bar');
      bar.style.animationDelay = `${i * 45}ms`;
    }
    bar.addEventListener('mousemove', e =>
      showTip(`<b>${r.label || ''}</b><div class="tip-row"><span class="tip-dot" style="background:${r.color || PALETTE.green}"></span><span class="tip-val">${fmt(r.value)}</span></div>`, e.clientX, e.clientY));
    bar.addEventListener('mouseleave', hideTip);
    s.appendChild(bar);
    const v = svgEl('text', { x: labelW + bw + 7, y: ys[i] + rowH / 2 + 1, 'text-anchor': 'start' });
    v.textContent = fmt(r.value);
    s.appendChild(v);
  });
  host.appendChild(s);
}

/* ---------- vertical grouped bars ---------- */
function barsV(host, { groups, series, w = 640, h = 230, yFmt = v => v }) {
  const pad = { t: 14, r: 14, b: 34, l: 40 };
  const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const max = Math.max(...series.flatMap(s => s.values)) * 1.15;
  const gw = iw / groups.length;
  const bw = Math.min(26, (gw - 14) / series.length);
  const Y = v => pad.t + ih - (v / max) * ih;
  const s = makeSvg(w, h);

  [0, max / 2, max].forEach(v => {
    s.appendChild(svgEl('line', { x1: pad.l, x2: w - pad.r, y1: Y(v), y2: Y(v), class: 'grid-line' }));
    const t = svgEl('text', { x: pad.l - 8, y: Y(v) + 3.5, 'text-anchor': 'end' });
    t.textContent = yFmt(Math.round(v));
    s.appendChild(t);
  });

  groups.forEach((g, gi) => {
    series.forEach((ser, si) => {
      const x = pad.l + gi * gw + gw / 2 - (series.length * bw) / 2 + si * bw;
      const y = Y(ser.values[gi]);
      const bar = svgEl('rect', {
        x: x + 1, y, width: bw - 2, height: pad.t + ih - y, rx: 3, fill: ser.color, class: 'bar',
      });
      if (!reduceMotion()) {
        bar.classList.add('animate-col');
        bar.style.animationDelay = `${gi * 50 + si * 20}ms`;
      }
      bar.addEventListener('mousemove', e =>
        showTip(`<b>${g}</b><div class="tip-row"><span class="tip-dot" style="background:${ser.color}"></span>${ser.label || ''}<span class="tip-val">${yFmt(ser.values[gi])}</span></div>`, e.clientX, e.clientY));
      bar.addEventListener('mouseleave', hideTip);
      s.appendChild(bar);
    });
    const t = svgEl('text', { x: pad.l + gi * gw + gw / 2, y: h - 10, 'text-anchor': 'middle' });
    t.textContent = g;
    s.appendChild(t);
  });
  host.appendChild(s);
}

/* ---------- scatter / bubble ---------- */
function bubbleChart(host, { points, w = 620, h = 250, xLabel, yLabel, xMax, yMax, yFmt = v => v, xFmt = v => v }) {
  const pad = { t: 16, r: 18, b: 40, l: 52 };
  const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const xM = xMax ?? Math.max(...points.map(p => p.x)) * 1.1;
  const yM = yMax ?? Math.max(...points.map(p => p.y)) * 1.15;
  const X = v => pad.l + (v / xM) * iw;
  const Y = v => pad.t + ih - (v / yM) * ih;
  const s = makeSvg(w, h);

  [0, yM / 4, yM / 2, (yM * 3) / 4, yM].forEach(v => {
    s.appendChild(svgEl('line', { x1: pad.l, x2: w - pad.r, y1: Y(v), y2: Y(v), class: 'grid-line' }));
    const t = svgEl('text', { x: pad.l - 8, y: Y(v) + 3.5, 'text-anchor': 'end' });
    t.textContent = yFmt(Math.round(v));
    s.appendChild(t);
  });
  [0, xM / 4, xM / 2, (xM * 3) / 4, xM].forEach(v => {
    const t = svgEl('text', { x: X(v), y: h - 22, 'text-anchor': 'middle' });
    t.textContent = xFmt(Math.round(v));
    s.appendChild(t);
  });

  points.forEach((p, i) => {
    const dot = svgEl('circle', {
      cx: X(p.x), cy: Y(p.y), r: p.r || 7, fill: p.color, 'fill-opacity': 0.82,
    });
    dot.style.cursor = 'pointer';
    if (!reduceMotion()) { dot.classList.add('animate-dot'); dot.style.animationDelay = `${i * 55}ms`; }
    dot.addEventListener('mousemove', e =>
      showTip(`${p.label ? `<b>${p.label}</b>` : ''}<div class="tip-row"><span class="tip-dot" style="background:${p.color}"></span><span class="tip-val">${yFmt(p.y)}</span></div>`, e.clientX, e.clientY));
    dot.addEventListener('mouseleave', hideTip);
    s.appendChild(dot);
  });

  if (xLabel) {
    const t = svgEl('text', { x: pad.l + iw / 2, y: h - 4, 'text-anchor': 'middle' });
    t.textContent = xLabel;
    s.appendChild(t);
  }
  host.appendChild(s);
}

/* ---------- radar ---------- */
function radar(host, { axes, series, size = 250 }) {
  const c = size / 2, r = size / 2 - 42;
  const s = makeSvg(size, size);
  const n = axes.length;
  const pt = (i, v) => {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2;
    return [c + Math.cos(a) * r * v, c + Math.sin(a) * r * v];
  };

  [0.25, 0.5, 0.75, 1].forEach(k => {
    s.appendChild(svgEl('polygon', {
      points: axes.map((_, i) => pt(i, k).join(',')).join(' '),
      fill: 'none', stroke: '#efefec', 'stroke-width': 1,
    }));
  });

  series.forEach(ser => {
    s.appendChild(svgEl('polygon', {
      points: ser.values.map((v, i) => pt(i, v / 100).join(',')).join(' '),
      fill: ser.color, 'fill-opacity': ser.fill ?? 0.15, stroke: ser.color, 'stroke-width': 1.8,
    }));
  });

  axes.forEach((a, i) => {
    const [x, y] = pt(i, 1.2);
    const t = svgEl('text', { x, y: y + 3, 'text-anchor': x < c - 8 ? 'end' : x > c + 8 ? 'start' : 'middle' });
    t.textContent = a;
    s.appendChild(t);
  });
  host.appendChild(s);
}

/* ---------- sparkline ---------- */
function sparkline(host, { values, color = PALETTE.green, w = 92, h = 26 }) {
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const s = makeSvg(w, h);
  s.appendChild(svgEl('polyline', {
    points: values.map((v, i) => `${(i / (values.length - 1)) * w},${h - 3 - ((v - min) / span) * (h - 6)}`).join(' '),
    fill: 'none', stroke: color, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }));
  host.appendChild(s);
}

/* ---------- gauge (semi/full ring score) ---------- */
function gauge(host, { value, max = 100, color = PALETTE.green, size = 96, thickness = 9, big, cap }) {
  const r = size / 2 - thickness / 2, c = size / 2;
  const circ = 2 * Math.PI * r;
  const s = makeSvg(size, size);
  s.appendChild(svgEl('circle', { cx: c, cy: c, r, fill: 'none', stroke: '#efefec', 'stroke-width': thickness }));
  s.appendChild(svgEl('circle', {
    cx: c, cy: c, r, fill: 'none', stroke: color, 'stroke-width': thickness, 'stroke-linecap': 'round',
    'stroke-dasharray': `${(value / max) * circ} ${circ}`, transform: `rotate(-90 ${c} ${c})`,
  }));
  const g = svgEl('g', { class: 'donut-center' });
  const t = svgEl('text', { x: c, y: c + (cap ? 0 : 6), class: 'big' });
  t.textContent = big ?? value;
  g.appendChild(t);
  if (cap) {
    const cp = svgEl('text', { x: c, y: c + 14, class: 'cap' });
    cp.textContent = cap;
    g.appendChild(cp);
  }
  s.appendChild(g);
  host.appendChild(s);
}

/* auto-render any [data-chart] host from its JSON config */
const RENDERERS = { donut, line: lineChart, area: areaChart, barsH, barsV, bubble: bubbleChart, radar, sparkline, gauge };

/* JSON can't carry functions, so formatters are named in the config and resolved here. */
const FORMATTERS = {
  plain:   v => `${v}`,
  pct:     v => `${v}%`,
  score:   v => `${v}`,
  k:       v => (v >= 1000 ? `${v / 1000}k` : `${v}`),
  'inr-k': v => `₹${v}K`,
  'inr-l': v => `₹${v}L`,
  srh:     v => `${v}k srh`,
  mentions: v => `${v}k\nmentions`,
};

function resolveFormatters(cfg) {
  for (const key of ['yFmt', 'xFmt', 'fmt']) {
    if (typeof cfg[key] === 'string') cfg[key] = FORMATTERS[cfg[key]] || FORMATTERS.plain;
  }
  return cfg;
}

function renderChart(host) {
  if (host.dataset.rendered) return;
  const fn = RENDERERS[host.dataset.chart];
  if (!fn) return;
  try {
    fn(host, resolveFormatters(JSON.parse(host.dataset.config)));
    host.dataset.rendered = '1';
  } catch (err) {
    console.error('chart render failed', host.dataset.chart, err);
  }
}

window.renderChart = renderChart;

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-chart]').forEach(host => {
    // A chart inside a collapsed <details> has no layout box yet, so anything
    // sized from its container would come out at zero width. Defer those to
    // the first expand; render the visible ones now.
    if (host.closest('details:not([open])')) return;
    renderChart(host);
  });

  document.querySelectorAll('details').forEach(d => {
    d.addEventListener('toggle', () => {
      if (d.open) d.querySelectorAll('[data-chart]').forEach(renderChart);
    });
  });
});
