VLab.lab({
  id: "cooling-curves-cu-ni", no: "4", title: "Cooling Curves and the Cu–Ni Isomorphous Diagram", unit: "Unit 2 · Phase diagrams", std: true,
  blurb: "Melt copper–nickel alloys in a crucible and record the thermocouple as they cool. Find the liquidus and solidus from the arrests and build the phase diagram yourself.",
  aim: "To obtain <b>cooling curves</b> of pure metals and alloys, find the <b>liquidus</b> and <b>solidus</b> temperatures from them, and construct a binary <b>isomorphous phase diagram</b>.",
  theory: `<p>A pure metal solidifies at a constant temperature: the cooling curve shows a horizontal <b>arrest</b> while latent heat is released. A solid-solution alloy freezes over a range: the slope changes at the liquidus (start) and again at the solidus (end).</p>
  <p>Cu melts at 1085 °C, Ni at 1455 °C. In the two-phase L + α region the lever rule gives the fraction solid, and the compositions of liquid and solid follow the liquidus and solidus lines.</p>`,
  procedure: ["Choose an alloy and heat it to 1550 °C. Let it cool in the furnace.", "Record temperature every 20 s.", "Plot the cooling curve. Mark the liquidus and solidus breaks.", "Repeat for other compositions and plot T<sub>L</sub> and T<sub>S</sub> against % Ni."],
  hidden: r => ({ dT: r.range(-6, 6) }),
  params: [{ id: "x", label: "Alloy", type: "seg", options: [["0", "Cu"], ["20", "Cu–20Ni"], ["40", "Cu–40Ni"], ["60", "Cu–60Ni"], ["80", "Cu–80Ni"], ["100", "Ni"]], value: "40", reset: true }],
  speeds: [10, 30, 100], speed: 30,
  TL(x) { x /= 100; return 1085 + 370 * x + 90 * x * (1 - x) + 0; }, TS(x) { x /= 100; return 1085 + 370 * x - 110 * x * (1 - x); },
  reset(S) { S.t = 0; S.T = 1550; S.fs = 0; S.hist = [[0, 1550]]; },
  compute(S) { if (S.T === undefined) this.reset(S); const x = +S.p.x, TL = this.TL(x) + S.h.dT, TS = this.TS(x) + S.h.dT; S.res = { TL, TS }; },
  step(S, dt) { const n = Math.ceil(dt), hh = dt / n, x = +S.p.x, { TL, TS } = S.res, Ta = 25, k = 0.0011, Lh = 280; for (let i = 0; i < n; i++) { const q = k * (S.T - Ta) * hh; if (S.T > TL + 1e-6 || S.fs >= 1) { S.T -= q; } else { const pure = x === 0 || x === 100; if (pure) { S.fs = Math.min(1, S.fs + q / Lh); if (S.fs >= 1) S.T -= 0.01; } else { const f = Math.max(0, Math.min(1, (TL - S.T) / (TL - TS))), cpEff = 1 + Lh / (TL - TS); S.T -= q / cpEff; S.fs = f; if (S.T <= TS) { S.fs = 1; } } } S.t += hh; } if (Math.floor(S.t / 10) !== Math.floor((S.t - dt) / 10)) S.hist.push([S.t, S.T]); if (S.T < 700) S.stop && S.stop(); },
  draw(ctx, w, h, S) { const D = VLab.draw, cx = w * 0.25, cy = h * 0.55; D.box(ctx, cx - 70, cy - 70, 140, 130, "#7c2d12", "#111"); const col = S.fs < 1 ? `rgb(255,${Math.round(120 + 100 * (1 - S.fs))},40)` : "#b45309"; D.box(ctx, cx - 35, cy - 30, 70, 70, "#475569", "#111"); D.box(ctx, cx - 28, cy - 22, 56, 56, col);
    ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(cx, cy - 100); ctx.lineTo(cx, cy + 10); ctx.stroke(); D.text(ctx, "thermocouple", cx + 6, cy - 90, { size: 10.5 });
    const x = w * 0.55; D.text(ctx, S.T.toFixed(1) + " °C", x, 40, { size: 24, bold: true, color: "#c2410c" }); D.text(ctx, "t = " + S.t.toFixed(0) + " s", x, 70, { size: 13 }); D.text(ctx, "fraction solid ≈ " + (S.fs * 100).toFixed(0) + "%", x, 94, { size: 12 }); },
  canvasH: 220,
  readouts: S => [["Temperature", S.T.toFixed(1), "°C"], ["Time", S.t.toFixed(0), "s"]],
  plots: [{ id: "c", title: "Cooling curve", make: S => ({ xlabel: "t (s)", ylabel: "T (°C)", series: [{ name: "T", pts: S.hist }] }) }, { id: "d", title: "Your phase diagram (liquidus and solidus readings)", make: S => ({ xlabel: "% Ni", ylabel: "T (°C)", xlim: [0, 100], series: [{ name: "liquidus", type: "scatter", pts: S.rows.map(r => [r[0], r[1]]) }, { name: "solidus", type: "scatter", marker: "square", pts: S.rows.map(r => [r[0], r[2]]) }] }) }],
  record: { cols: ["% Ni", "T<sub>L</sub> (°C)", "T<sub>S</sub> (°C)"], dp: [0, 0, 0], button: "Record arrest temperatures", row: S => S.T < S.res.TS - 30 ? [+S.p.x, VLab.meas(S.res.TL, 1, 2), VLab.meas(S.res.TS, 1, 2)] : null, note: "Record after the sample has fully solidified; the values are read from the slope changes on your cooling curve." },
  checks: [{ label: "Liquidus temperature of the selected alloy", unit: "°C", answer: S => S.res.TL, tol: 4, abs: true }, { label: "Solidus temperature of the selected alloy", unit: "°C", answer: S => S.res.TS, tol: 4, abs: true }],
  viva: [["Why does a pure metal show a thermal arrest?", "Latent heat released during freezing balances the heat lost, so T stays constant until it is all solid."],
    ["Why do Cu and Ni form a complete solid solution?", "Both are FCC with similar atomic radii, electronegativity and valency (Hume-Rothery rules)."],
    ["What is coring?", "Composition gradients in dendrites because fast cooling prevents diffusion during freezing."],
    ["How is fraction solid found at a temperature in L + α?", "Lever rule on the tie line between the liquidus and solidus compositions."]]
});
