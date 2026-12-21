VLab.lab({
  id: "first-order-system", no: "1", title: "First-Order Systems: Time Constant from Step Response", unit: "Unit 1 · Time response",
  blurb: "Plunge a thermometer into hot water, charge an RC circuit, or fill a tank. All three are first-order systems: find the time constant from the 63.2% point and from a log plot.",
  aim: "To obtain the <b>step response</b> of first-order systems and determine their <b>time constant</b> and <b>steady-state gain</b>.",
  theory: `<div class="eq">τ dy/dt + y = K u &nbsp;⇒&nbsp; G(s) = K/(τs + 1); &nbsp; step response y(t) = K·A(1 − e<sup>−t/τ</sup>)</div>
  <p>At t = τ the output reaches 63.2% of its final change, at 4τ about 98%. A plot of ln(1 − y/y<sub>∞</sub>) against t is a straight line with slope −1/τ.</p>
  <ul><li>Thermometer: τ = mc/(hA)</li><li>RC circuit: τ = RC</li><li>Tank with outlet resistance: τ = A·R<sub>h</sub></li></ul>`,
  procedure: ["Select a system and apply the step.", "Record the output at regular intervals.", "Find τ from the 63.2% point and from the slope of the log plot.", "Change the parameter (R, C, tank area…) and verify how τ changes."],
  hidden: r => ({ k: r.range(0.9, 1.1) }),
  params: [{ id: "sys", label: "System", type: "seg", options: [["th", "Thermometer"], ["rc", "RC circuit"], ["tank", "Liquid tank"]], value: "rc", reset: true }, { id: "p1", label: "Parameter (R kΩ / bulb Ø mm / tank area m²)", min: 1, max: 10, step: 0.5, value: 4, reset: true }],
  speeds: [0.25, 1, 4], speed: 1,
  reset(S) { S.t = 0; S.hist = [[0, 0]]; },
  cfgS(S) { const p = S.p.p1, k = S.h.k; if (S.p.sys === "rc") return { tau: p * 1e3 * 470e-6 * k, A: 5, unit: "V", lbl: "capacitor voltage", K: 1 }; if (S.p.sys === "th") return { tau: 2.2 * p * k, A: 70, unit: "°C rise", lbl: "thermometer reading − 25 °C", K: 1 }; return { tau: 18 * p * k, A: 0.4, unit: "m", lbl: "level", K: 1 }; },
  compute(S) { if (!S.hist) this.reset(S); const c = this.cfgS(S); S.res = { ...c, y: c.K * c.A * (1 - Math.exp(-S.t / c.tau)) }; },
  step(S, dt) { S.t += dt; const c = this.cfgS(S); S.hist.push([S.t, c.A * (1 - Math.exp(-S.t / c.tau))]); if (S.hist.length > 1500) S.hist.shift(); if (S.t > 6 * c.tau) S.stop && S.stop(); },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, f = q.y / q.A, cx = w * 0.3, cy = h / 2;
    if (S.p.sys === "rc") { ctx.strokeStyle = "#111"; ctx.strokeRect(cx - 90, cy - 50, 180, 100); D.box(ctx, cx - 30, cy - 58, 60, 16, "#fde68a", "#111"); D.text(ctx, "R", cx, cy - 50, { align: "center", size: 11 }); D.box(ctx, cx + 80, cy - 20, 20, 40, `rgba(37,99,235,${0.2 + 0.8 * f})`, "#111"); D.text(ctx, "C", cx + 110, cy, { size: 11 }); D.text(ctx, "5 V step", cx - 130, cy, { size: 11 }); }
    else if (S.p.sys === "th") { D.box(ctx, cx - 70, cy - 30, 140, 90, "rgba(239,68,68,.25)", "#991b1b"); D.box(ctx, cx - 6, cy - 90, 12, 120, "#fff", "#111"); ctx.fillStyle = "#dc2626"; const L = 20 + 90 * f; ctx.fillRect(cx - 3, cy + 26 - L, 6, L); ctx.beginPath(); ctx.arc(cx, cy + 30, 9, 0, 7); ctx.fill(); D.text(ctx, "95 °C water", cx, cy + 74, { align: "center", size: 11 }); }
    else { D.box(ctx, cx - 60, cy - 70, 120, 140, "#f1f5f9", "#334155"); ctx.fillStyle = "rgba(37,99,235,.5)"; ctx.fillRect(cx - 58, cy + 68 - 136 * f * 0.9, 116, 136 * f * 0.9); D.arrow(ctx, cx - 100, cy - 80, cx - 40, cy - 80, "#2563eb", 3); D.text(ctx, "inflow step", cx - 100, cy - 92, { size: 11 }); }
    D.text(ctx, q.lbl + ": " + q.y.toFixed(3) + " " + q.unit, w * 0.58, 40, { size: 14, bold: true, color: "#c2410c" }); D.text(ctx, "t = " + S.t.toFixed(2) + " s", w * 0.58, 66, { size: 13 }); },
  canvasH: 220,
  readouts: S => [["Output", S.res.y.toFixed(3), S.res.unit], ["Time", S.t.toFixed(2), "s"], ["Final value", S.res.A, S.res.unit]],
  plots: [{ id: "y", title: "Step response", make: S => ({ xlabel: "t (s)", ylabel: S.res.unit, series: [{ name: "y", pts: S.hist }], hlines: [{ y: 0.632 * S.res.A, label: "63.2%" }] }) }],
  record: { cols: ["system", "t (s)", "y"], dp: [null, 2, 3], row: S => [S.p.sys, S.t, VLab.meas(S.res.y, S.res.A * 0.002, S.res.A * 0.002)] },
  checks: [{ label: "Time constant τ", unit: "s", answer: S => S.res.tau, tol: .04 }, { label: "Time to reach 98% of the final value", unit: "s", answer: S => -Math.log(0.02) * S.res.tau, tol: .04 }],
  checkNote: "RC circuit: C = 470 µF. Thermometer τ grows with bulb diameter; tank τ grows with area.",
  viva: [["Why does a first-order system never overshoot?", "Its single real pole gives a monotonic exponential response."],
    ["What is the bandwidth of a first-order system?", "1/τ rad/s: the frequency at which the gain falls by 3 dB."],
    ["How do you reduce a thermometer's time constant?", "Smaller bulb (less mass per area) and better heat transfer (stirring the fluid)."],
    ["What is the steady-state error to a ramp input?", "τ times the ramp slope (for unity gain)."]]
});
