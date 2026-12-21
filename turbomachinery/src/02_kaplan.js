VLab.lab({
  id: "kaplan-turbine", no: "2", title: "Kaplan Turbine Test: Main and Operating Characteristics", unit: "Unit 2 · Hydraulic turbines", std: true,
  blurb: "A Kaplan turbine with adjustable runner blades and guide vanes. Load it with a brake drum and find efficiency against speed and against load, and see why it stays efficient at part load.",
  aim: "To conduct a performance test on a <b>Kaplan turbine</b> at constant head, and to obtain its <b>main</b> (constant gate) and <b>operating</b> (constant speed) characteristics.",
  theory: `<div class="eq">Input power P<sub>in</sub> = ρgQH; &nbsp; Q from the venturi meter; H from the pressure gauge at inlet</div>
  <div class="eq">Brake power P<sub>b</sub> = 2πNT/60, T = (W − S)·R<sub>drum</sub>; &nbsp; η = P<sub>b</sub>/P<sub>in</sub></div>
  <div class="eq">Unit quantities: N<sub>u</sub> = N/√H, Q<sub>u</sub> = Q/√H, P<sub>u</sub> = P/H<sup>3/2</sup>; specific speed N<sub>s</sub> = N√P/H<sup>5/4</sup></div>
  <p>Because both guide vanes and runner blades adjust, the Kaplan keeps high efficiency over a wide load range, unlike a propeller (fixed-blade) turbine.</p>`,
  procedure: ["Set the head and blade opening. At several brake loads record the speed, spring balance readings and venturi manometer.", "Compute η and plot it against speed (main characteristics).", "At constant speed (1000 rpm), change the load by blade/gate opening and plot η against power (operating characteristics).", "Compare with a fixed-blade propeller."],
  hidden: r => ({ emax: r.range(0.84, 0.9) }),
  params: [{ id: "H", label: "Net head", unit: "m", min: 5, max: 15, step: 0.5, value: 10 }, { id: "op", label: "Gate/blade opening", unit: "%", min: 20, max: 100, step: 5, value: 80 }, { id: "load", label: "Brake load (net W − S)", unit: "kg", min: 0, max: 45, step: 0.5, value: 18 }, { id: "kap", label: "Runner blades", type: "seg", options: [["k", "Adjustable (Kaplan)"], ["p", "Fixed (propeller)"]], value: "k" }],
  compute(S) { const g = 9.81, H = S.p.H, o = S.p.op / 100, Q = 0.12 * o * Math.sqrt(H / 10), Pin = 1000 * g * Q * H, Rd = 0.4, Nd = 1000 * Math.sqrt(H / 10), emx = S.h.emax * (S.p.kap === "k" ? 1 - 0.12 * (1 - o) ** 2 : 1 - 1.6 * (o - 0.85) ** 2), T0 = 2 * emx * Pin / (2 * Math.PI * Nd / 60), Tload = S.p.load * g * Rd, w = Math.max(0, 2 * Math.PI * Nd / 60 * 2 * (1 - Tload / T0)), N = w * 60 / (2 * Math.PI), Pb = Tload * w; S.res = { Q, Pin, N, Pb, eta: Pb / Pin, Nu: N / Math.sqrt(H), Ns: N * Math.sqrt(Pb / 1000) / Math.pow(H, 1.25), hv: (Q / (0.62 * Math.PI * 0.0225 * Math.sqrt(2 * g * 12.6)) ) ** 2 * 1000 }; },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, cx = w * 0.3, cy = h / 2, a = (S.t || 0) * q.N / 60 * 0.6; for (let k = 0; k < 5; k++) { const an = a + k * 2 * Math.PI / 5; ctx.save(); ctx.translate(cx, cy); ctx.rotate(an); ctx.fillStyle = "#94a3b8"; ctx.beginPath(); ctx.ellipse(28, 0, 26, 9 * (0.4 + 0.6 * S.p.op / 100), 0.5, 0, 7); ctx.fill(); ctx.restore(); } D.pin(ctx, cx, cy, 10);
    const x = w * 0.58; D.text(ctx, "Tachometer " + q.N.toFixed(0) + " rpm", x, 34, { size: 15, bold: true, color: "#c2410c" }); D.text(ctx, "Flow " + (q.Q * 1000).toFixed(1) + " L/s", x, 60, { size: 13 }); D.text(ctx, "Brake power " + (q.Pb / 1000).toFixed(2) + " kW", x, 86, { size: 13 }); D.text(ctx, "η = " + (100 * q.eta).toFixed(1) + " %", x, 112, { size: 14, bold: true }); },
  canvasH: 200,
  readouts: S => [["Speed", S.res.N.toFixed(0), "rpm"], ["Discharge", (S.res.Q * 1000).toFixed(2), "L/s"], ["Brake drum radius", "0.40", "m"], ["Specific speed", S.res.Ns.toFixed(0)]],
  plots: [{ id: "m", title: "Efficiency vs speed (your readings)", make: S => ({ xlabel: "N (rpm)", ylabel: "η (%)", ylim: [0, 100], series: [{ name: "readings", type: "scatter", pts: S.rows.filter(r => r[0] === S.p.kap && r[2] === S.p.op).map(r => [r[4], r[5]]) }] }) }],
  record: { cols: ["blades", "H", "opening", "load (kg)", "N", "η (%)"], dp: [null, 1, 0, 1, 0, 1], row: S => [S.p.kap, S.p.H, S.p.op, S.p.load, VLab.meas(S.res.N, 2, 3), 100 * S.res.eta] },
  checks: [{ label: "Turbine efficiency at this load", unit: "%", answer: S => 100 * S.res.eta, tol: .03 }, { label: "Specific speed (rpm, kW, m)", unit: "", answer: S => S.res.Ns, tol: .03 }],
  viva: [["Why is the Kaplan suited to low head and high flow?", "It is an axial-flow reaction turbine with high specific speed and a large flow area."],
    ["Why does a propeller turbine lose efficiency at part load?", "Fixed blades only match the flow direction at one gate opening; elsewhere there is incidence loss."],
    ["What is the role of the draft tube?", "It recovers kinetic energy at exit and lets the turbine sit above tail water without losing head."],
    ["What are the main characteristics used for?", "To predict performance at other heads and speeds using unit quantities."]]
});
