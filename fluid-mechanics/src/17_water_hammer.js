VLab.lab({
  id: "water-hammer", no: "17", title: "Water Hammer: Pressure Surge on Valve Closure", unit: "Unit 5 · Flow through pipes",
  blurb: "Close a valve at the end of a long pipe and watch pressure waves travel back and forth (method of characteristics). Joukowsky head and critical closure time.",
  aim: "To study the transient pressure rise (<b>water hammer</b>) caused by closing a valve, to verify the <b>Joukowsky</b> equation for rapid closure, and to see how slow closure reduces the surge.",
  theory: `<p>A pipe of length L runs from a reservoir (head H₀ = 50 m) to a valve. When the valve closes, the water's momentum is converted to pressure. A wave travels upstream at the speed of sound in the pipe:</p>
  <div class="eq">a = √[(K/ρ) / (1 + K D/(E t))] &nbsp; (K = 2.2 GPa for water; E, t for the pipe wall)</div>
  <div class="eq">Rapid closure (t<sub>c</sub> &lt; 2L/a): ΔH = a ΔV / g &nbsp; (Joukowsky) &nbsp;&nbsp; slow closure: ΔH ≈ (2L/a)/t<sub>c</sub> × a V₀/g</div>
  <p>The wave reflects at the reservoir, and the pressure at the valve oscillates with period 4L/a, damped by friction. The simulation solves the unsteady pipe equations by the <b>method of characteristics</b> on 40 reaches.</p>`,
  procedure: ["Choose the pipe material and set the initial velocity.", "Set a closure time shorter than 2L/a and press Start. Record the maximum head at the valve.", "Repeat with longer closure times.", "Compare the peak with Joukowsky. Find the period of oscillation."],
  params: [{ id: "mat", label: "Pipe material", type: "select", options: [["steel", "Steel (E 210 GPa)"], ["ci", "Cast iron (E 100 GPa)"], ["pvc", "PVC (E 3 GPa)"]], value: "steel", reset: true },
    { id: "L", label: "Pipe length L", unit: "m", min: 100, max: 2000, step: 50, value: 600, reset: true },
    { id: "V0", label: "Initial velocity V₀", unit: "m/s", min: 0.2, max: 3, step: 0.1, value: 1.5, reset: true },
    { id: "tc", label: "Valve closure time", unit: "s", min: 0.05, max: 10, step: 0.05, value: 0.5, reset: true }],
  speeds: [0.1, 0.3, 1], speed: 0.3,
  init(S) { S.D = 0.3; S.tw = 0.01; S.H0 = 50; S.f = 0.018; S.n = 40; },
  reset(S) {
    const E = { steel: 210e9, ci: 100e9, pvc: 3e9 }[S.p.mat], K = 2.2e9, a = Math.sqrt(K / 1000 / (1 + K * S.D / (E * S.tw)));
    const n = S.n, dx = S.p.L / n, dt = dx / a; S.a = a; S.dt = dt; S.V = new Float64Array(n + 1).fill(S.p.V0); S.Hh = new Float64Array(n + 1);
    for (let i = 0; i <= n; i++) S.Hh[i] = S.H0 - S.f * (i * dx) / S.D * S.p.V0 ** 2 / 19.62; S.Hv0 = S.Hh[n]; S.t = 0; S.acc = 0; S.hist = [[0, S.Hh[n]]]; S.Hmax = S.Hh[n]; S.env = Array.from(S.Hh);
  },
  tau(S, t) { return Math.max(0, 1 - t / S.p.tc); },
  adv(S) {
    const n = S.n, g = 9.81, a = S.a, dt = S.dt, ga = g / a, V = S.V, H = S.Hh, f = S.f, D = S.D; const Vn = new Float64Array(n + 1), Hn = new Float64Array(n + 1);
    for (let i = 1; i < n; i++) { const CP = V[i - 1] + ga * H[i - 1] - f * dt * V[i - 1] * Math.abs(V[i - 1]) / (2 * D), CM = V[i + 1] - ga * H[i + 1] - f * dt * V[i + 1] * Math.abs(V[i + 1]) / (2 * D); Hn[i] = (CP - CM) / (2 * ga); Vn[i] = (CP + CM) / 2; }
    { const CM = V[1] - ga * H[1] - f * dt * V[1] * Math.abs(V[1]) / (2 * D); Hn[0] = S.H0; Vn[0] = CM + ga * S.H0; }
    { const CP = V[n - 1] + ga * H[n - 1] - f * dt * V[n - 1] * Math.abs(V[n - 1]) / (2 * D), tau = this.tau(S, S.t + dt), Cv = (tau * S.p.V0) ** 2 / S.Hv0; if (Cv <= 0) { Vn[n] = 0; Hn[n] = CP / ga; } else { const B = Cv / ga; Vn[n] = (-B + Math.sqrt(B * B + 4 * B * CP)) / 2; Hn[n] = (CP - Vn[n]) / ga; } }
    S.V = Vn; S.Hh = Hn; S.t += dt; S.Hmax = Math.max(S.Hmax, Hn[n]); for (let i = 0; i <= n; i++) S.env[i] = Math.max(S.env[i], Hn[i]);
  },
  step(S, dt) { S.acc += dt; while (S.acc > S.dt) { S.acc -= S.dt; this.adv(S); if (S.hist.length < 6000) S.hist.push([S.t, S.Hh[S.n]]); } if (S.t > Math.max(12 * S.p.L / S.a, S.p.tc + 6 * S.p.L / S.a)) S.stop(); },
  compute(S) { if (!S.V) this.reset(S); const J = S.a * S.p.V0 / 9.81, tcr = 2 * S.p.L / S.a; S.res = { J, tcr, T: 4 * S.p.L / S.a, pred: S.p.tc <= tcr ? J : J * tcr / S.p.tc }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 70, x1 = w - 50, py = h * 0.62, n = S.n, lo = 0, hi = Math.max(S.H0 + S.res.J * 1.1, 60);
    D.box(ctx, 10, py - 80, 50, 110, "rgba(59,130,246,.35)", "#475569", 2); D.text(ctx, "reservoir", 12, py - 88, { size: 10.5 });
    for (let i = 0; i < n; i++) { ctx.fillStyle = VLab.heatT(S.Hh[i], lo, hi); ctx.fillRect(x0 + (x1 - x0) * i / n, py - 10, (x1 - x0) / n + 1, 20); }
    ctx.strokeStyle = "#334155"; ctx.strokeRect(x0, py - 10, x1 - x0, 20);
    const tau = this.tau(S, S.t); D.box(ctx, x1, py - 18, 14, 36, "#475569"); D.box(ctx, x1 + 2, py - 16, 10, 32 * (1 - tau), "#b91c1c"); D.text(ctx, "valve " + (tau * 100).toFixed(0) + "% open", x1 + 7, py + 34, { align: "center", size: 10.5 });
    // HGL
    const sy = H => py - 30 - (H / hi) * (py - 60); ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= n; i++) { const X = x0 + (x1 - x0) * i / n; i ? ctx.lineTo(X, sy(S.Hh[i])) : ctx.moveTo(X, sy(S.Hh[i])); } ctx.stroke(); ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(220,38,38,.6)"; ctx.setLineDash([4, 3]); ctx.beginPath(); for (let i = 0; i <= n; i++) { const X = x0 + (x1 - x0) * i / n; i ? ctx.lineTo(X, sy(S.env[i])) : ctx.moveTo(X, sy(S.env[i])); } ctx.stroke(); ctx.setLineDash([]);
    D.text(ctx, "blue: head now · red dashed: maximum envelope", x0, 14, { size: 11 });
    D.text(ctx, "head at valve " + S.Hh[n].toFixed(1) + " m   (max " + S.Hmax.toFixed(1) + " m)", x1, h - 12, { align: "right", size: 13, bold: true, color: "#c2410c" });
  },
  readouts: S => [["Wave speed a", S.a.toFixed(0), "m/s"], ["2L/a", S.res.tcr.toFixed(3), "s"], ["Head at valve now", S.Hh[S.n].toFixed(2), "m"], ["Maximum head at valve", S.Hmax.toFixed(2), "m"], ["Steady head at valve", S.Hv0.toFixed(2), "m"]],
  plots: [{ id: "t", title: "Head at the valve vs time", make: S => ({ xlabel: "t (s)", ylabel: "H (m)", series: [{ name: "valve", pts: S.hist }], hlines: [{ y: S.Hv0 + S.res.J, label: "H₀ + aV₀/g" }, { y: S.Hv0, label: "steady" }], vlines: [{ x: S.p.tc, label: "closed" }] }) }],
  record: { cols: ["material", "L (m)", "V₀ (m/s)", "t<sub>c</sub> (s)", "H<sub>max</sub> (m)"], dp: [null, 0, 2, 2, 1], row: S => [S.p.mat, S.p.L, S.p.V0, S.p.tc, VLab.meas(S.Hmax, .1, .1)] },
  checks: [{ label: "Wave speed a in this pipe", unit: "m/s", answer: S => S.a, tol: .03 }, { label: "Joukowsky head rise aV₀/g", unit: "m", answer: S => S.res.J, tol: .02 }, { label: "Period of pressure oscillation 4L/a", unit: "s", answer: S => S.res.T, tol: .03 }],
  viva: [["Why does a PVC pipe give a smaller surge than steel?", "Its flexible wall stretches, which lowers the wave speed a and so the Joukowsky rise aΔV/g."],
    ["What is the critical closure time?", "2L/a, the round-trip time of the wave. Closing faster than this gives the full Joukowsky surge."],
    ["How are pipelines protected from water hammer?", "Slow-closing valves, surge tanks, air vessels, pressure-relief valves and flywheels on pumps."],
    ["Why does the pressure at the valve fall below the steady value after the first peak?", "The reflected wave arrives as a rarefaction. If the pressure drops below vapour pressure, column separation and cavitation can occur."]]
});
