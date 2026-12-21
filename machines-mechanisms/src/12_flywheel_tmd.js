VLab.lab({
  id: "flywheel-turning-moment", no: "12", title: "Turning-Moment Diagram and Flywheel Design", unit: "Unit 4 · Balancing",
  blurb: "Engine torque varies over the cycle while the load is steady. Find the fluctuation of energy and size the flywheel, then watch the speed ripple shrink.",
  aim: "To draw the <b>turning-moment diagram</b> of an engine, determine the <b>maximum fluctuation of energy</b>, and design a <b>flywheel</b> that keeps the coefficient of fluctuation of speed within a limit.",
  theory: `<p>The engine torque T(θ) varies over the cycle; the load torque T<sub>m</sub> (= mean of T) is constant. Areas between T(θ) and T<sub>m</sub> are excess or deficit energies.</p>
  <div class="eq">E(θ) = ∫(T − T<sub>m</sub>) dθ &nbsp;&nbsp; ΔE = E<sub>max</sub> − E<sub>min</sub></div>
  <div class="eq">ΔE = I ω² C<sub>s</sub>, &nbsp; C<sub>s</sub> = (ω<sub>max</sub> − ω<sub>min</sub>)/ω</div>
  <p>Torque models (N·m, θ in radians): four-stroke single cylinder over 720°, two-stroke single over 360°, and four-cylinder four-stroke (T = T<sub>m</sub> + A sin 2θ).</p>`,
  procedure: ["Choose an engine. Read T<sub>m</sub> and the fluctuation of energy from the diagram (the app integrates it for you).", "Compute the flywheel I needed for C<sub>s</sub> = 1% at the mean speed.", "Set that I and run the shaft. Measure ω<sub>max</sub> and ω<sub>min</sub>, and check C<sub>s</sub>."],
  params: [{ id: "e", label: "Engine", type: "select", options: [["4s", "Single-cylinder four-stroke"], ["2s", "Single-cylinder two-stroke"], ["4c", "Four-cylinder four-stroke"]], value: "2s", reset: true },
    { id: "N", label: "Mean speed", unit: "rpm", min: 300, max: 2000, step: 20, value: 600 }, { id: "I", label: "Flywheel moment of inertia", unit: "kg·m²", min: 0.2, max: 40, step: 0.1, value: 5 }],
  speeds: [0.1, 0.3, 1], speed: 0.1,
  T(S, th) { const e = S.p.e; if (e === "2s") return 400 + 1200 * Math.sin(th) * Math.exp(-0.25 * (((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI))) ; if (e === "4c") return 600 + 450 * Math.sin(2 * th);
    const t = ((th % (4 * Math.PI)) + 4 * Math.PI) % (4 * Math.PI); if (t < Math.PI) return -150 * Math.sin(t); if (t < 2 * Math.PI) return -400 * Math.sin(t - Math.PI); if (t < 3 * Math.PI) return 2800 * Math.sin(t - 2 * Math.PI) * Math.exp(-0.6 * (t - 2 * Math.PI)); return -120 * Math.sin(t - 3 * Math.PI); },
  period(S) { return S.p.e === "4s" ? 4 * Math.PI : S.p.e === "4c" ? Math.PI : 2 * Math.PI; },
  reset(S) { S.t = 0; S.th = 0; S.w = 2 * Math.PI * S.p.N / 60; S.hist = []; S.wmax = -1; S.wmin = 1e9; S.cyc = 0; },
  compute(S) { const P = this.period(S), n = 2000; let sum = 0; for (let i = 0; i < n; i++) sum += this.T(S, (i + 0.5) * P / n); const Tm = sum / n; let E = 0, mx = 0, mn = 0, Ec = []; for (let i = 0; i <= n; i++) { const th = i * P / n; Ec.push([th * 180 / Math.PI, E]); if (i < n) E += (this.T(S, th + P / (2 * n)) - Tm) * P / n; mx = Math.max(mx, E); mn = Math.min(mn, E); }
    const w = 2 * Math.PI * S.p.N / 60; S.res = { Tm, dE: mx - mn, Ec, Ireq: (mx - mn) / (w * w * 0.01), Cs: (mx - mn) / (S.p.I * w * w), P }; if (S.w === undefined) this.reset(S); },
  step(S, dt) { const n = Math.max(1, Math.ceil(dt * S.w / 0.01)), hh = dt / n; for (let i = 0; i < n; i++) { const a = (this.T(S, S.th) - S.res.Tm) / S.p.I; S.w += a * hh; S.th += S.w * hh; } S.t += dt;
    if (S.th > S.res.P * 2) { S.wmax = Math.max(S.wmax, S.w); S.wmin = Math.min(S.wmin, S.w); } S.hist.push([S.th * 180 / Math.PI, S.w * 60 / (2 * Math.PI)]); if (S.hist.length > 800) S.hist.shift(); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.22, cy = h / 2, R = Math.min(h * 0.38, 30 + S.p.I * 4); D.disc(ctx, cx, cy, R, S.th, "#cbd5e1"); D.pin(ctx, cx, cy, 6);
    const x = w * 0.48, N = S.w * 60 / (2 * Math.PI); D.text(ctx, "Tachometer", x, 30, { size: 12, color: "#6b7280" }); D.text(ctx, N.toFixed(2) + " rpm", x, 56, { size: 22, bold: true, color: "#c2410c" });
    if (S.wmax > 0) { D.text(ctx, "N max / min (steady): " + (S.wmax * 60 / (2 * Math.PI)).toFixed(2) + " / " + (S.wmin * 60 / (2 * Math.PI)).toFixed(2) + " rpm", x, 92, { size: 12 }); D.text(ctx, "measured Cs ≈ " + (100 * (S.wmax - S.wmin) / ((S.wmax + S.wmin) / 2)).toFixed(3) + " %", x, 114, { size: 13, bold: true }); }
    else D.text(ctx, "running up to steady cycling…", x, 92, { size: 12, color: "#b45309" });
  },
  readouts: S => [["Mean torque T<sub>m</sub>", S.res.Tm.toFixed(1), "N·m"], ["Instantaneous speed", (S.w * 60 / (2 * Math.PI)).toFixed(2), "rpm"], ["Flywheel I", S.p.I, "kg·m²"]],
  plots: [{ id: "t", title: "Turning-moment diagram", make(S) { const P = S.res.P, ts = VLab.linspace(0, P, 361); return { xlabel: "crank angle (°)", ylabel: "T (N·m)", series: [{ name: "engine torque", pts: ts.map(t => [t * 180 / Math.PI, S.cfg.T(S, t)]) }], hlines: [{ y: S.res.Tm, label: "T_m" }] }; } },
    { id: "e", title: "Energy above the starting value, E(θ)", make: S => ({ xlabel: "crank angle (°)", ylabel: "E (J)", series: [{ name: "E", pts: S.res.Ec.filter((_, i) => i % 5 === 0) }] }) },
    { id: "s", title: "Speed vs crank angle (recent)", make: S => ({ xlabel: "θ (°)", ylabel: "N (rpm)", series: [{ name: "N", pts: S.hist.filter((_, i) => i % 2 === 0) }] }) }],
  record: { cols: ["engine", "I (kg·m²)", "N<sub>max</sub>", "N<sub>min</sub>"], dp: [null, 1, 2, 2], row: S => S.wmax > 0 ? [S.p.e, S.p.I, S.wmax * 60 / (2 * Math.PI), S.wmin * 60 / (2 * Math.PI)] : null, note: "Wait two cycles for the speed to settle before recording." },
  checks: [{ label: "Mean torque", unit: "N·m", answer: S => S.res.Tm, tol: .02 }, { label: "Maximum fluctuation of energy ΔE", unit: "J", answer: S => S.res.dE, tol: .04 }, { label: "Flywheel I for C<sub>s</sub> = 1% at this mean speed", unit: "kg·m²", answer: S => S.res.Ireq, tol: .04 }],
  viva: [["Why does a single-cylinder four-stroke engine need a bigger flywheel than a four-cylinder one?", "Only one power stroke per two revolutions, so the energy fluctuation is much larger."],
    ["What is the coefficient of fluctuation of speed?", "(ω<sub>max</sub> − ω<sub>min</sub>)/ω<sub>mean</sub>, the permitted speed ripple."],
    ["Why is it better to put the flywheel mass at a large radius?", "I grows with r², so the same inertia needs less mass."],
    ["Does a flywheel control the mean speed?", "No. That is the governor's job; the flywheel only smooths fluctuations within a cycle."]]
});
