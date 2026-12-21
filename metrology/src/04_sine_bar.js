VLab.lab({
  id: "sine-bar", no: "4", title: "Angle Measurement with a Sine Bar", unit: "Unit 2 · Angular measurement", std: true,
  blurb: "Rest a tapered component on a 200 mm sine bar, adjust the slip-gauge height until the dial gauge reads the same at both ends, and calculate the taper angle.",
  aim: "To measure the <b>angle of a taper</b> using a <b>sine bar</b>, slip gauges and a dial gauge.",
  theory: `<div class="eq">sin θ = h/L, &nbsp; L = centre distance of the rollers = 200 mm</div>
  <p>The component sits on the sine bar. The dial gauge is traversed over a length ℓ = 100 mm along the top surface. If the readings at the two ends differ by δ, the top is not horizontal; the error in angle is δ/ℓ radians. Adjust h until δ = 0. Sine bars become inaccurate above about 45°, because a small error in h causes a large error in θ.</p>`,
  procedure: ["Set the sine bar on the surface plate with slip gauges under one roller.", "Place the component and run the dial gauge along its top over 100 mm.", "Change the slip height until the dial reading is the same at both ends.", "Compute θ = sin⁻¹(h/200)."],
  hidden: r => ({ th: r.range(8, 38) }),
  params: [{ id: "h", label: "Slip gauge height h", unit: "mm", min: 0, max: 130, step: 0.005, value: 50 }],
  compute(S) { const th = S.h.th * Math.PI / 180, a = Math.asin(Math.min(1, S.p.h / 200)), tilt = a - th; S.res = { a, d: Math.tan(tilt) * 100 * 1000, hreq: 200 * Math.sin(th) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, x0 = 40, y0 = h - 30, L = Math.min(w * 0.6, 340), a = q.a, rx = x0 + L * Math.cos(a), ry = y0 - L * Math.sin(a) - 16;
    ctx.fillStyle = "#57534e"; ctx.fillRect(0, y0 + 10, w, 20); D.box(ctx, rx - 18, ry + 16, 36, y0 + 10 - ry - 16, "#e2e8f0", "#475569"); D.text(ctx, "h", rx + 24, (ry + y0) / 2, { size: 12, bold: true });
    ctx.save(); ctx.translate(x0, y0 - 6); ctx.rotate(-a); D.box(ctx, -10, -16, L + 20, 16, "#94a3b8", "#334155"); ctx.fillStyle = "#334155"; ctx.beginPath(); ctx.arc(0, 4, 8, 0, 7); ctx.arc(L, 4, 8, 0, 7); ctx.fill();
    const th = S.h.th * Math.PI / 180; ctx.fillStyle = "#fcd34d"; ctx.strokeStyle = "#92400e"; ctx.beginPath(); ctx.moveTo(L * 0.15, -16); ctx.lineTo(L * 0.85, -16); ctx.lineTo(L * 0.85, -16 - 30); ctx.lineTo(L * 0.15, -16 - 30 - L * 0.7 * Math.tan(th)); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    D.text(ctx, "Dial-gauge difference over 100 mm: " + q.d.toFixed(1) + " µm", w - 10, 22, { align: "right", size: 14, bold: true, color: Math.abs(q.d) < 2 ? "#15803d" : "#c2410c" }); D.text(ctx, Math.abs(q.d) < 2 ? "level: top surface parallel to the plate" : q.d > 0 ? "far end high: reduce h" : "far end low: increase h", w - 10, 44, { align: "right", size: 12 });
  },
  canvasH: 260,
  readouts: S => [["Slip height h", S.p.h.toFixed(3), "mm"], ["Dial difference δ", S.res.d.toFixed(1), "µm"]],
  record: { cols: ["h (mm)", "δ over 100 mm (µm)"], dp: [3, 1], row: S => [S.p.h, VLab.meas(S.res.d, .5, .5)] },
  checks: [{ label: "Taper angle", unit: "°", answer: S => S.h.th, tol: .02, abs: true }, { label: "Slip height that levels the component", unit: "mm", answer: S => S.res.hreq, tol: .01, abs: true }],
  viva: [["Why are sine bars unsuitable above 45°?", "dθ = dh/(L cos θ): as cos θ falls, height errors produce large angle errors."],
    ["What is a sine centre?", "A sine bar with centres to hold conical work between them."],
    ["What sizes are standard sine bars?", "100, 200 and 300 mm between roller centres."],
    ["How can the angle be found without levelling exactly?", "Add the correction δ/ℓ radians to sin⁻¹(h/L)."]]
});
