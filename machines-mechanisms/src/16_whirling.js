VLab.lab({
  id: "whirling-of-shafts", no: "16", title: "Whirling of Shafts: Critical Speed", unit: "Unit 6 · Vibrations", std: true,
  blurb: "Spin a thin steel shaft slowly up through its critical speed and watch it bow and whirl. Compare the measured critical speed with theory for different end conditions.",
  aim: "To observe the <b>whirling</b> of a rotating shaft and determine its <b>critical speed</b> for different diameters and end conditions, comparing with theory.",
  theory: `<p>A uniform shaft of length L, diameter d (E = 200 GPa, ρ = 7850 kg/m³) whirls violently when its rotational speed equals a natural frequency of lateral vibration:</p>
  <div class="eq">ω<sub>c</sub> = (λ/L)² √(EI/(ρA)), &nbsp; I = πd⁴/64, A = πd²/4</div>
  <p>λ = π (both ends supported, free to tilt), 3.927 (one end fixed, one supported), 4.730 (both ends fixed). Small unbalance e makes the whirl amplitude grow as y = e r²/(1 − r²) near r = ω/ω<sub>c</sub> = 1, limited by damping. Above the critical speed the shaft runs smoothly again.</p>
  <p><b>Choices:</b> the critical speed depends on √(E/ρ) of the shaft material: steel and aluminium are similar (E/ρ almost the same), brass is lower. Adding a disc at mid-span lowers the critical speed sharply; combine the shaft's own and the disc's critical speeds with Dunkerley's formula 1/ω<sub>c</sub>² = 1/ω<sub>s</sub>² + 1/ω<sub>d</sub>², where ω<sub>d</sub> = √(k/m) and k is the shaft's central stiffness (48EI/L³ for simple supports).</p>`,
  procedure: ["Fit the shaft and choose the end conditions.", "Raise the speed slowly from zero. Note the speed at which the amplitude peaks (use the stroboscope tachometer).", "Pass through the critical speed and observe that the shaft straightens again.", "Repeat for other diameters and end conditions. Compare with the formula."],
  hidden: r => ({ E: r.range(195e9, 210e9), e: r.range(0.05, 0.1) }),
  params: [{ id: "d", label: "Shaft diameter", unit: "mm", type: "seg", options: [["4", "4"], ["5", "5"], ["6", "6"]], value: "5" }, { id: "ends", label: "End conditions", type: "select", options: [["ss", "Both supported (free to tilt)"], ["fs", "Fixed – supported"], ["ff", "Both fixed"]], value: "ss" },
    { id: "N", label: "Motor speed", unit: "rpm", min: 0, max: 6000, step: 20, value: 1000 },
    { id: "mt", label: "Shaft material", type: "seg", options: [["st", "Steel"], ["al", "Aluminium"], ["br", "Brass"]], value: "st" },
    { id: "dk", label: "Central disc", type: "seg", options: [["0", "None"], ["0.2", "0.2 kg"], ["0.5", "0.5 kg"]], value: "0" }],
  speeds: [1], timeLabel: false,
  init(S) { S.L = 0.9; },
  MT: { st: [1, 7850], al: [0.35, 2700], br: [0.52, 8500] },
  wc(S, E) { const [ef, rho] = this.MT[S.p.mt || "st"], Ee = E * ef, d = +S.p.d / 1000, I = Math.PI * d ** 4 / 64, A = Math.PI * d * d / 4, lam = { ss: Math.PI, fs: 3.927, ff: 4.730 }[S.p.ends], w0 = (lam / S.L) ** 2 * Math.sqrt(Ee * I / (rho * A)), md = +(S.p.dk || 0); if (!md) return w0; const kc = { ss: 48, fs: 768 / 7, ff: 192 }[S.p.ends] * Ee * I / S.L ** 3, wd = Math.sqrt(kc / md); return 1 / Math.sqrt(1 / (w0 * w0) + 1 / (wd * wd)); },
  compute(S) { const wc = this.wc(S, S.h.E), w = 2 * Math.PI * S.p.N / 60, r = w / wc, z = 0.02, amp = S.h.e * r * r / Math.sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2); S.res = { wc, Nc: wc * 60 / (2 * Math.PI), Nth: this.wc(S, 200e9) * 60 / (2 * Math.PI), amp: Math.min(amp, 25), r }; },
  step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 40, x1 = w - 40, y = h / 2, A = S.res.amp * 3, ph = S.t * 9, mode = S.p.ends, shape = u => mode === "ss" ? Math.sin(Math.PI * u) : mode === "ff" ? (1 - Math.cos(2 * Math.PI * u)) / 2 : Math.sin(Math.PI * u) * (1 - 0.4 * (1 - u)) * u * 1.6;
    ctx.strokeStyle = "#475569"; ctx.lineWidth = +S.p.d; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, X = x0 + (x1 - x0) * u, Y = y + A * shape(u) * Math.sin(ph); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(37,99,235,.25)"; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, X = x0 + (x1 - x0) * u; ctx.lineTo(X, y - A * shape(u)); } for (let i = 60; i >= 0; i--) { const u = i / 60; ctx.lineTo(x0 + (x1 - x0) * u, y + A * shape(u)); } ctx.stroke();
    [[x0, mode !== "ss"], [x1, mode === "ff"]].forEach(([x, fx]) => { D.box(ctx, x - 12, y - 24, 24, 48, fx ? "#334155" : "#cbd5e1", "#111"); D.text(ctx, fx ? "fixed" : "supported", x, y + 36, { align: "center", size: 10 }); });
    D.text(ctx, "Stroboscope: " + S.p.N + " rpm", 12, 18, { size: 13, bold: true }); D.text(ctx, "whirl amplitude " + S.res.amp.toFixed(2) + " mm", w - 12, 18, { align: "right", size: 13, bold: true, color: S.res.amp > 2 ? "#b91c1c" : "#111" });
  },
  readouts: S => [["Speed", S.p.N, "rpm"], ["Whirl amplitude (dial gauge)", S.res.amp.toFixed(2), "mm"], ["Shaft length", "900", "mm"]],
  plots: [{ id: "a", title: "Whirl amplitude vs speed (your readings)", make: S => ({ xlabel: "N (rpm)", ylabel: "amplitude (mm)", series: [{ name: "readings", type: "scatter", pts: S.rows.filter(r => r[0] == S.p.d && r[1] === S.p.ends && r[4] === S.p.mt + (+S.p.dk ? " + disc " + S.p.dk + " kg" : "")).map(r => [r[2], r[3]]) }], vlines: [{ x: S.p.N, label: "now" }] }) }],
  record: { cols: ["d (mm)", "ends", "N (rpm)", "amplitude (mm)", "shaft"], dp: [0, null, 0, 2, null], row: S => [+S.p.d, S.p.ends, S.p.N, VLab.meas(S.res.amp, .02, .01), S.p.mt + (+S.p.dk ? " + disc " + S.p.dk + " kg" : "")] },
  checks: [{ label: "Measured critical speed", unit: "rpm", answer: S => S.res.Nc, tol: .03 }, { label: "Theoretical critical speed (E = 200 / 70 / 104 GPa for steel / Al / brass; Dunkerley if a disc is fitted)", unit: "rpm", answer: S => S.res.Nth, tol: .02 }],
  viva: [["Why does a shaft whirl at its critical speed?", "The rotating centrifugal force from unbalance excites the shaft's lateral natural frequency at resonance."],
    ["Why does the shaft straighten above the critical speed?", "The mass centre moves inside the bearing line (phase shift past 90°), so deflection reduces and approaches e."],
    ["How do end conditions affect the critical speed?", "Fixing the ends stiffens the shaft, raising the critical speed by (λ/π)²."],
    ["Name a machine that runs above its first critical speed.", "Large steam turbines and some centrifuges; they pass through it quickly during run-up."]]
});
