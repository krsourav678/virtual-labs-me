VLab.lab({
  id: "fd-2d-conduction", no: "11", title: "2D Steady Conduction: Finite-Difference Solver", unit: "Unit 3 · Multi-dimensional conduction",
  blurb: "Build a grid, set fixed, insulated or convective edges, and watch Gauss–Seidel iterations converge to isotherms.",
  aim: "To solve two-dimensional steady conduction in a square plate by the <b>finite-difference method</b>, to watch the iterative solution converge, and to check the energy balance.",
  theory: `<p>Steady 2D conduction with generation obeys ∂²T/∂x² + ∂²T/∂y² + q‴/k = 0. On a square grid (Δx = Δy) the energy balance on each node's control volume gives:</p>
  <div class="eq">Interior: T<sub>m,n</sub> = (T<sub>m+1,n</sub> + T<sub>m−1,n</sub> + T<sub>m,n+1</sub> + T<sub>m,n−1</sub> + q‴Δx²/k) / 4</div>
  <div class="eq">Convective edge: T<sub>m,n</sub> = (2T<sub>m+1,n</sub> + T<sub>m,n+1</sub> + T<sub>m,n−1</sub> + 2Bi·T<sub>∞</sub>)/(4 + 2Bi), &nbsp; Bi = hΔx/k</div>
  <div class="eq">Insulated edge: as above with Bi = 0 (a mirror node)</div>
  <p><b>Gauss–Seidel</b> sweeps the nodes, always using the newest values. <b>Over-relaxation</b> (SOR, ω between 1 and 2) speeds this up a lot. With four fixed edges, superposition gives the centre temperature as the average of the four edge temperatures.</p>`,
  procedure: ["Choose the grid size and set each edge as fixed T, insulated or convective.", "Press Start to iterate. Watch the residual fall on the log plot.",
    "Compare ω = 1 (Gauss–Seidel) with ω ≈ 1.7 (SOR): count the iterations to reach a residual of 10⁻⁴.", "Tap the plate to probe temperatures. Check that the heat in equals the heat out."],
  params: [
    { id: "N", label: "Nodes per side", min: 5, max: 41, step: 2, value: 21, reset: true },
    { id: "w", label: "Relaxation factor ω", min: 1, max: 1.95, step: 0.05, value: 1.6 },
    ...["Top", "Right", "Bottom", "Left"].map((s, i) => ({ id: "t" + i, label: s + " edge", type: "select", options: [["fix", "Fixed temperature"], ["ins", "Insulated"], ["conv", "Convection (h, T∞)"]], value: "fix", reset: true })),
    ...["Top", "Right", "Bottom", "Left"].map((s, i) => ({ id: "T" + i, label: s + " T (or T∞)", unit: "°C", min: 0, max: 200, step: 5, value: i === 0 ? 100 : 0, reset: true })),
    { id: "hh", label: "h on convective edges", unit: "W/m²K", min: 1, max: 200, step: 1, value: 20, reset: true },
    { id: "k", label: "Conductivity k", unit: "W/m·K", min: 1, max: 100, step: 1, value: 10, reset: true },
    { id: "q", label: "Heat generation q‴", unit: "W/m³", min: 0, max: 20000, step: 100, value: 0, reset: true }],
  speeds: [1, 5, 20], speed: 5, timeLabel: false,
  canvasH: S => Math.min(460, Math.max(300, (S.W || 600) * 0.62)),
  reset(S) {
    const N = S.p.N; S.N = N; S.T = Array.from({ length: N }, () => new Float64Array(N)); S.it = 0; S.resid = [];
    S.T.forEach(c => c.fill(0)); this.applyFixed(S); S.probe = null;
  },
  side(S, i, j) { const N = S.N, s = []; if (j === N - 1) s.push(0); if (i === N - 1) s.push(1); if (j === 0) s.push(2); if (i === 0) s.push(3); return s; },
  applyFixed(S) { const N = S.N; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const fx = this.side(S, i, j).filter(s => S.p["t" + s] === "fix"); if (fx.length) S.T[i][j] = fx.reduce((a, s) => a + S.p["T" + s], 0) / fx.length; } },
  sweep(S) {
    const N = S.N, dx = 1 / (N - 1), k = S.p.k, Bi = S.p.hh * dx / k, g = S.p.q * dx * dx / k, w = S.p.w; let res = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const sd = this.side(S, i, j); if (sd.some(s => S.p["t" + s] === "fix")) continue;
      const wx = (i === 0 || i === N - 1) ? .5 : 1, wy = (j === 0 || j === N - 1) ? .5 : 1;
      let num = g * wx * wy, den = 0;
      if (i < N - 1) { num += wy * S.T[i + 1][j]; den += wy; } if (i > 0) { num += wy * S.T[i - 1][j]; den += wy; }
      if (j < N - 1) { num += wx * S.T[i][j + 1]; den += wx; } if (j > 0) { num += wx * S.T[i][j - 1]; den += wx; }
      sd.forEach(s => { if (S.p["t" + s] === "conv") { const len = (s === 0 || s === 2) ? wx : wy; num += Bi * len * S.p["T" + s]; den += Bi * len; } });
      const Tn = num / den, d = Tn - S.T[i][j]; S.T[i][j] += w * d; res = Math.max(res, Math.abs(d));
    }
    S.it++; S.resid.push([S.it, Math.max(res, 1e-12)]); return res;
  },
  step(S, dt) { const n = Math.max(1, Math.round(dt * 60)); for (let i = 0; i < n; i++) { const r = this.sweep(S); if (r < 1e-7) { S.stop(); break; } } S.t += dt; },
  compute(S) {
    if (!S.T || S.T.length !== S.p.N) this.reset(S);
    const N = S.N, dx = 1 / (N - 1), k = S.p.k; const Qs = [0, 0, 0, 0];
    // heat leaving through each edge (per m depth), from control-volume balances of boundary nodes
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const sd = this.side(S, i, j); if (!sd.length) continue;
      const wx = (i === 0 || i === N - 1) ? .5 : 1, wy = (j === 0 || j === N - 1) ? .5 : 1, T = S.T[i][j];
      if (sd.some(s => S.p["t" + s] === "fix")) {
        let inflow = S.p.q * dx * dx * wx * wy;
        if (i < N - 1) inflow += k * wy * (S.T[i + 1][j] - T); if (i > 0) inflow += k * wy * (S.T[i - 1][j] - T);
        if (j < N - 1) inflow += k * wx * (S.T[i][j + 1] - T); if (j > 0) inflow += k * wx * (S.T[i][j - 1] - T);
        const fs = sd.filter(s => S.p["t" + s] === "fix"); fs.forEach(s => Qs[s] += inflow / fs.length);
      }
      sd.forEach(s => { if (S.p["t" + s] === "conv") Qs[s] += S.p.hh * dx * ((s === 0 || s === 2) ? wx : wy) * (T - S.p["T" + s]); });
    }
    S.res = { Qs, gen: S.p.q * 1, centre: S.T[(N - 1) / 2][(N - 1) / 2] };
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, N = S.N, sz = Math.min(w - 150, h - 40), x0 = 60, y0 = 20, c = sz / (N - 1);
    let lo = Infinity, hi = -Infinity; S.T.forEach(col => col.forEach(v => { lo = Math.min(lo, v); hi = Math.max(hi, v); })); if (hi - lo < 1) hi = lo + 1;
    S._map = { x0, y0, sz, c };
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < N - 1; j++) { const v = (S.T[i][j] + S.T[i + 1][j] + S.T[i][j + 1] + S.T[i + 1][j + 1]) / 4; ctx.fillStyle = VLab.heatT(v, lo, hi); ctx.fillRect(x0 + i * c, y0 + sz - (j + 1) * c, c + .6, c + .6); }
    // isotherms (marching squares)
    ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = 1;
    for (let L = 1; L < 10; L++) { const lv = lo + (hi - lo) * L / 10; ctx.beginPath();
      for (let i = 0; i < N - 1; i++) for (let j = 0; j < N - 1; j++) {
        const v = [S.T[i][j], S.T[i + 1][j], S.T[i + 1][j + 1], S.T[i][j + 1]], P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], pts = [];
        for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a - lv) * (b - lv) < 0) { const f = (lv - a) / (b - a), p = P[e], q = P[(e + 1) % 4]; pts.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]); } }
        for (let e = 0; e + 1 < pts.length; e += 2) { ctx.moveTo(x0 + pts[e][0] * c, y0 + sz - pts[e][1] * c); ctx.lineTo(x0 + pts[e + 1][0] * c, y0 + sz - pts[e + 1][1] * c); }
      } ctx.stroke(); }
    if (N <= 11) { for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(x0 + i * c, y0 + sz - j * c, 2.5, 0, 7); ctx.fill(); if (N <= 9) D.text(ctx, S.T[i][j].toFixed(1), x0 + i * c + 3, y0 + sz - j * c - 8, { size: 10 }); } }
    ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, sz, sz); ctx.lineWidth = 1;
    const lab = s => S.p["t" + s] === "fix" ? S.p["T" + s] + "°C" : S.p["t" + s] === "ins" ? "insulated" : "h, " + S.p["T" + s] + "°C";
    D.text(ctx, lab(0), x0 + sz / 2, y0 - 9, { align: "center", size: 11, bold: true }); D.text(ctx, lab(2), x0 + sz / 2, y0 + sz + 11, { align: "center", size: 11, bold: true });
    D.text(ctx, lab(3), x0 - 4, y0 + sz / 2, { align: "right", size: 11, bold: true }); D.text(ctx, lab(1), x0 + sz + 6, y0 + sz / 2, { size: 11, bold: true });
    D.text(ctx, "iteration " + S.it, w - 10, 12, { align: "right", size: 11, color: "#6b7280" });
    if (S.probe) { const [i, j] = S.probe; ctx.strokeStyle = "#000"; ctx.beginPath(); ctx.arc(x0 + i * c, y0 + sz - j * c, 6, 0, 7); ctx.stroke(); D.text(ctx, "(" + (i / (N - 1)).toFixed(2) + ", " + (j / (N - 1)).toFixed(2) + ")  " + S.T[i][j].toFixed(2) + "°C", x0 + i * c + 8, y0 + sz - j * c - 10, { size: 11, bg: "#fff", bold: true }); }
    D.colorbar(ctx, w - 125, h - 26, 110, 8, lo, hi);
  },
  onPointer(S, x, y) { const m = S._map; if (!m) return; const i = Math.round((x - m.x0) / m.c), j = Math.round((m.y0 + m.sz - y) / m.c); if (i >= 0 && j >= 0 && i < S.N && j < S.N) S.probe = [i, j]; },
  readouts: S => [["Iterations", S.it], ["Max change last sweep", S.resid.length ? VLab.fmt(S.resid.at(-1)[1], 2) : "—", "K"], ["Centre T", S.res.centre.toFixed(3), "°C"], ...["Top", "Right", "Bottom", "Left"].map((n, i) => ["Q out, " + n, S.res.Qs[i].toFixed(2), "W/m"]), ["Generated", S.res.gen.toFixed(1), "W/m"], ["Balance (out − gen)", (S.res.Qs.reduce((a, b) => a + b) - S.res.gen).toFixed(2), "W/m"]],
  plots: [{ id: "r", title: "Convergence history", make: S => ({ xlabel: "iteration", ylabel: "max |ΔT| (K)", logy: true, series: [{ name: "ω = " + S.p.w, pts: S.resid }], hlines: [{ y: 1e-4, label: "1e-4" }] }) },
    { id: "c", title: "Temperature along the vertical centre-line", make(S) { const N = S.N, m = (N - 1) / 2; return { xlabel: "y (m)", ylabel: "T (°C)", series: [{ name: "x = 0.5", pts: Array.from({ length: N }, (_, j) => [j / (N - 1), S.T[m][j]]) }] }; } }],
  record: { cols: ["N", "ω", "iterations", "residual", "T<sub>centre</sub>"], dp: [0, 2, 0, null, 3], row: S => [S.N, S.p.w, S.it, S.resid.length ? VLab.fmt(S.resid.at(-1)[1], 2) : "—", S.res.centre] },
  checks: [{ label: "Centre temperature with all four edges fixed, by superposition", unit: "°C", answer: S => [0, 1, 2, 3].every(s => S.p["t" + s] === "fix") ? (S.p.T0 + S.p.T1 + S.p.T2 + S.p.T3) / 4 : NaN, tol: .005, unavailable: "set all edges to fixed" },
    { label: "Heat leaving through the bottom edge (converged)", unit: "W/m", answer: S => S.res.Qs[2], tol: .05 }],
  viva: [["Why does SOR converge faster than Gauss–Seidel?", "It overshoots each update by ω, which pushes the slowly decaying long-wavelength errors out faster. There is an optimum ω, around 1.7–1.9 for these grids."],
    ["Why is the heat flow at the top corners so large?", "Two edges at different fixed temperatures meet there, so the gradient becomes singular. The heat flux tends to infinity at the corner."],
    ["How do you write a node equation for an insulated edge?", "Use a mirror (ghost) node. With no flux across the boundary, the outside neighbour equals the inside one, giving 2T<sub>inside</sub> in the equation."],
    ["What happens to accuracy as the grid is refined?", "The truncation error falls as Δx². Halving Δx cuts the error about 4×, but the iterations needed rise roughly as N² for Gauss–Seidel."]]
});
