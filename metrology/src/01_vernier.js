VLab.lab({
  id: "vernier-caliper", no: "1", title: "Vernier Caliper: Reading, Least Count and Zero Error", unit: "Unit 1 · Linear measurement", std: true,
  blurb: "A magnified view of a 0.02 mm vernier caliper. Check the zero error with the jaws closed, then measure your set of components: outside, inside and depth.",
  aim: "To find the <b>least count</b> and <b>zero error</b> of a vernier caliper and use it to measure the dimensions of components.",
  theory: `<div class="eq">Least count = 1 main-scale division − 1 vernier division = 1 mm − 49/50 mm = 0.02 mm</div>
  <div class="eq">Reading = MSR + (coinciding vernier division × LC) &nbsp;&nbsp; Correct reading = observed reading − zero error</div>
  <p><b>MSR</b> is the main-scale reading just to the left of the vernier zero. Zero error is <b>positive</b> if the vernier zero is to the right of the main zero with the jaws closed, <b>negative</b> if to the left (read negative error as −(1 − reading of the vernier)).</p>`,
  procedure: ["Close the jaws and read the zero error.", "Place each component between the jaws (or use the inside jaws or depth rod).", "Read the MSR and find the vernier line that best coincides with a main-scale line.", "Correct for the zero error. Take three readings of each dimension."],
  hidden: r => ({ z: r.pick([-0.06, -0.04, -0.02, 0, 0.02, 0.04, 0.06, 0.08]), L: [r.int(1000, 6000) / 100 * 1, r.int(1500, 9000) / 100, r.int(500, 3000) / 100].map(v => Math.round(v / 0.02) * 0.02) }),
  params: [{ id: "obj", label: "What is between the jaws", type: "select", options: [["0", "Nothing (jaws closed)"], ["1", "Component 1: shaft diameter"], ["2", "Component 2: block length"], ["3", "Component 3: bore depth (depth rod)"]], value: "0" }],
  compute(S) { const k = +S.p.obj, L = k ? S.h.L[k - 1] : 0; S.res = { L, read: L + S.h.z }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, R = S.res.read, px = 14, cx = w / 2, mainY = h * 0.42, X = mm => cx + (mm - R) * px;
    D.box(ctx, 0, mainY - 46, w, 46, "#e5e7eb", "#94a3b8"); ctx.strokeStyle = "#111"; ctx.fillStyle = "#111";
    for (let mm = Math.floor(R - w / px / 2) - 1; mm <= R + w / px / 2 + 1; mm++) { if (mm < 0) continue; const x = X(mm); ctx.beginPath(); ctx.moveTo(x, mainY); ctx.lineTo(x, mainY - (mm % 10 === 0 ? 22 : mm % 5 === 0 ? 16 : 10)); ctx.stroke(); if (mm % 10 === 0) D.text(ctx, String(mm / 10), x, mainY - 32, { align: "center", size: 12, bold: true }); }
    D.box(ctx, X(R) - 10, mainY, 50 * 0.98 * px + 20, 40, "#fef3c7", "#a16207");
    for (let k = 0; k <= 50; k++) { const x = X(R + k * 0.98); ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(x, mainY); ctx.lineTo(x, mainY + (k % 5 === 0 ? 20 : 11)); ctx.stroke(); if (k % 5 === 0) D.text(ctx, String(k / 5), x, mainY + 30, { align: "center", size: 11 }); }
    D.text(ctx, "cm", 8, mainY - 36, { size: 10 }); D.text(ctx, "main scale (mm)", 8, mainY - 8, { size: 10, color: "#6b7280" }); D.text(ctx, "vernier (0.02 mm)", 8, mainY + 30, { size: 10, color: "#6b7280" });
    D.text(ctx, ["jaws closed", "shaft between outside jaws", "block between outside jaws", "depth rod in bore"][+S.p.obj], 10, h - 14, { size: 12, bold: true });
  },
  canvasH: 220,
  readouts: S => [["Main scale division", "1 mm"], ["Vernier divisions", "50 over 49 mm"]],
  record: { cols: ["item", "MSR (mm)", "VSD", "reading (mm)"], dp: [null, 0, 0, 2], row: S => { const R = S.res.read, msr = Math.floor(R + 1e-9), vsd = Math.round((R - msr) / 0.02) % 50; return [+S.p.obj === 0 ? "zero" : "component " + S.p.obj, msr, vsd, msr + vsd * 0.02]; } },
  checks: [{ label: "Zero error (signed)", unit: "mm", answer: S => S.h.z, tol: .005, abs: true }, { label: "Corrected dimension of the selected component", unit: "mm", answer: S => +S.p.obj === 0 ? NaN : S.res.L, tol: .005, abs: true, unavailable: "select a component" }],
  checkNote: "The observation table shows what you would write down; the check wants the value corrected for zero error.",
  viva: [["What is the least count of a vernier with 20 divisions on 19 mm?", "1 − 19/20 = 0.05 mm."],
    ["How do you identify the coinciding division?", "Look for the vernier line that lines up exactly with any main-scale line; the lines either side are offset in opposite directions."],
    ["Why must a caliper be held square to the work?", "Tilting it measures a longer chord, giving a reading that is too large (cosine error)."],
    ["What is parallax error?", "Error from reading the scales at an angle instead of straight on."]]
});
