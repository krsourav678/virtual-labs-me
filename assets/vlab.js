/* VLab engine — shared by every Heat Transfer virtual lab page.
   No external dependencies; works offline and on GitHub Pages. */
(function () {
  "use strict";
  const V = {};
  window.VLab = V;

  /* ---------- maths & numbers ---------- */
  V.sigma = 5.670e-8;
  V.g = 9.81;
  V.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  V.lerp = (a, b, t) => a + (b - a) * t;
  V.linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  V.logspace = (a, b, n) => V.linspace(Math.log10(a), Math.log10(b), n).map(v => Math.pow(10, v));
  V.K = c => c + 273.15;
  V.C = k => k - 273.15;
  V.bisect = function (f, a, b, tol = 1e-10, it = 200) {
    let fa = f(a);
    for (let i = 0; i < it; i++) {
      const m = 0.5 * (a + b), fm = f(m);
      if (Math.abs(b - a) < tol) return m;
      if ((fa < 0) === (fm < 0)) { a = m; fa = fm; } else b = m;
    }
    return 0.5 * (a + b);
  };
  V.linfit = function (xs, ys) {
    const n = xs.length; if (n < 2) return null;
    let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
    for (let i = 0; i < n; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; syy += ys[i] * ys[i]; }
    const d = n * sxx - sx * sx; if (Math.abs(d) < 1e-300) return null;
    const m = (n * sxy - sx * sy) / d, c = (sy - m * sx) / n;
    const r = (n * sxy - sx * sy) / Math.sqrt(d * (n * syy - sy * sy));
    return { m, c, r2: r * r };
  };
  V.trapz = (xs, ys) => { let s = 0; for (let i = 1; i < xs.length; i++) s += 0.5 * (ys[i] + ys[i - 1]) * (xs[i] - xs[i - 1]); return s; };
  V.erf = function (x) {
    const s = x < 0 ? -1 : 1; x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  };
  V.erfc = x => 1 - V.erf(x);
  V.besselJ = function (n, x) { // integral representation, Simpson 200 pts
    const N = 200; let s = 0;
    for (let i = 0; i <= N; i++) {
      const t = Math.PI * i / N, w = (i === 0 || i === N) ? 1 : (i % 2 ? 4 : 2);
      s += w * Math.cos(n * t - x * Math.sin(t));
    }
    return s * (Math.PI / N) / 3 / Math.PI;
  };
  V.tridiag = function (a, b, c, d) { // a sub, b diag, c super
    const n = b.length, cp = new Array(n), dp = new Array(n), x = new Array(n);
    cp[0] = c[0] / b[0]; dp[0] = d[0] / b[0];
    for (let i = 1; i < n; i++) {
      const m = b[i] - a[i] * cp[i - 1];
      cp[i] = c[i] / m; dp[i] = (d[i] - a[i] * dp[i - 1]) / m;
    }
    x[n - 1] = dp[n - 1];
    for (let i = n - 2; i >= 0; i--) x[i] = dp[i] - cp[i] * x[i + 1];
    return x;
  };
  V.fmt = function (x, sig = 4) {
    if (typeof x === "string") return x;
    if (x === undefined || x === null || Number.isNaN(x)) return "—";
    if (!Number.isFinite(x)) return x > 0 ? "∞" : "−∞";
    if (x === 0) return "0";
    const a = Math.abs(x);
    if (a >= 1e6 || a < 1e-3) { const [m, e] = x.toExponential(Math.max(1, sig - 1)).split("e"); return (+m).toString() + "×10" + sup(String(+e).replace("-", "−")); }
    const d = Math.max(0, sig - 1 - Math.floor(Math.log10(a)));
    return (+x.toFixed(Math.min(d, 8))).toString();
  };
  function sup(s) { const m = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "−": "⁻" }; return s.split("").map(c => m[c] || c).join(""); }
  V.fix = (x, d) => (Number.isFinite(x) ? +x.toFixed(d) : x);

  /* ---------- 1D transient conduction series (slab / cylinder / sphere) ---------- */
  V.eigen = function (geo, Bi, n = 12) {
    const out = [];
    if (geo === "slab") {
      for (let i = 0; i < n; i++) { const a = i * Math.PI + 1e-9, b = i * Math.PI + Math.PI / 2 - 1e-9; const z = V.bisect(x => x * Math.tan(x) - Bi, a, b); out.push({ z, C: 4 * Math.sin(z) / (2 * z + Math.sin(2 * z)) }); }
    } else if (geo === "sphere") {
      for (let i = 0; i < n; i++) { const a = i * Math.PI + 1e-9, b = (i + 1) * Math.PI - 1e-9; const z = V.bisect(x => 1 - x / Math.tan(x) - Bi, a, b); out.push({ z, C: 4 * (Math.sin(z) - z * Math.cos(z)) / (2 * z - Math.sin(2 * z)) }); }
    } else { // cylinder: z J1(z) - Bi J0(z) = 0
      const f = x => x * V.besselJ(1, x) - Bi * V.besselJ(0, x);
      let x = 1e-4, fx = f(x), dx = 0.05;
      while (out.length < n && x < 60) {
        const x2 = x + dx, f2 = f(x2);
        if (fx * f2 < 0) { const z = V.bisect(f, x, x2, 1e-9, 60); const j0 = V.besselJ(0, z), j1 = V.besselJ(1, z); out.push({ z, C: 2 * j1 / (z * (j0 * j0 + j1 * j1)) }); }
        x = x2; fx = f2;
      }
    }
    return out;
  };
  /** dimensionless θ/θi at r* (0 centre .. 1 surface) and Fourier number */
  V.theta = function (geo, eig, Fo, rs) {
    let s = 0;
    for (const { z, C } of eig) {
      const e = Math.exp(-z * z * Fo); if (e < 1e-14 && s !== 0) break;
      const zr = z * rs;
      const sp = geo === "slab" ? Math.cos(zr) : geo === "sphere" ? (zr < 1e-8 ? 1 : Math.sin(zr) / zr) : V.besselJ(0, zr);
      s += C * e * sp;
    }
    return Fo <= 0 ? 1 : s;
  };

  /* ---------- random numbers ---------- */
  function hashStr(s) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  V.rng = function (seedStr) {
    const u = mulberry32(hashStr(String(seedStr)));
    const r = {
      u, range: (a, b) => a + (b - a) * u(),
      int: (a, b) => Math.floor(a + (b - a + 1) * u()),
      pick: arr => arr[Math.floor(u() * arr.length)],
      gauss: () => { let x = 0; for (let i = 0; i < 6; i++) x += u(); return (x - 3) / Math.sqrt(0.5); }
    };
    return r;
  };
  V.gauss = () => { let x = 0; for (let i = 0; i < 6; i++) x += Math.random(); return (x - 3) / Math.sqrt(0.5); };
  /** measurement: add gaussian noise of sd, round to resolution res */
  V.meas = (x, sd = 0, res = 0) => { let y = x + sd * V.gauss(); if (res > 0) y = Math.round(y / res) * res; return +y.toFixed(6); };

  /* ---------- fluid properties (1 atm) ---------- */
  const AIR = [ // T K, rho, cp, mu e-7, k e-3, Pr
    [250, 1.3947, 1006, 159.6, 22.3, .720], [300, 1.1614, 1007, 184.6, 26.3, .707], [350, .9950, 1009, 208.2, 30.0, .700],
    [400, .8711, 1014, 230.1, 33.8, .690], [450, .7740, 1021, 250.7, 37.3, .686], [500, .6964, 1030, 270.1, 40.7, .684],
    [600, .5804, 1051, 305.8, 46.9, .685], [700, .4975, 1075, 338.8, 52.4, .695], [800, .4354, 1099, 369.8, 57.3, .709],
    [1000, .3482, 1141, 424.4, 66.7, .726], [1200, .2902, 1175, 473.0, 76.3, .728]];
  const WATER = [ // T K, rho, cp, mu e-6, k e-3, Pr
    [275, 1000, 4211, 1652, 574, 12.22], [300, 997, 4179, 855, 613, 5.83], [320, 989, 4180, 577, 640, 3.77], [340, 979, 4188, 420, 660, 2.66],
    [360, 967, 4203, 324, 674, 2.02], [373.15, 958, 4217, 279, 680, 1.76]];
  function interp(tab, T) {
    T = V.clamp(T, tab[0][0], tab[tab.length - 1][0]);
    let i = 0; while (i < tab.length - 2 && T > tab[i + 1][0]) i++;
    const a = tab[i], b = tab[i + 1], t = (T - a[0]) / (b[0] - a[0]);
    return a.map((v, j) => v + (b[j] - v) * t);
  }
  V.air = function (TK) {
    const r = interp(AIR, TK); const mu = r[3] * 1e-7;
    return { T: TK, rho: r[1], cp: r[2], mu, nu: mu / r[1], k: r[4] * 1e-3, Pr: r[5], alpha: r[4] * 1e-3 / (r[1] * r[2]), beta: 1 / TK };
  };
  V.water = function (TK) {
    const r = interp(WATER, TK); const mu = r[3] * 1e-6;
    return { T: TK, rho: r[1], cp: r[2], mu, nu: mu / r[1], k: r[4] * 1e-3, Pr: r[5], alpha: r[4] * 1e-3 / (r[1] * r[2]), beta: 3.0e-4 };
  };
  V.materials = {
    copper: { name: "Copper", k: 386, rho: 8954, cp: 383 },
    aluminium: { name: "Aluminium", k: 204, rho: 2707, cp: 896 },
    brass: { name: "Brass", k: 111, rho: 8522, cp: 385 },
    steel: { name: "Mild steel", k: 54, rho: 7833, cp: 465 },
    ss: { name: "Stainless steel", k: 16, rho: 7900, cp: 477 },
    glass: { name: "Glass", k: 1.4, rho: 2500, cp: 750 },
    brick: { name: "Common brick", k: 0.72, rho: 1920, cp: 835 },
    concrete: { name: "Concrete", k: 1.4, rho: 2300, cp: 880 },
    wood: { name: "Wood (pine)", k: 0.12, rho: 510, cp: 1380 },
    asbestos: { name: "Asbestos sheet", k: 0.17, rho: 580, cp: 816 },
    glasswool: { name: "Glass wool", k: 0.04, rho: 25, cp: 700 },
    plywood: { name: "Plywood", k: 0.12, rho: 545, cp: 1215 },
    pvc: { name: "PVC", k: 0.19, rho: 1380, cp: 900 },
    bakelite: { name: "Bakelite", k: 0.23, rho: 1300, cp: 1465 }
  };
  V.matOptions = keys => keys.map(k => [k, V.materials[k].name + " (k=" + V.materials[k].k + ")"]);

  /* ---------- colour ---------- */
  V.heat = function (t) { // 0..1 -> blue→cyan→green→yellow→red
    t = V.clamp(t, 0, 1);
    const stops = [[0, 30, 64, 175], [.25, 6, 182, 212], [.5, 74, 222, 128], [.75, 250, 204, 21], [1, 220, 38, 38]];
    let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
    const a = stops[i], b = stops[i + 1], u = (t - a[0]) / (b[0] - a[0]);
    return `rgb(${Math.round(a[1] + (b[1] - a[1]) * u)},${Math.round(a[2] + (b[2] - a[2]) * u)},${Math.round(a[3] + (b[3] - a[3]) * u)})`;
  };
  V.heatT = (T, lo, hi) => V.heat((T - lo) / ((hi - lo) || 1));
  V.palette = ["#1d4ed8", "#dc2626", "#059669", "#d97706", "#7c3aed", "#0891b2", "#db2777", "#4b5563"];

  /* ---------- canvas helpers ---------- */
  V.setup = function (cv, h) {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(200, cv.clientWidth || (cv.parentElement && cv.parentElement.clientWidth) || 600);
    cv.style.height = h + "px";
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  };
  const D = V.draw = {};
  D.arrow = function (ctx, x1, y1, x2, y2, color = "#dc2626", lw = 2, head = 8) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * head * .6, y2 - Math.sin(a) * head * .6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(a - .4), y2 - head * Math.sin(a - .4));
    ctx.lineTo(x2 - head * Math.cos(a + .4), y2 - head * Math.sin(a + .4)); ctx.closePath(); ctx.fill(); ctx.restore();
  };
  D.text = function (ctx, s, x, y, o = {}) {
    ctx.save(); ctx.font = (o.bold ? "600 " : "") + (o.size || 12) + "px system-ui,sans-serif";
    ctx.fillStyle = o.color || "#1f2937"; ctx.textAlign = o.align || "left"; ctx.textBaseline = o.base || "middle";
    if (o.bg) { const m = ctx.measureText(s), pw = m.width + 8, ph = (o.size || 12) + 6; let bx = x - 4; if (ctx.textAlign === "center") bx = x - pw / 2; if (ctx.textAlign === "right") bx = x - pw + 4; ctx.fillStyle = o.bg; ctx.fillRect(bx, y - ph / 2, pw, ph); ctx.fillStyle = o.color || "#1f2937"; }
    ctx.fillText(s, x, y); ctx.restore();
  };
  D.box = function (ctx, x, y, w, h, fill, stroke = "#374151", lw = 1) {
    ctx.save(); if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h); } ctx.restore();
  };
  D.tc = function (ctx, x, y, label, T) { // thermocouple dot + readout
    ctx.save(); ctx.fillStyle = "#111827"; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill(); ctx.restore();
    if (label) D.text(ctx, label + (T !== undefined ? " " + (+T).toFixed(1) + "°C" : ""), x, y - 12, { size: 11, align: "center", bg: "rgba(255,255,255,.85)" });
  };
  D.colorbar = function (ctx, x, y, w, h, lo, hi, unit = "°C") {
    for (let i = 0; i < w; i++) { ctx.fillStyle = V.heat(i / w); ctx.fillRect(x + i, y, 1.5, h); }
    ctx.strokeStyle = "#6b7280"; ctx.strokeRect(x, y, w, h);
    D.text(ctx, V.fmt(lo, 3) + unit, x, y + h + 8, { size: 10, color: "#6b7280" });
    D.text(ctx, V.fmt(hi, 3) + unit, x + w, y + h + 8, { size: 10, color: "#6b7280", align: "right" });
  };
  D.flame = function (ctx, x, y, s, t = 0) {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const xx = x + (i - 1) * s * .6, f = 1 + .12 * Math.sin(t * 9 + i * 2);
      const g = ctx.createLinearGradient(xx, y, xx, y - s * 1.6 * f);
      g.addColorStop(0, "#f97316"); g.addColorStop(.6, "#facc15"); g.addColorStop(1, "rgba(250,204,21,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(xx - s * .35, y);
      ctx.quadraticCurveTo(xx, y - s * 2 * f, xx + s * .35, y); ctx.fill();
    }
    ctx.restore();
  };
  D.coil = function (ctx, x1, y, x2, amp = 6, color = "#b91c1c") {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
    const n = Math.max(4, Math.round((x2 - x1) / 8));
    for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, yy = y + (i % 2 ? -amp : amp); i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
    ctx.stroke(); ctx.restore();
  };

  /* grid table on canvas: rows = array of arrays; o.fill(r,c) -> colour or null; o.head = number of header rows/cols */
  D.table = function (ctx, x, y, cw, ch, rows, o = {}) {
    ctx.save(); ctx.font = (o.size || 12) + "px system-ui,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    rows.forEach((row, r) => row.forEach((v, c) => { const X = x + c * cw, Y = y + r * ch, f = o.fill ? o.fill(r, c) : null; const hd = (o.hr && r < o.hr) || (o.hc && c < o.hc);
      ctx.fillStyle = f || (hd ? "#f1f5f9" : "#fff"); ctx.fillRect(X, Y, cw, ch); ctx.strokeStyle = "#cbd5e1"; ctx.strokeRect(X + .5, Y + .5, cw, ch);
      ctx.fillStyle = (o.color && o.color(r, c)) || "#111827"; ctx.font = (hd || (o.bold && o.bold(r, c)) ? "600 " : "") + (o.size || 12) + "px system-ui,sans-serif"; ctx.fillText(v === null || v === undefined ? "" : String(v), X + cw / 2, Y + ch / 2); }));
    ctx.restore();
  };
  /* mechanism helpers */
  D.link = function (ctx, x1, y1, x2, y2, color = "#475569", w = 8) {
    ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
  };
  D.pin = function (ctx, x, y, r = 4) {
    ctx.save(); ctx.fillStyle = "#fff"; ctx.strokeStyle = "#111827"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  };
  D.ground = function (ctx, x, y, s = 14) {
    ctx.save(); ctx.strokeStyle = "#111827"; ctx.fillStyle = "#e5e7eb"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - s * .7, y + s); ctx.lineTo(x + s * .7, y + s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); for (let i = -1; i <= 1; i += 0.5) { ctx.moveTo(x + i * s * .7, y + s); ctx.lineTo(x + i * s * .7 - 5, y + s + 5); } ctx.stroke(); ctx.restore(); D.pin(ctx, x, y);
  };
  D.spring = function (ctx, x1, y1, x2, y2, n = 8, amp = 7, color = "#374151") {
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, px = -uy, py = ux;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x1, y1); const e = L * 0.1; ctx.lineTo(x1 + ux * e, y1 + uy * e);
    for (let i = 1; i <= 2 * n; i++) { const t = e + (L - 2 * e) * i / (2 * n), a = i === 2 * n ? 0 : (i % 2 ? amp : -amp); ctx.lineTo(x1 + ux * t + px * a, y1 + uy * t + py * a); }
    ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
  };
  D.disc = function (ctx, x, y, r, ang = 0, fill = "#cbd5e1") {
    ctx.save(); ctx.fillStyle = fill; ctx.strokeStyle = "#334155"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#b91c1c"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + r * Math.cos(ang), y + r * Math.sin(ang)); ctx.stroke(); ctx.restore();
  };

  /* ---------- plotting ---------- */
  function niceStep(span, n) {
    const raw = span / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
    return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
  }
  function tickFmt(v, step) {
    if (Math.abs(v) < step * 1e-6) return "0";
    const a = Math.abs(v);
    if (a >= 1e5 || a < 1e-3) return V.fmt(v, 2);
    const d = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
    return v.toFixed(Math.min(d, 6));
  }
  V.plot = function (cv, o) {
    const H = o.height || 260;
    const { ctx, w, h } = V.setup(cv, H);
    const series = (o.series || []).filter(s => s && s.pts && s.pts.length);
    const L = 58, R = 12, T = o.title ? 24 : 12, B = 42;
    const pw = w - L - R, ph = h - T - B;
    const tx = o.logx ? Math.log10 : (v => v), ty = o.logy ? Math.log10 : (v => v);
    let xs = [], ys = [];
    series.forEach(s => s.pts.forEach(p => { if (Number.isFinite(p[0]) && Number.isFinite(p[1]) && (!o.logx || p[0] > 0) && (!o.logy || p[1] > 0)) { xs.push(p[0]); ys.push(p[1]); } }));
    (o.hlines || []).forEach(l => ys.push(l.y)); (o.vlines || []).forEach(l => xs.push(l.x));
    let x0 = o.xlim ? o.xlim[0] : Math.min(...xs), x1 = o.xlim ? o.xlim[1] : Math.max(...xs);
    let y0 = o.ylim ? o.ylim[0] : Math.min(...ys), y1 = o.ylim ? o.ylim[1] : Math.max(...ys);
    if (!Number.isFinite(x0) || !Number.isFinite(x1)) { x0 = o.logx ? 1 : 0; x1 = o.logx ? 10 : 1; }
    if (!Number.isFinite(y0) || !Number.isFinite(y1)) { y0 = o.logy ? 1 : 0; y1 = o.logy ? 10 : 1; }
    if (o.y0zero && !o.logy && !o.ylim) { y0 = Math.min(0, y0); y1 = Math.max(0, y1); }
    let X0 = tx(x0), X1 = tx(x1), Y0 = ty(y0), Y1 = ty(y1);
    if (X1 - X0 < 1e-12) { X0 -= o.logx ? .5 : (Math.abs(X0) * .1 || 1); X1 += o.logx ? .5 : (Math.abs(X1) * .1 || 1); }
    if (Y1 - Y0 < 1e-12) { Y0 -= o.logy ? .5 : (Math.abs(Y0) * .1 || 1); Y1 += o.logy ? .5 : (Math.abs(Y1) * .1 || 1); }
    if (!o.ylim && !o.logy) { const pad = (Y1 - Y0) * .06; Y0 -= (o.y0zero && Y0 === 0) ? 0 : pad; Y1 += pad; }
    if (o.logx && !o.xlim) { X0 = Math.floor(X0 + 1e-9); X1 = Math.ceil(X1 - 1e-9); }
    if (o.logy && !o.ylim) { Y0 = Math.floor(Y0 + 1e-9); Y1 = Math.ceil(Y1 - 1e-9); }
    if (o.logx && o.xlim) { X0 = Math.log10(o.xlim[0]); X1 = Math.log10(o.xlim[1]); }
    if (o.logy && o.ylim) { Y0 = Math.log10(o.ylim[0]); Y1 = Math.log10(o.ylim[1]); }
    const sx = v => L + (tx(v) - X0) / (X1 - X0) * pw;
    const sy = v => T + ph - (ty(v) - Y0) / (Y1 - Y0) * ph;
    // frame + grid
    ctx.fillStyle = "#fff"; ctx.fillRect(L, T, pw, ph);
    ctx.font = "11px system-ui,sans-serif"; ctx.fillStyle = "#6b7280"; ctx.strokeStyle = "#eef0f3"; ctx.lineWidth = 1;
    const ticks = (A, Bv, log, nT) => {
      const out = [];
      if (log) { for (let e = Math.floor(A); e <= Math.ceil(Bv); e++) { const v = Math.pow(10, e); if (e >= A - 1e-9 && e <= Bv + 1e-9) out.push([v, true]); for (let m = 2; m <= 9; m++) { const lv = Math.log10(m * v); if (lv > A && lv < Bv) out.push([m * v, false]); } } }
      else { const st = niceStep(Bv - A, nT); for (let v = Math.ceil(A / st) * st; v <= Bv + st * 1e-6; v += st) out.push([+v.toPrecision(12), true, st]); }
      return out;
    };
    const xt = ticks(X0, X1, o.logx, Math.max(3, Math.floor(pw / 80))), yt = ticks(Y0, Y1, o.logy, Math.max(3, Math.floor(ph / 45)));
    xt.forEach(([v, major, st]) => {
      const X = sx(v); ctx.strokeStyle = major ? "#e5e7eb" : "#f3f4f6"; ctx.beginPath(); ctx.moveTo(X, T); ctx.lineTo(X, T + ph); ctx.stroke();
      if (major) { ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillStyle = "#6b7280"; ctx.fillText(o.logx ? V.fmt(v, 2) : tickFmt(v, st), X, T + ph + 4); }
    });
    yt.forEach(([v, major, st]) => {
      const Y = sy(v); ctx.strokeStyle = major ? "#e5e7eb" : "#f3f4f6"; ctx.beginPath(); ctx.moveTo(L, Y); ctx.lineTo(L + pw, Y); ctx.stroke();
      if (major) { ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillStyle = "#6b7280"; ctx.fillText(o.logy ? V.fmt(v, 2) : tickFmt(v, st), L - 5, Y); }
    });
    ctx.strokeStyle = "#9ca3af"; ctx.strokeRect(L, T, pw, ph);
    ctx.fillStyle = "#374151"; ctx.font = "12px system-ui,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
    ctx.fillText(o.xlabel || "", L + pw / 2, h - 3);
    ctx.save(); ctx.translate(12, T + ph / 2); ctx.rotate(-Math.PI / 2); ctx.textBaseline = "middle"; ctx.fillText(o.ylabel || "", 0, 0); ctx.restore();
    if (o.title) { ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.font = "600 12px system-ui,sans-serif"; ctx.fillText(o.title, L, 4); }
    // clip & draw
    ctx.save(); ctx.beginPath(); ctx.rect(L, T, pw, ph); ctx.clip();
    (o.bands || []).forEach(b => { ctx.fillStyle = b.color || "rgba(234,88,12,.08)"; const a = sx(b.x0), c = sx(b.x1); ctx.fillRect(a, T, c - a, ph); if (b.label) { ctx.fillStyle = "#9a3412"; ctx.font = "10.5px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText(b.label, (a + c) / 2, T + 3); } });
    series.forEach((s, i) => {
      const col = s.color || V.palette[i % V.palette.length];
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = s.width || 2;
      const ok = p => Number.isFinite(p[0]) && Number.isFinite(p[1]) && (!o.logx || p[0] > 0) && (!o.logy || p[1] > 0);
      if (s.type === "scatter") {
        s.pts.forEach(p => { if (!ok(p)) return; ctx.beginPath(); const r = s.r || 4; if (s.marker === "square") ctx.rect(sx(p[0]) - r, sy(p[1]) - r, 2 * r, 2 * r); else ctx.arc(sx(p[0]), sy(p[1]), r, 0, 7); s.hollow ? ctx.stroke() : ctx.fill(); });
      } else {
        ctx.setLineDash(s.dash ? (Array.isArray(s.dash) ? s.dash : [6, 4]) : []);
        ctx.beginPath(); let pen = false;
        s.pts.forEach(p => { if (!ok(p)) { pen = false; return; } const X = sx(p[0]), Y = sy(p[1]); pen ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); pen = true; });
        if (s.fill) { ctx.save(); ctx.globalAlpha = .12; ctx.lineTo(sx(s.pts[s.pts.length - 1][0]), T + ph); ctx.lineTo(sx(s.pts[0][0]), T + ph); ctx.fill(); ctx.restore(); }
        ctx.stroke(); ctx.setLineDash([]);
      }
    });
    (o.hlines || []).forEach(l => { ctx.strokeStyle = l.color || "#6b7280"; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(L, sy(l.y)); ctx.lineTo(L + pw, sy(l.y)); ctx.stroke(); ctx.setLineDash([]); if (l.label) { ctx.fillStyle = l.color || "#6b7280"; ctx.font = "11px system-ui"; ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillText(l.label, L + pw - 4, sy(l.y) - 2); } });
    (o.vlines || []).forEach(l => { ctx.strokeStyle = l.color || "#6b7280"; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(sx(l.x), T); ctx.lineTo(sx(l.x), T + ph); ctx.stroke(); ctx.setLineDash([]); if (l.label) { ctx.fillStyle = l.color || "#6b7280"; ctx.font = "11px system-ui"; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(l.label, sx(l.x) + 3, T + 3); } });
    (o.marks || []).forEach(m => { ctx.fillStyle = m.color || "#111827"; ctx.beginPath(); ctx.arc(sx(m.x), sy(m.y), m.r || 5, 0, 7); ctx.fill(); if (m.label) { ctx.font = "11px system-ui"; ctx.textAlign = "left"; ctx.textBaseline = "bottom"; ctx.fillText(m.label, sx(m.x) + 6, sy(m.y) - 4); } });
    ctx.restore();
    // legend
    const named = series.filter(s => s.name);
    if (named.length) {
      ctx.font = "11px system-ui,sans-serif"; let lx = L + 8, ly = T + 8; const lh = 15;
      const wmax = Math.max(...named.map(s => ctx.measureText(s.name).width)) + 30;
      if (o.legend === "right") lx = L + pw - wmax - 8;
      if (o.legend === "bottom") ly = T + ph - named.length * lh - 8;
      if (o.legend === "br") { lx = L + pw - wmax - 8; ly = T + ph - named.length * lh - 8; }
      ctx.fillStyle = "rgba(255,255,255,.88)"; ctx.fillRect(lx - 4, ly - 4, wmax, named.length * lh + 6);
      named.forEach((s, i) => {
        const col = s.color || V.palette[series.indexOf(s) % V.palette.length];
        ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2;
        if (s.type === "scatter") { ctx.beginPath(); ctx.arc(lx + 9, ly + i * lh + 5, 3.5, 0, 7); ctx.fill(); }
        else { ctx.setLineDash(s.dash ? [5, 3] : []); ctx.beginPath(); ctx.moveTo(lx, ly + i * lh + 5); ctx.lineTo(lx + 18, ly + i * lh + 5); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle = "#374151"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(s.name, lx + 24, ly + i * lh + 5);
      });
    }
    return { sx, sy, L, T, pw, ph };
  };

  /* ---------- DOM helpers ---------- */
  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) { if (k === "html") e.innerHTML = attrs[k]; else if (k.startsWith("on")) e.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]); }
    kids.flat().forEach(c => { if (c === null || c === undefined || c === false) return; e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  V.el = el;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- the lab builder ---------- */
  V.lab = function (cfg) {
    const S = { p: {}, h: {}, r: {}, t: 0, rows: [], running: false, cfg, seed: "DEMO" };
    V.S = S;
    const teacher = /[?&]teacher\b/.test(location.search);
    (cfg.params || []).forEach(p => { if (p.type !== "note") S.p[p.id] = p.value; });
    document.title = cfg.title + " — " + (window.VLAB_SUBJECT || "Heat Transfer") + " Virtual Lab";

    const root = document.body; root.innerHTML = "";
    root.appendChild(el("header", { class: "top" },
      el("div", { class: "crumb" }, el("a", { href: "../../index.html" }, "Virtual Labs for ME"), " › ", el("a", { href: "../index.html" }, (window.VLAB_SUBJECT || "Heat Transfer")), " › Exp " + (cfg.no || "")),
      el("h1", null, (cfg.no ? "Exp " + cfg.no + ": " : "") + cfg.title),
      el("div", { class: "unit" }, cfg.unit || "")));
    const wrap = el("div", { class: "wrap" }); root.appendChild(wrap);

    // student bar
    const rollIn = el("input", { placeholder: "e.g. 2203A51234", value: store("vlab_roll") || "" });
    const seedTag = el("span", { class: "seedtag" });
    wrap.appendChild(el("div", { class: "student" }, el("b", null, "Roll No."), rollIn,
      el("button", { onclick: () => { store("vlab_roll", rollIn.value.trim()); setSeed(); } }, "Load my apparatus"), seedTag,
      el("span", { class: "hint", style: "flex-basis:100%" }, "Each roll number gets its own specimen/apparatus constants and instrument noise, so every student's readings are unique.")));

    // aim / theory / procedure
    wrap.appendChild(el("div", { class: "card" }, el("h2", null, "Aim"), el("div", { html: cfg.aim })));
    if (cfg.theory) wrap.appendChild(el("details", { class: "card" }, el("summary", null, "Theory & formulas"), el("div", { html: cfg.theory })));
    if (cfg.procedure) wrap.appendChild(el("details", { class: "card" }, el("summary", null, "Procedure"), el("ol", null, cfg.procedure.map(s => el("li", { html: s })))));

    const grid = el("div", { class: "grid" }); wrap.appendChild(grid);
    const left = el("div"), right = el("div"); grid.append(left, right);

    // apparatus
    const appCv = el("canvas");
    const roBox = el("div", { class: "readouts" });
    const animBtns = el("div", { class: "btns" });
    left.appendChild(el("div", { class: "card app o1" }, el("h2", null, el("span", { class: "n" }, "1"), cfg.apparatusTitle || "Apparatus (live)"), appCv, animBtns, roBox));
    // controls
    const ctrlBox = el("div", { class: "ctrls" });
    right.appendChild(el("div", { class: "card o2" }, el("h2", null, el("span", { class: "n" }, "2"), "Controls"), ctrlBox, cfg.controlNote ? el("p", { class: "hint", html: cfg.controlNote }) : null));
    const ctrlRefs = {};
    (cfg.params || []).forEach(p => {
      if (p.type === "note") { ctrlBox.appendChild(el("div", { class: "hint", html: p.html })); return; }
      const valB = el("b");
      const show = () => { if (p.type === "range" || !p.type) valB.textContent = (p.fmt ? p.fmt(S.p[p.id]) : V.fmt(S.p[p.id], 4)) + (p.unit ? " " + p.unit : ""); };
      let input;
      if (p.type === "select") {
        input = el("select", { onchange: e => { S.p[p.id] = isNaN(+e.target.value) || e.target.value === "" ? e.target.value : +e.target.value; changed(p); } }, p.options.map(o => el("option", { value: o[0] }, o[1])));
        input.value = p.value;
        ctrlBox.appendChild(el("div", { class: "ctrl" }, el("label", null, el("span", { html: p.label })), input));
      } else if (p.type === "seg") {
        input = el("div", { class: "seg" });
        const bs = p.options.map(o => { const b = el("button", { onclick: () => { S.p[p.id] = o[0]; bs.forEach(x => x.classList.toggle("on", x === b)); changed(p); } }, o[1]); if (o[0] === p.value) b.classList.add("on"); return b; });
        bs.forEach(b => input.appendChild(b));
        input._sync = () => bs.forEach((b, i) => b.classList.toggle("on", p.options[i][0] === S.p[p.id]));
        ctrlBox.appendChild(el("div", { class: "ctrl" }, el("label", null, el("span", { html: p.label })), input));
      } else if (p.type === "check") {
        input = el("input", { type: "checkbox", onchange: e => { S.p[p.id] = e.target.checked; changed(p); } }); input.checked = !!p.value;
        ctrlBox.appendChild(el("div", { class: "ctrl" }, el("label", { style: "justify-content:flex-start;gap:8px" }, input, el("span", { html: p.label }))));
      } else {
        input = el("input", { type: "range", min: p.min, max: p.max, step: p.step || (p.max - p.min) / 100, oninput: e => { S.p[p.id] = +e.target.value; show(); changed(p); } });
        input.value = p.value;
        ctrlBox.appendChild(el("div", { class: "ctrl" }, el("label", null, el("span", { html: p.label }), valB), input));
      }
      ctrlRefs[p.id] = { input, show, p }; show();
    });
    S.set = function (id, v) { S.p[id] = v; const r = ctrlRefs[id]; if (!r) return; if (r.input._sync) r.input._sync(); else if (r.input.type === "checkbox") r.input.checked = !!v; else r.input.value = v; r.show(); };

    function changed(p) { if (cfg.onParam) cfg.onParam(S, p.id); if (p.reset && cfg.reset) { cfg.reset(S); } update(); }

    // plots
    const plotEls = {};
    if (cfg.plots && cfg.plots.length) {
      const pb = el("div", { class: "plots" });
      cfg.plots.forEach(pl => { const cv = el("canvas"); plotEls[pl.id] = cv; pb.appendChild(el("div", { class: "plotbox" }, el("h3", null, pl.title || ""), cv)); });
      left.appendChild(el("div", { class: "card o3" }, el("h2", null, el("span", { class: "n" }, "3"), "Live graphs"), pb));
    }

    // observation table
    const tblBody = el("tbody"), tblHead = el("thead");
    if (cfg.record) {
      const rec = cfg.record;
      tblHead.appendChild(el("tr", null, el("th", null, "#"), rec.cols.map(c => el("th", { html: c })), el("th", null, "")));
      right.appendChild(el("div", { class: "card o4" },
        el("h2", null, el("span", { class: "n" }, "4"), "Observation table"),
        rec.note ? el("p", { class: "hint", html: rec.note }) : null,
        el("div", { class: "tblwrap" }, el("table", { class: "obs" }, tblHead, tblBody)),
        el("div", { class: "btns" },
          el("button", { class: "pri", onclick: recordRow }, rec.button || "Record reading"),
          el("button", { onclick: () => { S.rows = []; renderRows(); update(); } }, "Clear"),
          el("button", { onclick: csv }, "Download CSV"))));
    }
    function recordRow() {
      const row = cfg.record.row(S);
      if (!row) return;
      S.rows.push(row); renderRows(); update();
    }
    function renderRows() {
      tblBody.innerHTML = "";
      const dp = cfg.record.dp || [];
      S.rows.forEach((r, i) => tblBody.appendChild(el("tr", null, el("td", null, String(i + 1)),
        r.map((v, j) => el("td", null, typeof v === "number" ? (dp[j] !== undefined ? v.toFixed(dp[j]) : V.fmt(v, 4)) : String(v))),
        el("td", { class: "x", title: "delete", onclick: () => { S.rows.splice(i, 1); renderRows(); update(); } }, "×"))));
    }
    function csv() {
      const head = cfg.record.cols.map(c => c.replace(/<[^>]+>/g, "").replace(/,/g, ";"));
      const lines = [(window.VLAB_SUBJECT || "Heat Transfer") + " Virtual Lab," + cfg.title.replace(/,/g, ";"), "Roll No.," + S.seed, "", ["No"].concat(head).join(",")]
        .concat(S.rows.map((r, i) => [i + 1].concat(r).join(",")));
      const blob = new Blob([lines.join("\n")], { type: "text/csv" });
      const a = el("a", { href: URL.createObjectURL(blob), download: (cfg.id || "lab") + "_" + S.seed + ".csv" });
      document.body.appendChild(a); a.click(); a.remove();
    }

    // result check
    const chkRefs = [];
    if (cfg.checks && cfg.checks.length) {
      const box = el("div", { class: "checks" });
      cfg.checks.forEach(c => {
        const inp = el("input", { type: "number", step: "any", placeholder: "your value" });
        const ver = el("span", { class: "verdict" });
        chkRefs.push({ c, inp, ver });
        box.appendChild(el("div", { class: "row" }, el("span", { class: "lbl", html: c.label + (c.unit ? " (" + c.unit + ")" : "") }), inp, ver));
      });
      const ansBox = el("div", { class: "hint" });
      right.appendChild(el("div", { class: "card o5" }, el("h2", null, el("span", { class: "n" }, "5"), "Result — check your calculation"),
        el("p", { class: "hint", html: cfg.checkNote || "Work out these from <b>your own recorded readings</b>, then check. Tolerance is shown after checking." }),
        box, el("div", { class: "btns" }, el("button", { class: "pri", onclick: check }, "Check answers"),
          teacher ? el("button", { onclick: () => { ansBox.innerHTML = chkRefs.map(r => r.c.label + ": <b>" + V.fmt(r.c.answer(S), 4) + "</b>").join("<br>"); } }, "Show answers (teacher)") : null), ansBox));
    }
    function check() {
      if (cfg.compute) cfg.compute(S);
      chkRefs.forEach(({ c, inp, ver }) => {
        const v = parseFloat(inp.value), a = c.answer(S), tol = c.tol || 0.05;
        if (!Number.isFinite(v)) { ver.textContent = ""; return; }
        if (!Number.isFinite(a)) { ver.textContent = c.unavailable || "record readings first"; ver.className = "verdict bad"; return; }
        const err = c.abs ? Math.abs(v - a) : Math.abs(v - a) / (Math.abs(a) || 1);
        const ok = err <= tol;
        ver.className = "verdict " + (ok ? "ok" : "bad");
        ver.textContent = (ok ? "✓ within " : "✗ outside ") + (c.abs ? "±" + tol : "±" + Math.round(tol * 100) + "%") + (ok ? "" : (v > a ? " (too high)" : " (too low)"));
      });
    }

    // viva
    if (cfg.viva && cfg.viva.length) {
      wrap.appendChild(el("details", { class: "card viva" }, el("summary", null, "Viva-voce questions (" + cfg.viva.length + ")"),
        cfg.viva.map(([q, a]) => el("details", null, el("summary", { html: q }), el("p", { html: a })))));
    }
    if (cfg.extra) wrap.appendChild(el("div", { class: "card", html: cfg.extra }));
    wrap.appendChild(el("footer", null, "Virtual Labs for Mechanical Engineering · simulations use standard textbook correlations; instrument readings include realistic noise."));

    // animation controls
    let last = 0, raf = null, plotTick = 0;
    if (cfg.step) {
      const play = el("button", { class: "pri" }, "▶ Start");
      const speeds = cfg.speeds || [1, 10, 60];
      S.speed = cfg.speed || speeds[0];
      const sp = el("select", { style: "width:auto;padding:6px;border-radius:8px", onchange: e => S.speed = +e.target.value }, speeds.map(s => el("option", { value: s }, "× " + s + " speed")));
      sp.value = S.speed;
      play.onclick = () => { S.running = !S.running; play.textContent = S.running ? "❚❚ Pause" : "▶ Resume"; if (S.running) { last = performance.now(); loop(last); } };
      const rst = el("button", { onclick: () => { S.running = false; play.textContent = "▶ Start"; if (cfg.reset) cfg.reset(S); update(); } }, "↺ Reset");
      const tlab = el("span", { class: "hint", style: "align-self:center" });
      S._tlab = tlab;
      animBtns.append(play, rst, sp, tlab);
      S._play = play;
    } else animBtns.remove();
    S.stop = () => { S.running = false; if (S._play) S._play.textContent = "▶ Resume"; };
    function loop(now) {
      if (!S.running) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      cfg.step(S, dt * S.speed);
      if (cfg.compute) cfg.compute(S);
      drawApp(); readouts();
      if (now - plotTick > 120) { plots(); plotTick = now; }
      requestAnimationFrame(loop);
    }

    // pointer on apparatus
    if (cfg.onPointer) {
      let down = false;
      const pos = e => { const r = appCv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      appCv.addEventListener("pointerdown", e => { down = true; appCv.setPointerCapture(e.pointerId); cfg.onPointer(S, ...pos(e), "down"); update(); });
      appCv.addEventListener("pointermove", e => { if (down) { cfg.onPointer(S, ...pos(e), "move"); update(); } });
      appCv.addEventListener("pointerup", e => { down = false; cfg.onPointer(S, ...pos(e), "up"); update(); });
      appCv.style.cursor = "crosshair";
    }

    function drawApp() {
      const { ctx, w, h } = V.setup(appCv, typeof cfg.canvasH === "function" ? cfg.canvasH(S) : (cfg.canvasH || 280));
      S.W = w; S.H = h;
      if (cfg.draw) cfg.draw(ctx, w, h, S);
      if (S._tlab && cfg.timeLabel !== false) S._tlab.textContent = "t = " + V.fmt(S.t, 4) + " s";
    }
    function readouts() {
      if (!cfg.readouts) return;
      const items = cfg.readouts(S).filter(Boolean);
      if (roBox.children.length !== items.length) { roBox.innerHTML = ""; items.forEach(() => roBox.appendChild(el("div", { class: "ro" }, el("div", { class: "k" }), el("div", { class: "v" })))); }
      items.forEach((it, i) => { const c = roBox.children[i]; c.children[0].innerHTML = it[0]; c.children[1].innerHTML = (typeof it[1] === "number" ? V.fmt(it[1], it[3] || 4) : it[1]) + (it[2] ? " <small>" + it[2] + "</small>" : ""); });
    }
    function plots() { (cfg.plots || []).forEach(pl => { const o = pl.make(S); if (o) V.plot(plotEls[pl.id], Object.assign({ height: pl.height || 250 }, o)); }); }
    function update() { if (cfg.compute) cfg.compute(S); drawApp(); readouts(); plots(); }
    S.update = update;

    function setSeed() {
      S.seed = (rollIn.value.trim() || "DEMO").toUpperCase();
      seedTag.textContent = "Apparatus loaded for: " + S.seed + (S.seed === "DEMO" ? " (enter your roll number for your own apparatus)" : "");
      S.h = cfg.hidden ? cfg.hidden(V.rng(S.seed + "|" + (cfg.id || cfg.title))) : {};
      S.rows = []; if (cfg.record) renderRows();
      if (cfg.reset) cfg.reset(S);
      chkRefs.forEach(r => { r.ver.textContent = ""; });
      update();
    }
    window.addEventListener("resize", () => update());
    if (cfg.init) cfg.init(S);
    setSeed();
    return S;
  };
})();

/* ---------- Steam and moist-air properties (shared by thermodynamics labs) ----------
   Saturated water from tabulated data (Cengel Table A-4), interpolated linearly in T
   (ln P for pressure). Superheated steam from a calibrated model, within ~1% of tables. */
(function () {
  const V = window.VLab;
  // T(°C), P(kPa), vf, vg, hf, hfg, sf, sfg
  const SAT = [[0.01, .6117, .001000, 206.0, 0.001, 2500.9, 0, 9.1556], [10, 1.2282, .001000, 106.32, 42.022, 2477.2, .1511, 8.7488], [20, 2.3392, .001002, 57.762, 83.915, 2453.5, .2965, 8.3696], [30, 4.2469, .001004, 32.879, 125.74, 2429.8, .4368, 8.0152], [40, 7.3851, .001008, 19.515, 167.53, 2406.0, .5724, 7.6832],
    [50, 12.352, .001012, 12.026, 209.34, 2382.0, .7038, 7.3710], [60, 19.947, .001017, 7.6670, 251.18, 2357.7, .8313, 7.0769], [70, 31.202, .001023, 5.0396, 293.07, 2333.0, .9551, 6.7989], [80, 47.416, .001029, 3.4053, 335.02, 2308.0, 1.0756, 6.5355], [90, 70.183, .001036, 2.3593, 377.04, 2282.5, 1.1929, 6.2853],
    [100, 101.42, .001043, 1.6720, 419.17, 2256.4, 1.3072, 6.0470], [120, 198.67, .001060, .89133, 503.81, 2202.1, 1.5279, 5.6013], [140, 361.53, .001080, .50850, 589.16, 2144.3, 1.7392, 5.1901], [160, 618.23, .001102, .30680, 675.47, 2082.0, 1.9426, 4.8066], [180, 1002.8, .001127, .19405, 763.05, 2014.2, 2.1392, 4.4448],
    [200, 1554.9, .001157, .12721, 852.26, 1939.8, 2.3305, 4.1004], [220, 2319.6, .001190, .08609, 943.55, 1857.4, 2.5177, 3.7663], [240, 3346.9, .001229, .05970, 1037.6, 1765.5, 2.7020, 3.4405], [260, 4692.3, .001276, .04221, 1135.0, 1661.8, 2.8849, 3.1167], [280, 6416.6, .001332, .03017, 1236.7, 1543.2, 3.0685, 2.7914],
    [300, 8587.9, .001404, .02166, 1344.8, 1404.8, 3.2552, 2.4507], [320, 11284, .001499, .01549, 1461.8, 1238.4, 3.4494, 2.0881], [340, 14601, .001638, .01080, 1594.5, 1027.4, 3.6601, 1.6692], [360, 18666, .001895, .006950, 1764.2, 720.1, 3.9167, 1.1287], [373.95, 22064, .003106, .003106, 2084.3, 0, 4.4070, 0]];
  function at(T) {
    T = V.clamp(T, 0.01, 373.95); let i = 0; while (i < SAT.length - 2 && T > SAT[i + 1][0]) i++;
    const a = SAT[i], b = SAT[i + 1], u = (T - a[0]) / (b[0] - a[0]), L = (j) => a[j] + (b[j] - a[j]) * u;
    const P = Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * u), vg = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * u);
    const r = { T, P, vf: L(2), vg, hf: L(4), hfg: L(5), sf: L(6), sfg: L(7) }; r.hg = r.hf + r.hfg; r.sg = r.sf + r.sfg; return r;
  }
  const Tsat = P => { P = V.clamp(P, 0.6117, 22064); return V.bisect(T => Math.log(at(T).P) - Math.log(P), 0.01, 373.95, 1e-7); };
  const steam = V.steam = {
    satT: at, Tsat, satP: P => at(Tsat(P)),
    /** superheated (or compressed-liquid) state at P kPa, T °C */
    pt(P, T) {
      const s0 = at(Tsat(P)), Ts = s0.T;
      if (T < Ts - 1e-9) { const l = at(T); return { T, P, h: l.hf + l.vf * (P - l.P), s: l.sf, v: l.vf, x: NaN, phase: "compressed liquid" }; }
      const dT = T - Ts, Pm = P / 1000, cp = 2.0 + 0.386 * Math.pow(Pm, 0.797) / (1 + dT / 278);
      const TK = T + 273.15, Z = 1 - 0.0135 * Pm * Math.pow(647 / TK, 2.5);
      return { T, P, h: s0.hg + cp * dT, s: s0.sg + cp * Math.log(TK / (Ts + 273.15)), v: Z * 0.4615 * TK / P, x: NaN, phase: dT < 1e-9 ? "saturated vapour" : "superheated" };
    },
    px(P, x) { const s = this.satP(P); return { T: s.T, P, x, h: s.hf + x * s.hfg, s: s.sf + x * s.sfg, v: s.vf + x * (s.vg - s.vf), phase: "wet" }; },
    ps(P, s) { const q = this.satP(P); if (s <= q.sg) { const x = (s - q.sf) / q.sfg; if (x < 0) return Object.assign(this.pt(P, q.T - 0.001), { s, phase: "compressed liquid" }); return this.px(P, x); } const T = V.bisect(t => this.pt(P, t).s - s, q.T, 900); return this.pt(P, T); },
    ph(P, h) { const q = this.satP(P); if (h <= q.hg) { const x = (h - q.hf) / q.hfg; return this.px(P, Math.max(0, x)); } const T = V.bisect(t => this.pt(P, t).h - h, q.T, 900); return this.pt(P, T); },
    table: SAT
  };
  /* moist air at total pressure P kPa (default 101.325) */
  const psy = V.psy = {
    pws(T) { if (T >= 0.01) return at(T).P; return 0.61121 * Math.exp(22.587 * T / (273.86 + T)); },
    w(T, RH, P = 101.325) { const pv = RH * this.pws(T); return 0.622 * pv / (P - pv); },
    rh(T, w, P = 101.325) { const pv = w * P / (0.622 + w); return pv / this.pws(T); },
    h(T, w) { return 1.006 * T + w * (2501 + 1.86 * T); },
    Tdp(w, P = 101.325) { const pv = w * P / (0.622 + w); return V.bisect(t => this.pws(t) - pv, -40, 100); },
    Twb(T, w, P = 101.325) { return V.bisect(tw => { const ws = this.w(tw, 1, P); return ((2501 - 2.326 * tw) * ws - 1.006 * (T - tw)) / (2501 + 1.86 * T - 4.186 * tw) - w; }, -20, T); },
    wFromWb(T, Twb, P = 101.325) { const ws = this.w(Twb, 1, P); return ((2501 - 2.326 * Twb) * ws - 1.006 * (T - Twb)) / (2501 + 1.86 * T - 4.186 * Twb); },
    v(T, w, P = 101.325) { return 0.287042 * (T + 273.15) * (1 + 1.6078 * w) / P; }
  };
})();

/* ---- control-systems helpers (polynomials in descending powers) ---- */
(function () {
  const V = window.VLab;
  V.polyval = (p, s) => p.reduce((a, c) => a * s + c, 0);
  V.cpolyval = (p, re, im) => { let ar = 0, ai = 0; p.forEach(c => { const nr = ar * re - ai * im + c, ni = ar * im + ai * re; ar = nr; ai = ni; }); return [ar, ai]; };
  V.polymul = (a, b) => { const r = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => r[i + j] += x * y)); return r; };
  V.polyadd = (a, b) => { const n = Math.max(a.length, b.length), r = new Array(n).fill(0); a.forEach((x, i) => r[n - a.length + i] += x); b.forEach((x, i) => r[n - b.length + i] += x); return r; };
  // roots by Durand–Kerner; returns [[re, im], ...]
  V.roots = p => { while (p.length && Math.abs(p[0]) < 1e-14) p = p.slice(1); const n = p.length - 1; if (n < 1) return []; const a = p.map(c => c / p[0]); let z = Array.from({ length: n }, (_, k) => [0.4 * Math.cos(2 * Math.PI * k / n + 0.4) * (1 + Math.abs(a[n])) ** (1 / n), 0.9 * Math.sin(2 * Math.PI * k / n + 0.4) * (1 + Math.abs(a[n])) ** (1 / n)]);
    for (let it = 0; it < 500; it++) { let delta = 0; z = z.map((zi, i) => { const [fr, fi] = V.cpolyval(a, zi[0], zi[1]); let dr = 1, di = 0; z.forEach((zj, j) => { if (j === i) return; const xr = zi[0] - zj[0], xi = zi[1] - zj[1], nr = dr * xr - di * xi, ni = dr * xi + di * xr; dr = nr; di = ni; }); const m = dr * dr + di * di || 1e-30, qr = (fr * dr + fi * di) / m, qi = (fi * dr - fr * di) / m; delta = Math.max(delta, Math.hypot(qr, qi)); return [zi[0] - qr, zi[1] - qi]; }); if (delta < 1e-12) break; } return z.map(r => [r[0], Math.abs(r[1]) < 1e-9 ? 0 : r[1]]); };
  // simulate y for transfer function num/den (proper) with input u(t); controllable canonical form + RK4
  V.tfsim = (num, den, u, T, dt) => { const a0 = den[0], d = den.map(c => c / a0), n = d.length - 1, b = new Array(n + 1).fill(0); num.forEach((c, i) => b[n + 1 - num.length + i] = c / a0); const D = b[0], c = Array.from({ length: n }, (_, i) => b[n - i] - D * d[n - i]); // c for x1..xn
    let x = new Array(n).fill(0); const f = (x, uu) => { const dx = new Array(n); for (let i = 0; i < n - 1; i++) dx[i] = x[i + 1]; let s = uu; for (let i = 0; i < n; i++) s -= d[n - i] * x[i]; dx[n - 1] = s; return dx; }, out = [];
    for (let t = 0; t <= T + 1e-12; t += dt) { const uu = u(t); out.push([t, c.reduce((s, ci, i) => s + ci * x[i], 0) + D * uu]); const k1 = f(x, uu), x2 = x.map((v, i) => v + dt / 2 * k1[i]), k2 = f(x2, u(t + dt / 2)), x3 = x.map((v, i) => v + dt / 2 * k2[i]), k3 = f(x3, u(t + dt / 2)), x4 = x.map((v, i) => v + dt * k3[i]), k4 = f(x4, u(t + dt)); x = x.map((v, i) => v + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); }
    return out; };
  V.stepinfo = (y, yss) => { const ymax = Math.max(...y.map(p => p[1])); let tr0 = null, tr1 = null, ts = 0; y.forEach(([t, v]) => { if (tr0 === null && v >= 0.1 * yss) tr0 = t; if (tr1 === null && v >= 0.9 * yss) tr1 = t; if (Math.abs(v - yss) > 0.02 * Math.abs(yss)) ts = t; }); const tp = y.find(p => p[1] === ymax)[0]; return { Mp: Math.max(0, (ymax - yss) / yss * 100), tr: tr1 !== null && tr0 !== null ? tr1 - tr0 : NaN, ts, tp, ymax }; };
})();

/* ---- R-134a property model (saturation table, ASHRAE reference; superheat by constant cp) ---- */
(function () {
  const V = window.VLab, T = [[-40, 51.25, 0.00, 225.86, 0.0000, 0.96866], [-30, 84.38, 12.59, 231.84, 0.0525, 0.95153], [-20, 132.82, 25.49, 238.41, 0.1055, 0.94564], [-10, 200.74, 38.55, 244.51, 0.1563, 0.93766], [0, 293.01, 51.63, 250.45, 0.2056, 0.93139], [10, 414.89, 65.43, 256.22, 0.2540, 0.92650], [20, 572.07, 79.32, 261.59, 0.3021, 0.92234], [30, 770.64, 93.58, 266.66, 0.3496, 0.91879], [40, 1016.5, 108.26, 271.27, 0.3972, 0.91558], [50, 1318.6, 123.49, 275.33, 0.4452, 0.91207], [60, 1682.8, 139.36, 278.20, 0.4941, 0.90742]];
  const lerp = (x, k) => { for (let i = 1; i < T.length; i++) if (x <= T[i][0] || i === T.length - 1) { const a = T[i - 1], b = T[i], f = (x - a[0]) / (b[0] - a[0]); return k === 1 ? Math.exp(Math.log(a[1]) + f * (Math.log(b[1]) - Math.log(a[1]))) : a[k] + f * (b[k] - a[k]); } };
  const R = V.r134a = { table: T, P: t => lerp(t, 1), hf: t => lerp(t, 2), hg: t => lerp(t, 3), sf: t => lerp(t, 4), sg: t => lerp(t, 5),
    Tsat: p => { let lo = -40, hi = 60; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (lerp(m, 1) < p) lo = m; else hi = m; } return (lo + hi) / 2; },
    cp: t => 0.82 + 0.0065 * (t + 40), // vapour cp rising with saturation temperature
    // superheated state at saturation temp ts with temperature T
    sup: (ts, t) => { const cp = R.cp(ts); return { h: R.hg(ts) + cp * (t - ts), s: R.sg(ts) + cp * Math.log((t + 273.15) / (ts + 273.15)) }; },
    TfromS: (ts, s) => { const cp = R.cp(ts); return (ts + 273.15) * Math.exp((s - R.sg(ts)) / cp) - 273.15; } };
})();
/* dense linear solve (Gaussian elimination, partial pivoting) */
(function () { const V = window.VLab; V.solve = (A, b) => { const n = b.length, M = A.map((r, i) => r.slice().concat([b[i]])); for (let k = 0; k < n; k++) { let p = k; for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i; [M[k], M[p]] = [M[p], M[k]]; if (Math.abs(M[k][k]) < 1e-300) return null; for (let i = k + 1; i < n; i++) { const f = M[i][k] / M[k][k]; if (f) for (let j = k; j <= n; j++) M[i][j] -= f * M[k][j]; } } const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; } return x; }; V.zeros = (n, m) => Array.from({ length: n }, () => new Array(m).fill(0)); })();
