VLab.lab({
  id: "bomb-calorimeter", no: "6", title: "Calorific Value by Bomb Calorimeter", unit: "Unit 2 · First law of thermodynamics", std: true,
  blurb: "Burn benzoic acid to find the calorimeter's water equivalent, then burn coal or diesel. Read the temperature rise with cooling correction.",
  aim: "To determine the <b>higher calorific value</b> of a solid or liquid fuel with a <b>bomb calorimeter</b>, after calibrating the calorimeter's water equivalent with benzoic acid.",
  theory: `<p>A weighed fuel sample burns completely in oxygen inside a steel bomb immersed in 2.0 kg of water. The heat released raises the temperature of the water and of the calorimeter itself (its <b>water equivalent</b> W).</p>
  <div class="eq">m<sub>f</sub> · HCV + Q<sub>fuse</sub> = (m<sub>w</sub> + W) c<sub>w</sub> (ΔT + t<sub>c</sub>)</div>
  <div class="eq">Calibration with benzoic acid (HCV = 26 454 kJ/kg): W = [m<sub>b</sub>·26 454 + Q<sub>fuse</sub>]/(c<sub>w</sub>(ΔT + t<sub>c</sub>)) − m<sub>w</sub></div>
  <p>c<sub>w</sub> = 4.187 kJ/kg·K and the fuse-wire heat is Q<sub>fuse</sub> = 0.023 kJ. The cooling correction t<sub>c</sub> accounts for heat lost while the temperature is rising. A simple estimate is t<sub>c</sub> = (rate of fall after the peak) × (time from firing to peak) / 2.</p>
  <p><b>Choices:</b> less water in the vessel gives a larger temperature rise (easier to read) but makes the calorimeter's own water equivalent W a bigger share of the heat capacity, so W must be known accurately — calibrate with benzoic acid using the same water mass you will use for the fuel. With the standard jacket, heat leaks to the surroundings during the test and the rise must be corrected (Regnault–Pfaundler or the graphical extrapolation); a well-insulated jacket makes this correction much smaller.</p>`,
  procedure: ["Choose benzoic acid. Press Start: record T every 30 s for 5 min, fire at t = 5 min, and continue for 10 min after the peak.", "Find ΔT and the cooling correction, then compute W.", "Repeat with the fuel and compute its HCV.", "Use a fresh pellet for each test (Reset)."],
  hidden: r => ({ W: r.range(0.38, 0.52), cv: { coal: r.range(24000, 30000), diesel: r.range(44500, 46000) }, k: r.range(0.0008, 0.0014), T0: r.range(25.5, 27.5) }),
  params: [{ id: "f", label: "Sample", type: "seg", options: [["benz", "Benzoic acid"], ["coal", "Coal"], ["diesel", "Diesel (in capsule)"]], value: "benz", reset: true },
    { id: "m", label: "Sample mass", unit: "g", min: 0.5, max: 1.2, step: 0.01, value: 0.9, reset: true },
    { id: "mw", label: "Water in the calorimeter vessel", type: "seg", options: [["1.5", "1.5 kg"], ["2", "2.0 kg"], ["2.5", "2.5 kg"]], value: "2", reset: true },
    { id: "jk", label: "Calorimeter jacket", type: "seg", options: [["s", "Standard (needs cooling correction)"], ["l", "Well insulated"]], value: "s", reset: true }],
  speeds: [10, 30, 60], speed: 30,
  init(S) { S.mw = 2; },
  setup(S) { S.mw = +(S.p.mw || 2); },
  reset(S) { this.setup(S); S.t = 0; S.T = S.h.T0; S.Q = 0; S.hist = [[0, S.T]]; },
  compute(S) { this.setup(S); const cv = S.p.f === "benz" ? 26454 : S.h.cv[S.p.f]; S.res = { cv, Qtot: S.p.m / 1000 * cv + 0.023, C: (S.mw + S.h.W) * 4.187 }; if (S.T === undefined) this.reset(S); },
  step(S, dt) { const n = Math.max(1, Math.ceil(dt / 1)), hh = dt / n; for (let i = 0; i < n; i++) { const tf = 300, rel = S.t > tf ? S.res.Qtot * (1 - Math.exp(-(S.t - tf) / 45)) : 0, dQ = Math.max(0, rel - S.Q); S.Q += dQ; const Tenv = S.h.T0 + 0.3; S.T += dQ / S.res.C - S.h.k * (S.p.jk === "l" ? 0.3 : 1) * (S.T - Tenv) * hh + 0.00004 * hh; S.t += hh; } if (S.t - S.hist.at(-1)[0] >= 10) S.hist.push([S.t, S.T]); if (S.t > 1500) S.stop(); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.28, cy = h / 2 + 10, R = Math.min(90, h / 2 - 20);
    D.box(ctx, cx - R - 20, cy - R - 10, 2 * R + 40, 2 * R + 30, "#e2e8f0", "#475569", 2); D.box(ctx, cx - R, cy - R + 10, 2 * R, 2 * R, "rgba(59,130,246,.3)", "#475569");
    D.box(ctx, cx - 30, cy - 40, 60, 90, "#64748b", "#111", 2); if (S.t > 300 && S.t < 420) D.flame(ctx, cx, cy + 20, 12, S.t);
    ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + R - 20, cy - R - 30); ctx.lineTo(cx + R - 20, cy + R - 20); ctx.stroke(); ctx.lineWidth = 1; D.text(ctx, "Beckmann thermometer", cx + R - 16, cy - R - 36, { size: 10.5 });
    D.text(ctx, "stirrer", cx - R + 8, cy - R + 24, { size: 10.5 });
    const x = w * 0.62; D.text(ctx, "t = " + (S.t / 60).toFixed(2) + " min", x, 34, { size: 13 }); D.text(ctx, "T = " + S.T.toFixed(3) + " °C", x, 62, { size: 22, bold: true, color: "#c2410c" }); D.text(ctx, S.t < 300 ? "pre-firing period" : S.t < 300 + 240 ? "FIRED: temperature rising" : "after-period (cooling)", x, 90, { size: 12 });
  },
  readouts: S => [["Time", (S.t / 60).toFixed(2), "min"], ["Thermometer", S.T.toFixed(3), "°C"], ["Water in calorimeter", 2.0, "kg"], ["Sample", S.p.m + " g " + { benz: "benzoic acid", coal: "coal", diesel: "diesel" }[S.p.f]]],
  plots: [{ id: "t", title: "Temperature–time curve", make: S => ({ xlabel: "t (min)", ylabel: "T (°C)", series: [{ name: "thermometer", pts: S.hist.map(p => [p[0] / 60, p[1]]) }, { name: "readings", type: "scatter", pts: S.rows.map(r => [r[0], r[1]]) }], vlines: [{ x: 5, label: "fire" }] }) }],
  record: { cols: ["t (min)", "T (°C)", "run"], dp: [2, 3, null], button: "Record T", row: S => [+(S.t / 60).toFixed(2), VLab.meas(S.T, 0.002, 0.001), S.p.f + ", " + S.p.m + " g, " + S.mw + " kg water"] },
  checks: [{ label: "Water equivalent W of the calorimeter", unit: "kg", answer: S => S.h.W, tol: .05 }, { label: "HCV of the current fuel", unit: "kJ/kg", answer: S => S.res.cv, tol: .03 }],
  checkNote: "Calibrate W with benzoic acid first. Without the cooling correction you'll typically come out 1–2% low.",
  viva: [["Why does a bomb calorimeter give the higher calorific value?", "The products cool to near room temperature, so the water vapour formed condenses and releases its latent heat."],
    ["How is the lower calorific value found from the HCV?", "LCV = HCV − 9·H·h<sub>fg</sub> (H = hydrogen mass fraction), i.e. subtract the latent heat of the water formed."],
    ["Why is benzoic acid used for calibration?", "It is a stable, pure, non-hygroscopic solid with an accurately certified calorific value."],
    ["Why is the cooling correction needed?", "While the temperature rises, the calorimeter is already losing heat to its jacket, so the observed rise is slightly less than the true one."]]
});
