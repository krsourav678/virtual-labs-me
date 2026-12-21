VLab.lab({
  id: "enclosure-convection", no: "22", title: "Natural Convection in an Enclosure (Live CFD)", unit: "Unit 6 · Natural convection",
  blurb: "A real Navier–Stokes–Boussinesq solver in your browser: differentially heated cavity and Rayleigh–Bénard cells. Find Nu–Ra scaling.",
  aim: "To simulate buoyancy-driven flow in a square cavity, (a) <b>heated from the side</b> and (b) <b>heated from below</b> (Rayleigh–Bénard), and to find how the Nusselt number scales with the Rayleigh number.",
  theory: `<p>The solver integrates the 2D Boussinesq equations in vorticity–stream-function form on a uniform grid, scaled with the cavity size H and the diffusion velocity α/H:</p>
  <div class="eq">∂T/∂t + u·∇T = ∇²T &nbsp;&nbsp; ∂ω/∂t + u·∇ω = Pr∇²ω + Ra·Pr ∂T/∂x &nbsp;&nbsp; ∇²ψ = −ω</div>
  <div class="eq">Ra = gβΔT H³/(να) &nbsp;&nbsp; Nu = −∂T/∂n averaged over the hot wall</div>
  <p><b>Side-heated cavity</b> (hot left, cold right, insulated top and bottom): one clockwise cell forms. The benchmark values (de Vahl Davis, 1983) are Nu = 1.118, 2.243, 4.519 and 8.80 at Ra = 10³, 10⁴, 10⁵ and 10⁶, roughly Nu ∝ Ra<sup>0.3</sup>.</p>
  <p><b>Heated from below</b>: nothing moves (Nu = 1, pure conduction) until Ra exceeds a critical value, about 2600 for a square box. Above it, convection rolls appear suddenly. This is an <b>instability</b>.</p>
  <p class="note">The solver uses first-order upwinding and coarse grids for speed, so expect a few per cent error compared with the benchmark. Refining the grid improves it.</p>`,
  procedure: ["Side-heated mode: set Ra = 10⁴ and press Start. Wait until Nu stops changing (dimensionless t ≈ 0.3), then record.", "Repeat at Ra = 10³, 3×10³, 3×10⁴, 10⁵ and 3×10⁵.", "Fit log Nu against log Ra to find the exponent n in Nu = C·Ra<sup>n</sup>.",
    "Heated-from-below mode: start at Ra = 2000 (stays conducting), then 3000 and 5000. Find the onset of convection."],
  params: [
    { id: "mode", label: "Configuration", type: "seg", options: [["side", "Heated from side"], ["rb", "Heated from below"]], value: "side", reset: true },
    { id: "lra", label: "Rayleigh number (log₁₀ Ra)", min: 3, max: 5.5, step: 0.05, value: 4, fmt: v => "10^" + v.toFixed(2) + " = " + VLab.fmt(Math.pow(10, v), 3), reset: true },
    { id: "Pr", label: "Prandtl number", type: "select", options: [["0.71", "0.71 (air)"], ["7", "7 (water)"]], value: "0.71", reset: true },
    { id: "N", label: "Grid", type: "select", options: [["25", "25 × 25 (fast)"], ["33", "33 × 33"], ["41", "41 × 41 (accurate)"]], value: "33", reset: true }],
  speeds: [1, 4, 12], speed: 4, timeLabel: false,
  canvasH: S => Math.min(420, Math.max(280, (S.W || 600) * 0.6)),
  reset(S) {
    const N = +S.p.N, n = N * N; S.N = N; S.U = S.V = S.Tn = S.wn = null; S.T = new Float64Array(n); S.w = new Float64Array(n); S.psi = new Float64Array(n); S.ts = 0; S.nuh = []; S.it = 0;
    const id = (i, j) => i + N * j;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) S.T[id(i, j)] = S.p.mode === "side" ? 1 - i / (N - 1) : 1 - j / (N - 1) + 0.05 * Math.cos(Math.PI * i / (N - 1)) * Math.sin(Math.PI * j / (N - 1));
    this.bcT(S); S.Nu = 1;
  },
  bcT(S) { const N = S.N, T = S.T, id = (i, j) => i + N * j; if (S.p.mode === "side") { for (let j = 0; j < N; j++) { T[id(0, j)] = 1; T[id(N - 1, j)] = 0; } for (let i = 0; i < N; i++) { T[id(i, 0)] = T[id(i, 1)]; T[id(i, N - 1)] = T[id(i, N - 2)]; } } else { for (let i = 0; i < N; i++) { T[id(i, 0)] = 1; T[id(i, N - 1)] = 0; } for (let j = 1; j < N - 1; j++) { T[id(0, j)] = T[id(1, j)]; T[id(N - 1, j)] = T[id(N - 2, j)]; } } },
  adv(S) {
    const N = S.N, h = 1 / (N - 1), h2 = h * h, Pr = +S.p.Pr, Ra = Math.pow(10, S.p.lra), T = S.T, w = S.w, psi = S.psi, id = (i, j) => i + N * j;
    // Poisson for psi (SOR, warm start)
    for (let k = 0; k < (S.pit || 25); k++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const c = id(i, j), nw = 0.25 * (psi[c + 1] + psi[c - 1] + psi[c + N] + psi[c - N] + h2 * w[c]); psi[c] += 1.75 * (nw - psi[c]); }
    // wall vorticity (Thom)
    for (let j = 0; j < N; j++) { w[id(0, j)] = -2 * psi[id(1, j)] / h2; w[id(N - 1, j)] = -2 * psi[id(N - 2, j)] / h2; }
    for (let i = 0; i < N; i++) { w[id(i, 0)] = -2 * psi[id(i, 1)] / h2; w[id(i, N - 1)] = -2 * psi[id(i, N - 2)] / h2; }
    let umax = 1e-9; const U = S.U || (S.U = new Float64Array(N * N)), Vv = S.V || (S.V = new Float64Array(N * N));
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const c = id(i, j); U[c] = (psi[c + N] - psi[c - N]) / (2 * h); Vv[c] = -(psi[c + 1] - psi[c - 1]) / (2 * h); umax = Math.max(umax, Math.abs(U[c]), Math.abs(Vv[c])); }
    const dt = 0.8 / (4 * Math.max(1, Pr) / h2 + 2 * umax / h);
    const Tn = S.Tn || (S.Tn = new Float64Array(N * N)), wn = S.wn || (S.wn = new Float64Array(N * N)); Tn.set(T); wn.set(w);
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      const c = id(i, j), u = U[c], v = Vv[c];
      const dTx = u > 0 ? T[c] - T[c - 1] : T[c + 1] - T[c], dTy = v > 0 ? T[c] - T[c - N] : T[c + N] - T[c];
      const dwx = u > 0 ? w[c] - w[c - 1] : w[c + 1] - w[c], dwy = v > 0 ? w[c] - w[c - N] : w[c + N] - w[c];
      const lT = (T[c + 1] + T[c - 1] + T[c + N] + T[c - N] - 4 * T[c]) / h2, lw = (w[c + 1] + w[c - 1] + w[c + N] + w[c - N] - 4 * w[c]) / h2;
      Tn[c] = T[c] + dt * (-(u * dTx + v * dTy) / h + lT);
      wn[c] = w[c] + dt * (-(u * dwx + v * dwy) / h + Pr * lw + Ra * Pr * (T[c + 1] - T[c - 1]) / (2 * h));
    }
    T.set(Tn); w.set(wn); this.bcT(S); S.ts += dt; S.it++; S.umax = umax;
  },
  nusselt(S) { const N = S.N, h = 1 / (N - 1), T = S.T, id = (i, j) => i + N * j; let s = 0; for (let k = 0; k < N; k++) { const g = S.p.mode === "side" ? (3 * T[id(0, k)] - 4 * T[id(1, k)] + T[id(2, k)]) / (2 * h) : (3 * T[id(k, 0)] - 4 * T[id(k, 1)] + T[id(k, 2)]) / (2 * h); s += (k === 0 || k === N - 1 ? .5 : 1) * g; } return s * h; },
  step(S, dt) { const n = Math.round(S.speed * 15 * (33 / S.N) ** 2); for (let k = 0; k < n; k++) this.adv(S); S.Nu = this.nusselt(S); S.nuh.push([S.ts, S.Nu]); if (S.nuh.length > 2000) S.nuh.splice(0, 1000); S.t = S.ts; },
  compute(S) { if (!S.T || S.N !== +S.p.N) this.reset(S); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, N = S.N, sz = Math.min(w - 160, h - 30), x0 = 50, y0 = 14, c = sz / (N - 1), id = (i, j) => i + N * j;
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const v = (S.T[id(i, j)] + S.T[id(i + 1, j)] + S.T[id(i, j + 1)] + S.T[id(i + 1, j + 1)]) / 4; ctx.fillStyle = VLab.heat(v); ctx.fillRect(x0 + i * c, y0 + sz - (j + 1) * c, c + .6, c + .6); }
    let pm = 0; for (let k = 0; k < N * N; k++) pm = Math.max(pm, Math.abs(S.psi[k]));
    if (pm > 1e-4) { ctx.strokeStyle = "rgba(0,0,0,.6)"; ctx.lineWidth = 1; for (let L = -9; L <= 9; L++) { if (!L) continue; const lv = pm * L / 10; ctx.beginPath(); for (let i = 0; i < N - 1; i++) for (let j = 0; j < N - 1; j++) { const v = [S.psi[id(i, j)], S.psi[id(i + 1, j)], S.psi[id(i + 1, j + 1)], S.psi[id(i, j + 1)]], P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], pts = []; for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a - lv) * (b - lv) < 0) { const f = (lv - a) / (b - a), p = P[e], q = P[(e + 1) % 4]; pts.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]); } } if (pts.length >= 2) { ctx.moveTo(x0 + pts[0][0] * c, y0 + sz - pts[0][1] * c); ctx.lineTo(x0 + pts[1][0] * c, y0 + sz - pts[1][1] * c); } } ctx.stroke(); } }
    ctx.strokeStyle = "#111"; ctx.lineWidth = 3;
    if (S.p.mode === "side") { ctx.strokeStyle = "#dc2626"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + sz); ctx.stroke(); ctx.strokeStyle = "#1d4ed8"; ctx.beginPath(); ctx.moveTo(x0 + sz, y0); ctx.lineTo(x0 + sz, y0 + sz); ctx.stroke(); D.text(ctx, "hot", x0 - 6, y0 + sz / 2, { align: "right", size: 11, color: "#dc2626", bold: true }); D.text(ctx, "cold", x0 + sz + 6, y0 + sz / 2, { size: 11, color: "#1d4ed8", bold: true }); }
    else { ctx.strokeStyle = "#dc2626"; ctx.beginPath(); ctx.moveTo(x0, y0 + sz); ctx.lineTo(x0 + sz, y0 + sz); ctx.stroke(); ctx.strokeStyle = "#1d4ed8"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + sz, y0); ctx.stroke(); }
    ctx.lineWidth = 1; ctx.strokeStyle = "#374151"; ctx.strokeRect(x0, y0, sz, sz);
    const x = x0 + sz + 50; D.text(ctx, "Nu = " + S.Nu.toFixed(3), x, 40, { size: 16, bold: true, color: "#c2410c" }); D.text(ctx, "t* = " + S.ts.toFixed(4), x, 64, { size: 12 }); D.text(ctx, "|ψ|max = " + pm.toFixed(3), x, 84, { size: 12 }); D.text(ctx, "steps " + S.it, x, 104, { size: 11, color: "#6b7280" });
    D.text(ctx, "lines: streamlines", x, 128, { size: 10.5, color: "#6b7280" });
  },
  readouts: S => [["Ra", VLab.fmt(Math.pow(10, S.p.lra), 3)], ["Pr", S.p.Pr], ["Nu (now)", S.Nu.toFixed(3)], ["Dimensionless time", S.ts.toFixed(4)]],
  plots: [{ id: "t", title: "Nusselt number vs time", make: S => ({ xlabel: "t* (diffusion times)", ylabel: "Nu", series: [{ name: "Nu", pts: S.nuh }] }) },
    { id: "r", title: "Nu vs Ra (your runs)", make(S) { const pts = S.rows.filter(r => r[0] === S.p.mode).map(r => [r[1], r[2]]); const fit = pts.length > 1 ? VLab.linfit(pts.map(p => Math.log10(p[0])), pts.map(p => Math.log10(p[1]))) : null; return { xlabel: "Ra", ylabel: "Nu", logx: true, logy: true, xlim: [500, 1e6], ylim: [0.5, 20], series: [{ name: "benchmark (side)", type: "scatter", marker: "square", hollow: true, pts: [[1e3, 1.118], [1e4, 2.243], [1e5, 4.519], [1e6, 8.8]], color: "#6b7280" }, { name: "your runs", type: "scatter", pts }, fit ? { name: "fit n = " + fit.m.toFixed(3), pts: [[500, Math.pow(10, fit.c + fit.m * Math.log10(500))], [1e6, Math.pow(10, fit.c + fit.m * 6)]], dash: true } : null] }; } }],
  record: { cols: ["mode", "Ra", "Nu", "t*", "grid"], dp: [null, 0, 3, 3, 0], button: "Record steady Nu", row: S => [S.p.mode, Math.round(Math.pow(10, S.p.lra)), S.Nu, S.ts, S.N] },
  checks: [{ label: "Nu at Ra = 10⁴ (side-heated, from your run)", unit: "", answer: () => 2.243, tol: .1 },
    { label: "Exponent n in Nu = C·Ra<sup>n</sup> (side-heated, 10⁴ to 10⁵)", unit: "", answer: () => 0.305, tol: .05, abs: true },
    { label: "Critical Ra for onset of convection (heated from below)", unit: "", answer: () => 2585, tol: .25 }],
  checkNote: "These are checked against published benchmark values. A coarse grid should still land inside the tolerance.",
  viva: [["Why is there no flow below the critical Ra when heated from below?", "The heavy cold fluid sits on top, but viscosity and thermal diffusion damp small disturbances faster than buoyancy can amplify them, until Ra exceeds about 1708 for infinite plates (higher in a box)."],
    ["Why does the side-heated cavity always circulate, even at small Ra?", "Any horizontal temperature gradient produces a buoyancy torque (∂T/∂x ≠ 0). There is no stable resting state."],
    ["What is the physical meaning of Nu here?", "The ratio of actual heat transfer across the cavity to what pure conduction would carry. Nu = 1 means conduction only."],
    ["Where is this used in practice?", "Double-glazed windows, solar collectors, electronic enclosures, nuclear reactor cooling and building cavities."]]
});
