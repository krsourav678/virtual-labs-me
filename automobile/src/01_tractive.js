VLab.lab({
  id: "vehicle-resistance-performance", no: "1", title: "Vehicle Resistances, Tractive Effort and Gradeability", unit: "Unit 1 · Vehicle performance",
  blurb: "Overlay the tractive effort in each gear on the road-load curve: rolling, aerodynamic and gradient resistance. Find top speed, maximum gradeability and the power needed to cruise.",
  aim: "To compute the <b>road load</b> (rolling, air and gradient resistance) of a car, compare it with the <b>tractive effort</b> available in each gear, and find the <b>maximum speed</b>, <b>gradeability</b> and acceleration reserve.",
  theory: `<div class="eq">R = μ<sub>r</sub>mg cos θ + ½ρC<sub>d</sub>AV² + mg sin θ</div>
  <div class="eq">Tractive effort F = T<sub>e</sub> i<sub>g</sub> i<sub>f</sub> η<sub>t</sub>/r<sub>w</sub>, &nbsp; V = 2πr<sub>w</sub>N/(60 i<sub>g</sub> i<sub>f</sub>)</div>
  <div class="eq">Gradeability: max tan θ where F ≥ R; &nbsp; acceleration a = (F − R)/(m(1 + δ))</div>
  <p>Car: m = 1200 kg, r<sub>w</sub> = 0.3 m, final drive 4.1, η<sub>t</sub> = 0.9, gears 3.5 / 2.1 / 1.4 / 1.0 / 0.8. Engine torque peaks at 3500 rpm; redline 6000 rpm.</p>`,
  procedure: ["Set C<sub>d</sub>A, rolling coefficient and road gradient.", "Read the road-load and tractive effort curves.", "Find the top speed (intersection in top gear) and the steepest gradient climbable in first gear.", "Find the power needed to cruise at 90 km/h."],
  params: [{ id: "cd", label: "Drag coefficient C<sub>d</sub>", min: 0.25, max: 0.5, step: 0.01, value: 0.32 }, { id: "A", label: "Frontal area", unit: "m²", min: 1.8, max: 3, step: 0.05, value: 2.1 }, { id: "mu", label: "Rolling resistance μ<sub>r</sub>", min: 0.008, max: 0.03, step: 0.001, value: 0.015 }, { id: "g", label: "Road gradient", unit: "%", min: 0, max: 20, step: 0.5, value: 0 }, { id: "V", label: "Cruise speed", unit: "km/h", min: 20, max: 180, step: 5, value: 90 }],
  G: [3.5, 2.1, 1.4, 1.0, 0.8],
  Te(N) { return Math.max(0, 140 - 28 * ((N - 3500) / 2500) ** 2); },
  R(S, V, g) { const th = Math.atan(g / 100), m = 1200; return S.p.mu * m * 9.81 * Math.cos(th) + 0.5 * 1.2 * S.p.cd * S.p.A * (V / 3.6) ** 2 + m * 9.81 * Math.sin(th); },
  F(gr, V) { const N = V / 3.6 * 60 * gr * 4.1 / (2 * Math.PI * 0.3); if (N < 1000 || N > 6000) return null; return this.Te(N) * gr * 4.1 * 0.9 / 0.3; },
  compute(S) { let vmax = 0; for (let V = 20; V < 260; V += 0.1) { const f = Math.max(...this.G.map(gr => this.F(gr, V) || 0)); if (f >= this.R(S, V, S.p.g)) vmax = V; } let grmax = 0; for (let g = 0; g < 80; g += 0.1) { let ok = false; for (let V = 8; V < 60; V += 0.5) { const f = this.F(this.G[0], V); if (f && f >= this.R(S, V, g)) ok = true; } if (ok) grmax = g; }
    const Rc = this.R(S, S.p.V, S.p.g); S.res = { vmax, grmax, Rc, Pc: Rc * S.p.V / 3.6 / 0.9 / 1000 }; },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) { const D = VLab.draw, th = Math.atan(S.p.g / 100), cx = w * 0.3, cy = h * 0.6; ctx.save(); ctx.translate(cx, cy); ctx.rotate(-th); ctx.strokeStyle = "#475569"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w * 0.3, 32); ctx.lineTo(w * 0.3, 32); ctx.stroke(); ctx.lineWidth = 1; D.box(ctx, -70, -20, 140, 36, "#2563eb", "#1e3a8a"); D.box(ctx, -40, -40, 70, 22, "#93c5fd", "#1e3a8a"); D.disc(ctx, -42, 18, 14, (S.t || 0) * 5, "#111"); D.disc(ctx, 42, 18, 14, (S.t || 0) * 5, "#111"); D.arrow(ctx, -80, -4, -130, -4, "#dc2626", 2); D.text(ctx, "drag", -130, -14, { size: 10.5, color: "#dc2626" }); ctx.restore();
    const x = w * 0.62, q = S.res; D.text(ctx, "Top speed " + q.vmax.toFixed(1) + " km/h", x, 34, { size: 14, bold: true, color: "#c2410c" }); D.text(ctx, "Max gradient (1st gear) " + q.grmax.toFixed(1) + " %", x, 60, { size: 13 }); D.text(ctx, "Cruise at " + S.p.V + " km/h: " + q.Pc.toFixed(2) + " kW", x, 86, { size: 13 }); },
  canvasH: 190,
  readouts: S => [["Road load at cruise speed", S.res.Rc.toFixed(1), "N"], ["Engine power to cruise", S.res.Pc.toFixed(2), "kW"]],
  plots: [{ id: "te", title: "Tractive effort in each gear vs road load", height: 280, make: S => { const Vs = VLab.linspace(5, 220, 200); return { xlabel: "V (km/h)", ylabel: "force (N)", series: S.cfg.G.map((gr, i) => ({ name: "gear " + (i + 1), pts: Vs.map(V => [V, S.cfg.F(gr, V)]).filter(p => p[1] !== null) })).concat([{ name: "road load", dash: true, color: "#111", width: 2.5, pts: Vs.map(V => [V, S.cfg.R(S, V, S.p.g)]) }]) }; } }],
  record: { cols: ["C<sub>d</sub>", "gradient %", "V<sub>max</sub>", "grad. max %"], dp: [2, 1, 1, 1], row: S => [S.p.cd, S.p.g, S.res.vmax, S.res.grmax] },
  checks: [{ label: "Road load at the cruise speed", unit: "N", answer: S => S.res.Rc, tol: .01 }, { label: "Engine power needed to cruise", unit: "kW", answer: S => S.res.Pc, tol: .02 }, { label: "Top speed on this gradient", unit: "km/h", answer: S => S.res.vmax, tol: .02 }],
  viva: [["Why does fuel use rise sharply at high speed?", "Aerodynamic drag rises as V², and power as V³."],
    ["Why does first gear give the best gradeability?", "The largest overall ratio multiplies engine torque most."],
    ["What is the rotational mass factor δ?", "It accounts for the inertia of wheels, driveline and engine, making the car accelerate as if heavier."],
    ["Why is the top speed often reached in 4th, not 5th?", "An overdrive top gear is chosen for economy; its tractive curve meets the road load at a lower speed."]]
});
