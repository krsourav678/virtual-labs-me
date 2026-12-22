VLab.lab({
  id: "centrifugal-pump", no: "23", title: "Centrifugal Pump: Performance Characteristics", unit: "Unit 8 · Hydraulic machines", std: true,
  blurb: "Variable-speed pump test rig: suction and delivery gauges, collecting tank and energy meter. H–Q, power and efficiency curves, and affinity laws.",
  aim: "To draw the <b>operating characteristics</b> (head, power and efficiency against discharge) of a centrifugal pump at constant speed, and to check the <b>affinity laws</b> at a different speed.",
  theory: `<p>The pump draws water from a sump and delivers it through a throttle valve to a collecting tank (0.5 × 0.5 m). Gauges read suction vacuum (mm Hg) and delivery pressure (kgf/cm²); the delivery gauge sits 0.3 m above the suction gauge. The motor input is read from an energy meter (1200 rev/kWh). Take the motor efficiency as 80%.</p>
  <div class="eq">H = 10(p<sub>d</sub> [kgf/cm²]) + 13.6 × (vacuum [m Hg]) + 0.3 &nbsp; (m of water)</div>
  <div class="eq">Q = A<sub>tank</sub> × 0.1 / t &nbsp;&nbsp; P<sub>in</sub> = 3600 n / (1200 × t<sub>n</sub>) kW (n revolutions in t<sub>n</sub> s) &nbsp;&nbsp; P<sub>shaft</sub> = 0.8 P<sub>in</sub></div>
  <div class="eq">Pump efficiency η = ρ g Q H / P<sub>shaft</sub></div>
  <div class="eq">Affinity laws: Q ∝ N, &nbsp; H ∝ N², &nbsp; P ∝ N³</div>
  <p><b>Choices:</b> trimming the impeller diameter lowers the head roughly as (D₂/D₁)² and the flow as D₂/D₁ (a cheap way to match a pump to a smaller duty). A high suction lift reduces the net positive suction head available, NPSH<sub>a</sub> ≈ p<sub>atm</sub>/ρg − z<sub>s</sub> − h<sub>f,s</sub> − p<sub>v</sub>/ρg. When it falls below the pump's NPSH<sub>r</sub> (which rises with flow) the pump <b>cavitates</b>: the head collapses, it rattles, and the impeller erodes.</p>`,
  procedure: ["Set the speed to 2900 rpm. Start with the delivery valve fully closed (shut-off).", "Open the valve in steps. At each step record the gauges, the tank time for 100 mm, and the time for 10 revolutions of the energy meter.", "Repeat at 2200 rpm.", "Compute H, Q, P and η. Plot the characteristics and check the affinity laws."],
  hidden: r => ({ H0: r.range(27, 30), k: r.range(1.9, 2.2), Pd: r.range(0.28, 0.34) }),
  params: [{ id: "N", label: "Pump speed", unit: "rpm", min: 1400, max: 2900, step: 50, value: 2900 },
    { id: "v", label: "Delivery valve opening", unit: "%", min: 0, max: 100, step: 2, value: 50 },
    { id: "D2", label: "Impeller", type: "seg", options: [["1", "Full Ø 250 mm"], ["0.92", "Trimmed Ø 230 mm"], ["0.84", "Trimmed Ø 210 mm"]], value: "1" },
    { id: "zs", label: "Suction lift (sump below pump)", unit: "m", min: 0.5, max: 7, step: 0.5, value: 2 }],
  init(S) { S.N0 = 2900; S.Hs = 4; },
  npsh(S, Q) { const a = 10.1 - S.p.zs - 0.04 * Q * Q - 0.32, rq = 1.2 + 0.35 * Q * Q; return { a, rq }; },
  op(S, N, v) { const tr = +S.p.D2, r = N / S.N0, H0 = S.h.H0 * r * r * tr * tr, k = S.h.k, Ks = v <= 0 ? Infinity : 0.4 + 6 * Math.pow((100 - v) / Math.max(v, 1), 1.6); if (!Number.isFinite(Ks)) return { Q: 0, H: H0 }; const cf = Q => { const n = this.npsh(S, Q); return n.a >= n.rq ? 1 : Math.max(0.4, 1 - 0.35 * (n.rq - n.a)); }, Qmax = Math.sqrt(Math.max(0, (H0 - S.Hs) / (k + Ks))), Q = VLab.bisect(q => q - Math.sqrt(Math.max(0, (H0 * cf(q) - S.Hs) / (k + Ks))), 0, Qmax + 1e-9), cav = cf(Q); return { Q, H: H0 * cav - k * Q * Q, cav }; },
  compute(S) { const o = this.op(S, S.p.N, S.p.v), nn = this.npsh(S, o.Q), Ql = o.Q / 1000, r = S.p.N / S.N0, Psh = S.h.Pd * r ** 3 * 1000 + 1000 * 9.81 * Ql * o.H / 0.82, Pin = Psh / 0.8, eta = 1000 * 9.81 * Ql * o.H / Psh; const vac = 0.18 + 0.02 * o.Q * o.Q, pd = (o.H - 0.3 - 13.6 * vac * 0) - 13.6 * vac * 0; const vacmHg = (S.p.zs + 0.32 + 0.004 * o.Q * o.Q + 0.02 * o.Q * o.Q) / 13.6, pdk = (o.H - 0.3 - 13.6 * vacmHg) / 10; S.res = { cav: (o.cav ?? 1) < 1, NPSHa: nn.a, NPSHr: nn.rq, Q: o.Q, H: o.H, Psh, Pin, eta, vac: vacmHg * 1000, pd: pdk, tT: o.Q > 0 ? 0.025 / Ql : Infinity, tE: 10 * 3600 / (1200 * Pin / 1000) }; },
  step(S, dt) { S.t += dt; }, speeds: [1], timeLabel: false,
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, cx = w * 0.3, cy = h * 0.58, R = Math.min(60, h * 0.25);
    ctx.fillStyle = "rgba(59,130,246,.35)"; ctx.fillRect(10, h - 40, w * 0.5, 30); D.text(ctx, "sump", 16, h - 26, { size: 10.5 });
    ctx.strokeStyle = "#475569"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx - R - 30, h - 30); ctx.lineTo(cx - R - 30, cy); ctx.lineTo(cx - 10, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, 30); ctx.lineTo(w * 0.72, 30); ctx.lineTo(w * 0.72, 60); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = "#94a3b8"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); const a = S.t * S.p.N / 60 * 0.3; for (let k = 0; k < 6; k++) { ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + 8 * Math.cos(a + k), cy + 8 * Math.sin(a + k)); ctx.quadraticCurveTo(cx + R * 0.5 * Math.cos(a + k + 0.6), cy + R * 0.5 * Math.sin(a + k + 0.6), cx + R * 0.9 * Math.cos(a + k + 1), cy + R * 0.9 * Math.sin(a + k + 1)); ctx.stroke(); } ctx.lineWidth = 1;
    D.box(ctx, w * 0.72 - 40, 60, 80, h - 110, "rgba(59,130,246,.15)", "#475569"); D.text(ctx, "tank", w * 0.72, 74, { align: "center", size: 10.5 });
    const gauge = (x, y, val, lbl) => { ctx.fillStyle = "#fff"; ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.fill(); ctx.stroke(); D.text(ctx, lbl, x + 22, y - 6, { size: 10.5 }); D.text(ctx, val, x + 22, y + 8, { size: 11, bold: true, color: "#c2410c" }); };
    gauge(cx + 30, 70, r.pd.toFixed(2) + " kgf/cm²", "delivery"); gauge(cx - R - 60, cy + 30, r.vac.toFixed(0) + " mm Hg", "vacuum");
    D.box(ctx, cx + 4, 36, 14, 14, S.p.v ? "#16a34a" : "#b91c1c", "#111"); D.text(ctx, "valve " + S.p.v + "%", cx + 22, 44, { size: 10.5 });
    D.text(ctx, S.p.N + " rpm", cx, cy + R + 14, { align: "center", size: 12, bold: true });
  },
  readouts: S => [["Delivery gauge", S.res.pd.toFixed(2), "kgf/cm²"], ["Suction vacuum", S.res.vac.toFixed(0), "mm Hg"], ["Tank time (100 mm)", Number.isFinite(S.res.tT) ? S.res.tT.toFixed(1) : "no flow", "s"], ["Energy meter, 10 rev", S.res.tE.toFixed(1), "s"], ["Speed", S.p.N, "rpm"], ["NPSH available / required", S.res.NPSHa.toFixed(2) + " / " + S.res.NPSHr.toFixed(2), "m"], ["Pump", S.res.cav ? "CAVITATING (noisy, head falling)" : "normal"]],
  plots: [{ id: "c", title: "Characteristics at the current speed (your readings)", make(S) { const rows = S.rows.filter(r => r[0] === S.p.N).map(r => S.cfg.red(r)); return { xlabel: "Q (L/s)", ylabel: "H (m) · η (%)/3 · P (kW)×10", series: [{ name: "H", type: "scatter", pts: rows.map(p => [p.Q, p.H]) }, { name: "η/3", type: "scatter", pts: rows.map(p => [p.Q, p.eta * 100 / 3]), marker: "square" }, { name: "P_shaft ×10", type: "scatter", pts: rows.map(p => [p.Q, p.P * 10]) }] }; } }],
  red(r) { const Q = r[3] > 0 && Number.isFinite(r[3]) ? 0.025 / r[3] * 1000 : 0, H = 10 * r[1] + 13.6 * r[2] / 1000 + 0.3, P = 3600 * 10 / (1200 * r[4]) * 0.8; return { Q, H, P, eta: 9.81 * Q * H / 1000 / P }; },
  record: { cols: ["N (rpm)", "p<sub>d</sub> (kgf/cm²)", "vac (mm Hg)", "t<sub>tank</sub> (s)", "t<sub>10 rev</sub> (s)"], dp: [0, 2, 0, 1, 1], row: S => [S.p.N, VLab.meas(S.res.pd, .005, .01), VLab.meas(S.res.vac, 2, 5), Number.isFinite(S.res.tT) ? VLab.meas(S.res.tT, .15, .1) : Infinity, VLab.meas(S.res.tE, .15, .1)] },
  checks: [{ label: "Manometric head H (last reading)", unit: "m", answer: S => S.rows.length ? S.cfg.red(S.rows.at(-1)).H : NaN, tol: .03 },
    { label: "Discharge Q (last reading)", unit: "L/s", answer: S => S.rows.length ? S.cfg.red(S.rows.at(-1)).Q : NaN, tol: .03 },
    { label: "Pump efficiency η (last reading)", unit: "", answer: S => S.rows.length ? S.cfg.red(S.rows.at(-1)).eta : NaN, tol: .05 }],
  viva: [["Why is a centrifugal pump started with the delivery valve closed?", "Shaft power is lowest at zero flow for a radial pump, so starting current is minimised."],
    ["Why does the head fall as discharge rises?", "Hydraulic losses grow as Q², and the slip and blade-angle effects make the Euler head fall with Q."],
    ["What is the best efficiency point (BEP)?", "The flow at which η is highest. Pumps should be selected to operate near it."],
    ["How do the affinity laws help in practice?", "They predict performance at a new speed or impeller diameter, e.g. how much energy a VFD saves by slowing the pump (P ∝ N³)."]]
});
