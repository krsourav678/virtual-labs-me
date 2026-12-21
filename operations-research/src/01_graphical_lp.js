VLab.lab({
  id: "graphical-lp", no: "1", title: "Linear Programming: Graphical Method", unit: "Unit 1 · Linear programming",
  blurb: "Your own two-variable product-mix problem. Draw the constraints, shade the feasible region, slide the iso-profit line out to the optimum, and check the corner-point solution.",
  aim: "To solve a <b>two-variable linear programming problem</b> by the <b>graphical method</b>, identify the feasible region and its corner points, and find the optimal solution using the <b>iso-profit line</b>.",
  theory: `<p>Maximise Z = c₁x₁ + c₂x₂ subject to a<sub>i1</sub>x₁ + a<sub>i2</sub>x₂ ≤ b<sub>i</sub> (i = 1…3) and x₁, x₂ ≥ 0.</p>
  <p>The <b>feasible region</b> is the intersection of all half-planes; it is a convex polygon. By the fundamental theorem of LP, if an optimum exists it occurs at a <b>corner point</b>. Either evaluate Z at every corner, or move the iso-profit line Z = k parallel to itself away from the origin until it last touches the region. A constraint is <b>binding</b> at the optimum if it holds with equality; its slack is zero.</p>
  <p class="note">Your problem's numbers depend on your roll number.</p>`,
  procedure: ["Write the problem from the data below the graph. Plot each constraint line from its intercepts.", "Shade the feasible region and list its corner points.", "Evaluate Z at each corner. Then move the iso-profit slider and confirm the last point it touches.", "Identify the binding constraints and the slack in the others."],
  hidden: r => ({ c: [r.int(3, 9) * 5, r.int(3, 9) * 5], A: [[r.int(1, 4), r.int(2, 6)], [r.int(3, 7), r.int(1, 4)], [r.int(1, 3), r.int(1, 3)]], b: [r.int(10, 20) * 10, r.int(15, 30) * 10, r.int(6, 12) * 10] }),
  params: [{ id: "k", label: "Iso-profit line Z = k (% of optimum)", unit: "%", min: 0, max: 130, step: 1, value: 50 }, { id: "corn", label: "Show corner points", type: "check", value: true }],
  compute(S) { const { c, A, b } = S.h, L = A.map((a, i) => [a[0], a[1], b[i]]).concat([[1, 0, 0], [0, 1, 0]]), feas = (x, y) => x >= -1e-9 && y >= -1e-9 && A.every((a, i) => a[0] * x + a[1] * y <= b[i] + 1e-9), V = [];
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const [a1, b1, r1] = L[i], [a2, b2, r2] = L[j], d = a1 * b2 - a2 * b1; if (Math.abs(d) < 1e-12) continue; const x = (r1 * b2 - r2 * b1) / d, y = (a1 * r2 - a2 * r1) / d; if (feas(x, y) && !V.some(v => Math.hypot(v[0] - x, v[1] - y) < 1e-6)) V.push([x, y]); }
    const cx = V.reduce((s, v) => s + v[0], 0) / V.length, cy = V.reduce((s, v) => s + v[1], 0) / V.length; V.sort((p, q) => Math.atan2(p[1] - cy, p[0] - cx) - Math.atan2(q[1] - cy, q[0] - cx));
    let best = V[0], Zb = -1; V.forEach(v => { const z = c[0] * v[0] + c[1] * v[1]; if (z > Zb) { Zb = z; best = v; } }); const slack = A.map((a, i) => b[i] - a[0] * best[0] - a[1] * best[1]);
    S.res = { V, best, Zb, slack, k: Zb * S.p.k / 100 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, { c, A, b } = S.h, q = S.res, xm = Math.max(...q.V.map(v => v[0])) * 1.6 + 1, ym = Math.max(...q.V.map(v => v[1])) * 1.6 + 1, L = 40, B = h - 30, sc = Math.min((w - 60) / xm, (h - 50) / ym), X = x => L + x * sc, Y = y => B - y * sc;
    ctx.save(); ctx.beginPath(); ctx.rect(L, B - ym * sc, xm * sc, ym * sc); ctx.clip();
    ctx.fillStyle = "rgba(34,197,94,.22)"; ctx.beginPath(); q.V.forEach((v, i) => i ? ctx.lineTo(X(v[0]), Y(v[1])) : ctx.moveTo(X(v[0]), Y(v[1]))); ctx.closePath(); ctx.fill();
    ctx.restore(); ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(L, Y(ym)); ctx.lineTo(L, B); ctx.lineTo(X(xm), B); ctx.stroke(); D.text(ctx, "x₁", X(xm) - 4, B + 14, { size: 11 }); D.text(ctx, "x₂", L - 16, Y(ym) + 6, { size: 11 });
    for (let i = 0; i <= 5; i++) { D.text(ctx, (xm * i / 5).toFixed(0), X(xm * i / 5), B + 12, { align: "center", size: 9.5, color: "#6b7280" }); D.text(ctx, (ym * i / 5).toFixed(0), L - 4, Y(ym * i / 5), { align: "right", size: 9.5, color: "#6b7280" }); }
    ctx.save(); ctx.beginPath(); ctx.rect(L, B - ym * sc, xm * sc, ym * sc); ctx.clip();
    const cols = ["#dc2626", "#2563eb", "#9333ea"]; A.forEach((a, i) => { ctx.strokeStyle = cols[i]; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(X(0), Y(b[i] / a[1])); ctx.lineTo(X(b[i] / a[0]), Y(0)); ctx.stroke(); ctx.lineWidth = 1; const lx = Math.min(b[i] / a[0], xm) * 0.5, D2 = 0; D.text(ctx, "C" + (i + 1), X(lx) + 4, Y((b[i] - a[0] * lx) / a[1]) - 8, { size: 11, bold: true, color: cols[i] }); });
    ctx.strokeStyle = "#ea580c"; ctx.setLineDash([6, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), Y(q.k / c[1])); ctx.lineTo(X(q.k / c[0]), Y(0)); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1; D.text(ctx, "Z = " + q.k.toFixed(0), X(q.k / c[0]) + 4, B - 8, { size: 11, color: "#ea580c", bold: true });
    ctx.restore();
    if (S.p.corn) q.V.forEach((v, i) => { ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(X(v[0]), Y(v[1]), 4, 0, 7); ctx.fill(); D.text(ctx, String.fromCharCode(65 + i), X(v[0]) + 6, Y(v[1]) - 8, { size: 11, bold: true }); });
  },
  readouts: S => [["Objective", "max Z = " + S.h.c[0] + "x₁ + " + S.h.c[1] + "x₂"], ...S.h.A.map((a, i) => ["Constraint C" + (i + 1), a[0] + "x₁ + " + a[1] + "x₂ ≤ " + S.h.b[i]]), ["Iso-profit line", "Z = " + S.res.k.toFixed(1)]],
  record: { cols: ["iso-profit k", "line touches the feasible region?"], dp: [1, null], row: S => [S.res.k, S.res.k <= S.res.Zb + 1e-9 ? "yes" : "no"] },
  checks: [{ label: "Optimal x₁", unit: "", answer: S => S.res.best[0], tol: .01, abs: false }, { label: "Optimal x₂", unit: "", answer: S => S.res.best[1], tol: .01 }, { label: "Maximum Z", unit: "", answer: S => S.res.Zb, tol: .005 }, { label: "Slack in constraint C3 at the optimum", unit: "", answer: S => S.res.slack[2], tol: .5, abs: true }],
  checkNote: "Corner points are labelled A, B, C… anticlockwise. Evaluate Z at each.",
  viva: [["Why must the optimum be at a corner point?", "Z is linear, so over a convex polygon it increases steadily in one direction and is maximised at an extreme point."],
    ["What if the iso-profit line is parallel to a binding constraint?", "There are multiple optimal solutions: every point on that edge."],
    ["When is an LP unbounded?", "When the feasible region extends infinitely in a direction that improves Z."],
    ["What is a redundant constraint?", "One that doesn't affect the feasible region; removing it changes nothing."]]
});
