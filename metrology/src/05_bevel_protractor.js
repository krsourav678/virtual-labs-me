VLab.lab({
  id: "bevel-protractor", no: "5", title: "Universal Bevel Protractor", unit: "Unit 2 · Angular measurement", std: true,
  blurb: "Read the main degree scale and the 5-minute vernier on a magnified bevel protractor, and measure the angles of three workpieces.",
  aim: "To measure angles of components with a <b>vernier bevel protractor</b> of least count 5′.",
  theory: `<div class="eq">Least count = 1 main division − 1 vernier division = 1° − 23°/12 ÷ 2 ... = 60′/12 = 5′</div>
  <p>The vernier has 12 divisions on each side of its zero, spanning 23°, so each vernier division is 23/12° = 1°55′, which is 5′ less than 2°. Read the whole degrees to the vernier zero, then the vernier line that coincides (reading in the same direction as the main scale) × 5′.</p>`,
  procedure: ["Set the blade against the workpiece face and the stock against the reference face.", "Read whole degrees on the main scale up to the vernier zero.", "Find the coinciding vernier line on the same side and add its value (×5′).", "Measure each angle three times."],
  hidden: r => ({ A: [r.int(20 * 12, 80 * 12) / 12, r.int(30 * 12, 85 * 12) / 12, r.int(10 * 12, 60 * 12) / 12] }),
  params: [{ id: "k", label: "Workpiece", type: "seg", options: [["0", "Wedge 1"], ["1", "V-block face"], ["2", "Dovetail"]], value: "0" }],
  compute(S) { const A = S.h.A[+S.p.k]; S.res = { A, deg: Math.floor(A + 1e-9), min: Math.round((A - Math.floor(A + 1e-9)) * 60) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, A = S.res.A, cx = w / 2, cy = h + 260, R = 330, sc = 0.028; // arc magnified: degrees spaced
    const ang = d => -Math.PI / 2 + (d - A) * sc * 4; ctx.strokeStyle = "#111";
    for (let d = Math.floor(A) - 14; d <= A + 14; d++) { const a = ang(d), x1 = cx + R * Math.cos(a), y1 = cy + R * Math.sin(a), L = d % 10 === 0 ? 24 : d % 5 === 0 ? 16 : 10; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(cx + (R + L) * Math.cos(a), cy + (R + L) * Math.sin(a)); ctx.stroke(); if (d % 10 === 0) D.text(ctx, String(d), cx + (R + 36) * Math.cos(a), cy + (R + 36) * Math.sin(a), { align: "center", size: 12, bold: true }); }
    ctx.fillStyle = "rgba(254,243,199,.8)"; ctx.beginPath(); ctx.arc(cx, cy, R - 1, ang(A - 25), ang(A + 25)); ctx.arc(cx, cy, R - 34, ang(A + 25), ang(A - 25), true); ctx.fill();
    for (let k = -12; k <= 12; k++) { const d = A + k * 23 / 12, a = ang(d), L = k % 3 === 0 ? 20 : 12; ctx.beginPath(); ctx.moveTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); ctx.lineTo(cx + (R - L) * Math.cos(a), cy + (R - L) * Math.sin(a)); ctx.stroke(); if (k % 3 === 0) D.text(ctx, String(Math.abs(k) * 5), cx + (R - 28) * Math.cos(a), cy + (R - 28) * Math.sin(a), { align: "center", size: 10.5 }); }
    D.text(ctx, "main scale (degrees)", 10, 16, { size: 11, color: "#6b7280" }); D.text(ctx, "vernier (minutes, 5′ per division)", 10, h - 12, { size: 11, color: "#6b7280" });
  },
  canvasH: 200,
  readouts: S => [["Least count", "5′"]],
  record: { cols: ["workpiece", "degrees", "vernier div", "angle"], dp: [null, 0, 0, null], row: S => [S.p.k, S.res.deg, S.res.min / 5, S.res.deg + "° " + S.res.min + "′"] },
  checks: [{ label: "Measured angle (decimal degrees)", unit: "°", answer: S => S.res.A, tol: .05, abs: true }],
  viva: [["How is the least count of 5′ obtained?", "12 vernier divisions span 23 main divisions; each vernier division is 1°55′, 5′ less than 2°."],
    ["Why are there vernier scales on both sides of the zero?", "To read angles measured clockwise or anticlockwise."],
    ["What is an acute-angle attachment for?", "Measuring angles below 90° that the stock and blade can't reach directly."],
    ["Which instrument measures angles more accurately?", "A sine bar with slip gauges, or an autocollimator for very small angles."]]
});
