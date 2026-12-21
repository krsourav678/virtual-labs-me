VLab.lab({
  id: "view-factor", no: "28", title: "View Factors: Crossed Strings and Monte Carlo Rays", unit: "Unit 8 · Radiation",
  blurb: "Drag two surfaces and watch Hottel's crossed-string result; fire thousands of random rays to verify it. Coaxial disks in 3D too.",
  aim: "To evaluate the <b>view factor</b> F₁₂ between two surfaces analytically (Hottel's crossed-string method in 2D, and the coaxial-disk formula in 3D), and to verify it by <b>Monte Carlo ray tracing</b>.",
  theory: `<p>F₁₂ is the fraction of the diffuse radiation leaving surface 1 that strikes surface 2. It depends only on geometry.</p>
  <div class="eq">Reciprocity: A₁F₁₂ = A₂F₂₁ &nbsp;&nbsp; Summation: Σ<sub>j</sub>F<sub>ij</sub> = 1</div>
  <div class="eq">Crossed strings (2D, per unit depth): F₁₂ = [(Σ crossed strings) − (Σ uncrossed strings)] / (2L₁)</div>
  <div class="eq">Coaxial parallel disks: F₁₂ = ½{S − [S² − 4(r₂/r₁)²]<sup>1/2</sup>}, &nbsp; S = 1 + (1 + R₂²)/R₁², &nbsp; R<sub>i</sub> = r<sub>i</sub>/L</div>
  <p class="note">Monte Carlo emits rays from random points on surface 1 in random diffuse (cosine-weighted) directions and counts the fraction that hit surface 2. The statistical error falls as 1/√N.</p>`,
  procedure: ["In 2D mode, drag the four endpoints (handles) to make different geometries.", "Measure the four string lengths and compute F₁₂ by hand. Check it.", "Fire rays and watch the Monte Carlo estimate converge. How many rays give 1% accuracy?", "In disk mode, verify the coaxial-disk formula."],
  params: [{ id: "mode", label: "Geometry", type: "seg", options: [["2d", "2D surfaces (drag)"], ["disk", "Coaxial disks (3D)"]], value: "2d", reset: true },
    { id: "r1", label: "Disk 1 radius r₁", unit: "m", min: 0.05, max: 2, step: 0.01, value: 0.5, reset: true },
    { id: "r2", label: "Disk 2 radius r₂", unit: "m", min: 0.05, max: 2, step: 0.01, value: 0.5, reset: true },
    { id: "L", label: "Disk spacing L", unit: "m", min: 0.05, max: 3, step: 0.01, value: 0.5, reset: true }],
  speeds: [1, 5, 20], speed: 5, timeLabel: false,
  init(S) { S.pts = [[0.1, 0.75], [0.45, 0.75], [0.35, 0.2], [0.85, 0.3]]; },
  reset(S) { S.mc = { n: 0, hit: 0, rays: [] }; },
  geo(S) { const W = S.W || 600, H = S.H || 300, s = Math.min(W, H * 1.6); return S.pts.map(p => [p[0] * s * 1.0 + (W - s) / 2, p[1] * H]); },
  d(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); },
  F2d(S) { const [a, b, c, d] = S.pts.map(p => [p[0] * 1.6, p[1]]); const L1 = this.d(a, b), x = this.d(a, d) + this.d(b, c), u = this.d(a, c) + this.d(b, d); return { F: Math.abs(x - u) / (2 * L1), L1, L2: this.d(c, d), strings: [this.d(a, c), this.d(b, d), this.d(a, d), this.d(b, c)] }; },
  Fdisk(S) { const R1 = S.p.r1 / S.p.L, R2 = S.p.r2 / S.p.L, Sx = 1 + (1 + R2 * R2) / (R1 * R1); return 0.5 * (Sx - Math.sqrt(Sx * Sx - 4 * (S.p.r2 / S.p.r1) ** 2)); },
  compute(S) { if (!S.mc) this.reset(S); S.res = S.p.mode === "2d" ? this.F2d(S) : { F: this.Fdisk(S), L1: Math.PI * S.p.r1 ** 2, L2: Math.PI * S.p.r2 ** 2 }; S.res.F21 = S.res.F * S.res.L1 / S.res.L2; },
  segHit(p, d, a, b) { const ex = b[0] - a[0], ey = b[1] - a[1], den = d[0] * ey - d[1] * ex; if (Math.abs(den) < 1e-12) return null; const t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / den, u = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / den; return t > 1e-9 && u >= 0 && u <= 1 ? t : null; },
  fire(S, n) {
    const mc = S.mc;
    if (S.p.mode === "2d") {
      const [a, b, c, d] = S.pts.map(p => [p[0] * 1.6, p[1]]); const t = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...t); let nn = [-t[1] / L, t[0] / L]; const mid = [(c[0] + d[0]) / 2 - (a[0] + b[0]) / 2, (c[1] + d[1]) / 2 - (a[1] + b[1]) / 2]; if (nn[0] * mid[0] + nn[1] * mid[1] < 0) nn = [-nn[0], -nn[1]];
      for (let i = 0; i < n; i++) { const s = Math.random(), p = [a[0] + t[0] * s, a[1] + t[1] * s], st = 2 * Math.random() - 1, ct = Math.sqrt(1 - st * st), dir = [nn[0] * ct + t[0] / L * st, nn[1] * ct + t[1] / L * st]; const th = this.segHit(p, dir, c, d); mc.n++; if (th !== null) mc.hit++; if (mc.rays.length < 250) mc.rays.push([p, th !== null ? [p[0] + dir[0] * th, p[1] + dir[1] * th] : [p[0] + dir[0] * 2, p[1] + dir[1] * 2], th !== null]); }
    } else {
      for (let i = 0; i < n; i++) { const r = S.p.r1 * Math.sqrt(Math.random()), ph = 2 * Math.PI * Math.random(), x = r * Math.cos(ph), y = r * Math.sin(ph); const st = Math.sqrt(Math.random()), az = 2 * Math.PI * Math.random(), ct = Math.sqrt(1 - st * st); const tt = S.p.L / ct, X = x + st * Math.cos(az) * tt, Y = y + st * Math.sin(az) * tt; const hit = X * X + Y * Y <= S.p.r2 ** 2; mc.n++; if (hit) mc.hit++; if (mc.rays.length < 250) mc.rays.push([[x, 0], [X, hit ? S.p.L : S.p.L * Math.min(1, 3 / (Math.abs(X) + 1e-9))], hit]); }
    }
  },
  step(S, dt) { this.fire(S, Math.round(200 * S.speed * dt * 60 / 10)); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, sc = Math.min(w / 1.6, h);
    if (S.p.mode === "2d") {
      const P = S.pts.map(p => [p[0] * 1.6 * sc + 10, p[1] * sc]);
      S._P = P; S._sc = sc;
      S.mc.rays.forEach(([p, q, hit]) => { ctx.strokeStyle = hit ? "rgba(234,88,12,.35)" : "rgba(100,116,139,.18)"; ctx.beginPath(); ctx.moveTo(p[0] * sc + 10, p[1] * sc); ctx.lineTo(q[0] * sc + 10, q[1] * sc); ctx.stroke(); });
      ctx.setLineDash([4, 4]); ctx.strokeStyle = "#16a34a"; [[0, 3], [1, 2]].forEach(([i, j]) => { ctx.beginPath(); ctx.moveTo(...P[i]); ctx.lineTo(...P[j]); ctx.stroke(); }); ctx.strokeStyle = "#7c3aed"; [[0, 2], [1, 3]].forEach(([i, j]) => { ctx.beginPath(); ctx.moveTo(...P[i]); ctx.lineTo(...P[j]); ctx.stroke(); }); ctx.setLineDash([]);
      ctx.lineWidth = 5; ctx.strokeStyle = "#dc2626"; ctx.beginPath(); ctx.moveTo(...P[0]); ctx.lineTo(...P[1]); ctx.stroke(); ctx.strokeStyle = "#1d4ed8"; ctx.beginPath(); ctx.moveTo(...P[2]); ctx.lineTo(...P[3]); ctx.stroke(); ctx.lineWidth = 1;
      P.forEach((p, i) => { ctx.fillStyle = "#fff"; ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, 7); ctx.fill(); ctx.stroke(); D.text(ctx, "abcd"[i], p[0] + 9, p[1] - 9, { size: 12, bold: true }); });
      D.text(ctx, "surface 1 (red: a–b), surface 2 (blue: c–d)   green dashed = crossed, purple = uncrossed", 8, h - 8, { size: 10.5, color: "#374151" });
    } else {
      const cx = w / 2, top = 30, bot = h - 30, sv = (bot - top) / S.p.L, sh = Math.min(sv, (w / 2 - 20) / Math.max(S.p.r1, S.p.r2, 0.5)); const s = Math.min(sv, sh);
      S.mc.rays.forEach(([p, q, hit]) => { ctx.strokeStyle = hit ? "rgba(234,88,12,.35)" : "rgba(100,116,139,.18)"; ctx.beginPath(); ctx.moveTo(cx + p[0] * s, bot); ctx.lineTo(cx + q[0] * s, bot - q[1] * s); ctx.stroke(); });
      ctx.lineWidth = 5; ctx.strokeStyle = "#dc2626"; ctx.beginPath(); ctx.moveTo(cx - S.p.r1 * s, bot); ctx.lineTo(cx + S.p.r1 * s, bot); ctx.stroke(); ctx.strokeStyle = "#1d4ed8"; ctx.beginPath(); ctx.moveTo(cx - S.p.r2 * s, bot - S.p.L * s); ctx.lineTo(cx + S.p.r2 * s, bot - S.p.L * s); ctx.stroke(); ctx.lineWidth = 1;
      D.text(ctx, "disk 1", cx, bot + 14, { align: "center", size: 11, color: "#dc2626" }); D.text(ctx, "disk 2", cx, bot - S.p.L * s - 12, { align: "center", size: 11, color: "#1d4ed8" });
    }
    D.text(ctx, "F₁₂ (exact) = " + S.res.F.toFixed(4), w - 10, 16, { align: "right", size: 13, bold: true });
    D.text(ctx, "Monte Carlo: " + (S.mc.n ? (S.mc.hit / S.mc.n).toFixed(4) : "—") + "  (" + S.mc.n + " rays)", w - 10, 36, { align: "right", size: 12, color: "#c2410c" });
  },
  onPointer(S, x, y, type) { if (S.p.mode !== "2d" || !S._P) return; if (type === "down") { let best = -1, bd = 30; S._P.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = i; } }); S._drag = best; } if (S._drag >= 0 && type !== "up") { S.pts[S._drag] = [VLab.clamp((x - 10) / (1.6 * S._sc), 0, 1), VLab.clamp(y / S._sc, 0.02, 0.98)]; this.reset(S); } if (type === "up") S._drag = -1; },
  readouts: S => S.p.mode === "2d" ? [["L₁ (a–b)", S.res.L1.toFixed(3)], ["L₂ (c–d)", S.res.L2.toFixed(3)], ["ac", S.res.strings[0].toFixed(3)], ["bd", S.res.strings[1].toFixed(3)], ["ad", S.res.strings[2].toFixed(3)], ["bc", S.res.strings[3].toFixed(3)], ["F₁₂", S.res.F.toFixed(4)], ["F₂₁", S.res.F21.toFixed(4)], ["MC estimate", S.mc.n ? (S.mc.hit / S.mc.n).toFixed(4) : "—"]]
    : [["F₁₂", S.res.F.toFixed(4)], ["F₂₁", S.res.F21.toFixed(4)], ["MC estimate", S.mc.n ? (S.mc.hit / S.mc.n).toFixed(4) : "—"], ["± (1σ)", S.mc.n ? Math.sqrt(S.mc.hit / S.mc.n * (1 - S.mc.hit / S.mc.n) / S.mc.n).toFixed(4) : "—"]],
  plots: [{ id: "c", title: "Monte Carlo convergence", make(S) { if (!S._mch || S._mcn > S.mc.n) { S._mch = []; } S._mcn = S.mc.n; if (S.mc.n) S._mch.push([S.mc.n, S.mc.hit / S.mc.n]); if (S._mch.length > 400) S._mch.splice(0, 200); return { xlabel: "number of rays", ylabel: "F₁₂ estimate", logx: true, series: [{ name: "MC", pts: S._mch }], hlines: [{ y: S.res.F, label: "exact" }] }; } }],
  record: { cols: ["mode", "F₁₂ exact", "F₁₂ MC", "rays"], dp: [null, 4, 4, 0], row: S => [S.p.mode, S.res.F, S.mc.n ? S.mc.hit / S.mc.n : NaN, S.mc.n] },
  checks: [{ label: "F₁₂ for the current geometry", unit: "", answer: S => S.res.F, tol: .02 }, { label: "F₂₁ (reciprocity)", unit: "", answer: S => S.res.F21, tol: .02 }],
  viva: [["Why does the view factor not depend on temperature or emissivity?", "It's purely geometric: the fraction of diffusely emitted energy that is intercepted."],
    ["What is F₁₁ for a flat or convex surface?", "Zero, because it cannot see itself. A concave surface has F₁₁ &gt; 0."],
    ["When does the crossed-string method apply?", "For 2D geometries (infinitely long in the third direction) of any cross-section, with strings pulled tight around any obstructions."],
    ["How accurate is Monte Carlo with 10 000 rays for F ≈ 0.4?", "σ = √(F(1−F)/N) ≈ 0.005, about ±1.2%."]]
});
