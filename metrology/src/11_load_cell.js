VLab.lab({
  id: "strain-gauge-load-cell", no: "11", title: "Strain-Gauge Load Cell and the Wheatstone Bridge", unit: "Unit 6 · Transducers and calibration", std: true,
  blurb: "A cantilever load cell with strain gauges in quarter, half and full bridge. Add weights, read the bridge output, and find the gauge factor and sensitivity; see how the full bridge cancels temperature drift.",
  aim: "To calibrate a <b>cantilever strain-gauge load cell</b>, compare <b>quarter, half and full Wheatstone bridge</b> configurations, and determine the <b>gauge factor</b>.",
  theory: `<p>Cantilever: steel, b = 25 mm, t = 4 mm, gauges at distance ℓ = 150 mm from the load point. Surface strain ε = 6Wℓ/(Ebt²), E = 200 GPa.</p>
  <div class="eq">Bridge output V<sub>o</sub> = (V<sub>ex</sub>/4)·GF·ε·N, &nbsp; N = 1 (quarter), 2 (half: one top, one bottom), 4 (full)</div>
  <p>Excitation V<sub>ex</sub> = 5 V. A temperature change ΔT adds an apparent strain to each gauge. In a half or full bridge, gauges in adjacent arms see the same change and it cancels.</p>`,
  procedure: ["Choose the bridge configuration and balance it at no load.", "Add weights in steps up to 5 kg. Record the output (mV).", "Plot output against load. Find the sensitivity (mV/kg) and GF.", "Switch on the heater (ΔT = 10 °C) at zero load and compare the drift of each bridge."],
  hidden: r => ({ GF: r.range(2.0, 2.15), at: r.range(8e-6, 14e-6) }),
  params: [{ id: "br", label: "Bridge", type: "seg", options: [["1", "Quarter"], ["2", "Half"], ["4", "Full"]], value: "1" }, { id: "m", label: "Load", unit: "kg", min: 0, max: 5, step: 0.5, value: 2 }, { id: "heat", label: "Heater on (ΔT = 10 °C)", type: "check", value: false }],
  compute(S) { const W = S.p.m * 9.81, eps = 6 * W * 150 / (200e3 * 25 * 16), N = +S.p.br, drift = S.p.heat ? (N === 1 ? S.h.at * 10 : 0.03 * S.h.at * 10) : 0, Vo = 5 / 4 * S.h.GF * (eps * N + drift) * 1000; S.res = { eps, Vo, sens: 5 / 4 * S.h.GF * 6 * 9.81 * 150 / (200e3 * 25 * 16) * N * 1000 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 30, y0 = h * 0.35, L = w * 0.5, def = S.p.m * 3; D.box(ctx, x0 - 20, y0 - 40, 20, 80, "#334155");
    ctx.strokeStyle = "#64748b"; ctx.lineWidth = 10; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30; ctx.lineTo(x0 + L * u, y0 + def * u * u * (3 - u) / 2); } ctx.stroke(); ctx.lineWidth = 1;
    D.box(ctx, x0 + 30, y0 - 10, 26, 5, "#f59e0b"); if (+S.p.br > 1) D.box(ctx, x0 + 30, y0 + 5, 26, 5, "#f59e0b"); if (+S.p.br === 4) { D.box(ctx, x0 + 62, y0 - 10, 26, 5, "#f59e0b"); D.box(ctx, x0 + 62, y0 + 5, 26, 5, "#f59e0b"); }
    ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(x0 + L, y0 + def); ctx.lineTo(x0 + L, y0 + def + 30); ctx.stroke(); D.box(ctx, x0 + L - 14, y0 + def + 30, 28, 10 + S.p.m * 6, "#334155");
    D.text(ctx, "Bridge output " + S.res.Vo.toFixed(3) + " mV", w * 0.62, 40, { size: 16, bold: true, color: "#c2410c" }); D.text(ctx, ["", "quarter bridge", "half bridge", "", "full bridge"][+S.p.br], w * 0.62, 66, { size: 12 }); if (S.p.heat) D.text(ctx, "heater on", w * 0.62, 88, { size: 12, color: "#b91c1c", bold: true });
  },
  canvasH: 220,
  readouts: S => [["Load", S.p.m, "kg"], ["Output", S.res.Vo.toFixed(3), "mV"], ["Surface strain (theory)", (S.res.eps * 1e6).toFixed(1), "µε"]],
  plots: [{ id: "c", title: "Output vs load (your readings)", make: S => ({ xlabel: "load (kg)", ylabel: "mV", series: ["1", "2", "4"].map(b => ({ name: { 1: "quarter", 2: "half", 4: "full" }[b], type: "scatter", pts: S.rows.filter(r => r[0] === b && r[3] === "off").map(r => [r[1], r[2]]) })) }) }],
  record: { cols: ["bridge", "load (kg)", "output (mV)", "heater"], dp: [null, 1, 3, null], row: S => [String(S.p.br), S.p.m, VLab.meas(S.res.Vo, .002, .002), S.p.heat ? "on" : "off"] },
  checks: [{ label: "Sensitivity of the selected bridge", unit: "mV/kg", answer: S => S.res.sens, tol: .03 }, { label: "Gauge factor", unit: "", answer: S => S.h.GF, tol: .02 }],
  viva: [["Why is a full bridge four times as sensitive as a quarter bridge?", "All four arms change: two in tension, two in compression, and their effects add."],
    ["How does a half bridge compensate for temperature?", "Both gauges see the same temperature change in adjacent arms, so the bridge stays balanced."],
    ["What is the gauge factor?", "(ΔR/R)/ε: the ratio of fractional resistance change to strain, about 2 for metal-foil gauges."],
    ["Why is the bridge excitation kept low?", "To limit self-heating of the gauges, which causes drift."]]
});
