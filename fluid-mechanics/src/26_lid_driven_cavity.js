VLab.lab({
  id: "lid-driven-cavity", no: "26", title: "Lid-Driven Cavity Flow (Live CFD vs Ghia Benchmark)", unit: "Unit 9 · Computational fluid dynamics",
  blurb: "A Navier–Stokes solver in the browser: square cavity with a moving lid at Re 100–1000, checked against the Ghia et al. (1982) benchmark.",
  aim: "To solve the classic <b>lid-driven cavity</b> problem numerically, see how the vortex structure changes with Reynolds number and grid, and validate the result against the <b>Ghia, Ghia and Shin (1982)</b> benchmark.",
  theory: `<p>A square cavity is filled with fluid; its top lid slides to the right at speed U. In dimensionless vorticity–stream-function form (length L, velocity U):</p>
  <div class="eq">∂ω/∂t + u ∂ω/∂x + v ∂ω/∂y = (1/Re) ∇²ω &nbsp;&nbsp; ∇²ψ = −ω &nbsp;&nbsp; u = ∂ψ/∂y, v = −∂ψ/∂x</div>
  <div class="eq">Wall vorticity (Thom): ω<sub>w</sub> = −2ψ<sub>1</sub>/h² (fixed walls), &nbsp; ω<sub>lid</sub> = −2ψ<sub>1</sub>/h² − 2U/h</div>
  <p>The solver uses explicit time marching with second-order central differencing and SOR for the Poisson equation. A primary vortex forms near the centre, and secondary corner vortices appear as Re rises.</p>
  <p class="note">Validation means comparing your u-velocity along the vertical centreline with Ghia's tabulated data. Coarse grids under-resolve the thin wall layers, especially at Re = 1000: try finer grids.</p>`,
  procedure: ["Choose Re = 100 and a grid. Press Start and run until the residual stops falling (steady state).", "Record u at the cavity centre and ψ<sub>min</sub>.", "Compare the centreline profile with the Ghia points on the plot.", "Repeat at Re = 400 and 1000, and on a finer grid."],
  params: [{ id: "Re", label: "Reynolds number", type: "seg", options: [[100, "100"], [400, "400"], [1000, "1000"]], value: 100, reset: true },
    { id: "N", label: "Grid", type: "select", options: [["33", "33 × 33"], ["49", "49 × 49"], ["65", "65 × 65 (slow)"]], value: "49", reset: true }],
  speeds: [1, 3, 8], speed: 3, timeLabel: false,
  canvasH: S => Math.min(420, Math.max(280, (S.W || 600) * 0.6)),
  ghia: { 100: [[1, 1], [.9766, .84123], [.9688, .78871], [.9609, .73722], [.9531, .68717], [.8516, .23151], [.7344, .00332], [.6172, -.13641], [.5, -.20581], [.4531, -.2109], [.2813, -.15662], [.1719, -.1015], [.1016, -.06434], [.0703, -.04775], [.0625, -.04192], [.0547, -.03717], [0, 0]],
    400: [[1, 1], [.9766, .75837], [.9688, .68439], [.9609, .61756], [.9531, .55892], [.8516, .29093], [.7344, .16256], [.6172, .02135], [.5, -.11477], [.4531, -.17119], [.2813, -.32726], [.1719, -.24299], [.1016, -.14612], [.0703, -.10338], [.0625, -.09266], [.0547, -.08186], [0, 0]],
    1000: [[1, 1], [.9766, .65928], [.9688, .57492], [.9609, .51117], [.9531, .46604], [.8516, .33304], [.7344, .18719], [.6172, .05702], [.5, -.0608], [.4531, -.10648], [.2813, -.27805], [.1719, -.38289], [.1016, -.2973], [.0703, -.2222], [.0625, -.20196], [.0547, -.18109], [0, 0]] },
  psiG: { 100: -0.103423, 400: -0.113909, 1000: -0.117929 },
  reset(S) { const N = +S.p.N; S.N = N; S.w = new Float64Array(N * N); S.psi = new Float64Array(N * N); S.wn = new Float64Array(N * N); S.ts = 0; S.it = 0; S.rh = []; },
  adv(S) {
    const N = S.N, h = 1 / (N - 1), h2 = h * h, Re = +S.p.Re, w = S.w, psi = S.psi, id = (i, j) => i + N * j;
    for (let k = 0; k < 20; k++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const c = id(i, j), nv = 0.25 * (psi[c + 1] + psi[c - 1] + psi[c + N] + psi[c - N] + h2 * w[c]); psi[c] += 1.8 * (nv - psi[c]); }
    for (let k = 0; k < N; k++) { w[id(0, k)] = -2 * psi[id(1, k)] / h2; w[id(N - 1, k)] = -2 * psi[id(N - 2, k)] / h2; w[id(k, 0)] = -2 * psi[id(k, 1)] / h2; w[id(k, N - 1)] = -2 * psi[id(k, N - 2)] / h2 - 2 / h; }
    const dt = Math.min(0.8 / (4 / (Re * h2) + 2 / h), 0.9 * 2 / (Re * 1.2)); const wn = S.wn; wn.set(w); let res = 0;
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const c = id(i, j), u = (psi[c + N] - psi[c - N]) / (2 * h), v = -(psi[c + 1] - psi[c - 1]) / (2 * h);
      const cen = true;
      const dx = cen ? (w[c + 1] - w[c - 1]) / (2 * h) : (u > 0 ? w[c] - w[c - 1] : w[c + 1] - w[c]) / h, dy = cen ? (w[c + N] - w[c - N]) / (2 * h) : (v > 0 ? w[c] - w[c - N] : w[c + N] - w[c]) / h;
      const lap = (w[c + 1] + w[c - 1] + w[c + N] + w[c - N] - 4 * w[c]) / h2, d = dt * (-(u * dx + v * dy) + lap / Re); wn[c] = w[c] + d; res = Math.max(res, Math.abs(d / dt)); }
    w.set(wn); S.ts += dt; S.it++; return res;
  },
  step(S, dt) { const n = Math.round(S.speed * 8 * (49 / S.N) ** 2); let r = 0; for (let k = 0; k < n; k++) r = this.adv(S); S.rh.push([S.it, Math.max(r, 1e-9)]); if (S.rh.length > 1500) S.rh.splice(0, 500); S.t = S.ts; if (r < 1e-4) S.stop(); },
  compute(S) { if (!S.w || S.N !== +S.p.N) this.reset(S); const N = S.N, h = 1 / (N - 1), m = (N - 1) / 2, id = (i, j) => i + N * j; let pm = 0, pi = 0, pj = 0; for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) if (S.psi[id(i, j)] < pm) { pm = S.psi[id(i, j)]; pi = i; pj = j; } S.res = { uc: (S.psi[id(m, m + 1)] - S.psi[id(m, m - 1)]) / (2 * h), pm, vx: pi * h, vy: pj * h, prof: Array.from({ length: N }, (_, j) => [j * h, j === N - 1 ? 1 : j === 0 ? 0 : (S.psi[id(m, j + 1)] - S.psi[id(m, j - 1)]) / (2 * h)]) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, N = S.N, sz = Math.min(w - 170, h - 30), x0 = 30, y0 = 20, c = sz / (N - 1), id = (i, j) => i + N * j;
    let wm = 1e-9; for (let k = 0; k < N * N; k++) wm = Math.max(wm, Math.abs(S.w[k])); const sc = Math.min(wm, 8);
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const v = (S.w[id(i, j)] + S.w[id(i + 1, j + 1)]) / 2; ctx.fillStyle = VLab.heat(VLab.clamp(0.5 - v / (2 * sc), 0, 1)); ctx.fillRect(x0 + i * c, y0 + sz - (j + 1) * c, c + .6, c + .6); }
    const pm = Math.min(-1e-6, S.res.pm), levels = [0.98, 0.9, 0.75, 0.55, 0.35, 0.18, 0.06, 0.01].map(f => f * pm).concat([1e-5, 1e-4, 5e-4]);
    ctx.strokeStyle = "rgba(0,0,0,.7)"; levels.forEach(lv => { ctx.beginPath(); for (let i = 0; i < N - 1; i++) for (let j = 0; j < N - 1; j++) { const v = [S.psi[id(i, j)], S.psi[id(i + 1, j)], S.psi[id(i + 1, j + 1)], S.psi[id(i, j + 1)]], P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], pts = []; for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a - lv) * (b - lv) < 0) { const f = (lv - a) / (b - a), p = P[e], q = P[(e + 1) % 4]; pts.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]); } } if (pts.length >= 2) { ctx.moveTo(x0 + pts[0][0] * c, y0 + sz - pts[0][1] * c); ctx.lineTo(x0 + pts[1][0] * c, y0 + sz - pts[1][1] * c); } } ctx.stroke(); });
    ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, sz, sz); ctx.lineWidth = 1;
    D.arrow(ctx, x0 + sz * 0.3, y0 - 8, x0 + sz * 0.7, y0 - 8, "#dc2626", 2.5, 8); D.text(ctx, "lid U = 1", x0 + sz * 0.72, y0 - 8, { size: 11, color: "#dc2626" });
    ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(x0 + S.res.vx * sz, y0 + sz - S.res.vy * sz, 4, 0, 7); ctx.fill();
    const x = x0 + sz + 20; D.text(ctx, "Re = " + S.p.Re, x, 30, { size: 14, bold: true }); D.text(ctx, "t* = " + S.ts.toFixed(2), x, 52, { size: 12 }); D.text(ctx, "u(0.5, 0.5) = " + S.res.uc.toFixed(4), x, 74, { size: 12, bold: true, color: "#c2410c" }); D.text(ctx, "ψ_min = " + S.res.pm.toFixed(5), x, 94, { size: 12 }); D.text(ctx, "vortex centre (" + S.res.vx.toFixed(3) + ", " + S.res.vy.toFixed(3) + ")", x, 114, { size: 11 }); D.text(ctx, "Ghia ψ_min = " + this.psiG[S.p.Re], x, 140, { size: 11, color: "#6b7280" });
  },
  readouts: S => [["Steps", S.it], ["Residual", S.rh.length ? VLab.fmt(S.rh.at(-1)[1], 2) : "—"], ["u at centre", S.res.uc.toFixed(4)], ["ψ<sub>min</sub>", S.res.pm.toFixed(5)]],
  plots: [{ id: "u", title: "u along the vertical centreline vs Ghia et al. (1982)", make: S => ({ xlabel: "u/U", ylabel: "y/L", xlim: [-0.5, 1.05], ylim: [0, 1], series: [{ name: "this solution", pts: S.res.prof.map(p => [p[1], p[0]]) }, { name: "Ghia et al. 1982", type: "scatter", marker: "square", hollow: true, color: "#111", pts: S.cfg.ghia[S.p.Re].map(p => [p[1], p[0]]) }] }) },
    { id: "r", title: "Convergence", make: S => ({ xlabel: "step", ylabel: "max |∂ω/∂t|", logy: true, series: [{ name: "residual", pts: S.rh }] }) }],
  record: { cols: ["Re", "grid", "u<sub>centre</sub>", "ψ<sub>min</sub>", "t*"], dp: [0, 0, 4, 5, 2], row: S => [+S.p.Re, S.N, S.res.uc, S.res.pm, S.ts] },
  checks: [{ label: "u at the cavity centre for the selected Re (Ghia benchmark)", unit: "", answer: S => ({ 100: -0.20581, 400: -0.11477, 1000: -0.0608 })[S.p.Re], tol: .025, abs: true },
    { label: "ψ<sub>min</sub> of the primary vortex (Ghia benchmark)", unit: "", answer: S => S.cfg.psiG[S.p.Re], tol: .12 }],
  checkNote: "Enter values from your converged simulation. A converged 49 × 49 run passes at Re = 100 and 400; Re = 1000 needs the 65 × 65 grid and a minute or two of computing.",
  viva: [["Why is the lid-driven cavity a popular CFD benchmark?", "The geometry and boundary conditions are simple and unambiguous, yet the flow has a strong vortex, corner eddies and thin shear layers."],
    ["Why does the primary vortex centre move toward the middle as Re rises?", "Inertia carries momentum further from the lid, and the core approaches solid-body rotation of nearly uniform vorticity (Batchelor)."],
    ["Why not use first-order upwind differencing here?", "It adds numerical diffusion of order |u|h/2, which acts like extra viscosity and flattens the velocity peaks at high Re. Central differencing is more accurate but needs a small time step to stay stable."],
    ["How do you know the solution is grid-independent?", "Refine the grid until the quantities of interest (u at the centre, ψ<sub>min</sub>) change by less than an acceptable tolerance."]]
});
