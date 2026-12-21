VLab.lab({
  id: "pert-cpm", no: "6", title: "Project Scheduling: CPM and PERT", unit: "Unit 3 · Scheduling and project management",
  blurb: "A ten-activity project network with your own three time estimates. Forward and backward passes, floats, the critical path, and the probability of finishing by a deadline.",
  aim: "To find the <b>critical path</b>, project duration and <b>floats</b> of activities by CPM, and to estimate the <b>probability of completing the project</b> by a target date using PERT.",
  theory: `<div class="eq">PERT expected time t<sub>e</sub> = (a + 4m + b)/6, &nbsp; variance σ² = ((b − a)/6)²</div>
  <div class="eq">Forward pass: ES<sub>j</sub> = max(EF of predecessors), EF = ES + t &nbsp;&nbsp; Backward pass: LF<sub>i</sub> = min(LS of successors), LS = LF − t</div>
  <div class="eq">Total float = LS − ES; activities with zero total float form the critical path</div>
  <div class="eq">P(T ≤ T<sub>s</sub>) = Φ(z), &nbsp; z = (T<sub>s</sub> − T<sub>e</sub>)/√(Σσ² along the critical path)</div>`,
  procedure: ["Copy the activity table: predecessors and the a, m, b estimates (days).", "Compute t<sub>e</sub> and σ² for each activity.", "Do the forward and backward passes. Find the floats and the critical path.", "Find the probability of finishing within the target time."],
  hidden: r => ({ T: Array.from({ length: 10 }, () => { const m = r.int(3, 12), a = Math.max(1, m - r.int(1, 4)), b = m + r.int(1, 8); return [a, m, b]; }) }),
  params: [{ id: "Ts", label: "Target completion time", unit: "days", min: 10, max: 80, step: 1, value: 40 }, { id: "show", label: "Show ES/EF/LS/LF on the network", type: "check", value: false }],
  net: { names: "ABCDEFGHIJ".split(""), pred: [[], [], [0], [0], [1], [2, 4], [3], [3, 5], [6, 7], [5]], pos: [[0, 0], [0, 2], [1, 0], [1, 1], [1, 2], [2, 2], [2, 0], [3, 1], [4, 0.5], [3, 2.5]] },
  compute(S) { const N = this.net, n = 10, te = S.h.T.map(([a, m, b]) => (a + 4 * m + b) / 6), v = S.h.T.map(([a, , b]) => ((b - a) / 6) ** 2), ES = new Array(n).fill(0), EF = new Array(n).fill(0);
    for (let i = 0; i < n; i++) { ES[i] = Math.max(0, ...N.pred[i].map(p => EF[p])); EF[i] = ES[i] + te[i]; } const T = Math.max(...EF), succ = Array.from({ length: n }, () => []); N.pred.forEach((ps, i) => ps.forEach(p => succ[p].push(i)));
    const LF = new Array(n).fill(T), LS = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { LF[i] = succ[i].length ? Math.min(...succ[i].map(s => LS[s])) : T; LS[i] = LF[i] - te[i]; } const TF = LS.map((l, i) => l - ES[i]), crit = TF.map(f => f < 1e-6);
    const varCP = v.reduce((s, x, i) => s + (crit[i] ? x : 0), 0), z = (S.p.Ts - T) / Math.sqrt(varCP), erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
    S.res = { te, v, ES, EF, LS, LF, TF, crit, T, varCP, z, P: 0.5 * (1 + erf(z / Math.SQRT2)) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, N = this.net, q = S.res, gx = (w - 100) / 4, gy = (h - 80) / 2.5, P = i => [50 + N.pos[i][0] * gx, 40 + N.pos[i][1] * gy];
    N.pred.forEach((ps, i) => ps.forEach(p => { const [x1, y1] = P(p), [x2, y2] = P(i), c = q.crit[p] && q.crit[i] && Math.abs(q.EF[p] - q.ES[i]) < 1e-6; D.arrow(ctx, x1 + 20, y1, x2 - 22, y2, c ? "#dc2626" : "#94a3b8", c ? 2.5 : 1.5, 7); }));
    for (let i = 0; i < 10; i++) { const [x, y] = P(i); ctx.fillStyle = q.crit[i] ? "#fee2e2" : "#f1f5f9"; ctx.strokeStyle = q.crit[i] ? "#dc2626" : "#475569"; ctx.lineWidth = q.crit[i] ? 2 : 1; ctx.beginPath(); ctx.arc(x, y, 20, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
      D.text(ctx, N.names[i], x, y - 4, { align: "center", size: 13, bold: true }); D.text(ctx, q.te[i].toFixed(2), x, y + 9, { align: "center", size: 9.5 }); if (S.p.show) D.text(ctx, q.ES[i].toFixed(1) + "/" + q.EF[i].toFixed(1) + " · " + q.LS[i].toFixed(1) + "/" + q.LF[i].toFixed(1), x, y + 32, { align: "center", size: 9.5, color: "#6b7280" }); }
    D.text(ctx, "Activity-on-node network. Red = critical. Node shows tₑ.", 10, h - 10, { size: 11, color: "#6b7280" });
  },
  canvasH: 320,
  extra: `<h3>Activity table</h3><div id="pert-tab"></div>`,
  reset(S) { const el = document.getElementById("pert-tab"); if (!el) return; const N = this.net; el.innerHTML = "<div class='tblwrap'><table class='obs'><tr><th>Activity</th><th>Predecessors</th><th>a</th><th>m</th><th>b</th></tr>" + S.h.T.map((t, i) => `<tr><td>${N.names[i]}</td><td>${N.pred[i].map(p => N.names[p]).join(", ") || "—"}</td><td>${t[0]}</td><td>${t[1]}</td><td>${t[2]}</td></tr>`).join("") + "</table></div>"; },
  readouts: S => [["Project duration Tₑ", S.res.T.toFixed(2), "days"], ["Critical path", S.res.crit.map((c, i) => c ? S.cfg.net.names[i] : null).filter(Boolean).join("–")], ["σ² of critical path", S.res.varCP.toFixed(3)], ["P(finish by target)", (100 * S.res.P).toFixed(1), "%"]],
  record: { cols: ["target (days)", "z", "probability (%)"], dp: [0, 3, 1], row: S => [S.p.Ts, S.res.z, 100 * S.res.P] },
  checks: [{ label: "Expected project duration", unit: "days", answer: S => S.res.T, tol: .01 }, { label: "Total float of activity D", unit: "days", answer: S => S.res.TF[3], tol: .05, abs: true }, { label: "Probability of finishing within the target (%)", unit: "%", answer: S => 100 * S.res.P, tol: 1.5, abs: true }],
  checkNote: "The critical path's variance is the sum of variances of its activities. If two paths are critical, use the one with the larger variance.",
  viva: [["What is the critical path?", "The longest path through the network; any delay on it delays the whole project."],
    ["Difference between total float and free float?", "Total float delays the project's end if exceeded; free float is the delay possible without delaying any successor's earliest start."],
    ["Why does PERT use a beta distribution?", "Activity times are bounded and skewed; (a + 4m + b)/6 approximates its mean."],
    ["What is crashing?", "Shortening critical activities at extra cost to reduce project duration."]]
});
