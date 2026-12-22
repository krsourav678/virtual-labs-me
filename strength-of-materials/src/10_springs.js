VLab.lab({
  id: "spring-testing", no: "10", title: "Testing of Springs: Helical (Close-Coiled) and Leaf Springs", unit: "Unit 3 · Columns and springs", std: true,
  blurb: "Compress a helical spring and load a semi-elliptic leaf spring. Stiffness, modulus of rigidity (or E), maximum stress and strain energy from the load–deflection graph.",
  aim: "To determine the <b>stiffness</b> of a close-coiled helical spring and a semi-elliptic leaf spring, the <b>modulus of rigidity</b> (helical) or <b>Young's modulus</b> (leaf) of the spring material, and the maximum stress.",
  theory: `<p><b>Close-coiled helical</b> (wire d, mean coil diameter D = 2R, n active coils):</p>
  <div class="eq">δ = 64WR³n/(Gd⁴) = 8WD³n/(Gd⁴), &nbsp; τ<sub>max</sub> = K·16WR/(πd³), Wahl factor K = (4C − 1)/(4C − 4) + 0.615/C, C = D/d</div>
  <p><b>Semi-elliptic leaf spring</b> (span L, n leaves of width b and thickness t, loaded at the centre, all leaves full length):</p>
  <div class="eq">δ = 3WL³/(8Enbt³), &nbsp; σ<sub>max</sub> = 3WL/(2nbt²)</div>
  <div class="eq">Strain energy U = ½Wδ</div>
  <p><b>Choices:</b> helical-spring stiffness k = Gd⁴/(8D³n) is very sensitive to the wire diameter (d⁴) and coil diameter (D³): a 6 mm wire is twice as stiff as a 5 mm one, and halving the number of coils doubles k. The shear stress includes the Wahl factor K, which grows as the spring index C = D/d gets small. A leaf spring's stiffness is proportional to the number of leaves. Phosphor bronze (G ≈ 42 GPa) is used where corrosion resistance or electrical conductivity matters.</p>`,
  procedure: ["Measure the spring dimensions. Set the deflection scale to zero.", "Apply loads in steps and record the deflection. Unload and check it returns to zero.", "Plot load against deflection. Stiffness = slope.", "Compute G (or E), the maximum stress and the strain energy at the largest load."],
  hidden: r => ({ G: r.range(78e3, 84e3), E: r.range(198e3, 210e3) }),
  params: [{ id: "typ", label: "Spring", type: "seg", options: [["hel", "Helical (compression)"], ["leaf", "Semi-elliptic leaf"]], value: "hel" }, { id: "W", label: "Load W", unit: "N", min: 0, max: 1000, step: 25, value: 200 },
    { id: "wd", label: "Helical: wire diameter d", type: "seg", options: [["4", "4 mm"], ["5", "5 mm"], ["6", "6 mm"]], value: "5" },
    { id: "cD", label: "Helical: mean coil diameter D", type: "seg", options: [["30", "30 mm"], ["40", "40 mm"], ["50", "50 mm"]], value: "40" },
    { id: "nc", label: "Helical: active coils n", type: "seg", options: [["6", "6"], ["10", "10"], ["14", "14"]], value: "10" },
    { id: "nl", label: "Leaf: number of leaves", type: "seg", options: [["3", "3"], ["5", "5"], ["7", "7"]], value: "5" },
    { id: "mt", label: "Spring material", type: "seg", options: [["st", "Spring steel"], ["pb", "Phosphor bronze"]], value: "st" }],
  geo: { d: 5, D: 40, n: 10, L: 600, b: 50, t: 6, nl: 5 },
  compute(S) { this.geo = { d: +S.p.wd, D: +S.p.cD, n: +S.p.nc, L: 600, b: 50, t: 6, nl: +S.p.nl }; const g = this.geo, Gm = S.h.G * (S.p.mt === "pb" ? 0.52 : 1), Em = S.h.E * (S.p.mt === "pb" ? 0.55 : 1); let k, d, smax; if (S.p.typ === "hel") { k = Gm * g.d ** 4 / (8 * g.D ** 3 * g.n); const C = g.D / g.d, K = (4 * C - 1) / (4 * C - 4) + 0.615 / C; smax = K * 8 * S.p.W * g.D / (Math.PI * g.d ** 3); } else { k = 8 * Em * g.nl * g.b * g.t ** 3 / (3 * g.L ** 3); smax = 3 * S.p.W * g.L / (2 * g.nl * g.b * g.t ** 2); }
    d = S.p.W / k; S.res = { k, d, smax, U: 0.5 * S.p.W * d / 1000 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, cx = w * 0.3;
    if (S.p.typ === "hel") { const free = h * 0.6, len = free - q.d * 3, base = h - 30; D.box(ctx, cx - 50, base, 100, 12, "#334155"); D.spring(ctx, cx, base, cx, base - len, 10, 24, "#475569"); D.box(ctx, cx - 50, base - len - 12, 100, 12, "#64748b"); D.arrow(ctx, cx, base - len - 60, cx, base - len - 14, "#b91c1c", 3); D.text(ctx, S.p.W + " N", cx + 10, base - len - 46, { size: 12, bold: true, color: "#b91c1c" }); }
    else { const L = w * 0.5, y = h * 0.4 + q.d * 2, x0 = cx - L / 2, sag = 30; for (let i = 0; i < S.cfg.geo.nl; i++) { ctx.strokeStyle = "#475569"; ctx.lineWidth = 5; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const u = k / 40, X = x0 + L * u, Y = y + i * 6 - (sag - q.d * 2) * 4 * u * (1 - u); ctx.lineTo(X, Y); } ctx.stroke(); } ctx.lineWidth = 1; D.ground(ctx, x0, y + 34); D.ground(ctx, x0 + L, y + 34); D.arrow(ctx, cx, y - sag - 60, cx, y - sag + q.d * 2 - 6, "#b91c1c", 3); D.text(ctx, S.p.W + " N", cx + 10, y - sag - 46, { size: 12, bold: true, color: "#b91c1c" }); }
    D.text(ctx, "deflection scale: " + q.d.toFixed(2) + " mm", w * 0.62, 30, { size: 15, bold: true, color: "#c2410c" });
    const g = S.cfg.geo; D.text(ctx, S.p.typ === "hel" ? "d = " + g.d + " mm, D = " + g.D + " mm, n = " + g.n : "L = " + g.L + " mm, " + g.nl + " leaves " + g.b + " × " + g.t + " mm", w * 0.62, 56, { size: 12 });
  },
  readouts: S => [["Load", S.p.W, "N"], ["Deflection", S.res.d.toFixed(3), "mm"]],
  plots: [{ id: "k", title: "Load vs deflection (your readings)", make: S => ({ xlabel: "δ (mm)", ylabel: "W (N)", y0zero: true, series: [{ name: "readings", type: "scatter", pts: S.rows.filter(r => r[0] === S.p.typ && r[3] === (S.p.typ === "hel" ? "d" + S.p.wd + " D" + S.p.cD + " n" + S.p.nc + " " + S.p.mt : S.p.nl + " leaves " + S.p.mt)).map(r => [r[2], r[1]]) }] }) }],
  record: { cols: ["spring", "W (N)", "δ (mm)", "geometry"], dp: [null, 0, 2, null], row: S => [S.p.typ, S.p.W, VLab.meas(S.res.d, .05, .05), S.p.typ === "hel" ? "d" + S.p.wd + " D" + S.p.cD + " n" + S.p.nc + " " + S.p.mt : S.p.nl + " leaves " + S.p.mt] },
  checks: [{ label: "Stiffness", unit: "N/mm", answer: S => S.res.k, tol: .03 }, { label: "Modulus of rigidity G (helical) or E (leaf)", unit: "GPa", answer: S => (S.p.typ === "hel" ? S.h.G : S.h.E) * (S.p.mt === "pb" ? (S.p.typ === "hel" ? 0.52 : 0.55) : 1) / 1000, tol: .04 }, { label: "Maximum stress at the current load", unit: "MPa", answer: S => S.res.smax, tol: .03 }, { label: "Strain energy at the current load", unit: "J", answer: S => S.res.U, tol: .03 }],
  checkNote: "Helical stress uses the Wahl factor; leaf-spring stress assumes all leaves are full length.",
  viva: [["What stress acts in the wire of a close-coiled helical spring?", "Mainly torsional shear; the Wahl factor adds direct shear and curvature effects."],
    ["Why are leaf springs used in vehicle suspensions?", "They carry load, locate the axle, and the friction between leaves gives some damping."],
    ["What is the spring index?", "C = D/d. Too low makes coiling hard; too high makes the spring prone to buckling and tangling."],
    ["Why are graduated leaves used in practice?", "To make the stress more uniform along the span, approximating a beam of uniform strength."]]
});
