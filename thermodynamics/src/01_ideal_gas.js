VLab.lab({
  id: "ideal-gas-laws", no: "1", title: "Ideal-Gas Laws and the Gas Constant", unit: "Unit 1 · Properties of substances",
  blurb: "A sealed cylinder of unknown gas in a water bath. Verify Boyle's and Gay-Lussac's laws, find R and identify the gas from its molar mass.",
  aim: "To verify <b>Boyle's law</b> (pV = constant at fixed T) and <b>Gay-Lussac's law</b> (p ∝ T at fixed V), and to identify an unknown gas from its <b>specific gas constant</b>.",
  theory: `<p>A known mass m of an unknown gas is sealed in a cylinder with a movable piston. The cylinder sits in a temperature-controlled water bath, and a pressure transducer reads the absolute pressure.</p>
  <div class="eq">pV = mRT, &nbsp; R = R<sub>u</sub>/M, &nbsp; R<sub>u</sub> = 8.314 kJ/kmol·K</div>
  <div class="eq">Boyle: p ∝ 1/V at constant T &nbsp;&nbsp; Gay-Lussac: p ∝ T(K) at constant V</div>
  <p>A plot of p against 1/V is a straight line through the origin with slope mRT. A plot of p against T (°C) extrapolates to zero pressure at −273 °C: absolute zero.</p>
  <p class="note">Candidate gases: He (M = 4.0), N₂ (28.0), air (28.97), Ar (39.9), CO₂ (44.0). Real gases deviate slightly from pV = mRT; CO₂ shows it most.</p>
  <p><b>Real-gas behaviour:</b> with a normal charge the gas is nearly ideal (Z = pv/R̄T ≈ 1). Charge 10 or 40 times as much gas and the molecules' own volume (b) and attraction (a) start to show — the van der Waals equation (p + a/v²)(v − b) = R̄T fits, and pV/mT is no longer constant. CO₂ deviates the most. The charged mass is the base mass times the charge factor.</p>`,
  procedure: ["Boyle: fix the bath at 30 °C. Move the piston to 6 volumes, recording p and V.", "Gay-Lussac: fix V = 1.0 L. Set the bath from 5 to 95 °C, recording p and T.", "Plot p against 1/V and p against T. From the slope find R, and from R find M.", "Identify the gas."],
  hidden: r => ({ g: r.pick(["He", "N2", "Ar", "CO2"]), m: r.range(1.6, 2.4) }),
  params: [{ id: "V", label: "Cylinder volume", unit: "L", min: 0.5, max: 2.5, step: 0.05, value: 1.0 }, { id: "T", label: "Bath temperature", unit: "°C", min: 5, max: 95, step: 1, value: 30 },
    { id: "ch", label: "Gas charged into the cylinder", type: "seg", options: [["1", "Normal charge"], ["10", "×10 (high pressure)"], ["40", "×40 (very high pressure)"]], value: "1" }],
  G: { He: [4.003, 0.00346, 2.38e-5], N2: [28.01, 0.137, 3.87e-5], Ar: [39.95, 0.1355, 3.2e-5], CO2: [44.01, 0.364, 4.27e-5] },
  compute(S) { const [M, a, b] = this.G[S.h.g], mg = S.h.m * +S.p.ch, n = mg / M, vm = S.p.V / 1000 / n, T = S.p.T + 273.15; const P = (8.314 * T / (vm - b) - a / (vm * vm)) / 1000; S.res = { M, n, mg, P, R: 8.314 / M, Z: P * 1000 * vm / (8.314 * T) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.3, bot = h - 30, cw = 90, top = bot - 60 - S.p.V * 70;
    D.box(ctx, cx - cw / 2 - 30, 20, cw + 60, h - 40, `rgba(${Math.round(60 + 2 * S.p.T)},130,${Math.round(250 - 2 * S.p.T)},.25)`, "#475569"); D.text(ctx, "water bath " + S.p.T + " °C", cx - cw / 2 - 26, 32, { size: 11 });
    ctx.fillStyle = "rgba(250,204,21,.35)"; ctx.fillRect(cx - cw / 2, top, cw, bot - top); ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.strokeRect(cx - cw / 2, 40, cw, bot - 40); ctx.lineWidth = 1;
    D.box(ctx, cx - cw / 2, top - 14, cw, 14, "#475569"); ctx.fillStyle = "#475569"; ctx.fillRect(cx - 4, 10, 8, top - 24);
    for (let k = 0; k < 30; k++) { const x = cx - cw / 2 + 6 + ((k * 37 + S.t * (S.p.T + 273) * 0.4 * (k % 3 + 1)) % (cw - 12)), y = top + 6 + ((k * 53 + S.t * (S.p.T + 273) * 0.3) % Math.max(10, bot - top - 12)); ctx.fillStyle = "#b45309"; ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); }
    const x = w * 0.62; D.text(ctx, "Pressure transducer", x, 40, { size: 12, color: "#6b7280" }); D.text(ctx, S.res.P.toFixed(2) + " kPa (abs)", x, 66, { size: 20, bold: true, color: "#c2410c" }); D.text(ctx, "V = " + S.p.V.toFixed(2) + " L", x, 96, { size: 13 }); D.text(ctx, "gas mass m = " + S.h.m.toFixed(3) + " g", x, 118, { size: 13 });
  },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  readouts: S => [["Pressure (abs)", S.res.P.toFixed(2), "kPa"], ["Volume", S.p.V.toFixed(2), "L"], ["Bath T", S.p.T, "°C"], ["Gas mass", S.h.m.toFixed(3), "g"]],
  plots: [{ id: "b", title: "Boyle: p vs 1/V (readings at one temperature)", make(S) { const pts = S.rows.filter(r => r[1] === S.p.T).map(r => [1 / r[0], r[2]]); return { xlabel: "1/V (1/L)", ylabel: "p (kPa)", series: [{ name: "T = " + S.p.T + " °C", type: "scatter", pts }], y0zero: true }; } },
    { id: "g", title: "Gay-Lussac: p vs T (readings at one volume)", make(S) { const pts = S.rows.filter(r => r[0] === S.p.V).map(r => [r[1], r[2]]); const f = pts.length > 1 ? VLab.linfit(pts.map(p => p[0]), pts.map(p => p[1])) : null; return { xlabel: "T (°C)", ylabel: "p (kPa)", xlim: [-300, 100], y0zero: true, series: [{ name: "readings", type: "scatter", pts }, f ? { name: "extrapolated: p = 0 at " + (-f.c / f.m).toFixed(1) + " °C", dash: true, pts: [[-f.c / f.m, 0], [100, f.c + 100 * f.m]] } : null] }; } }],
  record: { cols: ["V (L)", "T (°C)", "p (kPa)", "charge ×"], dp: [2, 0, 2, 0], row: S => [S.p.V, S.p.T, VLab.meas(S.res.P, S.res.P * 0.002, 0.01), +S.p.ch] },
  checks: [{ label: "Specific gas constant R", unit: "kJ/kg·K", answer: S => S.res.R, tol: .03 }, { label: "Molar mass M", unit: "kg/kmol", answer: S => S.res.M, tol: .03 }, { label: "Absolute zero from your p–T line", unit: "°C", answer: () => -273.15, tol: 8, abs: true }, { label: "Compressibility factor Z = pv/(R̄T) at the current state", unit: "", answer: S => S.res.Z, tol: .005, abs: true }],
  viva: [["Why must temperature be in kelvin in the gas laws?", "p ∝ T only on an absolute scale. The kelvin zero is where an ideal gas's pressure would vanish."],
    ["When does a real gas behave ideally?", "At low pressure and high temperature relative to its critical point, when molecules are far apart and intermolecular forces are negligible."],
    ["Why does CO₂ deviate more than helium?", "It has stronger intermolecular attraction (a larger van der Waals a) and is closer to its critical point at room temperature."],
    ["What is the universal gas constant?", "R<sub>u</sub> = 8.314 kJ/kmol·K, the same for every ideal gas per mole."]]
});
