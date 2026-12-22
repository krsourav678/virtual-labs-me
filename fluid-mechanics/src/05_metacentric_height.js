VLab.lab({
  id: "metacentric-height", no: "5", title: "Metacentric Height of a Floating Body", unit: "Unit 2 · Fluid statics", std: true,
  blurb: "Tilt a pontoon by sliding a jockey weight across it. Find GM experimentally and from BM = I/V, and see it capsize when G is too high.",
  aim: "To determine the <b>metacentric height</b> of a floating pontoon experimentally, compare it with theory, and study how raising the centre of gravity affects stability.",
  theory: `<p>A rectangular pontoon (200 mm wide, 350 mm long) floats in water. It carries a mast with an adjustable weight (raising it raises G) and a jockey weight w = 0.2 kg that slides across the deck. Moving the jockey a distance x tilts the pontoon by θ, read on a plumb-line scale.</p>
  <div class="eq">Experimental: GM = w x / (W tan θ), &nbsp; W = total weight</div>
  <div class="eq">Theoretical: GM = KB + BM − KG, &nbsp; KB = d/2, &nbsp; BM = I/V = b²/(12 d), &nbsp; d = W/(ρ g l b)</div>
  <p>The pontoon is stable while M is above G (GM &gt; 0). The pontoon's own mass and centre of gravity (without the mast weight) are on the data plate shown in the apparatus.</p>
  <p class="note">The data plate gives the pontoon's nominal KG. The real value differs slightly, so the experimental GM is the one to trust.</p>
  <p><b>Choices:</b> a wider pontoon raises BM = I/V = b²/(12d) sharply (I grows as b³ while V grows only as b), so it is much more stable; a heavier jockey gives larger, easier-to-read heel angles; sea water floats the pontoon slightly higher (smaller draught d), which lowers KB but raises BM.</p>`,
  procedure: ["Set the mast-weight height.", "Move the jockey in steps from −80 mm to +80 mm, recording the tilt θ each time.", "Plot x against tan θ. The slope gives W·GM/w.", "Repeat for 3–4 mast heights. Find the height at which GM becomes zero (the stability limit)."],
  hidden: r => ({ Wp: r.range(1.45, 1.55), KGp: r.range(68, 82) }),
  params: [{ id: "yw", label: "Mast weight height above keel", unit: "mm", min: 60, max: 400, step: 5, value: 120 },
    { id: "x", label: "Jockey position (from centreline)", unit: "mm", min: -80, max: 80, step: 5, value: 40 },
    { id: "bw", label: "Pontoon width b", type: "seg", options: [["150", "150 mm"], ["200", "200 mm"], ["250", "250 mm"]], value: "200" },
    { id: "wjg", label: "Jockey mass", type: "seg", options: [["100", "100 g"], ["200", "200 g"], ["300", "300 g"]], value: "200" },
    { id: "liq", label: "Tank water", type: "seg", options: [["f", "Fresh (1000)"], ["s", "Sea water (1025)"]], value: "f" }],
  init(S) { S.b = 0.2; S.l = 0.35; S.wm = 0.5; S.wj = 0.2; S.KGj = 0.11; },
  compute(S) {
    S.b = +S.p.bw / 1000; S.wj = +S.p.wjg / 1000; const rw = S.p.liq === "s" ? 1025 : 1000; const W = S.h.Wp + S.wm + S.wj, KG = (S.h.Wp * S.h.KGp / 1000 + S.wm * S.p.yw / 1000 + S.wj * S.KGj) / W, d = W / (rw * S.l * S.b), KB = d / 2, BM = S.b * S.b / (12 * d), GM = KB + BM - KG;
    const th = GM > 0 ? Math.atan(S.wj * S.p.x / 1000 / (W * GM)) : NaN;
    S.res = { W, KG, d, KB, BM, GM, th: Number.isFinite(th) ? th : NaN };
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.4, wl = h * 0.62, sc = Math.min(w * 0.55 / S.b, (h - 60) / 0.45), r = S.res, cap = !(r.GM > 0);
    ctx.fillStyle = "rgba(59,130,246,.3)"; ctx.fillRect(0, wl, w, h - wl);
    ctx.save(); ctx.translate(cx, wl); ctx.rotate(cap ? 1.2 : r.th);
    const bw = S.b * sc, hd = 0.1 * sc, dr = r.d * sc;
    D.box(ctx, -bw / 2, -hd + dr, bw, hd, "#e5e7eb", "#111", 2);
    ctx.fillStyle = "#475569"; ctx.fillRect(-2, -hd + dr - 0.38 * sc, 4, 0.38 * sc);
    D.box(ctx, -12, dr - S.p.yw / 1000 * sc - 6, 24, 12, "#a16207", "#111");
    D.box(ctx, S.p.x / 1000 * sc - 10, -hd + dr - 10, 20, 10, "#b91c1c", "#111");
    ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(0, -hd + dr - 0.36 * sc); ctx.restore();
    if (!cap) { const tip = [cx + Math.sin(r.th) * (0.36 * sc - 0.1 * sc + r.d * sc) * -1 + 0, 0]; }
    // plumb line + scale
    const sx = w - 110, sy = 30; D.text(ctx, "plumb-line scale", sx, sy, { size: 11, color: "#6b7280" }); ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.arc(sx + 40, sy + 20, 60, Math.PI * 0.3, Math.PI * 0.7); ctx.stroke();
    if (!cap) { const a = Math.PI / 2 - r.th; ctx.strokeStyle = "#b91c1c"; ctx.beginPath(); ctx.moveTo(sx + 40, sy + 20); ctx.lineTo(sx + 40 + 64 * Math.cos(a), sy + 20 + 64 * Math.sin(a)); ctx.stroke(); }
    D.text(ctx, cap ? "CAPSIZED" : "θ = " + (r.th * 180 / Math.PI).toFixed(2) + "°", sx, sy + 100, { size: 16, bold: true, color: cap ? "#b91c1c" : "#c2410c" });
    D.text(ctx, "data plate: pontoon 1.50 kg, KG 75 mm", 10, 16, { size: 11, color: "#374151" });
    if (cap) D.text(ctx, "G is above M: unstable. Lower the mast weight.", w / 2, 40, { align: "center", size: 14, bold: true, color: "#b91c1c" });
  },
  readouts: S => [["Mast weight height", S.p.yw, "mm"], ["Jockey x", S.p.x, "mm"], ["Tilt θ", Number.isFinite(S.res.th) ? (S.res.th * 180 / Math.PI).toFixed(2) + "°" : "capsized"], ["Draft d", (S.res.d * 1000).toFixed(1), "mm"], ["Total mass W", S.res.W.toFixed(3), "kg"]],
  plots: [{ id: "x", title: "Jockey position vs tan θ (your readings)", make(S) { const pts = S.rows.filter(r => r[0] === S.p.yw).map(r => [Math.tan(r[2] * Math.PI / 180), r[1]]); return { xlabel: "tan θ", ylabel: "x (mm)", series: [{ name: "mast " + S.p.yw + " mm", type: "scatter", pts }] }; } },
    { id: "g", title: "GM vs mast-weight height (theory with nominal KG)", make(S) { const ys = VLab.linspace(60, 400, 60), W = 1.5 + 0.7, d = W / (1000 * 0.07), pts = ys.map(y => [y, (d / 2 + 0.04 / (12 * d) - (1.5 * .075 + .5 * y / 1000 + .2 * .11) / W) * 1000]); return { xlabel: "mast weight height (mm)", ylabel: "GM (mm)", series: [{ name: "nominal theory", pts }], hlines: [{ y: 0, label: "neutral" }], vlines: [{ x: S.p.yw, label: "now" }] }; } }],
  record: { cols: ["mast y (mm)", "x (mm)", "θ (°)", "set-up"], dp: [0, 0, 2, null], row: S => Number.isFinite(S.res.th) ? [S.p.yw, S.p.x, VLab.meas(S.res.th * 180 / Math.PI, 0.05, 0.05), "b" + S.p.bw + " w" + S.p.wjg + (S.p.liq === "s" ? " sea" : "")] : null },
  checks: [{ label: "Experimental GM at the current mast height", unit: "mm", answer: S => S.res.GM * 1000, tol: .08 },
    { label: "BM = I/V", unit: "mm", answer: S => S.res.BM * 1000, tol: .02 },
    { label: "Theoretical GM using the data-plate KG", unit: "mm", answer: S => (S.res.KB + S.res.BM - (1.5 * .075 + .5 * S.p.yw / 1000 + S.wj * .11) / (1.5 + .5 + S.wj)) * 1000, tol: .04 }],
  checkNote: "Take W = 2.2 kg (pontoon 1.5 + mast weight 0.5 + jockey 0.2) and the jockey's KG = 110 mm for the theory.",
  viva: [["What is the metacentre?", "The point where the vertical through the new centre of buoyancy of a slightly tilted body cuts the original vertical centreline."],
    ["Why does a wider hull improve stability?", "BM = I/V and I ∝ b³l, so a wider hull raises M sharply."],
    ["Why can a ship be stable even though G is above B?", "Stability needs M above G, not B above G. As the ship tilts, B moves outward and creates a righting couple."],
    ["What is the effect of a large GM on passenger comfort?", "The ship is stiff, with a short, jerky roll period. Passenger ships keep GM modest for a gentle roll."]]
});
