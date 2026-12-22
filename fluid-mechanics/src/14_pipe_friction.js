VLab.lab({
  id: "pipe-friction", no: "14", title: "Major Losses: Friction Factor and the Moody Chart", unit: "Unit 5 · Flow through pipes", std: true,
  blurb: "Three test pipes (smooth PVC, galvanised iron, old rusty GI). Measure head loss over 1.5 m, get f against Re and place it on the Moody chart.",
  aim: "To determine the <b>Darcy friction factor</b> for flow through pipes of different diameter and roughness, and to compare it with the <b>Moody chart</b> (Colebrook equation).",
  theory: `<p>Water at 25 °C flows through a horizontal test pipe. A differential pressure transducer measures Δp between tappings L = 1.5 m apart. The flow rate is measured by timing a 10 L collection.</p>
  <div class="eq">h<sub>f</sub> = Δp/ρg &nbsp;&nbsp; Darcy–Weisbach: h<sub>f</sub> = f (L/D) V²/2g &nbsp;⇒&nbsp; f = 2gDh<sub>f</sub>/(LV²)</div>
  <div class="eq">Laminar: f = 64/Re &nbsp;&nbsp; Turbulent (Colebrook): 1/√f = −2 log₁₀[ (ε/D)/3.7 + 2.51/(Re√f) ]</div>
  <p class="note">Smooth pipes follow Blasius (f = 0.3164 Re<sup>−0.25</sup>) at moderate Re. Rough pipes level off at a constant f (fully rough regime), where f depends only on ε/D. From that plateau you can back-calculate the pipe's roughness.</p>
  <p><b>Choices:</b> water temperature changes ν (about 2.5% per °C), so the same flow gives a different Re — hot water reaches turbulence at a lower flow. A longer distance between tappings gives a larger, more accurate Δp. Always use your own L and the ν at the measured temperature.</p>`,
  procedure: ["Select a pipe. Open the valve to a low flow.", "At steady flow, record the time for 10 L and the transducer Δp.", "Repeat for 8–10 flows up to the maximum.", "Compute V, Re, h<sub>f</sub> and f. Plot f against Re on log–log axes over the Moody curves.", "Estimate ε for each pipe from the Colebrook equation."],
  hidden: r => ({ e: { pvc: r.range(0.0015, 0.005), gi: r.range(0.1, 0.2), rust: r.range(0.5, 1.0) } }),
  params: [{ id: "p", label: "Test pipe", type: "seg", options: [["pvc", "PVC, D 15 mm"], ["gi", "GI, D 20 mm"], ["rust", "Old GI, D 25 mm"]], value: "gi" },
    { id: "Q", label: "Valve (flow rate)", unit: "L/s", min: 0.005, max: 0.9, step: 0.005, value: 0.4 },
    { id: "Tw", label: "Water temperature", unit: "°C", min: 10, max: 60, step: 1, value: 25 },
    { id: "Lt", label: "Distance between pressure tappings", type: "seg", options: [["1", "1.0 m"], ["1.5", "1.5 m"], ["2", "2.0 m"]], value: "1.5" }],
  D: { pvc: 0.015, gi: 0.02, rust: 0.025 },
  fric(Re, r) { if (Re < 2300) return 64 / Re; let f = 0.02; for (let i = 0; i < 40; i++) f = Math.pow(-2 * Math.log10(r / 3.7 + 2.51 / (Re * Math.sqrt(f))), -2); if (Re < 4000) { const fl = 64 / 2300, t = (Re - 2300) / 1700; return fl + (f - fl) * t; } return f; },
  compute(S) { const Lt = +S.p.Lt, D = this.D[S.p.p], w = VLab.water(VLab.K(S.p.Tw)), Q = S.p.Q / 1000, V = Q / (Math.PI * D * D / 4), Re = V * D / w.nu, eps = S.h.e[S.p.p] / 1000, f = this.fric(Re, eps / D), hf = f * Lt / D * V * V / 19.62; S.res = { D, V, Re, f, hf, dp: 1000 * 9.81 * hf * 0.997, t10: 0.01 / Q, eD: eps / D }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cy = h / 2, x0 = 30, x1 = w - 30, R = 8 + this.D[S.p.p] * 600;
    ctx.fillStyle = ({ pvc: "#e2e8f0", gi: "#94a3b8", rust: "#9a6b4b" })[S.p.p]; ctx.fillRect(x0, cy - R - 5, x1 - x0, 2 * R + 10);
    ctx.fillStyle = "rgba(59,130,246,.45)"; ctx.fillRect(x0, cy - R, x1 - x0, 2 * R);
    if (S.p.p === "rust") { ctx.fillStyle = "#7c4a2d"; for (let i = 0; i < 80; i++) { const x = x0 + (i * 53 % (x1 - x0)); ctx.fillRect(x, cy - R, 3, 2 + (i % 3)); ctx.fillRect(x + 7, cy + R - 3, 3, 3); } }
    const tu = S.res.Re > 3000; for (let k = 0; k < 7; k++) { const X = x0 + ((S.t * S.res.V * 60 + k * (x1 - x0) / 7) % (x1 - x0 - 20)); if (tu) { ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(X, cy + Math.sin(S.t * 5 + k) * R * 0.4, 5, 0, 5); ctx.stroke(); } else D.arrow(ctx, X, cy, X + 16, cy, "rgba(255,255,255,.8)", 1.5, 5); }
    const ta = x0 + (x1 - x0) * 0.15, tb = x0 + (x1 - x0) * 0.85; [ta, tb].forEach(x => { ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(x, cy - R - 5); ctx.lineTo(x, 40); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(ta, 40); ctx.lineTo(tb, 40); ctx.stroke(); D.box(ctx, (ta + tb) / 2 - 60, 22, 120, 36, "#111827", "#111827"); D.text(ctx, "Δp " + (S.res.dp / 1000).toFixed(3) + " kPa", (ta + tb) / 2, 40, { align: "center", size: 13, bold: true, color: "#4ade80" });
    D.text(ctx, "L = 1.5 m between tappings", (ta + tb) / 2, cy + R + 22, { align: "center", size: 11, color: "#374151" });
    D.text(ctx, S.res.Re < 2300 ? "laminar" : S.res.Re < 4000 ? "transitional" : "turbulent", x1, h - 10, { align: "right", size: 12, bold: true });
  },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  readouts: S => [["Time for 10 L", S.res.t10.toFixed(1), "s"], ["Δp transducer", (S.res.dp / 1000).toFixed(3), "kPa"], ["Pipe D", S.res.D * 1000, "mm"], ["Water", "25 °C", ""]],
  plots: [{ id: "m", title: "Moody chart with your readings", height: 300, make(S) { const Re = VLab.logspace(600, 2e6, 120), c = S.cfg; const curves = [0, 1e-4, 1e-3, 5e-3, 0.02, 0.05].map(r => ({ name: r ? "ε/D " + r : "smooth", width: 1.2, dash: r > 0, pts: Re.filter(x => x > 4000).map(x => [x, c.fric(x, r)]) })); curves.push({ name: "laminar 64/Re", color: "#111", pts: Re.filter(x => x < 3000).map(x => [x, 64 / x]) });
    const w = VLab.water(298.15); const pts = S.rows.filter(r => r[0] === S.p.p).map(r => { const D = c.D[r[0]], V = 0.01 / r[1] / (Math.PI * D * D / 4); return [V * D / w.nu, 2 * 9.81 * D * (r[2] * 1000 / (997 * 9.81)) / (1.5 * V * V)]; });
    curves.push({ name: "your readings", type: "scatter", pts, color: "#c2410c" }); return { xlabel: "Re", ylabel: "f", logx: true, logy: true, xlim: [600, 2e6], ylim: [0.007, 0.12], legend: "right", series: curves }; } }],
  record: { cols: ["pipe", "t<sub>10L</sub> (s)", "Δp (kPa)", "T (°C)", "L (m)"], dp: [null, 2, 3, 0, 1], row: S => [S.p.p, VLab.meas(S.res.t10, S.res.t10 * 0.004, 0.01), VLab.meas(S.res.dp / 1000, S.res.dp / 1000 * 0.005 + 0.002, 0.001), S.p.Tw, +S.p.Lt] },
  checks: [{ label: "Friction factor f from your last reading", unit: "", answer: S => { const r = S.rows.at(-1); if (!r) return NaN; const D = S.cfg.D[r[0]], V = 0.01 / r[1] / (Math.PI * D * D / 4); return 2 * 9.81 * D * (r[2] * 1000 / (997 * 9.81)) / (r[4] * V * V); }, tol: .03 },
    { label: "Reynolds number of your last reading", unit: "", answer: S => { const r = S.rows.at(-1); if (!r) return NaN; const D = S.cfg.D[r[0]], V = 0.01 / r[1] / (Math.PI * D * D / 4); return V * D / VLab.water(VLab.K(r[3])).nu; }, tol: .03 },
    { label: "Roughness ε of the current pipe", unit: "mm", answer: S => S.h.e[S.p.p], tol: .4 }],
  checkNote: "ε is hard to pin down, so the tolerance is ±40%. Use your highest-Re readings on the rough pipes.",
  viva: [["Why does f become independent of Re for rough pipes at high Re?", "The viscous sublayer becomes thinner than the roughness height, so the roughness elements shed eddies directly and viscosity no longer matters."],
    ["Why does f fall with Re in laminar flow?", "Wall shear ∝ μV/D, while f is defined relative to ρV². The ratio scales as 1/Re."],
    ["Why use the Darcy rather than the Fanning friction factor?", "Both work: Darcy f = 4 × Fanning f. Moody charts in Indian textbooks use Darcy's form."],
    ["How does ageing change pipe friction?", "Corrosion and scale increase ε and reduce D, both of which raise f and hf. Old mains lose capacity this way."]]
});
