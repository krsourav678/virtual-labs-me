VLab.lab({
  id: "stefan-boltzmann", no: "25", title: "Stefan–Boltzmann Constant", unit: "Unit 8 · Radiation", std: true,
  blurb: "A blackened disc drops into a hot hemispherical enclosure. Its initial heating rate gives σ.",
  aim: "To determine the <b>Stefan–Boltzmann constant</b> from the initial rate of temperature rise of a small black disc exposed to a hot black enclosure.",
  theory: `<p>A copper hemisphere is kept at a uniform temperature T<sub>H</sub> by a hot water jacket and its inside is blackened. A small blackened copper disc (diameter 20 mm, mass shown on the balance) starts at room temperature T<sub>D</sub>. At t = 0 it is pushed into a hole at the base of the enclosure. With the enclosure around it, it gains heat almost entirely by radiation:</p>
  <div class="eq">m c<sub>p</sub> (dT/dt)<sub>t=0</sub> = σ A<sub>D</sub> (T<sub>H</sub>⁴ − T<sub>D</sub>⁴)</div>
  <div class="eq">σ = m c<sub>p</sub> (dT/dt)<sub>t=0</sub> / [A<sub>D</sub> (T<sub>H</sub>⁴ − T<sub>D</sub>⁴)] &nbsp;&nbsp; (temperatures in kelvin, c<sub>p</sub> = 383 J/kg·K)</div>
  <p class="note">Use the <b>initial</b> slope. As the disc warms, T<sub>D</sub>⁴ grows and the slope falls. Fit a line through the first 10–20 s of readings, or draw a tangent at t = 0.</p>`,
  procedure: ["Wait for the enclosure to be uniform: four thermocouples T1–T4 read the same.", "Note the disc mass and starting temperature.", "Press Start: the disc is inserted at t = 0. Record the disc temperature every 2–5 s for about 30 s.",
    "Plot T<sub>D</sub> against t, find the initial slope, then compute σ."],
  hidden: r => ({ m: r.range(4.6, 5.6) / 1000, TH: r.range(85, 95), eps: r.range(0.96, 0.99) }),
  params: [{ id: "note", type: "note", html: "The enclosure is pre-heated by boiling water. There are no controls: just measure carefully." }],
  speeds: [0.5, 1, 5], speed: 1,
  init(S) { S.Ad = Math.PI * 0.02 * 0.02 / 4; S.T0 = 28; },
  reset(S) { S.t = 0; S.Td = S.T0; S.hist = [[0, S.T0]]; },
  compute(S) { if (S.Td === undefined) this.reset(S); },
  step(S, dt) { const n = 10, hh = dt / n; for (let i = 0; i < n; i++) { const TH = VLab.K(S.h.TH), TD = VLab.K(S.Td); S.Td += hh * S.h.eps * 5.670e-8 * S.Ad * (TH ** 4 - TD ** 4) / (S.h.m * 383); S.t += hh; } if (S.t - S.hist.at(-1)[0] > 0.5) S.hist.push([S.t, S.Td]); if (S.t > 400) S.stop(); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * .35, by = h - 40, R = Math.min(w * .25, h - 70);
    ctx.fillStyle = "#93c5fd"; ctx.beginPath(); ctx.arc(cx, by, R + 18, Math.PI, 0); ctx.fill(); D.text(ctx, "hot water jacket", cx, by - R - 8, { align: "center", size: 11, color: "#1e3a8a" });
    ctx.fillStyle = "#1f2937"; ctx.beginPath(); ctx.arc(cx, by, R, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#e5e7eb"; ctx.fillRect(cx - R - 30, by, 2 * R + 60, 14);
    const inserted = S.t > 0;
    ctx.fillStyle = VLab.heatT(S.Td, 25, 95); ctx.fillRect(cx - 14, inserted ? by - 6 : by + 14, 28, 6);
    if (inserted) for (let i = 0; i < 9; i++) { const a = Math.PI + Math.PI * (i + .5) / 9; D.arrow(ctx, cx + R * .9 * Math.cos(a), by + R * .9 * Math.sin(a), cx + 26 * Math.cos(a), by - 8 + 26 * Math.sin(a), "rgba(251,146,60,.8)", 1.5, 6); }
    [0.2, 0.4, 0.6, 0.8].forEach((f, i) => { const a = Math.PI + Math.PI * f; D.tc(ctx, cx + R * Math.cos(a), by + R * Math.sin(a), "T" + (i + 1)); });
    const x = w * .7; D.text(ctx, "enclosure T_H", x, 34, { size: 12, color: "#6b7280" }); D.text(ctx, S.h.TH.toFixed(1) + " °C", x, 56, { size: 18, bold: true });
    D.text(ctx, "disc T_D", x, 86, { size: 12, color: "#6b7280" }); D.text(ctx, S.Td.toFixed(2) + " °C", x, 108, { size: 22, bold: true, color: "#c2410c" });
    D.text(ctx, "balance: m = " + (S.h.m * 1000).toFixed(2) + " g", x, 140, { size: 12 }); D.text(ctx, "disc Ø 20 mm, copper", x, 160, { size: 12, color: "#6b7280" });
  },
  readouts: S => [["t", S.t.toFixed(1), "s"], ["T1–T4 (enclosure)", S.h.TH.toFixed(1), "°C"], ["Disc T<sub>D</sub>", S.Td.toFixed(2), "°C"], ["Disc mass", (S.h.m * 1000).toFixed(2), "g"]],
  plots: [{ id: "t", title: "Disc temperature vs time", make(S) { const pts = S.rows.filter(r => r[0] <= 25).map(r => [r[0], r[1]]); const fit = pts.length > 1 ? VLab.linfit(pts.map(p => p[0]), pts.map(p => p[1])) : null; return { xlabel: "t (s)", ylabel: "T_D (°C)", series: [{ name: "disc", pts: S.hist }, { name: "readings", type: "scatter", pts: S.rows.map(r => [r[0], r[1]]) }, fit ? { name: "initial slope " + fit.m.toFixed(4) + " K/s", dash: true, color: "#c2410c", pts: [[0, fit.c], [Math.max(30, S.t * .3), fit.c + fit.m * Math.max(30, S.t * .3)]] } : null] }; } }],
  record: { cols: ["t (s)", "T<sub>D</sub> (°C)"], dp: [1, 2], button: "Record T_D", row: S => [+S.t.toFixed(1), VLab.meas(S.Td, .03, .01)] },
  checks: [{ label: "Initial slope (dT/dt) at t = 0", unit: "K/s", answer: S => S.h.eps * 5.67e-8 * S.Ad * (VLab.K(S.h.TH) ** 4 - VLab.K(S.T0) ** 4) / (S.h.m * 383), tol: .08 },
    { label: "Stefan–Boltzmann constant σ", unit: "W/m²K⁴", answer: () => 5.670e-8, tol: .08 }],
  viva: [["Why must the initial slope be used?", "Later the disc's own emission (T<sub>D</sub>⁴) reduces the net gain. At t = 0 that term is smallest and best known."],
    ["Why is the enclosure blackened?", "So it acts as a blackbody cavity, with ε ≈ 1 and negligible reflection."],
    ["Why might the experimental σ come out a little low?", "The disc's emissivity is slightly below 1, and the disc loses some heat to its mounting and the air."],
    ["Why is copper used for the disc?", "Its high k makes the disc isothermal (Bi ≪ 1), so a single thermocouple gives its temperature."]]
});
