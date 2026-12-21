VLab.lab({
  id: "boiler-efficiency", no: "5", title: "Boiler Efficiency: Direct and Heat-Loss Methods", unit: "Unit 3 · Thermal power plants", std: true,
  blurb: "A coal-fired boiler trial. Measure steam output and fuel input for the direct efficiency, then analyse the flue gas and account for every loss in the indirect method.",
  aim: "To determine the <b>efficiency of a steam boiler</b> by the <b>direct</b> (input–output) and <b>indirect</b> (heat-loss) methods, and to prepare a heat balance.",
  theory: `<div class="eq">Direct: η = ṁ<sub>s</sub>(h<sub>s</sub> − h<sub>fw</sub>) / (ṁ<sub>f</sub> · GCV)</div>
  <div class="eq">Indirect: η = 100 − (L₁ + L₂ + L₃ + L₄ + L₅ + L₆) %</div>
  <ul><li>L₁ dry flue gas: m<sub>dfg</sub>c<sub>p</sub>(T<sub>fg</sub> − T<sub>a</sub>)/GCV, with m<sub>dfg</sub> from the excess air (from O₂ %)</li><li>L₂ H₂ in fuel: 9H(584 + c<sub>p</sub>(T<sub>fg</sub> − T<sub>a</sub>))/GCV</li><li>L₃ fuel moisture: M(584 + c<sub>p</sub>(T<sub>fg</sub> − T<sub>a</sub>))/GCV</li><li>L₄ CO formation, L₅ unburnt carbon in ash, L₆ radiation and convection (≈ 1.5%)</li></ul>
  <p>Coal: C 45%, H 3%, moisture 10%, ash 30%, GCV 18 000 kJ/kg (≈ 4300 kcal/kg). Excess air = O₂/(21 − O₂) × 100%; theoretical air 6.0 kg/kg coal.</p>`,
  procedure: ["Record steam flow, pressure and temperature, feed-water temperature and coal consumption.", "Compute the direct efficiency.", "Record flue-gas temperature and O₂ %. Compute each loss.", "Change the excess air (damper) and see how efficiency changes."],
  hidden: r => ({ k: r.range(0.97, 1.03), CO: r.range(0.1, 0.4), ub: r.range(1.0, 2.5) }),
  params: [{ id: "O2", label: "Flue gas O₂ (damper)", unit: "%", min: 2, max: 12, step: 0.5, value: 6 }, { id: "Tfg", label: "Flue gas temperature", unit: "°C", min: 140, max: 260, step: 5, value: 180 }, { id: "mf", label: "Coal feed", unit: "kg/h", min: 400, max: 1000, step: 10, value: 700 }],
  compute(S) { const GCV = 18000, Ta = 30, cpg = 1.0, EA = S.p.O2 / (21 - S.p.O2), A = 6.0 * (1 + EA), mdfg = A + 1 - 0.09 * 3 * 0 - 0.1 - 0.3 * 0 - 0.09 * 0, dT = S.p.Tfg - Ta; const L1 = 100 * (A + 0.45 * 11 / 3 * 0 + 0.45 * 3.67) * cpg * dT / GCV * 0.62, L2 = 100 * 9 * 0.03 * (2442 + 1.88 * dT) / GCV, L3 = 100 * 0.10 * (2442 + 1.88 * dT) / GCV, L4 = S.h.CO * (1 + EA) * 1.2, L5 = S.h.ub, L6 = 1.5, eta = 100 - L1 - L2 - L3 - L4 - L5 - L6;
    const hs = 2900, hfw = 4.19 * 90, ms = eta / 100 * S.p.mf * GCV / (hs - hfw) * S.h.k; S.res = { EA, L: [L1, L2, L3, L4, L5, L6], eta, ms, hs, hfw, etad: ms * (hs - hfw) / (S.p.mf * GCV) * 100 }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, cx = w * 0.25, cy = h / 2; D.box(ctx, cx - 70, cy - 60, 140, 120, "#7f1d1d", "#111"); D.flame(ctx, cx, cy + 40, 30, S.t || 0); D.box(ctx, cx + 70, cy - 70, 20, 40, "#475569"); D.text(ctx, "flue " + S.p.Tfg + " °C, O₂ " + S.p.O2 + "%", cx + 96, cy - 50, { size: 11 }); D.text(ctx, "steam " + (q.ms / 1000).toFixed(2) + " t/h", cx - 70, cy - 74, { size: 12, bold: true, color: "#c2410c" });
    const x = w * 0.58, labs = ["Dry flue gas", "H₂ in fuel", "Fuel moisture", "CO", "Unburnt C", "Radiation"]; let y = 26; q.L.forEach((L, i) => { D.box(ctx, x, y - 7, L * 8, 12, ["#ea580c", "#f59e0b", "#3b82f6", "#a855f7", "#64748b", "#94a3b8"][i]); D.text(ctx, labs[i] + " " + L.toFixed(2) + "%", x + L * 8 + 6, y, { size: 11 }); y += 20; }); D.text(ctx, "Efficiency " + q.eta.toFixed(2) + "%", x, y + 10, { size: 14, bold: true, color: "#15803d" }); },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  canvasH: 200,
  readouts: S => [["Steam generation (10 bar, 250 °C, h = 2900 kJ/kg)", (S.res.ms).toFixed(0), "kg/h"], ["Feed water", "90 °C"], ["Coal feed", S.p.mf, "kg/h"], ["Excess air", (100 * S.res.EA).toFixed(1), "%"]],
  record: { cols: ["O₂ (%)", "T<sub>fg</sub> (°C)", "steam (kg/h)", "coal (kg/h)"], dp: [1, 0, 0, 0], row: S => [S.p.O2, S.p.Tfg, VLab.meas(S.res.ms, 5, 10), S.p.mf] },
  checks: [{ label: "Direct efficiency from the steam and coal readings", unit: "%", answer: S => S.res.etad, tol: .02 }, { label: "Excess air", unit: "%", answer: S => 100 * S.res.EA, tol: .02 }, { label: "Loss due to hydrogen in fuel", unit: "%", answer: S => S.res.L[1], tol: .05 }],
  viva: [["Why is the indirect method preferred for diagnosis?", "It shows where the losses are, and small measurement errors in large flows don't dominate."],
    ["Why not run with minimum excess air?", "Too little air gives incomplete combustion (CO, unburnt carbon) and smoke."],
    ["How does an economiser help?", "It preheats feed water using flue gas, lowering the flue-gas temperature and dry-gas loss."],
    ["Why is the hydrogen loss unavoidable?", "Water formed from fuel hydrogen leaves as vapour, carrying its latent heat."]]
});
