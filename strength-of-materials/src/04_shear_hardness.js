VLab.lab({
  id: "hardness-tests", no: "4", title: "Hardness Tests: Brinell, Rockwell and Vickers", unit: "Unit 1 · Material testing", std: true,
  blurb: "Press an indenter into steel, brass, aluminium and copper samples. Measure the impression under the microscope (or read the Rockwell dial) and compute the hardness number.",
  aim: "To determine the <b>hardness</b> of metals by the <b>Brinell</b>, <b>Rockwell</b> and <b>Vickers</b> methods, and to compare the scales.",
  theory: `<div class="eq">Brinell: BHN = 2P / [πD(D − √(D² − d²))] &nbsp; (P in kgf, D = 10 mm ball, d = impression diameter, mm)</div>
  <div class="eq">Vickers: HV = 1.8544 P/d², &nbsp; d = mean diagonal (mm), P in kgf</div>
  <div class="eq">Rockwell: HR = N − e/0.002 mm; &nbsp; HRB: 1/16″ ball, 100 kgf, N = 130; &nbsp; HRC: diamond cone, 150 kgf, N = 100</div>
  <p>HRB covers roughly 60–240 BHN and HRC roughly 230–700 BHN. Very soft metals (pure aluminium, copper) need other Rockwell scales.</p>
  <p>Brinell loads: 3000 kgf for steel, 500 kgf for soft non-ferrous metals (P/D² = 30 or 5). The impression must satisfy 0.25D &lt; d &lt; 0.6D for a valid test.</p>`,
  procedure: ["Prepare a flat, polished surface. Select the method and the load.", "Apply the load for 10–15 s, then remove it.", "Measure the impression with the microscope (Brinell, Vickers) or read the dial (Rockwell).", "Take three readings away from edges and earlier impressions, and average."],
  hidden: r => ({ H: { ms: r.range(130, 160), hs: r.range(560, 640), br: r.range(85, 110), al: r.range(25, 35), cu: r.range(40, 55) } }),
  params: [{ id: "mth", label: "Method", type: "seg", options: [["B", "Brinell"], ["V", "Vickers"], ["R", "Rockwell"]], value: "B", reset: true },
    { id: "s", label: "Sample", type: "select", options: [["ms", "Mild steel"], ["hs", "Hardened tool steel"], ["br", "Brass"], ["al", "Aluminium"], ["cu", "Copper"]], value: "ms", reset: true },
    { id: "P", label: "Brinell load", unit: "kgf", type: "seg", options: [["500", "500"], ["1000", "1000"], ["3000", "3000"]], value: "3000", reset: true }, { id: "sc", label: "Rockwell scale", type: "seg", options: [["B", "HRB"], ["C", "HRC"]], value: "B", reset: true }],
  speeds: [1], timeLabel: false,
  reset(S) { S.t = 0; },
  compute(S) { const HB = S.h.H[S.p.s], HV = HB * 1.05, D = 10, P = +S.p.P;
    // Brinell impression from BHN: solve 2P/(πD(D-√(D²-d²))) = HB
    const depth = P / (Math.PI * D * HB), d = 2 * Math.sqrt(Math.max(0, D * depth - depth * depth)), dv = Math.sqrt(1.8544 * 30 / HV);
    const hrb2 = HB >= 60 && HB <= 240 ? 126 - 6600 / HB : NaN, hrc2 = HB >= 230 && HB <= 700 ? 83.4 - 15420 / HB : NaN;
    const HR = S.p.sc === "B" ? hrb2 : hrc2, e = S.p.sc === "B" ? (130 - HR) * 0.002 : (100 - HR) * 0.002;
    S.res = { HB, HV, d, dv, HR, e, valid: d > 2.5 && d < 6, Dok: true }; },
  step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, cx = w * 0.3, cy = h * 0.55, R = Math.min(w * 0.24, h * 0.42);
    ctx.fillStyle = "#e5e7eb"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = "#111"; ctx.stroke(); D.text(ctx, S.p.mth === "R" ? "dial gauge" : "microscope (×20)", cx, cy - R - 10, { align: "center", size: 11 });
    if (S.p.mth === "B") { const sc = R * 1.6 / 8, r = q.d / 2 * sc; ctx.fillStyle = "#94a3b8"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); for (let i = -4; i <= 4; i++) { ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(cx + i * sc, cy + R * 0.7); ctx.lineTo(cx + i * sc, cy + R * 0.7 - (i % 2 ? 5 : 10)); ctx.stroke(); } D.text(ctx, "scale: 1 mm per division", cx, cy + R * 0.85, { align: "center", size: 10 }); }
    else if (S.p.mth === "V") { const sc = R * 1.6 / 0.8, a = q.dv / 2 * sc / Math.SQRT2 * Math.SQRT2; ctx.fillStyle = "#94a3b8"; ctx.beginPath(); ctx.moveTo(cx, cy - a); ctx.lineTo(cx + a, cy); ctx.lineTo(cx, cy + a); ctx.lineTo(cx - a, cy); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#111"; ctx.stroke(); for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(cx + i * sc * 0.1, cy + R * 0.7); ctx.lineTo(cx + i * sc * 0.1, cy + R * 0.7 - 6); ctx.stroke(); } D.text(ctx, "scale: 0.01 mm per division; load 30 kgf", cx, cy + R * 0.85, { align: "center", size: 10 }); }
    else { const v = isFinite(q.HR) ? q.HR : 0; for (let i = 0; i < 100; i += 10) { const a = -Math.PI / 2 + i / 100 * 2 * Math.PI; D.text(ctx, String(i), cx + R * 0.8 * Math.cos(a), cy + R * 0.8 * Math.sin(a), { align: "center", size: 10 }); } const a = -Math.PI / 2 + (v % 100) / 100 * 2 * Math.PI; D.link(ctx, cx, cy, cx + R * 0.7 * Math.cos(a), cy + R * 0.7 * Math.sin(a), "#b91c1c", 3); }
    const x = w * 0.62; if (S.p.mth === "B") { D.text(ctx, "Load " + S.p.P + " kgf, ball D = 10 mm", x, 30, { size: 12 }); D.text(ctx, "impression d ≈ " + q.d.toFixed(2) + " mm", x, 56, { size: 15, bold: true, color: "#c2410c" }); if (!q.valid) D.text(ctx, "⚠ d outside 2.5–6 mm: choose another load", x, 84, { size: 12, bold: true, color: "#b91c1c" }); }
    else if (S.p.mth === "V") { D.text(ctx, "Load 30 kgf, 136° pyramid", x, 30, { size: 12 }); D.text(ctx, "mean diagonal ≈ " + (q.dv * 1000).toFixed(1) + " µm", x, 56, { size: 15, bold: true, color: "#c2410c" }); }
    else { D.text(ctx, "Scale HR" + S.p.sc, x, 30, { size: 12 }); D.text(ctx, isFinite(q.HR) ? "dial reads " + q.HR.toFixed(1) : "out of range for this scale", x, 56, { size: 15, bold: true, color: isFinite(q.HR) ? "#c2410c" : "#b91c1c" }); }
  },
  readouts: S => S.p.mth === "B" ? [["Impression diameter", S.res.d.toFixed(3), "mm"], ["Valid?", S.res.valid ? "yes" : "no"]] : S.p.mth === "V" ? [["Mean diagonal", (S.res.dv * 1000).toFixed(1), "µm"]] : [["Dial", isFinite(S.res.HR) ? S.res.HR.toFixed(1) : "out of range"]],
  record: { cols: ["method", "sample", "reading"], dp: [null, null, 3], row: S => [S.p.mth + (S.p.mth === "B" ? " " + S.p.P : S.p.mth === "R" ? S.p.sc : ""), S.p.s, S.p.mth === "B" ? VLab.meas(S.res.d, .01, .01) : S.p.mth === "V" ? VLab.meas(S.res.dv * 1000, .3, .5) : (isFinite(S.res.HR) ? VLab.meas(S.res.HR, .3, .5) : "–")] },
  checks: [{ label: "Rockwell number (current scale)", unit: "", answer: S => isFinite(S.res.HR) ? S.res.HR : NaN, tol: 1, abs: true, unavailable: "out of range for this scale" }, { label: "Brinell hardness number", unit: "", answer: S => S.res.HB, tol: .03 }, { label: "Vickers hardness number", unit: "", answer: S => S.res.HV, tol: .03 }],
  viva: [["Why must the Brinell load suit the material (P/D² = 30 or 5)?", "To keep the impression within 0.25D–0.6D so the result is geometrically comparable."],
    ["Why is Vickers suitable for very hard materials?", "A diamond indenter doesn't deform, and the same pyramid geometry is used at all loads."],
    ["What is the advantage of the Rockwell test?", "It reads directly from a dial (depth-based), so it is fast; useful for production checking."],
    ["How is hardness related to tensile strength?", "For steels, UTS (MPa) ≈ 3.45 × BHN."]]
});
