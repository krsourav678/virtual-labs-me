VLab.lab({
  id: "four-bar-linkage", no: "1", title: "Four-Bar Linkage: Grashof's Law, Inversions and Coupler Curves", unit: "Unit 1 · Linkages and kinematic analysis",
  blurb: "Change the four link lengths and watch the linkage become a crank-rocker, double-crank or double-rocker. Trace coupler curves and the transmission angle.",
  aim: "To study the <b>four-bar chain</b>: classify it by <b>Grashof's law</b>, observe its inversions, and plot the output angle, <b>transmission angle</b> and <b>coupler curve</b> over a cycle.",
  theory: `<p>Links: ground d (O₂O₄), input crank a, coupler b, output rocker c. Let s and l be the shortest and longest links, p and q the other two.</p>
  <div class="eq">Grashof: s + l ≤ p + q ⇒ at least one link can rotate fully</div>
  <p>If the shortest link is the crank → <b>crank-rocker</b>; if it is the ground → <b>double-crank (drag link)</b>; if it is the coupler → <b>double-rocker</b>. A non-Grashof chain is always a triple-rocker.</p>
  <div class="eq">Transmission angle μ (between coupler and rocker): cos μ = [b² + c² − a² − d² + 2ad cos θ₂]/(2bc)</div>
  <div class="eq">μ<sub>min</sub> at θ₂ = 0°, μ<sub>max</sub> at θ₂ = 180° (crank-rocker). Good design: 40° ≤ μ ≤ 140°</div>
  <p>Position solution: crank pin B = (a cos θ₂, a sin θ₂); C is the intersection of a circle of radius b about B and a circle of radius c about O₄ (open configuration).</p>`,
  procedure: ["Start with a = 40, b = 120, c = 90, d = 100 mm. Classify the chain using Grashof's law.", "Press Start and watch the motion. Record θ₂, θ₄ and μ every 30°.", "Find the rocker swing angle and μ<sub>min</sub>. Compare with the formula.", "Make the ground the shortest link, then the coupler, and observe the other inversions.", "Move the coupler point and see the coupler curve change shape."],
  params: [{ id: "a", label: "Crank a (O₂B)", unit: "mm", min: 20, max: 150, step: 1, value: 40 }, { id: "b", label: "Coupler b (BC)", unit: "mm", min: 20, max: 200, step: 1, value: 120 },
    { id: "c", label: "Rocker c (O₄C)", unit: "mm", min: 20, max: 200, step: 1, value: 90 }, { id: "d", label: "Ground d (O₂O₄)", unit: "mm", min: 20, max: 200, step: 1, value: 100 },
    { id: "pp", label: "Coupler point: distance from B", unit: "mm", min: 0, max: 200, step: 1, value: 60 }, { id: "pb", label: "Coupler point: angle from BC", unit: "°", min: -90, max: 90, step: 5, value: 30 },
    { id: "th", label: "Crank angle θ₂", unit: "°", min: 0, max: 359, step: 1, value: 30 }],
  speeds: [20, 60, 150], speed: 60, timeLabel: false,
  init(S) { S.dir = 1; },
  pos(S, deg) { const { a, b, c, d } = S.p, t = deg * Math.PI / 180, Bx = a * Math.cos(t), By = a * Math.sin(t), dx = d - Bx, dy = -By, e = Math.hypot(dx, dy);
    if (e > b + c || e < Math.abs(b - c) || e === 0) return null; const al = Math.acos((b * b + e * e - c * c) / (2 * b * e)), g = Math.atan2(dy, dx), ang = g + al;
    const Cx = Bx + b * Math.cos(ang), Cy = By + b * Math.sin(ang), th4 = Math.atan2(Cy, Cx - d), th3 = ang, pa = th3 + S.p.pb * Math.PI / 180;
    const mu = Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - e * e) / (2 * b * c)))); return { Bx, By, Cx, Cy, th3, th4, mu, Px: Bx + S.p.pp * Math.cos(pa), Py: By + S.p.pp * Math.sin(pa) }; },
  classify(S) { const L = [S.p.a, S.p.b, S.p.c, S.p.d], s = Math.min(...L), l = Math.max(...L), sum = L.reduce((x, y) => x + y), pq = sum - s - l; if (s + l > pq) return ["Non-Grashof", "triple-rocker"]; if (s + l === pq) return ["Grashof (change point)", "change-point mechanism"];
    const k = L.indexOf(s); return ["Grashof", ["crank-rocker", "double-rocker", "rocker-crank", "double-crank (drag link)"][k]]; },
  step(S, dt) { let n = S.p.th + S.dir * dt * 6; n = ((n % 360) + 360) % 360; if (!this.pos(S, n)) { S.dir *= -1; n = S.p.th; } S.set("th", Math.round(n * 10) / 10); },
  compute(S) { const r = this.pos(S, S.p.th); const curve = [], th4 = []; let mn = 1e9, mx = -1e9, mumin = 1e9, mumax = 0; for (let t = 0; t < 360; t += 1) { const q = this.pos(S, t); if (q) { curve.push([q.Px, q.Py]); const d4 = q.th4 * 180 / Math.PI; th4.push([t, d4]); mn = Math.min(mn, d4); mx = Math.max(mx, d4); mumin = Math.min(mumin, q.mu); mumax = Math.max(mumax, q.mu); } }
    S.res = { r, curve, th4, swing: mx - mn, mumin: mumin * 180 / Math.PI, mumax: mumax * 180 / Math.PI, cls: this.classify(S), full: th4.length === 360 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, R = S.res, r = R.r, bx = [0, S.p.d, ...R.curve.map(q => q[0])], by = [0, ...R.curve.map(q => q[1])]; for (let t = 0; t < 360; t += 10) { const q = this.pos(S, t); if (q) { bx.push(q.Bx, q.Cx); by.push(q.By, q.Cy); } } const x0 = Math.min(...bx) - 15, x1 = Math.max(...bx) + 15, y0 = Math.min(...by) - 20, y1 = Math.max(...by) + 15, sc = Math.min(w / (x1 - x0), (h - 50) / (y1 - y0)), ox = (w - (x1 - x0) * sc) / 2 - x0 * sc, oy = 50 + y1 * sc, X = x => ox + x * sc, Y = y => oy - y * sc;
    ctx.strokeStyle = "rgba(37,99,235,.5)"; ctx.lineWidth = 1.2; ctx.beginPath(); R.curve.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke(); ctx.lineWidth = 1;
    D.text(ctx, R.cls[0] + " → " + R.cls[1], 12, 18, { size: 14, bold: true }); D.text(ctx, "s + l = " + (Math.min(S.p.a, S.p.b, S.p.c, S.p.d) + Math.max(S.p.a, S.p.b, S.p.c, S.p.d)) + " mm, p + q = " + (S.p.a + S.p.b + S.p.c + S.p.d - Math.min(S.p.a, S.p.b, S.p.c, S.p.d) - Math.max(S.p.a, S.p.b, S.p.c, S.p.d)) + " mm", 12, 38, { size: 12 });
    if (!r) { D.text(ctx, "This crank angle cannot be reached: the linkage cannot be assembled here.", 12, h - 16, { size: 12, color: "#b91c1c", bold: true }); D.ground(ctx, X(0), Y(0)); D.ground(ctx, X(S.p.d), Y(0)); return; }
    ctx.fillStyle = "rgba(234,88,12,.15)"; ctx.beginPath(); ctx.moveTo(X(r.Bx), Y(r.By)); ctx.lineTo(X(r.Cx), Y(r.Cy)); ctx.lineTo(X(r.Px), Y(r.Py)); ctx.closePath(); ctx.fill();
    D.link(ctx, X(0), Y(0), X(r.Bx), Y(r.By), "#dc2626"); D.link(ctx, X(r.Bx), Y(r.By), X(r.Cx), Y(r.Cy), "#ea580c"); D.link(ctx, X(S.p.d), Y(0), X(r.Cx), Y(r.Cy), "#2563eb");
    D.ground(ctx, X(0), Y(0)); D.ground(ctx, X(S.p.d), Y(0)); D.pin(ctx, X(r.Bx), Y(r.By)); D.pin(ctx, X(r.Cx), Y(r.Cy)); ctx.fillStyle = "#1d4ed8"; ctx.beginPath(); ctx.arc(X(r.Px), Y(r.Py), 4, 0, 7); ctx.fill();
    D.text(ctx, "O₂", X(0) - 18, Y(0) + 6, { size: 11 }); D.text(ctx, "O₄", X(S.p.d) + 10, Y(0) + 6, { size: 11 }); D.text(ctx, "B", X(r.Bx) - 14, Y(r.By), { size: 11 }); D.text(ctx, "C", X(r.Cx) + 8, Y(r.Cy) - 6, { size: 11 }); D.text(ctx, "P", X(r.Px) + 6, Y(r.Py) - 8, { size: 11, color: "#1d4ed8" });
    D.text(ctx, "μ = " + (r.mu * 180 / Math.PI).toFixed(1) + "°", w - 12, h - 16, { align: "right", size: 13, bold: true, color: r.mu * 180 / Math.PI < 40 || r.mu * 180 / Math.PI > 140 ? "#b91c1c" : "#15803d" });
  },
  readouts: S => S.res.r ? [["θ₂", S.p.th.toFixed(1), "°"], ["θ₃ (coupler)", (S.res.r.th3 * 180 / Math.PI).toFixed(2), "°"], ["θ₄ (rocker)", (S.res.r.th4 * 180 / Math.PI).toFixed(2), "°"], ["Transmission angle μ", (S.res.r.mu * 180 / Math.PI).toFixed(2), "°"], ["Crank fully rotates?", S.res.full ? "yes" : "no"]] : [["θ₂", S.p.th, "°"], ["Status", "cannot assemble"]],
  plots: [{ id: "o", title: "Output angle θ₄ vs input angle θ₂", make: S => ({ xlabel: "θ₂ (°)", ylabel: "θ₄ (°)", xlim: [0, 360], series: [{ name: "θ₄", type: "scatter", size: 1.5, pts: S.res.th4 }], vlines: [{ x: S.p.th, label: "now" }] }) },
    { id: "m", title: "Transmission angle vs θ₂", make(S) { const pts = []; for (let t = 0; t < 360; t += 2) { const q = S.cfg.pos(S, t); if (q) pts.push([t, q.mu * 180 / Math.PI]); } return { xlabel: "θ₂ (°)", ylabel: "μ (°)", xlim: [0, 360], series: [{ name: "μ", type: "scatter", size: 1.5, pts }], hlines: [{ y: 40, label: "40°" }, { y: 140, label: "140°" }] }; } }],
  record: { cols: ["θ₂ (°)", "θ₄ (°)", "μ (°)"], dp: [0, 2, 2], row: S => S.res.r ? [S.p.th, S.res.r.th4 * 180 / Math.PI, S.res.r.mu * 180 / Math.PI] : null },
  checks: [{ label: "Minimum transmission angle", unit: "°", answer: S => S.res.mumin, tol: 1, abs: true }, { label: "Maximum transmission angle", unit: "°", answer: S => S.res.mumax, tol: 1, abs: true }, { label: "Rocker swing angle (for a crank-rocker)", unit: "°", answer: S => S.res.cls[1] === "crank-rocker" ? S.res.swing : NaN, tol: 1, abs: true, unavailable: "not a crank-rocker" }],
  viva: [["State Grashof's law.", "For a four-bar chain, if s + l ≤ p + q, at least one link can make a full revolution relative to the others."],
    ["What is an inversion?", "A different mechanism obtained by fixing a different link of the same kinematic chain."],
    ["Why is a small transmission angle bad?", "Most of the coupler force acts along the rocker instead of turning it, so the output torque is small and the linkage can jam."],
    ["Give a use of coupler curves.", "Film advance mechanisms, walking machines and approximate straight-line guidance."]]
});
