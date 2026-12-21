VLab.lab({
  id: "thermocouple-response", no: "16", title: "Thermocouple Time Constant and Dynamic Response", unit: "Unit 4 · Transient conduction",
  blurb: "Plunge a thermocouple bead into a hot gas stream, or feed it a fluctuating temperature. Measure τ, h, lag and attenuation.",
  aim: "To determine the <b>time constant</b> of a thermocouple bead from its step response, to relate it to the convection coefficient, and to see how a slow sensor <b>attenuates and lags</b> a fluctuating temperature.",
  theory: `<p>A small bead (Bi ≪ 0.1) behaves as a lumped body with τ = ρcD/(6h). The heat transfer coefficient for a sphere in a gas stream (Whitaker) is:</p>
  <div class="eq">Nu = 2 + (0.4 Re<sup>1/2</sup> + 0.06 Re<sup>2/3</sup>) Pr<sup>0.4</sup></div>
  <div class="eq">Step: T = T<sub>g</sub> + (T₀ − T<sub>g</sub>) e<sup>−t/τ</sup> (63.2% at t = τ)</div>
  <div class="eq">Sine input at ω: amplitude ratio = 1/√(1 + ω²τ²), &nbsp; phase lag φ = tan⁻¹(ωτ), time lag = φ/ω</div>
  <p class="note">The bead's true diameter is only known roughly (nominal 1 mm). Measuring τ is how you find out what you actually have.</p>`,
  procedure: ["<b>Step mode</b>: the bead (at 25 °C) is plunged into the gas at t = 0. Record the reading at intervals; find the time to 63.2% of the rise.",
    "Repeat at higher gas velocity: τ falls.", "<b>Fluctuating mode</b>: the gas oscillates ±50 K about its mean. Compare the indicated and true amplitudes, and measure the lag.",
    "Use τ and the Whitaker correlation to back out the true bead diameter."],
  hidden: r => ({ D: r.range(0.75, 1.35) }),
  params: [
    { id: "mode", label: "Mode", type: "seg", options: [["step", "Step (plunge)"], ["sine", "Fluctuating gas T"]], value: "step", reset: true },
    { id: "U", label: "Gas velocity", unit: "m/s", min: 0.2, max: 30, step: 0.1, value: 3, reset: true },
    { id: "Tg", label: "Gas mean temperature", unit: "°C", min: 50, max: 500, step: 5, value: 200, reset: true },
    { id: "f", label: "Fluctuation frequency (sine)", unit: "Hz", min: 0.02, max: 2, step: 0.01, value: 0.2, reset: true },
    { id: "bead", label: "Bead material", type: "select", options: [["k", "Type K (chromel-alumel)"], ["t", "Type T (copper-constantan)"]], value: "k", reset: true }],
  speeds: [0.2, 1, 5], speed: 1,
  props: { k: { rho: 8700, cp: 450, k: 25 }, t: { rho: 8900, cp: 390, k: 100 } },
  reset(S) { S.t = 0; S.Tb = S.p.mode === "step" ? 25 : S.p.Tg; S.hist = []; this.setup(S); },
  setup(S) {
    const a = VLab.air(VLab.K(S.p.Tg)), D = S.h.D / 1000, b = this.props[S.p.bead], Re = S.p.U * D / a.nu;
    const Nu = 2 + (0.4 * Math.sqrt(Re) + 0.06 * Math.pow(Re, 2 / 3)) * Math.pow(a.Pr, 0.4), h = Nu * a.k / D;
    S.res = { Re, Nu, h, tau: b.rho * b.cp * D / (6 * h), Bi: h * D / 6 / b.k, w: 2 * Math.PI * S.p.f };
    S.res.AR = 1 / Math.sqrt(1 + (S.res.w * S.res.tau) ** 2); S.res.phi = Math.atan(S.res.w * S.res.tau);
  },
  compute(S) { if (!S.res) this.setup(S); },
  Tg(S, t) { return S.p.mode === "step" ? S.p.Tg : S.p.Tg + 50 * Math.sin(S.res.w * t); },
  step(S, dt) { const n = Math.max(1, Math.ceil(dt / (S.res.tau / 20))), h = dt / n; for (let i = 0; i < n; i++) { const Tg = this.Tg(S, S.t + h / 2); S.Tb = Tg + (S.Tb - Tg) * Math.exp(-h / S.res.tau); S.t += h; } if (!S.hist.length || S.t - S.hist.at(-1)[0] > Math.min(S.res.tau / 10, 0.05)) S.hist.push([S.t, this.Tg(S, S.t), S.Tb]); if (S.hist.length > 3000) S.hist.shift(); if (S.p.mode === "step" && S.t > 8 * S.res.tau) S.stop(); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, y = h / 2, x0 = 20, x1 = w * .55;
    D.box(ctx, x0, y - 50, x1 - x0, 100, "rgba(254,215,170,.4)", "#9a3412");
    for (let i = 0; i < 5; i++) { const off = (S.t * S.p.U * 30 + i * 40) % (x1 - x0 - 40); D.arrow(ctx, x0 + 10 + off, y - 35 + i * 17, x0 + 34 + off, y - 35 + i * 17, "rgba(194,65,12,.5)", 1.5, 5); }
    ctx.strokeStyle = "#6b7280"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo((x0 + x1) / 2, 10); ctx.lineTo((x0 + x1) / 2, y); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = VLab.heatT(S.Tb, 25, S.p.Tg + 50); ctx.beginPath(); ctx.arc((x0 + x1) / 2, y, 8, 0, 7); ctx.fill(); ctx.strokeStyle = "#111"; ctx.stroke();
    D.text(ctx, "gas " + this.Tg(S, S.t).toFixed(1) + "°C, " + S.p.U + " m/s", x0 + 6, y + 40, { size: 11 });
    const x = w * .6;
    D.text(ctx, "indicated", x, 40, { size: 12, color: "#6b7280" }); D.text(ctx, S.Tb.toFixed(1) + " °C", x, 66, { size: 24, bold: true, color: "#c2410c" });
    D.text(ctx, "true gas " + this.Tg(S, S.t).toFixed(1) + " °C", x, 96, { size: 13 });
    D.text(ctx, "error " + (S.Tb - this.Tg(S, S.t)).toFixed(1) + " K", x, 118, { size: 13, color: "#b91c1c" });
  },
  readouts: S => [["t", S.t.toFixed(2), "s"], ["Indicated T", S.Tb.toFixed(1), "°C"], ["Gas T", S.cfg.Tg(S, S.t).toFixed(1), "°C"], ["Nominal bead D", "1.0", "mm"]],
  plots: [{ id: "r", title: "Response", make: S => ({ xlabel: "t (s)", ylabel: "T (°C)", legend: "br", series: [{ name: "gas (true)", dash: true, pts: S.hist.map(p => [p[0], p[1]]) }, { name: "thermocouple", pts: S.hist.map(p => [p[0], p[2]]) }, { name: "readings", type: "scatter", pts: S.rows.map(r => [r[0], r[1]]) }], hlines: S.p.mode === "step" ? [{ y: 25 + 0.632 * (S.p.Tg - 25), label: "63.2 %" }] : [] }) },
    { id: "b", title: "Frequency response for your bead", make(S) { const fs = VLab.logspace(0.005, 20, 100); return { xlabel: "frequency (Hz)", ylabel: "amplitude ratio", logx: true, ylim: [0, 1.05], series: [{ name: "1/√(1+ω²τ²)", pts: fs.map(f => [f, 1 / Math.sqrt(1 + (2 * Math.PI * f * S.res.tau) ** 2)]) }], vlines: [{ x: S.p.f, label: "now" }] }; } }],
  record: { cols: ["t (s)", "T<sub>indicated</sub> (°C)"], dp: [2, 1], button: "Record reading", row: S => [+S.t.toFixed(2), VLab.meas(S.Tb, .1, .1)] },
  checks: [{ label: "Time constant τ at the current velocity", unit: "s", answer: S => S.res.tau, tol: .08 },
    { label: "Heat transfer coefficient h", unit: "W/m²K", answer: S => S.res.h, tol: .12 },
    { label: "Amplitude ratio at the current frequency", unit: "", answer: S => S.res.AR, tol: .06 },
    { label: "True bead diameter (from τ)", unit: "mm", answer: S => S.h.D, tol: .1 }],
  viva: [["Why does τ fall when the gas velocity increases?", "h rises (Nu ∝ Re<sup>1/2</sup> approximately), and τ = ρcD/(6h)."],
    ["How long until a step response is within 1% of the final value?", "About 4.6τ, since e<sup>−4.6</sup> ≈ 0.01."],
    ["Why is a fine-wire thermocouple used in turbulence measurements?", "A tiny D gives a very small τ, so high-frequency fluctuations are not smoothed out."],
    ["Besides lag, what other error affects thermocouples in hot gases?", "Radiation exchange with cooler walls and conduction along the lead wires. A radiation shield and long immersion help."]]
});
