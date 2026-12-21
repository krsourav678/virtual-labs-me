VLab.lab({
  id: "jominy-end-quench", no: "5", title: "Jominy End-Quench Test for Hardenability", unit: "Unit 3 · Heat treatment", std: true,
  blurb: "Austenitise a 25 mm bar, quench one end with a water jet, then measure Rockwell C hardness along it. Compare plain-carbon and alloy steels.",
  aim: "To determine the <b>hardenability</b> of steels by the <b>Jominy end-quench test</b> and compare plain-carbon and alloy steels.",
  theory: `<p>A standard bar (Ø25 × 100 mm) is heated into the austenite range and one end is quenched by a water jet. The cooling rate falls with distance from the quenched end, so the bar contains martensite near the end and softer products further away. Hardness (HRC) is measured on a ground flat at 1.5 mm intervals.</p>
  <p>Maximum hardness depends mainly on <b>carbon content</b>; how far the hardness extends (<b>hardenability</b>) depends mainly on <b>alloying elements</b> (Cr, Mo, Ni, Mn), which delay the pearlite and bainite reactions. J-distance: distance where hardness falls to a given value, e.g. 50 HRC.</p>`,
  procedure: ["Choose a steel. Austenitise and quench the end.", "Move the indenter along the bar and record HRC every 1.5 mm up to 50 mm.", "Plot the Jominy curve.", "Find the distance at which the hardness drops to 50 HRC, and compare the steels."],
  hidden: r => ({ k: r.range(0.92, 1.08) }),
  params: [{ id: "st", label: "Steel", type: "select", options: [["1040", "AISI 1040 (plain, 0.40% C)"], ["1080", "AISI 1080 (plain, 0.80% C)"], ["4140", "AISI 4140 (Cr–Mo, 0.40% C)"], ["4340", "AISI 4340 (Ni–Cr–Mo, 0.40% C)"], ["8640", "AISI 8640 (Ni–Cr–Mo, 0.40% C)"]], value: "4140" }, { id: "x", label: "Distance from quenched end", unit: "mm", min: 1.5, max: 50, step: 1.5, value: 1.5 }],
  P: { "1040": [56, 4, 1.4, 22], "1080": [65, 6, 1.6, 28], "4140": [56, 22, 2.2, 30], "4340": [56, 60, 3, 40], "8640": [56, 14, 2, 26] },
  hrc(S, x) { const [Hm, J, n, Hmin] = this.P[S.p.st], j = J * S.h.k; return Hmin + (Hm - Hmin) / (1 + Math.pow(x / j, n)); },
  compute(S) { const H = this.hrc(S, S.p.x); let J50 = NaN; for (let x = 0.5; x <= 80; x += 0.05) if (this.hrc(S, x) < 50) { J50 = x; break; } S.res = { H, J50 }; },
  draw(ctx, w, h, S) { const D = VLab.draw, x0 = 30, y = h * 0.45, L = w - 60, sc = L / 100; for (let i = 0; i < 100; i++) { const H = this.hrc(S, i + 0.5), t = (H - 20) / 45; ctx.fillStyle = `rgb(${Math.round(120 + 120 * t)},${Math.round(120 + 30 * t)},${Math.round(200 - 140 * t)})`; ctx.fillRect(x0 + i * sc, y - 25, sc + 1, 50); } ctx.strokeStyle = "#111"; ctx.strokeRect(x0, y - 25, L, 50);
    for (let k = 0; k < 6; k++) { ctx.strokeStyle = "#2563eb"; ctx.beginPath(); ctx.moveTo(x0 - 4, y + 25); ctx.lineTo(x0 - 18 - k * 3, y + 50); ctx.stroke(); } D.text(ctx, "water jet", x0, y + 64, { size: 10.5, color: "#2563eb" });
    const ix = x0 + S.p.x * sc; ctx.fillStyle = "#111"; ctx.beginPath(); ctx.moveTo(ix, y - 25); ctx.lineTo(ix - 7, y - 45); ctx.lineTo(ix + 7, y - 45); ctx.closePath(); ctx.fill(); D.text(ctx, "HRC " + S.res.H.toFixed(1), ix, y - 56, { align: "center", size: 14, bold: true, color: "#c2410c" });
    D.text(ctx, "colour: hardness (blue soft → orange hard)", 10, h - 10, { size: 10.5, color: "#6b7280" }); },
  canvasH: 200,
  readouts: S => [["Distance", S.p.x, "mm"], ["Hardness", S.res.H.toFixed(1), "HRC"]],
  plots: [{ id: "j", title: "Jominy curves (your readings)", make: S => ({ xlabel: "distance from quenched end (mm)", ylabel: "HRC", ylim: [15, 70], series: ["1040", "1080", "4140", "4340", "8640"].map(s => ({ name: s, type: "scatter", pts: S.rows.filter(r => r[0] === s).map(r => [r[1], r[2]]) })), hlines: [{ y: 50, label: "50 HRC" }] }) }],
  record: { cols: ["steel", "x (mm)", "HRC"], dp: [null, 1, 1], row: S => [S.p.st, S.p.x, VLab.meas(S.res.H, .3, .5)] },
  checks: [{ label: "J-distance to 50 HRC for the selected steel", unit: "mm", answer: S => S.res.J50, tol: .08, unavailable: "never reaches 50 HRC" }, { label: "Hardness at the quenched end (≈ max hardness)", unit: "HRC", answer: S => S.cfg.hrc(S, 1.5), tol: 1.5, abs: true }],
  viva: [["Why do all 0.40% C steels have about the same end hardness?", "Martensite hardness depends almost entirely on carbon content."],
    ["Why does 4340 harden much deeper than 1040?", "Ni, Cr and Mo slow the diffusion-controlled pearlite and bainite reactions, so martensite forms at lower cooling rates."],
    ["How is Jominy data used in design?", "Distances correspond to cooling rates at locations in real parts; designers pick a steel that reaches the needed hardness at the core."],
    ["Difference between hardness and hardenability?", "Hardness is resistance to indentation; hardenability is the ability to form martensite to a depth."]]
});
