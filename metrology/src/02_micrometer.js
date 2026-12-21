VLab.lab({
  id: "micrometer", no: "2", title: "Outside Micrometer: Reading and Zero Error", unit: "Unit 1 · Linear measurement", std: true,
  blurb: "A magnified 0–25 mm micrometer. Read the sleeve (mm and half-mm) and the thimble (0.01 mm), correct the zero error, and measure three wires and pins.",
  aim: "To find the <b>least count</b> and <b>zero error</b> of an outside micrometer and use it to measure small diameters.",
  theory: `<div class="eq">Least count = pitch / thimble divisions = 0.5 mm / 50 = 0.01 mm</div>
  <div class="eq">Reading = sleeve reading (mm + 0.5 mm if the half-mark is visible) + thimble division on the datum line × 0.01 mm</div>
  <p>Zero error: with the anvils closed (using the ratchet), if the thimble zero is <b>below</b> the datum line the error is positive (+); above it, negative (−). Always turn the <b>ratchet</b> to apply the same light pressure.</p>`,
  procedure: ["Close the anvils with the ratchet and read the zero error.", "Measure each item with the ratchet. Read the sleeve and thimble.", "Correct for zero error. Take readings at three positions on each item."],
  hidden: r => ({ z: r.pick([-0.03, -0.02, -0.01, 0, 0.01, 0.02, 0.03, 0.04]), L: [r.int(150, 2400) / 100, r.int(150, 2400) / 100, r.int(150, 2400) / 100] }),
  params: [{ id: "obj", label: "Between the anvils", type: "select", options: [["0", "Nothing (anvils closed)"], ["1", "Wire 1"], ["2", "Pin 2"], ["3", "Pin 3"]], value: "0" }],
  compute(S) { const k = +S.p.obj, L = k ? S.h.L[k - 1] : 0; S.res = { L, read: Math.max(-0.2, L + S.h.z) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, R = S.res.read, px = 34, y = h * 0.5, edge = w * 0.6, X = mm => edge - (R - mm) * px;
    D.box(ctx, 10, y - 30, edge - 10, 60, "#e5e7eb", "#94a3b8"); ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(edge, y); ctx.stroke();
    for (let m = 0; m <= 25; m += 0.5) { const x = X(m); if (x < 12 || x > edge) continue; const whole = Math.abs(m - Math.round(m)) < 1e-9; ctx.beginPath(); if (whole) { ctx.moveTo(x, y); ctx.lineTo(x, y - (m % 5 === 0 ? 18 : 12)); } else { ctx.moveTo(x, y); ctx.lineTo(x, y + 12); } ctx.stroke(); if (whole && m % 5 === 0) D.text(ctx, String(m), x, y - 24, { align: "center", size: 11, bold: true }); }
    const tw = 70; D.box(ctx, edge, y - 70, tw, 140, "#cbd5e1", "#334155"); const frac = ((R % 0.5) + 0.5) % 0.5 / 0.01; // thimble divisions at datum
    for (let k = -6; k <= 6; k++) { const dv = Math.round(frac) + k, off = (frac - Math.round(frac)) - k, ty = y + off * 10; if (ty < y - 66 || ty > y + 66) continue; const lab = ((dv % 50) + 50) % 50; ctx.beginPath(); ctx.moveTo(edge, ty); ctx.lineTo(edge + (lab % 5 === 0 ? 18 : 10), ty); ctx.stroke(); if (lab % 5 === 0) D.text(ctx, String(lab), edge + 24, ty, { size: 11 }); }
    ctx.strokeStyle = "#dc2626"; ctx.beginPath(); ctx.moveTo(edge - 30, y); ctx.lineTo(edge + tw, y); ctx.stroke(); D.text(ctx, "datum line", edge - 90, y + 26, { size: 10, color: "#dc2626" });
    D.text(ctx, "sleeve: mm above the line, half-mm below", 10, h - 12, { size: 11, color: "#6b7280" });
  },
  canvasH: 220,
  readouts: S => [["Pitch", "0.5 mm"], ["Thimble divisions", "50"]],
  record: { cols: ["item", "reading (mm)"], dp: [null, 2], row: S => [+S.p.obj === 0 ? "zero" : "item " + S.p.obj, Math.round(S.res.read * 100) / 100] },
  checks: [{ label: "Zero error (signed)", unit: "mm", answer: S => S.h.z, tol: .003, abs: true }, { label: "Corrected diameter of the selected item", unit: "mm", answer: S => +S.p.obj === 0 ? NaN : S.res.L, tol: .003, abs: true, unavailable: "select an item" }],
  viva: [["Why is a micrometer more accurate than a vernier caliper?", "Its screw magnifies motion (0.5 mm per turn over 50 divisions), and the measuring line is in line with the scale (Abbe's principle)."],
    ["What is the purpose of the ratchet stop?", "It slips at a set torque so every reading uses the same measuring force."],
    ["How is a micrometer's zero error corrected?", "Subtract it from readings, or adjust the sleeve with a C-spanner."],
    ["What is backlash?", "Lost motion in the screw when reversing; avoid it by always approaching the reading in one direction."]]
});
