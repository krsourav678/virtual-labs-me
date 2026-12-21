VLab.lab({
  id: "reciprocating-pump", no: "3", title: "Reciprocating Pump: Slip, Discharge and Indicator Diagram", unit: "Unit 3 · Pumps", std: true,
  blurb: "A single-acting reciprocating pump. Measure actual discharge with the collecting tank, find slip and coefficient of discharge, and see how an air vessel flattens the pressure on the indicator diagram.",
  aim: "To determine the <b>coefficient of discharge</b>, <b>slip</b> and <b>overall efficiency</b> of a reciprocating pump, and to study the <b>indicator diagram</b> with and without an air vessel.",
  theory: `<div class="eq">Theoretical discharge Q<sub>th</sub> = A L N/60 (single acting); &nbsp; C<sub>d</sub> = Q<sub>act</sub>/Q<sub>th</sub>; &nbsp; slip = (1 − C<sub>d</sub>) × 100%</div>
  <div class="eq">Acceleration head h<sub>a</sub> = (l/g)(A/a)ω²r cos θ — adds to the suction/delivery head at stroke ends</div>
  <div class="eq">Output power = ρgQ<sub>act</sub>H; &nbsp; overall η = output/input (energy meter)</div>
  <p>Pump: bore 50 mm, stroke 60 mm; pipes 25 mm bore, suction 2 m, delivery 10 m long. An air vessel near the cylinder removes most of the acceleration head beyond it.</p>`,
  procedure: ["Set the speed and delivery head. Measure the time to collect 10 L.", "Compute Q<sub>act</sub>, Q<sub>th</sub>, C<sub>d</sub> and slip.", "Read the energy meter and compute efficiency.", "Compare the indicator diagram with and without the air vessels."],
  hidden: r => ({ cd: r.range(0.88, 0.96), em: r.range(0.45, 0.6) }),
  params: [{ id: "N", label: "Crank speed", unit: "rpm", min: 30, max: 120, step: 5, value: 60 }, { id: "Hd", label: "Delivery head", unit: "m", min: 5, max: 30, step: 1, value: 15 }, { id: "av", label: "Air vessels", type: "check", value: false }],
  compute(S) { const A = Math.PI / 4 * 0.05 ** 2, L = 0.06, Qth = A * L * S.p.N / 60, cd = S.h.cd - 0.0015 * S.p.Hd + 0.0004 * (S.p.N - 60), Q = cd * Qth, Hs = 3, H = S.p.Hd + Hs, Pout = 1000 * 9.81 * Q * H, Pin = Pout / (S.h.em * (1 - 0.15 * Math.max(0, (S.p.N - 80) / 40))), a = Math.PI / 4 * 0.025 ** 2, w = 2 * Math.PI * S.p.N / 60, r = L / 2, has = 2 / 9.81 * (A / a) * w * w * r, had = 10 / 9.81 * (A / a) * w * w * r;
    S.res = { Qth, Q, cd, Pout, Pin, eta: Pout / Pin, t10: 0.01 / Q, has, had, Hs, sep: Hs + 2 + has > 7.5 && !S.p.av }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, x0 = 40, gw = w - 70, cy = h / 2, sc = (h * 0.38) / (S.p.Hd + q.had + 12), Y = p => cy - p * sc, X = f => x0 + gw * f;
    ctx.strokeStyle = "#cbd5e1"; ctx.beginPath(); ctx.moveTo(x0, Y(0)); ctx.lineTo(x0 + gw, Y(0)); ctx.stroke(); D.text(ctx, "atmospheric", x0 + gw, Y(0) - 8, { align: "right", size: 10 });
    const ha = S.p.av ? 0.08 : 1, pd = f => S.p.Hd + q.had * ha * Math.cos(Math.PI * f), ps = f => -(q.Hs + q.has * ha * Math.cos(Math.PI * f)); ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 50; i++) { const f = i / 50; i ? ctx.lineTo(X(f), Y(ps(f))) : ctx.moveTo(X(f), Y(ps(f))); } for (let i = 50; i >= 0; i--) { const f = i / 50; ctx.lineTo(X(f), Y(pd(1 - f) )); } ctx.closePath(); ctx.stroke(); ctx.lineWidth = 1;
    ctx.strokeStyle = "#dc2626"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x0, Y(-7.5)); ctx.lineTo(x0 + gw, Y(-7.5)); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, "separation limit (−7.5 m)", x0 + 4, Y(-7.5) + 12, { size: 10, color: "#dc2626" }); D.text(ctx, "indicator diagram (pressure head vs stroke)", x0, 14, { size: 11 }); if (q.sep) D.text(ctx, "⚠ suction pressure below separation limit", x0 + gw, 14, { align: "right", size: 12, bold: true, color: "#b91c1c" }); },
  canvasH: 240,
  readouts: S => [["Time to collect 10 L", S.res.t10.toFixed(1), "s"], ["Input power (energy meter)", (S.res.Pin).toFixed(1), "W"], ["Acceleration head, suction / delivery", S.res.has.toFixed(2) + " / " + S.res.had.toFixed(2), "m"]],
  record: { cols: ["N", "H<sub>d</sub>", "t₁₀ (s)", "P<sub>in</sub> (W)"], dp: [0, 0, 1, 1], row: S => [S.p.N, S.p.Hd, VLab.meas(S.res.t10, .1, .2), VLab.meas(S.res.Pin, .5, 1)] },
  checks: [{ label: "Coefficient of discharge", unit: "", answer: S => S.res.cd, tol: .01 }, { label: "Slip", unit: "%", answer: S => 100 * (1 - S.res.cd), tol: 1, abs: true }, { label: "Overall efficiency (total head = delivery + 3 m suction)", unit: "%", answer: S => 100 * S.res.eta, tol: .03 }],
  viva: [["What causes negative slip?", "At high speed with a long delivery pipe, momentum keeps the delivery valve open past the stroke end, so more than the swept volume is delivered."],
    ["Why fit air vessels?", "They smooth the flow, cutting the acceleration head, friction loss and the risk of separation; the pump can run faster."],
    ["What is separation in the suction pipe?", "If suction pressure falls near vapour pressure (≈ −7.5 m gauge for water), vapour cavities form and the flow breaks."],
    ["Where are reciprocating pumps preferred?", "High head, low flow duties: hydraulic presses, boiler feed (small plants), and metering."]]
});
