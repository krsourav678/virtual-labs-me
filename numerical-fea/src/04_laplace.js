VLab.lab({
  id: "iterative-solvers-laplace", no: "4", title: "Iterative Solvers: Jacobi, Gauss–Seidel and SOR on a Heated Plate", unit: "Unit 2 · Finite differences",
  blurb: "Solve steady 2D conduction (Laplace's equation) on a square plate with a hot edge. Watch the temperature field fill in sweep by sweep and compare how many iterations each solver needs.",
  aim: "To solve <b>Laplace's equation</b> for steady 2D conduction by the five-point finite-difference scheme, and to compare the convergence of <b>Jacobi</b>, <b>Gauss–Seidel</b> and <b>successive over-relaxation (SOR)</b>.",
  theory: `<div class="eq">Interior node: T<sub>i,j</sub> = ¼(T<sub>i+1,j</sub> + T<sub>i−1,j</sub> + T<sub>i,j+1</sub> + T<sub>i,j−1</sub>)</div>
  <div class="eq">Jacobi uses only old values; Gauss–Seidel uses new values as soon as they are computed; SOR: T ← T + ω(T<sub>GS</sub> − T)</div>
  <div class="eq">Optimum ω ≈ 2/(1 + sin(π/N)) for an N × N grid; exact centre value (top 100 °C, others 0 °C) = 25 °C</div>`,
  procedure: ["Choose the grid and solver (and ω for SOR).", "Run until the maximum change per sweep is below 10⁻⁵ °C.", "Record the number of iterations and the centre temperature.", "Find ω that minimises the iteration count."],
  params: [{ id: "N", label: "Grid intervals per side", min: 6, max: 40, step: 2, value: 20, reset: true }, { id: "m", label: "Solver", type: "seg", options: [["j", "Jacobi"], ["g", "Gauss–Seidel"], ["s", "SOR"]], value: "g", reset: true }, { id: "w", label: "Relaxation factor ω (SOR)", min: 1, max: 1.99, step: 0.01, value: 1.7, reset: true }],
  reset(S) { const N = S.p.N; S.T = VLab.zeros(N + 1, N + 1); for (let i = 0; i <= N; i++) S.T[N][i] = 100; S.T[N][0] = S.T[N][N] = 50; S.it = 0; S.res2 = []; S.done = false; },
  sweep(S) { const N = S.p.N, T = S.T, old = S.p.m === "j" ? T.map(r => r.slice()) : T, w = S.p.m === "s" ? S.p.w : 1; let mx = 0; for (let j = 1; j < N; j++) for (let i = 1; i < N; i++) { const g = 0.25 * (old[j][i + 1] + old[j][i - 1] + old[j + 1][i] + old[j - 1][i]), nv = T[j][i] + w * (g - T[j][i]); mx = Math.max(mx, Math.abs(nv - T[j][i])); T[j][i] = nv; } S.it++; S.res2.push([S.it, mx]); if (mx < 1e-5) S.done = true; },
  compute(S) { if (!S.T) this.reset(S); const N = S.p.N; S.res = { c: S.T[N / 2][N / 2], wopt: 2 / (1 + Math.sin(Math.PI / N)) }; },
  speeds: [1, 10], timeLabel: false,
  step(S, dt) { if (S.done) { S.stop && S.stop(); return; } const k = Math.max(1, Math.round(dt * 30)); for (let i = 0; i < k && !S.done; i++) this.sweep(S); },
  draw(ctx, w, h, S) { const D = VLab.draw, N = S.p.N, sz = Math.min(h - 20, w * 0.55), x0 = 10, y0 = 10, c = sz / (N + 1); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { ctx.fillStyle = VLab.heatT(S.T[j][i], 0, 100); ctx.fillRect(x0 + i * c, y0 + (N - j) * c, c + 0.5, c + 0.5); }
    const x = x0 + sz + 20; D.text(ctx, "iterations " + S.it, x, 30, { size: 14, bold: true, color: "#c2410c" }); D.text(ctx, "centre " + S.res.c.toFixed(4) + " °C", x, 56, { size: 13 }); D.text(ctx, S.done ? "converged (Δ < 1e-5)" : "running…", x, 82, { size: 12.5, bold: true, color: S.done ? "#15803d" : "#1d4ed8" }); D.text(ctx, "top edge 100 °C; others 0 °C", x, 108, { size: 11 }); },
  canvasH: 250,
  readouts: S => [["Iterations", S.it], ["Centre temperature", S.res.c.toFixed(5), "°C"], ["Theoretical optimum ω", S.res.wopt.toFixed(4)]],
  plots: [{ id: "r", title: "Max change per sweep (log)", make: S => ({ xlabel: "iteration", ylabel: "max |ΔT|", logy: true, series: [{ name: S.p.m, pts: S.res2.filter(p => p[1] > 0) }] }) }],
  record: { cols: ["N", "solver", "ω", "iterations", "T centre"], dp: [0, null, 2, 0, 4], row: S => S.done ? [S.p.N, S.p.m, S.p.m === "s" ? S.p.w : 1, S.it, S.res.c] : null },
  checks: [{ label: "Exact centre temperature", unit: "°C", answer: S => 25, tol: .001 }, { label: "Optimum SOR factor for this grid", unit: "", answer: S => S.res.wopt, tol: .005 }],
  viva: [["Why does Gauss–Seidel converge about twice as fast as Jacobi?", "It uses updated values immediately within the same sweep."],
    ["Why does SOR with ω > 1 help?", "It extrapolates each correction, speeding the slow smooth error modes."],
    ["Why does iteration count grow with grid size?", "Information spreads one cell per sweep; smooth error modes damp slowly on fine grids."],
    ["Why not just use Gaussian elimination?", "For large 2D/3D grids, the matrix is huge and sparse; iterative methods use far less memory."]]
});
