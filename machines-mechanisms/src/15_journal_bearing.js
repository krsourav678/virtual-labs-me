VLab.lab({
  id: "journal-bearing", no: "15", title: "Pressure Distribution in a Hydrodynamic Journal Bearing", unit: "Unit 5 · Friction, belts and bearings", std: true,
  blurb: "A loaded journal spins in an oil-filled bearing with 16 pressure tappings round it. Read the gauges, plot the polar pressure diagram, and see how eccentricity changes with speed and load.",
  aim: "To measure the <b>circumferential pressure distribution</b> in a hydrodynamic journal bearing at various speeds and loads, and to compare it with <b>Sommerfeld's</b> long-bearing theory.",
  theory: `<p>Journal radius R = 25 mm, length L = 100 mm, radial clearance c = 0.08 mm. U = ωR. With eccentricity ratio ε, Sommerfeld's solution (θ measured from the maximum film thickness) is:</p>
  <div class="eq">p(θ) = (6μUR/c²) · ε sin θ (2 + ε cos θ)/[(2 + ε²)(1 + ε cos θ)²]</div>
  <div class="eq">Load capacity: W = 12πμURL·(R/c)² · ε/[(2 + ε²)√(1 − ε²)]</div>
  <div class="eq">Sommerfeld number S = (μN/P)(R/c)², with P = W/(2RL) and N in rev/s</div>
  <p>Negative pressures can't be sustained (the oil cavitates), so the gauges read zero over the diverging half of the film.</p>
  <p><b>Choices:</b> oil viscosity falls steeply with temperature (roughly halving every 20 °C), and a thinner oil gives a smaller Sommerfeld number: the journal runs more eccentric with a thinner minimum film. A worn bearing with double the clearance has a Sommerfeld number four times smaller (S ∝ (R/c)²) for the same speed and load — the film may become too thin to keep the surfaces apart. A heavier grade (SAE 40) restores the film. Use the viscosity of your oil at its temperature (shown) and your clearance.</p>`,
  procedure: ["Set the speed and load and let the oil temperature settle (μ is shown on the thermometer chart).", "Read all 16 pressure gauges.", "Plot the pressures in polar form around the bearing. Mark the position and value of the peak pressure.", "Repeat at a higher speed and at a higher load. Comment on how the eccentricity changes."],
  hidden: r => ({ mu: r.range(0.08, 0.11) }),
  params: [{ id: "N", label: "Journal speed", unit: "rpm", min: 200, max: 2000, step: 50, value: 800 }, { id: "W", label: "Applied load", unit: "N", min: 200, max: 2000, step: 50, value: 800 },
    { id: "oil", label: "Oil grade", type: "seg", options: [["20", "SAE 20"], ["30", "SAE 30"], ["40", "SAE 40"]], value: "30" },
    { id: "To", label: "Oil temperature", unit: "°C", min: 30, max: 90, step: 1, value: 40 },
    { id: "cl", label: "Bearing clearance", type: "seg", options: [["n", "New (c = 0.08 mm)"], ["w", "Worn (c = 0.16 mm)"]], value: "n" }],
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  muT(S) { return S.h.mu * ({ 20: 0.6, 30: 1, 40: 1.55 })[S.p.oil] * Math.exp(-0.035 * (S.p.To - 40)); },
  compute(S) { const R = 0.025, L = 0.1, c = S.p.cl === "w" ? 1.6e-4 : 8e-5, mu = this.muT(S), w = 2 * Math.PI * S.p.N / 60, U = w * R, K = 12 * Math.PI * mu * U * R * L * (R / c) ** 2, g = e => K * e / ((2 + e * e) * Math.sqrt(1 - e * e)) - S.p.W;
    const e = VLab.bisect(g, 1e-6, 0.995), A = 6 * mu * U * R / (c * c), p = th => A * e * Math.sin(th) * (2 + e * Math.cos(th)) / ((2 + e * e) * (1 + e * Math.cos(th)) ** 2);
    let pm = 0, tm = 0; for (let t = 0; t < 360; t += 0.25) { const q = p(t * Math.PI / 180); if (q > pm) { pm = q; tm = t; } }
    const taps = []; for (let i = 0; i < 16; i++) { const t = i * 22.5; taps.push([t, Math.max(0, p(t * Math.PI / 180))]); }
    S.res = { e, p, pm, tm, taps, Som: (mu * S.p.N / 60 / (S.p.W / (2 * R * L))) * (R / c) ** 2, hmin: c * (1 - e) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.3, cy = h / 2, Rb = Math.min(w * 0.22, h * 0.36), r = S.res, sc = Rb * 0.9 / Math.max(1, r.pm), ang = S.t * S.p.N / 60 * 0.4;
    ctx.fillStyle = "#e2e8f0"; ctx.beginPath(); ctx.arc(cx, cy, Rb + 10, 0, 7); ctx.fill(); ctx.strokeStyle = "#334155"; ctx.stroke(); ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(cx, cy, Rb, 0, 7); ctx.fill();
    // θ measured from max film (top); load downward pushes journal down-right (attitude 90°)
    const ex = r.e * Rb * 0.08; D.disc(ctx, cx + ex, cy, Rb * 0.9, ang, "#cbd5e1");
    ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2; ctx.beginPath(); for (let t = 0; t <= 360; t += 3) { const q = Math.max(0, r.p(t * Math.PI / 180)), a = -Math.PI / 2 + t * Math.PI / 180, rr = Rb + 10 + q * sc * 0.6; const X = cx + rr * Math.cos(a), Y = cy + rr * Math.sin(a); t ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); ctx.lineWidth = 1;
    D.arrow(ctx, cx, cy - Rb - 40, cx, cy - Rb * 0.3, "#111", 2); D.text(ctx, "W", cx + 8, cy - Rb - 30, { size: 12, bold: true });
    if (r.hmin < 8e-6) D.text(ctx, "⚠ film very thin (h_min " + (r.hmin * 1e6).toFixed(1) + " µm): risk of metal contact", 8, h - 10, { size: 12, bold: true, color: "#b91c1c" });
    const x = w * 0.6; D.text(ctx, "Gauge readings (kPa)", x, 18, { size: 12, bold: true }); r.taps.forEach((tp, i) => D.text(ctx, (i + 1) + " @" + tp[0].toFixed(1) + "°: " + (tp[1] / 1000).toFixed(1), x + (i >> 3) * 120, 40 + (i % 8) * 19, { size: 11 }));
  },
  readouts: S => [["Oil viscosity μ", S.cfg.muT(S).toFixed(4), "Pa·s"], ["Speed", S.p.N, "rpm"], ["Load", S.p.W, "N"], ["Oil viscosity μ (thermometer chart)", (S.h.mu * 1000).toFixed(1), "mPa·s"], ["Peak gauge reading", (Math.max(...S.res.taps.map(t => t[1])) / 1000).toFixed(1), "kPa"]],
  plots: [{ id: "p", title: "Pressure round the bearing (θ from maximum film)", make: S => ({ xlabel: "θ (°)", ylabel: "p (kPa)", xlim: [0, 360], y0zero: true, series: [{ name: "Sommerfeld", dash: true, pts: VLab.linspace(0, 360, 361).map(t => [t, Math.max(0, S.res.p(t * Math.PI / 180)) / 1000]) }, { name: "gauges", type: "scatter", pts: S.res.taps.map(t => [t[0], t[1] / 1000]) }] }) }],
  record: { cols: ["N (rpm)", "W (N)", "max gauge (kPa)", "at tapping (°)", "oil / clearance"], dp: [0, 0, 1, 1, null], row: S => { const m = S.res.taps.reduce((a, b) => b[1] > a[1] ? b : a); return [S.p.N, S.p.W, VLab.meas(m[1] / 1000, .5, .5), m[0], "SAE " + S.p.oil + ", " + S.p.To + " °C, " + (S.p.cl === "w" ? "worn" : "new")]; } },
  checks: [{ label: "Sommerfeld number", unit: "", answer: S => S.res.Som, tol: .03 }, { label: "Eccentricity ratio ε", unit: "", answer: S => S.res.e, tol: .03 }, { label: "Minimum film thickness", unit: "µm", answer: S => S.res.hmin * 1e6, tol: .05 }],
  viva: [["How does a hydrodynamic bearing generate pressure?", "The rotating journal drags viscous oil into a converging wedge, building pressure that supports the load."],
    ["What happens to eccentricity as speed rises?", "It falls; the journal rides more centrally on a thicker film."],
    ["Why is the negative pressure region not seen in practice?", "Oil can't sustain much tension, so it cavitates and gauges read near zero."],
    ["What is the significance of the Sommerfeld number?", "It groups all the design variables; bearings with the same S run at the same eccentricity."]]
});
