VLab.lab({
  id: "reynolds-experiment", no: "9", title: "Reynolds Experiment: Laminar, Transitional and Turbulent Flow", unit: "Unit 3 · Fluid kinematics and dynamics", std: true,
  blurb: "Dye injected into water flowing through a glass tube: a straight streak, wavy bursts, then full mixing. Find the critical Reynolds number.",
  aim: "To observe laminar, transitional and turbulent pipe flow with a dye streak, and to determine the <b>critical Reynolds number</b>.",
  theory: `<p>Water flows from a constant-head tank through a glass tube (D = 16 mm). A fine jet of dye is injected on the axis at the bell-mouth entry.</p>
  <div class="eq">Re = V D/ν, &nbsp; V = Q/(πD²/4), &nbsp; Q = volume / time</div>
  <p>Reynolds number compares inertial and viscous forces. Typical regimes:</p>
  <div class="eq">Re &lt; ~2000: laminar (straight streak) &nbsp;·&nbsp; 2000–4000: transitional (intermittent bursts) &nbsp;·&nbsp; &gt; ~4000: turbulent (dye mixes across the tube)</div>
  <p class="note">The exact transition point depends on how quiet the inlet is. Your apparatus has its own disturbance level, so find its lower critical Re yourself. Kinematic viscosity depends strongly on temperature: read the thermometer and use a water property table.</p>
  <p><b>Choices:</b> the bore and water temperature change Re for the same flow (warm water has a lower ν, so it goes turbulent at a smaller flow). The critical Re is not a fixed number: with a very quiet, settled tank laminar flow can persist well above 2300, while a disturbed inlet trips it earlier. Reynolds himself reached about 13 000 with great care.</p>`,
  procedure: ["Open the outlet valve a little. Note the dye pattern.", "Collect 1 L of water and record the time and the water temperature.", "Increase the flow in small steps, recording the time and the observed regime each time.", "Compute Re for each reading. Find the Re at which the streak first breaks up."],
  hidden: r => ({ Rc: r.range(1900, 2400), T: r.range(22, 30) }),
  dist: { q: 1.6, n: 1, d: 0.75 },
  params: [{ id: "Q", label: "Outlet valve (flow)", unit: "mL/s", min: 2, max: 240, step: 0.5, value: 20 },
    { id: "Dm", label: "Glass tube bore", type: "seg", options: [["10", "10 mm"], ["16", "16 mm"], ["25", "25 mm"]], value: "16" },
    { id: "Tw", label: "Water temperature", unit: "°C", min: 10, max: 50, step: 1, value: 25 },
    { id: "ds", label: "Inlet tank", type: "seg", options: [["q", "Settled overnight (very quiet)"], ["n", "Normal"], ["d", "Just refilled (disturbed)"]], value: "n" }],
  speeds: [1, 2], speed: 1, timeLabel: false,
  init(S) { S.D = 0.016; },
  compute(S) { S.D = +S.p.Dm / 1000; S.h.T = S.p.Tw; const w = VLab.water(VLab.K(S.h.T)), V = S.p.Q * 1e-6 / (Math.PI * S.D ** 2 / 4), Re = V * S.D / w.nu; const Rc = S.h.Rc * this.dist[S.p.ds], Rt = Math.max(4000, Rc * 1.6); const reg = Re < Rc ? "laminar" : Re < Rt ? "transitional" : "turbulent"; S.res = { nu: w.nu, V, Re, reg, f: VLab.clamp((Re - Rc) / (Rt - Rc), 0, 1), t1L: 1000 / S.p.Q }; },
  step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 60, x1 = w - 20, cy = h / 2, R = Math.min(30, h / 6), r = S.res, t = S.t;
    D.box(ctx, 10, cy - 60, 50, 120, "rgba(59,130,246,.25)", "#475569"); D.text(ctx, "tank", 18, cy - 68, { size: 10.5 });
    ctx.fillStyle = "rgba(186,230,253,.55)"; ctx.fillRect(x0, cy - R, x1 - x0, 2 * R); ctx.strokeStyle = "#475569"; ctx.lineWidth = 2; ctx.strokeRect(x0, cy - R, x1 - x0, 2 * R); ctx.lineWidth = 1;
    ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 - 30, cy - 70); ctx.lineTo(x0 - 30, cy); ctx.lineTo(x0 + 5, cy); ctx.stroke();
    const L = x1 - x0;
    if (r.reg === "laminar") { ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1, cy); ctx.stroke(); }
    else {
      const burst = r.reg === "turbulent" ? 1 : r.f; const ph = t * (2 + r.V * 6);
      ctx.beginPath(); for (let i = 0; i <= 200; i++) { const s = i / 200, xx = x0 + L * s, onset = r.reg === "turbulent" ? 0.05 : 0.55 - 0.4 * burst, grow = s < onset ? 0 : (s - onset) / (1 - onset); const amp = R * 0.8 * Math.min(1, grow * (0.4 + burst)) * (r.reg === "transitional" ? (0.5 + 0.5 * Math.sin(ph * 0.7 - s * 6)) : 1); const y = cy + amp * Math.sin(s * 40 - ph * 3) * Math.sin(s * 13 + ph); i ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y); } ctx.stroke();
      const mixStart = r.reg === "turbulent" ? 0.12 : 0.75 - 0.3 * burst; for (let i = 0; i < 120; i++) { const s = mixStart + (1 - mixStart) * ((i * 37 % 120) / 120), xx = x0 + L * s, spread = Math.min(1, (s - mixStart) / 0.3) * R * 0.95 * (r.reg === "turbulent" ? 1 : burst); ctx.fillStyle = `rgba(220,38,38,${0.18 + 0.2 * Math.random()})`; ctx.fillRect(xx, cy + (Math.random() * 2 - 1) * spread, 3, 3); }
    }
    ctx.lineWidth = 1;
    D.text(ctx, "observed: " + r.reg.toUpperCase(), w - 20, 20, { align: "right", size: 14, bold: true, color: r.reg === "laminar" ? "#047857" : r.reg === "turbulent" ? "#b91c1c" : "#b45309" });
    D.text(ctx, "thermometer " + S.h.T.toFixed(1) + " °C", w - 20, h - 12, { align: "right", size: 12 });
  },
  readouts: S => [["Time to collect 1 L", S.res.t1L.toFixed(1), "s"], ["Water temperature", S.h.T.toFixed(1), "°C"], ["Tube D", 16, "mm"]],
  plots: [{ id: "r", title: "Your observations vs Re", make(S) { const map = { laminar: 0, transitional: 1, turbulent: 2 }; const pts = S.rows.map(r => [1000 / r[0] * 1e-6 / (Math.PI * 0.016 ** 2 / 4) * 0.016 / S.res.nu, map[r[2]]]); return { xlabel: "Re", ylabel: "0 lam · 1 trans · 2 turb", ylim: [-0.3, 2.3], series: [{ name: "readings", type: "scatter", pts }] }; } }],
  record: { cols: ["t<sub>1L</sub> (s)", "T (°C)", "regime seen", "D (mm)", "inlet"], dp: [1, 1, null, 0, null], row: S => [VLab.meas(S.res.t1L, .12, .1), +S.h.T.toFixed(1), S.res.reg, +S.p.Dm, S.p.ds] },
  checks: [{ label: "Reynolds number for your last reading", unit: "", answer: S => { const r = S.rows.at(-1); if (!r) return NaN; const D = r[3] / 1000, V = 1e-3 / r[0] / (Math.PI * D ** 2 / 4), nu = VLab.water(VLab.K(r[1])).nu; return V * D / nu; }, tol: .04 },
    { label: "Critical Re of your apparatus with the current inlet condition", unit: "", answer: S => S.h.Rc * S.cfg.dist[S.p.ds], tol: .08 }],
  viva: [["Why does the dye stay as a thin line in laminar flow?", "Fluid moves in parallel layers with no cross-stream mixing; only slow molecular diffusion spreads the dye."],
    ["Why does warmer water reach turbulence at a lower flow rate?", "ν falls with temperature, so the same V gives a larger Re."],
    ["What is the upper critical Reynolds number?", "The Re above which flow is always turbulent. With a very quiet inlet laminar flow can survive to Re of 10⁴ or more, but it isn't stable."],
    ["Why does turbulence increase pressure drop?", "Eddies transfer momentum to the wall far more effectively, raising wall shear (f rises from 64/Re to about 0.3164 Re<sup>−0.25</sup>)."]]
});
