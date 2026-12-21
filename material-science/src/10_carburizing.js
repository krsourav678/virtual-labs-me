VLab.lab({
  id: "carburizing-diffusion", no: "10", title: "Diffusion: Case Carburizing of Steel", unit: "Unit 4 · Microstructure",
  blurb: "Pack-carburize a low-carbon steel gear. Choose temperature and time, watch the carbon profile grow by Fick's second law, and find the case depth.",
  aim: "To apply <b>Fick's second law</b> to <b>case carburizing</b>, and to determine the time and temperature required to reach a specified carbon content at a given depth.",
  theory: `<div class="eq">(C<sub>x</sub> − C₀)/(C<sub>s</sub> − C₀) = 1 − erf(x / (2√(Dt)))</div>
  <div class="eq">D = D₀ exp(−Q/RT), carbon in γ-iron: D₀ = 2.3 × 10⁻⁵ m²/s, Q = 148 kJ/mol</div>
  <p>C₀ = 0.15% (base steel), C<sub>s</sub> = 1.0% (surface, held by the carburizing atmosphere). <b>Effective case depth</b> is often taken where carbon falls to 0.40%. Since x ∝ √(Dt), doubling the depth needs four times the time.</p>`,
  procedure: ["Choose temperature and time. Read the carbon profile.", "Find the depth where C = 0.40%.", "Find the time needed for a 1.0 mm case at 925 °C.", "See how raising the temperature shortens the time."],
  hidden: r => ({ x: r.pick([0.6, 0.8, 1.0, 1.2, 1.5]) }),
  params: [{ id: "T", label: "Carburizing temperature", unit: "°C", min: 850, max: 1000, step: 5, value: 925 }, { id: "t", label: "Time", unit: "h", min: 0.5, max: 24, step: 0.5, value: 6 }],
  erf(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; },
  compute(S) { const T = S.p.T + 273.15, D = 2.3e-5 * Math.exp(-148e3 / (8.314 * T)), Dt = D * S.p.t * 3600, C = x => 0.15 + 0.85 * (1 - this.erf(x / 1000 / (2 * Math.sqrt(Dt)))), z40 = 0.7059 * 0 + (() => { let lo = 0, hi = 0.5; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (1 - this.erf(m) > (0.4 - 0.15) / 0.85) lo = m; else hi = m; } return lo; })();
    const depth = z40 * 2 * Math.sqrt(Dt) * 1000, treq = (S.h.x / 1000 / (2 * z40)) ** 2 / (2.3e-5 * Math.exp(-148e3 / (8.314 * (925 + 273.15)))) / 3600; S.res = { D, C, depth, treq }; },
  draw(ctx, w, h, S) { const D = VLab.draw, x0 = 20, y0 = 20, W = w * 0.45, H = h - 40; for (let i = 0; i < W; i++) { const x = i / W * 3, c = S.res.C(x), t = (c - 0.15) / 0.85; ctx.fillStyle = `rgb(${Math.round(150 + 80 * t)},${Math.round(150 - 60 * t)},${Math.round(160 - 100 * t)})`; ctx.fillRect(x0 + i, y0, 1, H); } ctx.strokeStyle = "#111"; ctx.strokeRect(x0, y0, W, H);
    const dx = x0 + S.res.depth / 3 * W; ctx.strokeStyle = "#fff"; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(dx, y0); ctx.lineTo(dx, y0 + H); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, "case 0.40% C at " + S.res.depth.toFixed(2) + " mm", dx + 4, y0 + 14, { size: 11, color: "#fff", bold: true });
    D.text(ctx, "surface", x0, y0 + H + 12, { size: 10 }); D.text(ctx, "3 mm", x0 + W - 20, y0 + H + 12, { size: 10 }); D.text(ctx, "D = " + S.res.D.toExponential(3) + " m²/s", w * 0.58, 40, { size: 13, bold: true }); D.text(ctx, "Case depth (0.40% C): " + S.res.depth.toFixed(3) + " mm", w * 0.58, 66, { size: 13, bold: true, color: "#c2410c" }); D.text(ctx, "Your target case: " + S.h.x + " mm at 925 °C", w * 0.58, 96, { size: 12 }); },
  canvasH: 220,
  readouts: S => [["Diffusivity D", S.res.D.toExponential(3), "m²/s"], ["Case depth (0.40% C)", S.res.depth.toFixed(3), "mm"], ["Carbon at 0.5 mm", S.res.C(0.5).toFixed(3), "%"]],
  plots: [{ id: "p", title: "Carbon profile", make: S => ({ xlabel: "depth (mm)", ylabel: "% C", xlim: [0, 3], ylim: [0, 1.1], series: [{ name: "C(x)", pts: VLab.linspace(0, 3, 150).map(x => [x, S.res.C(x)]) }], hlines: [{ y: 0.4, label: "0.40%" }] }) }],
  record: { cols: ["T (°C)", "t (h)", "case depth (mm)"], dp: [0, 1, 3], row: S => [S.p.T, S.p.t, S.res.depth] },
  checks: [{ label: "Diffusion coefficient at the current temperature", unit: "×10⁻¹¹ m²/s", answer: S => S.res.D * 1e11, tol: .02 }, { label: "Case depth at the current settings", unit: "mm", answer: S => S.res.depth, tol: .03 }, { label: "Time at 925 °C for your target case depth", unit: "h", answer: S => S.res.treq, tol: .04 }],
  viva: [["Why is carburizing done in the austenite range?", "Carbon solubility in austenite is high (up to 2.14%), and diffusion is fast at that temperature."],
    ["Why is the part quenched after carburizing?", "To transform the high-carbon case to hard martensite while the low-carbon core stays tough."],
    ["Why does doubling the case depth need four times the time?", "Penetration depth scales with √(Dt)."],
    ["Name other surface-hardening processes.", "Nitriding, carbonitriding, induction and flame hardening."]]
});
