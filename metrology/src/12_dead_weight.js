VLab.lab({
  id: "dead-weight-tester", no: "12", title: "Calibration of a Bourdon Pressure Gauge with a Dead-Weight Tester", unit: "Unit 6 · Transducers and calibration", std: true,
  blurb: "Load the piston with standard weights, spin it to remove friction, and compare the gauge's reading. Find the error, hysteresis and accuracy class of the gauge.",
  aim: "To calibrate a <b>Bourdon-tube pressure gauge</b> with a <b>dead-weight tester</b>, and to determine its <b>error</b>, <b>hysteresis</b> and accuracy.",
  theory: `<div class="eq">True pressure p = (m<sub>weights</sub> + m<sub>piston</sub>)g / A, &nbsp; piston area A = 1 cm² (so 1 kg ≈ 0.981 bar), piston + platform 0.5 kg</div>
  <div class="eq">Error = gauge reading − true pressure; % error of full scale = error/FS × 100</div>
  <div class="eq">Hysteresis = max difference between loading and unloading readings at the same pressure</div>
  <p>Spinning the piston avoids static friction between the piston and cylinder. Gauge range 0–20 bar.</p>
  <p><b>Corrections:</b> the weights are marked for standard gravity, so the generated pressure scales with the <b>local g</b> (0.2% lower at the equator than standard). If the gauge sits a height h above the piston base, the oil column reduces its pressure by ρgh (0.043 bar per 0.5 m of oil). The piston must be <b>spun</b>: a stationary piston sticks in its cylinder and friction adds or subtracts pressure depending on the direction of loading.</p>`,
  procedure: ["Prime the tester with oil and zero-check the gauge.", "Add weights step by step (increasing). Spin the piston and read the gauge.", "Remove the weights step by step (decreasing) and read again.", "Plot the error against true pressure for both directions. Find the maximum error and hysteresis."],
  hidden: r => ({ z: r.range(-0.15, 0.15), sp: r.range(-0.02, 0.025), hy: r.range(0.08, 0.2), nl: r.range(-0.15, 0.15) }),
  params: [{ id: "m", label: "Weights on platform", unit: "kg", min: 0, max: 19.5, step: 1.5, value: 3 }, { id: "g", label: "Laboratory location (local g)", type: "seg", options: [["9.80665", "Standard g"], ["9.7864", "Warangal"], ["9.7803", "Equator"]], value: "9.80665" }, { id: "spin", label: "Spin the piston while reading", type: "check", value: true }, { id: "hh", label: "Gauge height above the piston base", unit: "m", min: -0.5, max: 0.5, step: 0.05, value: 0 }],
  init(S) { S.last = 0; S.up = true; },
  compute(S) { if (S.p.m !== S.last) { S.up = S.p.m > S.last; S.last = S.p.m; } const gl = +S.p.g, pn = (S.p.m + 0.5) * 9.80665 / 1e-4 / 1e5, fr = S.p.spin ? 0 : (S.up ? -1 : 1) * 0.04, p = (S.p.m + 0.5) * gl / 1e-4 / 1e5 - 870 * gl * S.p.hh / 1e5 + fr, FS = 20, u = p / FS, g = S.h.z + p * (1 + S.h.sp) + S.h.nl * Math.sin(Math.PI * u) + (S.up ? -1 : 1) * S.h.hy / 2 * Math.sin(Math.PI * u); S.res = { p, pn, fr, g, err: g - p }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.68, cy = h * 0.52, R = Math.min(w * 0.25, h * 0.4); ctx.fillStyle = "#fff"; ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
    const ang = v => Math.PI * 0.75 + v / 20 * Math.PI * 1.5; for (let v = 0; v <= 20; v += 0.5) { const a = ang(v), L = v % 2 === 0 ? 12 : 6; ctx.beginPath(); ctx.moveTo(cx + R * 0.9 * Math.cos(a), cy + R * 0.9 * Math.sin(a)); ctx.lineTo(cx + (R * 0.9 - L) * Math.cos(a), cy + (R * 0.9 - L) * Math.sin(a)); ctx.stroke(); if (v % 2 === 0) D.text(ctx, String(v), cx + R * 0.68 * Math.cos(a), cy + R * 0.68 * Math.sin(a), { align: "center", size: 10.5 }); }
    const a = ang(S.res.g); D.link(ctx, cx, cy, cx + R * 0.8 * Math.cos(a), cy + R * 0.8 * Math.sin(a), "#b91c1c", 3); D.text(ctx, "bar", cx, cy + R * 0.45, { align: "center", size: 11 });
    const px = w * 0.22; D.box(ctx, px - 30, h - 60, 60, 50, "#94a3b8", "#334155"); D.box(ctx, px - 8, h - 100, 16, 40, "#475569"); for (let k = 0; k < S.p.m / 1.5; k++) D.box(ctx, px - 36, h - 112 - k * 9, 72, 8, k % 2 ? "#a16207" : "#ca8a04", "#111"); D.box(ctx, px - 40, h - 104, 80, 6, "#334155");
    D.text(ctx, (S.up ? "loading ↑" : "unloading ↓"), px, 18, { align: "center", size: 12, bold: true });
  },
  canvasH: 240,
  readouts: S => [["Weights", S.p.m, "kg"], ["Nominal pressure (standard g, no corrections)", S.res.pn.toFixed(3), "bar"], ["Piston area", "1.000 cm² (incl. 0.5 kg piston)"], ["Oil density", 870, "kg/m³"], ["Gauge reading", S.res.g.toFixed(2), "bar"], ["Direction", S.up ? "loading" : "unloading"]],
  plots: [{ id: "e", title: "Error vs true pressure (your readings)", make: S => ({ xlabel: "true pressure (bar)", ylabel: "error (bar)", series: [{ name: "loading", type: "scatter", pts: S.rows.filter(r => r[1] === "up").map(r => [r[2], r[3] - r[2]]) }, { name: "unloading", type: "scatter", marker: "square", pts: S.rows.filter(r => r[1] === "down").map(r => [r[2], r[3] - r[2]]) }], hlines: [{ y: 0 }] }) }],
  record: { cols: ["weights (kg)", "dir", "true p (bar)", "gauge (bar)", "set-up"], dp: [1, null, 3, 2, null], row: S => [S.p.m, S.up ? "up" : "down", S.res.p, Math.round(S.res.g * 20) / 20, "g=" + S.p.g + (S.p.spin ? "" : ", not spun") + (S.p.hh ? ", h=" + S.p.hh + " m" : "")] },
  checks: [{ label: "True pressure at the gauge (local g and head corrected)", unit: "bar", answer: S => S.res.p - S.res.fr, tol: .002, abs: true }, { label: "Error at the current pressure and direction", unit: "bar", answer: S => S.res.err, tol: .03, abs: true }, { label: "Maximum hysteresis (about mid-scale)", unit: "bar", answer: S => S.h.hy, tol: .04, abs: true }],
  checkNote: "Read the gauge to the nearest 0.05 bar. True pressure = (m + 0.5)·g_local/A − ρ_oil·g·h. Keep the piston spinning: a stationary piston sticks and its friction (≈ 0.04 bar) appears as extra hysteresis.",
  viva: [["Why is the dead-weight tester a primary standard?", "Pressure is derived directly from mass, gravity and area, all traceable quantities."],
    ["Why spin the piston?", "To replace static friction with much smaller viscous friction, so the weights are fully supported by the oil."],
    ["What causes hysteresis in a Bourdon gauge?", "Friction in the linkage and gears, and elastic hysteresis of the tube."],
    ["What is the accuracy class of a gauge?", "Its maximum permissible error as a percentage of full scale (e.g. class 1 = ±1% FS)."]]
});
