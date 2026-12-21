VLab.lab({
  id: "variable-k", no: "6", title: "Conduction with Temperature-Dependent Conductivity", unit: "Unit 1 · Steady conduction",
  blurb: "A refractory slab whose k = k₀(1+βT). Curved profiles, and finding β from the mid-plane temperature.",
  aim: "To study steady conduction through a slab whose conductivity varies linearly with temperature, k = k₀(1 + βT), and to determine k₀ and β of an unknown specimen.",
  theory: `<p>Heat flow is still constant through the slab, but k now changes with T, so the gradient must change too. Where k is low, the profile is steeper.</p>
  <div class="eq">Q = −k₀(1+βT) A dT/dx &nbsp;⇒&nbsp; Q = k<sub>m</sub> A (T₁ − T₂)/L, &nbsp; k<sub>m</sub> = k₀[1 + β(T₁+T₂)/2]</div>
  <div class="eq">T(x) = [−1 + √(1 + 2βθ(x))]/β, &nbsp; θ = T + βT²/2 varies linearly with x</div>
  <p>The profile is <b>convex</b> (bulging up) when β &gt; 0, as in most insulators and refractories, and <b>concave</b> when β &lt; 0, as in most metals. The mid-plane temperature reveals β:</p>
  <div class="eq">β = 2[T<sub>mid</sub> − (T₁+T₂)/2] / [(T₁²+T₂²)/2 − T<sub>mid</sub>²]</div>`,
  procedure: ["In <b>Specimen</b> mode, set the hot- and cold-face controllers.", "Record the wattmeter reading and the five thermocouples (x = 0, L/4, L/2, 3L/4, L).",
    "Use T<sub>mid</sub> to find β, then Q to find k₀.", "Switch to <b>Explore</b> mode to see how the sign and size of β shape the profile."],
  hidden: r => ({ beta: (r.u() < 0.75 ? 1 : -1) * r.range(0.0006, 0.0018), k0: r.range(0.5, 0.9) }),
  params: [
    { id: "mode", label: "Mode", type: "seg", options: [["spec", "Specimen (unknown)"], ["exp", "Explore"]], value: "spec" },
    { id: "T1", label: "Hot face T₁", unit: "°C", min: 100, max: 800, step: 5, value: 500 },
    { id: "T2", label: "Cold face T₂", unit: "°C", min: 20, max: 150, step: 1, value: 60 },
    { id: "b", label: "β (explore mode)", unit: "1/K", min: -0.0015, max: 0.003, step: 0.0001, value: 0.0015, fmt: v => v.toFixed(4) },
    { id: "k0", label: "k₀ (explore mode)", unit: "W/m·K", min: 0.2, max: 5, step: 0.05, value: 1 }],
  init(S) { S.L = 0.1; S.A = 0.04; },
  bk(S) { return S.p.mode === "spec" ? [S.h.beta, S.h.k0] : [S.p.b, S.p.k0]; },
  prof(S, x, beta) { const T1 = S.p.T1, T2 = S.p.T2, th = T => T + beta * T * T / 2, t = th(T1) + (th(T2) - th(T1)) * x / S.L; return Math.abs(beta) < 1e-9 ? t : (-1 + Math.sqrt(1 + 2 * beta * t)) / beta; },
  compute(S) {
    const [beta, k0] = this.bk(S), T1 = S.p.T1, T2 = S.p.T2;
    const Q = k0 * S.A / S.L * ((T1 - T2) + beta / 2 * (T1 * T1 - T2 * T2));
    S.res = { beta, k0, Q, km: k0 * (1 + beta * (T1 + T2) / 2), tc: [0, .25, .5, .75, 1].map(f => this.prof(S, f * S.L, beta)) };
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = w * 0.25, x1 = w * 0.75, y0 = 30, y1 = h - 40, lo = 20, hi = 800, n = 60;
    for (let i = 0; i < n; i++) { ctx.fillStyle = VLab.heatT(this.prof(S, S.L * i / n, S.res.beta), lo, hi); ctx.fillRect(x0 + (x1 - x0) * i / n, y0, (x1 - x0) / n + 1, y1 - y0); }
    ctx.strokeStyle = "#374151"; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    D.box(ctx, x0 - 26, y0, 22, y1 - y0, "#7f1d1d"); D.box(ctx, x1 + 4, y0, 22, y1 - y0, "#1e40af");
    D.text(ctx, "heater", x0 - 15, y1 + 12, { align: "center", size: 10.5 }); D.text(ctx, "cooler", x1 + 15, y1 + 12, { align: "center", size: 10.5 });
    S.res.tc.forEach((T, i) => D.tc(ctx, x0 + (x1 - x0) * i / 4, y0 + 22 + (i % 2) * 26, "", T));
    S.res.tc.forEach((T, i) => D.text(ctx, "T" + (i + 1) + " " + T.toFixed(1), x0 + (x1 - x0) * i / 4, y1 - 14 - (i % 2) * 18, { align: "center", size: 10.5, bg: "rgba(255,255,255,.85)" }));
    for (let k = 0; k < 3; k++) D.arrow(ctx, x0 + 20, y0 + (y1 - y0) * (0.3 + 0.2 * k), x1 - 20, y0 + (y1 - y0) * (0.3 + 0.2 * k), "rgba(255,255,255,.8)", 2, 9);
    D.text(ctx, "Q = " + S.res.Q.toFixed(1) + " W  (A = 0.04 m², L = 100 mm)", 10, 14, { size: 12, bold: true });
  },
  readouts: S => [["Wattmeter Q", S.res.Q.toFixed(1), "W"], ["T at mid-plane", S.res.tc[2].toFixed(1), "°C"], ["Linear mean (T₁+T₂)/2", ((S.p.T1 + S.p.T2) / 2).toFixed(1), "°C"], S.p.mode === "exp" ? ["k<sub>m</sub>", S.res.km.toFixed(3), "W/m·K"] : null],
  plots: [{ id: "p", title: "Temperature profile through the slab", make(S) {
    const xs = VLab.linspace(0, S.L, 50), f = S.cfg;
    return { xlabel: "x (mm)", ylabel: "T (°C)", series: [{ name: "your slab", pts: xs.map(x => [x * 1000, f.prof(S, x, S.res.beta)]), width: 3 }, { name: "constant k (β = 0)", dash: true, color: "#9ca3af", pts: xs.map(x => [x * 1000, f.prof(S, x, 0)]) }, { name: "β = −0.001", dash: [2, 3], color: "#0891b2", pts: xs.map(x => [x * 1000, f.prof(S, x, -0.001)]) }, { name: "thermocouples", type: "scatter", pts: S.res.tc.map((T, i) => [25 * i, T]) }] };
  } }, { id: "k", title: "k across the slab", make(S) { const [b, k0] = [S.res.beta, S.res.k0]; const xs = VLab.linspace(0, S.L, 40); return { xlabel: "x (mm)", ylabel: "k (W/m·K)", series: [{ name: "k(x)", pts: xs.map(x => [x * 1000, k0 * (1 + b * S.cfg.prof(S, x, b))]) }], hlines: [{ y: S.res.km, label: "k_m at mean T" }] }; } }],
  record: { cols: ["mode", "Q (W)", "T1", "T2", "T3 (mid)", "T4", "T5"], dp: [null, 2, 1, 1, 1, 1, 1],
    row: S => [S.p.mode, VLab.meas(S.res.Q, S.res.Q * .005, .01), ...S.res.tc.map(T => VLab.meas(T, .15, .1))] },
  checks: [{ label: "β of your specimen", unit: "1/K", answer: S => S.h.beta, tol: .15 }, { label: "k₀ of your specimen", unit: "W/m·K", answer: S => S.h.k0, tol: .08 }],
  checkNote: "Use a <b>Specimen</b>-mode reading. A large T₁ − T₂ gives a bigger mid-plane deviation and a more accurate β.",
  viva: [["Why is Q = k<sub>m</sub>AΔT/L exact when k is linear in T?", "Integrating k dT from T₂ to T₁ gives k₀[ΔT + β(T₁² − T₂²)/2], which equals k evaluated at the mean temperature times ΔT."],
    ["Which way does the profile bend for a refractory brick?", "β &gt; 0, so k is higher on the hot side and the gradient is gentler there. The curve bulges above the straight line."],
    ["Why does k of most metals fall with temperature?", "Electron scattering by lattice vibrations rises with T, which reduces the electrons' mean free path."],
    ["Is the temperature profile still linear in any variable?", "Yes. The Kirchhoff transform θ = ∫k dT/k₀ is linear in x."]]
});
