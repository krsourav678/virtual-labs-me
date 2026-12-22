VLab.lab({
  id: "pitot-velocity-profile", no: "13", title: "Velocity Profile in a Pipe by Pitot-Tube Traverse", unit: "Unit 4 · Flow measurement",
  blurb: "Traverse a Pitot-static tube across a 100 mm air duct. Inclined-manometer readings give u(r); integrate for the flow rate.",
  aim: "To measure the <b>velocity profile</b> across a circular duct with a Pitot-static tube, and to find the mean velocity, flow rate and the ratio V̄/u<sub>max</sub>.",
  theory: `<p>A Pitot-static tube measures the dynamic pressure ½ρu². The inclined manometer (water, α = 10°) reads a length l along its tube:</p>
  <div class="eq">Δp = ρ<sub>w</sub> g l sin α &nbsp;&nbsp; u = √(2Δp/ρ<sub>air</sub>), &nbsp; ρ<sub>air</sub> = p/(RT)</div>
  <div class="eq">Q = ∫₀<sup>R</sup> u(r) 2πr dr &nbsp;&nbsp; V̄ = Q/(πR²)</div>
  <p>Turbulent profiles follow roughly a power law u/u<sub>max</sub> = (1 − r/R)<sup>1/n</sup>, where n ≈ 6–10 rises with Re. Then V̄/u<sub>max</sub> = 2n²/[(n+1)(2n+1)], about 0.82 for n = 7. For laminar flow the profile is parabolic and V̄/u<sub>max</sub> = 0.5.</p>
  <p><b>Choices:</b> the air density ρ = p/(RT) changes with temperature, so use the measured air temperature when converting Δp to velocity. A shallower manometer slope magnifies the reading (l = Δp/(ρ<sub>w</sub>g sin α)) — good at low speeds. A bend just upstream skews the profile towards one wall; a single centreline reading then misrepresents the flow, which is why a full traverse is needed.</p>`,
  procedure: ["Set the fan speed.", "Move the probe across the duct in 5 mm steps and record the manometer reading at each position.", "Compute u at each point and plot the profile.", "Integrate numerically (e.g. trapezoidal rule on u·2πr) to find Q and V̄. Compare V̄/u<sub>max</sub> with the power law."],
  hidden: r => ({ k: r.range(0.92, 1.08) }),
  params: [{ id: "fan", label: "Fan speed", unit: "%", min: 20, max: 100, step: 1, value: 70 },
    { id: "y", label: "Probe position from duct axis", unit: "mm", min: -48, max: 48, step: 1, value: 0 },
    { id: "Ta", label: "Air temperature", unit: "°C", min: 10, max: 45, step: 1, value: 25 },
    { id: "inc", label: "Manometer inclination", type: "seg", options: [["5", "5°"], ["10", "10°"], ["20", "20°"], ["90", "Vertical"]], value: "10" },
    { id: "up", label: "Upstream of the traverse", type: "seg", options: [["s", "Long straight duct"], ["b", "Bend just upstream"]], value: "s" }],
  init(S) { S.R = 0.05; S.rho = 1.18; S.al = 10 * Math.PI / 180; },
  compute(S) { S.rho = 101325 / (287 * (S.p.Ta + 273.15)); S.al = +S.p.inc * Math.PI / 180; const sk = S.p.up === "b" ? 0.25 : 0; const um = 25 * S.p.fan / 100 * S.h.k, Re = um * 0.85 * 0.1 / 1.55e-5, n = Math.max(6, -1.7 + 1.8 * Math.log10(Re)); const u = r => um * Math.pow(Math.max(0, 1 - Math.abs(r) / S.R), 1 / n) * (1 + sk * r / S.R); const Vbar = um * 2 * n * n / ((n + 1) * (2 * n + 1)); const up = u(S.p.y / 1000), dp = 0.5 * S.rho * up * up; S.res = { um, n, Re, u, Vbar, Q: Vbar * Math.PI * S.R ** 2, up, l: dp / (1000 * 9.81 * Math.sin(S.al)) * 1000 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.3, cy = h / 2, R = Math.min(h / 2 - 25, w * 0.22), r = S.res;
    ctx.fillStyle = "rgba(226,232,240,.7)"; ctx.fillRect(10, cy - R, w * 0.55, 2 * R); ctx.strokeStyle = "#475569"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, cy - R); ctx.lineTo(w * 0.55 + 10, cy - R); ctx.moveTo(10, cy + R); ctx.lineTo(w * 0.55 + 10, cy + R); ctx.stroke(); ctx.lineWidth = 1;
    ctx.strokeStyle = "#1d4ed8"; ctx.beginPath(); for (let i = -40; i <= 40; i++) { const y = i / 40 * S.R, X = cx - 20 + r.u(y) / r.um * (w * 0.2); i === -40 ? ctx.moveTo(X, cy - y / S.R * R) : ctx.lineTo(X, cy - y / S.R * R); } ctx.stroke();
    for (let i = -4; i <= 4; i++) { const y = i / 4.5 * S.R; D.arrow(ctx, cx - 20, cy - y / S.R * R, cx - 20 + r.u(y) / r.um * (w * 0.2), cy - y / S.R * R, "rgba(29,78,216,.5)", 1.2, 5); }
    const py = cy - S.p.y / 1000 / S.R * R; ctx.strokeStyle = "#c2410c"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + w * 0.12, cy - R - 15); ctx.lineTo(cx + w * 0.12, py); ctx.lineTo(cx + w * 0.02, py); ctx.stroke(); ctx.lineWidth = 1;
    const x = w * 0.62; D.text(ctx, "Inclined manometer (α = 10°)", x, 34, { size: 12, color: "#6b7280" }); D.text(ctx, "l = " + r.l.toFixed(1) + " mm", x, 60, { size: 22, bold: true, color: "#c2410c" }); D.text(ctx, "probe at y = " + S.p.y + " mm", x, 88, { size: 12 });
  },
  readouts: S => [["Probe y", S.p.y, "mm"], ["Manometer l", S.res.l.toFixed(1), "mm"], ["Air T / p", "27 °C / 1.013 bar", ""], ["Air density", 1.18, "kg/m³"]],
  plots: [{ id: "u", title: "Velocity profile (your traverse)", make(S) { const pts = S.rows.map(r => [Math.sqrt(2 * 1000 * 9.81 * r[1] / 1000 * Math.sin(r[3] * Math.PI / 180) / (101325 / (287 * (r[2] + 273.15)))), r[0]]); return { xlabel: "u (m/s)", ylabel: "y (mm)", ylim: [-50, 50], series: [{ name: "readings", type: "scatter", pts }] }; } }],
  record: { cols: ["y (mm)", "l (mm)", "T (°C)", "α (°)", "upstream"], dp: [0, 1, 0, 0, null], row: S => [S.p.y, VLab.meas(S.res.l, .3, .5), S.p.Ta, +S.p.inc, S.p.up] },
  checks: [{ label: "Centreline velocity u<sub>max</sub>", unit: "m/s", answer: S => S.res.um, tol: .03 }, { label: "Mean velocity V̄ (by integration)", unit: "m/s", answer: S => S.res.Vbar, tol: .05 }, { label: "Flow rate Q", unit: "m³/s", answer: S => S.res.Q, tol: .05 }],
  viva: [["Why is the turbulent profile flatter than the laminar one?", "Turbulent mixing transfers momentum across the pipe, so the core moves almost uniformly and the gradients concentrate near the wall."],
    ["Why must each annulus be weighted by r when averaging?", "The outer annuli have more area, so near-wall velocities count for more in Q."],
    ["Why might readings very close to the wall be unreliable?", "The probe is comparable in size to the thin wall layer, and the steep gradient and wall proximity distort the reading."],
    ["What is a log-linear (Tchebycheff) traverse?", "A set of probe positions chosen so a simple average of readings gives V̄ accurately, as used in ISO duct measurements."]]
});
