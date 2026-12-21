VLab.lab({
  id: "monte-carlo-simulation", no: "12", title: "Monte Carlo Simulation: The Bakery (Newsvendor) Problem", unit: "Unit 5 · Decision making",
  blurb: "Daily demand for cakes is random. Simulate day after day with random numbers, see the running average profit settle, and find the best daily baking quantity.",
  aim: "To use <b>Monte Carlo simulation</b> with random numbers to estimate the expected profit of a stocking decision under random demand, and to compare it with the analytical optimum (<b>critical fractile</b>).",
  theory: `<p>Each cake costs c to bake and sells for s; unsold cakes are sold the next morning at salvage value v. Demand follows the discrete distribution in the table. Random numbers 00–99 are mapped to demand using the cumulative probabilities.</p>
  <div class="eq">Profit = s·min(D, Q) + v·max(Q − D, 0) − c·Q</div>
  <div class="eq">Optimal Q: smallest Q with F(Q) ≥ (s − c)/(s − v) (critical fractile)</div>
  <p>The simulated average converges to the expected profit as the number of days grows (law of large numbers), with error ∝ 1/√N.</p>`,
  procedure: ["Build the random-number ranges from the cumulative probability column.", "Simulate 10 days by hand with the shown random numbers. Compare with the lab.", "Run 1000+ days for several Q values and find the best.", "Compare with the critical-fractile answer and the exact expected profit."],
  hidden: r => { const d = [20, 25, 30, 35, 40, 45], w = d.map(() => r.range(0.5, 2)), s = w.reduce((a, b) => a + b, 0); const p = w.map(x => Math.round(x / s * 100)); p[5] = 100 - p.slice(0, 5).reduce((a, b) => a + b, 0); return { d, p, s: r.int(40, 60), c: r.int(18, 28), v: r.int(5, 12) }; },
  params: [{ id: "Q", label: "Cakes baked per day Q", min: 20, max: 45, step: 5, value: 30, reset: true }],
  speeds: [5, 50, 500], speed: 50,
  init(S) { let seed = 2024; S.rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * 100); }; },
  reset(S) { S.t = 0; S.days = []; S.sum = 0; },
  dem(S, rn) { let c = 0; for (let k = 0; k < 6; k++) { c += S.h.p[k]; if (rn < c) return S.h.d[k]; } return S.h.d[5]; },
  profit(S, D, Q) { return S.h.s * Math.min(D, Q) + S.h.v * Math.max(Q - D, 0) - S.h.c * Q; },
  compute(S) { if (!S.days) this.reset(S); const E = Q => S.h.d.reduce((s, D, k) => s + S.h.p[k] / 100 * this.profit(S, D, Q), 0), cf = (S.h.s - S.h.c) / (S.h.s - S.h.v); let F = 0, Qopt = S.h.d[5]; for (let k = 0; k < 6; k++) { F += S.h.p[k] / 100; if (F >= cf - 1e-9) { Qopt = S.h.d[k]; break; } }
    S.res = { E: E(S.p.Q), cf, Qopt, Eopt: E(Qopt), Eall: S.h.d.map(Q => [Q, E(Q)]) }; },
  step(S, dt) { const n = Math.max(1, Math.round(dt)); for (let k = 0; k < n; k++) { const rn = S.rnd(), D = this.dem(S, rn), P = this.profit(S, D, S.p.Q); S.days.push([rn, D, P]); S.sum += P; } S.t += dt; if (S.days.length > 20000) S.stop && S.stop(); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cw = Math.min(62, (w - 20) / 8), ch = 24; let cum = 0; const rows = [["Demand", "Prob.", "Cum.", "RN range"]]; S.h.d.forEach((d, k) => { const lo = cum; cum += S.h.p[k]; rows.push([d, (S.h.p[k] / 100).toFixed(2), (cum / 100).toFixed(2), String(lo).padStart(2, "0") + "–" + String(cum - 1).padStart(2, "0")]); });
    D.table(ctx, 10, 10, cw, ch, rows, { hr: 1, size: 11.5 });
    const x = 10 + cw * 4 + 20; D.text(ctx, "Sell ₹" + S.h.s + ", cost ₹" + S.h.c + ", salvage ₹" + S.h.v, x, 20, { size: 12, bold: true }); D.text(ctx, "Last 8 days (RN → demand → profit):", x, 44, { size: 11.5 }); S.days.slice(-8).forEach((d, i) => D.text(ctx, String(d[0]).padStart(2, "0") + " → " + d[1] + " → ₹" + d[2], x, 64 + i * 17, { size: 11.5 }));
    D.text(ctx, "Days simulated: " + S.days.length + "   Average profit: ₹" + (S.days.length ? (S.sum / S.days.length).toFixed(2) : "—"), 10, h - 12, { size: 13, bold: true, color: "#c2410c" });
  },
  canvasH: 240,
  readouts: S => [["Days", S.days.length], ["Simulated average profit", S.days.length ? (S.sum / S.days.length).toFixed(2) : "—", "₹/day"], ["Critical fractile (s − c)/(s − v)", S.res.cf.toFixed(3)]],
  plots: [{ id: "c", title: "Running average profit vs days", make(S) { let s = 0; const pts = []; S.days.forEach((d, i) => { s += d[2]; if (i % Math.max(1, Math.floor(S.days.length / 400)) === 0) pts.push([i + 1, s / (i + 1)]); }); return { xlabel: "days", ylabel: "₹/day", series: [{ name: "running average", pts }], hlines: [{ y: S.res.E, label: "exact E[profit]" }] }; } }],
  record: { cols: ["Q", "days", "avg profit (₹)"], dp: [0, 0, 2], row: S => S.days.length ? [S.p.Q, S.days.length, S.sum / S.days.length] : null },
  checks: [{ label: "Exact expected daily profit for the current Q", unit: "₹", answer: S => S.res.E, tol: .01 }, { label: "Optimal daily baking quantity", unit: "cakes", answer: S => S.res.Qopt, tol: 0.5, abs: true }, { label: "Expected profit at the optimal Q", unit: "₹", answer: S => S.res.Eopt, tol: .01 }],
  viva: [["Why does the running average fluctuate at first?", "With few days, random variation dominates; the error shrinks like 1/√N."],
    ["What is the critical fractile?", "The fraction of demand to cover: underage cost / (underage + overage cost) = (s − c)/(s − v)."],
    ["When is simulation preferred over analysis?", "When the system is too complex for formulas: many interacting random variables, queues with odd rules, etc."],
    ["Why fix the random-number seed?", "So runs are repeatable and alternatives are compared on the same random demand (common random numbers)."]]
});
