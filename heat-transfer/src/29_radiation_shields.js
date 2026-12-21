VLab.lab({
  id: "radiation-shields", no: "29", title: "Radiation Shields", unit: "Unit 8 · Radiation",
  blurb: "Insert thin low-ε shields between two plates and watch the heat flux collapse. Shield temperatures and the resistance network.",
  aim: "To study the effect of <b>radiation shields</b> on net radiative exchange between two large parallel plates, and to find the shield temperatures from the radiation resistance network.",
  theory: `<p>For two infinite parallel grey plates the network has two surface resistances and one space resistance (per unit area):</p>
  <div class="eq">q = σ(T₁⁴ − T₂⁴) / (1/ε₁ + 1/ε₂ − 1)</div>
  <div class="eq">With N shields (emissivity ε<sub>s</sub> on both sides): q<sub>N</sub> = σ(T₁⁴ − T₂⁴) / [(1/ε₁ + 1/ε₂ − 1) + N(2/ε<sub>s</sub> − 1)]</div>
  <p>Each shield adds two surface resistances, (1−ε<sub>s</sub>)/ε<sub>s</sub> each, plus a space resistance of 1. Because the same q crosses every resistance, each shield's T⁴ lies in proportion along the network.</p>
  <p class="note">Spacecraft multilayer insulation (MLI), cryogenic Dewars and furnace heat shields all use stacks of thin, highly reflective (ε ≈ 0.03) foils.</p>`,
  procedure: ["Set T₁, T₂ and the plate emissivities.", "Record q with N = 0, 1, 2, … shields.", "Plot q<sub>N</sub>/q₀ against N. Compare ε<sub>s</sub> = 0.05 and 0.8.", "Find the temperature of the first shield and check it."],
  params: [{ id: "T1", label: "Hot plate T₁", unit: "K", min: 300, max: 1500, step: 5, value: 800 },
    { id: "T2", label: "Cold plate T₂", unit: "K", min: 4, max: 600, step: 1, value: 300 },
    { id: "e1", label: "ε₁", min: 0.02, max: 1, step: 0.01, value: 0.8 },
    { id: "e2", label: "ε₂", min: 0.02, max: 1, step: 0.01, value: 0.8 },
    { id: "N", label: "Number of shields N", min: 0, max: 10, step: 1, value: 1 },
    { id: "es", label: "Shield emissivity ε<sub>s</sub>", min: 0.02, max: 1, step: 0.01, value: 0.05 }],
  compute(S) {
    const { T1, T2, e1, e2, N, es } = S.p, sg = 5.67e-8, R0 = 1 / e1 + 1 / e2 - 1, Rs = 2 / es - 1;
    const q = sg * (T1 ** 4 - T2 ** 4) / (R0 + N * Rs), q0 = sg * (T1 ** 4 - T2 ** 4) / R0;
    const Ts = []; let Eb = sg * T1 ** 4 - q * ((1 - e1) / e1 + 1 + (1 - es) / es);
    for (let i = 0; i < N; i++) { Ts.push(Math.pow(Eb / sg, .25)); Eb -= q * (2 * (1 - es) / es + 1); }
    S.res = { q, q0, Ts, ratio: q / q0 };
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, N = S.p.N, x0 = 40, x1 = w - 40, y0 = 30, y1 = h - 50, lo = Math.min(S.p.T1, S.p.T2), hi = Math.max(S.p.T1, S.p.T2) + 1;
    const xs = [x0]; for (let i = 0; i < N; i++) xs.push(x0 + (x1 - x0) * (i + 1) / (N + 1)); xs.push(x1);
    const Ts = [S.p.T1, ...S.res.Ts, S.p.T2];
    xs.forEach((x, i) => { const end = i === 0 || i === xs.length - 1; ctx.fillStyle = VLab.heatT(Ts[i], lo, hi); ctx.fillRect(x - (end ? 10 : 2), y0, end ? 20 : 4, y1 - y0); D.text(ctx, Ts[i].toFixed(0) + " K", x, y1 + 14, { align: "center", size: 11, bold: end }); });
    for (let i = 0; i < xs.length - 1; i++) { const len = Math.max(4, (xs[i + 1] - xs[i]) * .55); for (let k = 0; k < 3; k++) D.arrow(ctx, xs[i] + 12, y0 + (y1 - y0) * (k + 1) / 4, xs[i] + 12 + len * Math.min(1, 0.3 + S.res.ratio), y0 + (y1 - y0) * (k + 1) / 4, "rgba(234,88,12,.7)", 1.5, 6); }
    D.text(ctx, "q = " + VLab.fmt(S.res.q, 4) + " W/m²   (" + (100 * S.res.ratio).toFixed(1) + "% of unshielded)", w / 2, 14, { align: "center", size: 13, bold: true });
  },
  readouts: S => [["q (N shields)", VLab.fmt(S.res.q, 4), "W/m²"], ["q without shields", VLab.fmt(S.res.q0, 4), "W/m²"], ["Reduction", (100 * (1 - S.res.ratio)).toFixed(2), "%"], ["First shield T", S.res.Ts.length ? S.res.Ts[0].toFixed(1) : "—", "K"]],
  plots: [{ id: "n", title: "q_N / q_0 vs number of shields", make(S) { const R0 = 1 / S.p.e1 + 1 / S.p.e2 - 1; const f = es => Array.from({ length: 11 }, (_, n) => [n, R0 / (R0 + n * (2 / es - 1))]); return { xlabel: "N", ylabel: "q_N/q_0", logy: true, series: [{ name: "ε_s = " + S.p.es, pts: f(S.p.es) }, { name: "ε_s = 0.8", dash: true, pts: f(0.8) }, { name: "ε_s = 0.03 (MLI foil)", dash: true, pts: f(0.03) }, { name: "readings", type: "scatter", pts: S.rows.map(r => [r[0], r[2]]) }] }; } }],
  record: { cols: ["N", "q (W/m²)", "q/q₀"], dp: [0, 2, 4], row: S => [S.p.N, S.res.q, S.res.ratio] },
  checks: [{ label: "Net flux q with the current shields", unit: "W/m²", answer: S => S.res.q, tol: .02 }, { label: "Temperature of the first shield", unit: "K", answer: S => S.res.Ts.length ? S.res.Ts[0] : NaN, tol: .01, unavailable: "set N ≥ 1" }],
  viva: [["Why is a single low-ε shield so effective?", "It adds 2/ε<sub>s</sub> − 1 ≈ 39 units of resistance for ε<sub>s</sub> = 0.05, far more than the unshielded 1/ε₁ + 1/ε₂ − 1."],
    ["Is the shield temperature the arithmetic mean of T₁ and T₂?", "No. With equal emissivities it's the mean of T⁴, so T<sub>s</sub> = [(T₁⁴ + T₂⁴)/2]<sup>1/4</sup>, closer to the hot side."],
    ["Why are thermocouples in hot gas streams shielded?", "To stop them radiating to cold walls, which makes them read low."],
    ["What limits MLI performance in practice?", "Conduction through spacer contacts and residual gas, and edge and seam losses."]]
});
