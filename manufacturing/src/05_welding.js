VLab.lab({
  id: "arc-welding-heat-input", no: "5", title: "Arc Welding: Heat Input, Bead Geometry and Cooling Rate", unit: "Unit 3 · Joining", std: true,
  blurb: "Lay a weld bead with SMAW, GMAW or GTAW. Current, voltage and travel speed set the heat input, bead size, heat-affected zone and the cooling rate that decides whether the HAZ hardens.",
  aim: "To study the effect of <b>welding current, voltage and travel speed</b> on <b>heat input</b>, bead geometry, HAZ width and <b>cooling rate</b>, and to judge the need for <b>preheat</b>.",
  theory: `<div class="eq">Heat input H = η·V·I / v &nbsp; (kJ/mm), arc efficiency η: SMAW 0.8, GMAW 0.8, GTAW 0.6</div>
  <div class="eq">Thick-plate cooling rate at temperature T (Rosenthal): R = 2πk(T − T₀)²/H</div>
  <p>Higher heat input gives a larger bead and wider HAZ but slower cooling. Fast cooling through 800–500 °C can form brittle martensite in the HAZ of carbon steels; preheating (raising T₀) slows cooling. Steel: k = 0.028 W/mm·K, melting 1510 °C.</p>`,
  procedure: ["Choose the process and set current, voltage and travel speed.", "Compute the heat input. Note the bead width and HAZ width.", "Find the cooling rate at 550 °C. Compare with the critical rate for HAZ hardening (≈ 40 °C/s here).", "Find the preheat that brings the cooling rate below the limit."],
  params: [{ id: "pr", label: "Process", type: "seg", options: [["smaw", "SMAW"], ["gmaw", "GMAW"], ["gtaw", "GTAW"]], value: "smaw" }, { id: "I", label: "Current", unit: "A", min: 60, max: 350, step: 5, value: 150 }, { id: "V", label: "Arc voltage", unit: "V", min: 12, max: 35, step: 0.5, value: 24 }, { id: "v", label: "Travel speed", unit: "mm/s", min: 1, max: 12, step: 0.5, value: 4 }, { id: "T0", label: "Preheat temperature", unit: "°C", min: 20, max: 250, step: 5, value: 25 }],
  compute(S) { const eta = { smaw: 0.8, gmaw: 0.8, gtaw: 0.6 }[S.p.pr], H = eta * S.p.V * S.p.I / S.p.v, k = 0.028, R = 2 * Math.PI * k * (550 - S.p.T0) ** 2 / H, Am = H * 0.35 / (1.75 * 8 * 1.5) * 1.0, wb = Math.sqrt(Am * 3.2), haz = wb * 0.5 * Math.sqrt(1 + H / 1500);
    let T0n = S.p.T0; for (let t = 20; t <= 400; t++) { if (2 * Math.PI * k * (550 - t) ** 2 / H <= 40) { T0n = t; break; } } S.res = { H, R, wb, haz, T0n, hard: R > 40 }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, y = h * 0.5, sc = 8; D.box(ctx, 10, y, w - 20, h * 0.4, "#94a3b8", "#475569"); ctx.fillStyle = "rgba(251,146,60,.35)"; ctx.beginPath(); ctx.ellipse(w / 2, y, (q.wb / 2 + q.haz) * sc, (q.wb / 2.5 + q.haz) * sc, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = "#b45309"; ctx.beginPath(); ctx.ellipse(w / 2, y, q.wb / 2 * sc, q.wb / 2.5 * sc, 0, 0, Math.PI); ctx.fill(); ctx.beginPath(); ctx.ellipse(w / 2, y, q.wb / 2 * sc, q.wb / 6 * sc, 0, Math.PI, 2 * Math.PI); ctx.fill();
    D.text(ctx, "bead " + q.wb.toFixed(1) + " mm", w / 2, y - q.wb / 6 * sc - 10, { align: "center", size: 11, bold: true }); D.text(ctx, "HAZ " + q.haz.toFixed(1) + " mm each side", w / 2 + (q.wb / 2 + q.haz) * sc + 8, y + 14, { size: 11, color: "#9a3412" });
    D.text(ctx, "Heat input " + q.H.toFixed(0) + " J/mm", 12, 22, { size: 15, bold: true, color: "#c2410c" }); D.text(ctx, "Cooling rate at 550 °C: " + q.R.toFixed(1) + " °C/s " + (q.hard ? "→ risk of hard HAZ" : "→ safe"), 12, 46, { size: 13, bold: true, color: q.hard ? "#b91c1c" : "#15803d" }); },
  canvasH: 220,
  readouts: S => [["Heat input", (S.res.H / 1000).toFixed(3), "kJ/mm"], ["Cooling rate at 550 °C", S.res.R.toFixed(1), "°C/s"], ["Bead width", S.res.wb.toFixed(1), "mm"]],
  record: { cols: ["process", "I (A)", "V (V)", "v (mm/s)", "T₀ (°C)", "H (J/mm)", "R (°C/s)"], dp: [null, 0, 1, 1, 0, 0, 1], row: S => [S.p.pr, S.p.I, S.p.V, S.p.v, S.p.T0, S.res.H, S.res.R] },
  checks: [{ label: "Heat input", unit: "J/mm", answer: S => S.res.H, tol: .01 }, { label: "Cooling rate at 550 °C", unit: "°C/s", answer: S => S.res.R, tol: .02 }, { label: "Minimum preheat to keep cooling ≤ 40 °C/s", unit: "°C", answer: S => S.res.T0n, tol: 5, abs: true }],
  viva: [["Why does preheating prevent HAZ cracking?", "It slows cooling, avoiding brittle martensite and letting hydrogen diffuse out."],
    ["Why is GTAW efficiency lower?", "More arc heat is lost to the tungsten electrode and surroundings."],
    ["What happens to toughness with very high heat input?", "Grain coarsening in the HAZ can reduce toughness."],
    ["What is the carbon equivalent used for?", "To judge a steel's weldability: CE = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15."]]
});
