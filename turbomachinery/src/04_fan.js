VLab.lab({
  id: "fan-characteristics-fan-laws", no: "4", title: "Fan Characteristics, System Curve and Fan Laws", unit: "Unit 3 · Pumps", std: true,
  blurb: "Test an axial or centrifugal fan in a duct with a throttling damper. Plot pressure, power and efficiency against flow, find the operating point on a system curve, and check the fan laws at another speed.",
  aim: "To obtain the <b>performance characteristics</b> of a fan, find its <b>operating point</b> with a duct system, and verify the <b>fan (affinity) laws</b>.",
  theory: `<div class="eq">Air power = Q·Δp<sub>t</sub>; &nbsp; η = air power / shaft power</div>
  <div class="eq">Fan laws (same fan): Q ∝ N, Δp ∝ N², P ∝ N³</div>
  <div class="eq">System curve: Δp<sub>sys</sub> = k Q² (k set by the damper)</div>
  <p>Centrifugal (backward-curved): steep pressure curve, non-overloading power. Axial: high flow, with a stall dip in the pressure curve at low flow.</p>`,
  procedure: ["Set the speed. Close the damper in steps and record Q (from the orifice) and Δp.", "Record the shaft power. Plot Δp, P and η against Q.", "Set a damper position and find the operating point.", "Change the speed and check that the curves scale by the fan laws."],
  hidden: r => ({ k: r.range(0.95, 1.05) }),
  params: [{ id: "t", label: "Fan", type: "seg", options: [["c", "Centrifugal (backward-curved)"], ["a", "Axial"]], value: "c" }, { id: "N", label: "Speed", unit: "rpm", min: 1000, max: 3000, step: 50, value: 2000 }, { id: "d", label: "Damper opening", unit: "%", min: 5, max: 100, step: 1, value: 60 }],
  fan(S, Q, N) { const r = N / 2000, k = S.h.k, q = Q / r; let p; if (S.p.t === "c") p = (1200 - 900 * (q / 1.2) ** 2) * k; else { p = (700 - 250 * (q / 2) - 380 * (q / 2) ** 2 + 260 * Math.exp(-(((q - 0.7) / 0.35) ** 2)) * -1 + 200 * Math.exp(-(((q) / 0.4) ** 2))) * k; } p = Math.max(0, p) * r * r; const P0 = S.p.t === "c" ? 250 + 1100 * q - 300 * q * q : 900 - 120 * q + 80 * q * q; return { p, P: Math.max(50, P0) * r ** 3 }; },
  compute(S) { const N = S.p.N, kd = 300 / (S.p.d / 100) ** 2; let Q = 0.01; for (let x = 0.01; x < 4; x += 0.001) { if (this.fan(S, x, N).p <= kd * x * x) { Q = x; break; } } const f = this.fan(S, Q, N); S.res = { Q, dp: f.p, P: f.P, eta: Q * f.p / f.P, kd }; },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, cy = h / 2; D.box(ctx, 20, cy - 30, w * 0.7, 60, "#f1f5f9", "#475569"); D.disc(ctx, 70, cy, 26, (S.t || 0) * S.p.N / 60 * 0.5, "#94a3b8"); ctx.save(); ctx.translate(w * 0.6, cy); ctx.rotate((1 - S.p.d / 100) * Math.PI / 2 * 0.95); D.box(ctx, -3, -28, 6, 56, "#334155"); ctx.restore(); D.text(ctx, "damper", w * 0.6, cy + 42, { align: "center", size: 10.5 });
    const x = w * 0.76; D.text(ctx, "Q " + q.Q.toFixed(3) + " m³/s", x, 36, { size: 13, bold: true, color: "#c2410c" }); D.text(ctx, "Δp " + q.dp.toFixed(0) + " Pa", x, 60, { size: 13, bold: true }); D.text(ctx, "shaft " + q.P.toFixed(0) + " W", x, 84, { size: 12 }); D.text(ctx, "η " + (100 * q.eta).toFixed(1) + " %", x, 108, { size: 12 }); },
  canvasH: 170,
  readouts: S => [["Flow", S.res.Q.toFixed(3), "m³/s"], ["Fan pressure", S.res.dp.toFixed(0), "Pa"], ["Shaft power", S.res.P.toFixed(0), "W"]],
  plots: [{ id: "c", title: "Fan curve and system curve", make: S => { const Qs = VLab.linspace(0.01, 3.5 * S.p.N / 2000, 120); return { xlabel: "Q (m³/s)", ylabel: "Δp (Pa)", ylim: [0, 1500 * (S.p.N / 2000) ** 2], series: [{ name: "fan Δp", pts: Qs.map(Q => [Q, S.cfg.fan(S, Q, S.p.N).p]) }, { name: "system", dash: true, pts: Qs.map(Q => [Q, S.res.kd * Q * Q]) }, { name: "your readings", type: "scatter", pts: S.rows.filter(r => r[0] === S.p.t && r[1] === S.p.N).map(r => [r[3], r[4]]) }], marks: [{ x: S.res.Q, y: S.res.dp, label: "operating point" }] }; } }],
  record: { cols: ["fan", "N", "damper %", "Q (m³/s)", "Δp (Pa)", "P (W)"], dp: [null, 0, 0, 3, 0, 0], row: S => [S.p.t, S.p.N, S.p.d, VLab.meas(S.res.Q, .002, .003), VLab.meas(S.res.dp, 2, 5), VLab.meas(S.res.P, 2, 5)] },
  checks: [{ label: "Fan efficiency at the operating point", unit: "%", answer: S => 100 * S.res.eta, tol: .04 }, { label: "Pressure at the same damper if speed rises 20% (fan laws)", unit: "Pa", answer: S => S.res.dp * 1.44, tol: .03 }],
  viva: [["Why does the operating point move along a parabola when speed changes?", "Both fan and system curves scale with N², so similar points lie on Δp ∝ Q²."],
    ["Why is the axial fan's low-flow region avoided?", "The blades stall, causing unstable, noisy operation."],
    ["Why is damper control wasteful?", "Throttling dissipates pressure; variable-speed drives save energy roughly as N³."],
    ["What is a non-overloading characteristic?", "Power peaks near best efficiency and doesn't rise at high flow, so the motor can't be overloaded."]]
});
