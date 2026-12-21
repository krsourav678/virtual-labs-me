VLab.lab({
  id: "steam-nozzle", no: "7", title: "Flow through a Steam Nozzle: Critical Pressure Ratio", unit: "Unit 2 · First law of thermodynamics",
  blurb: "Lower the back pressure on a convergent steam nozzle and watch the mass flow rise, then choke. Find the critical pressure ratio and the discharge coefficient.",
  aim: "To study the flow of steam through a <b>convergent nozzle</b>, find the <b>critical pressure ratio</b> at which the flow chokes, and determine the nozzle's discharge coefficient.",
  theory: `<p>Dry saturated or superheated steam at p₀ expands through a convergent nozzle (throat area A = 5 mm², about 2.5 mm diameter) into a chamber whose back pressure p<sub>b</sub> can be lowered. For isentropic, steady flow:</p>
  <div class="eq">V = √[2(h₀ − h)] &nbsp;&nbsp; ṁ = A V / v</div>
  <p>As p<sub>b</sub> falls, ṁ rises until the throat reaches the speed of sound. After that, lowering p<sub>b</sub> further has no effect: the nozzle is <b>choked</b>.</p>
  <div class="eq">Critical ratio p*/p₀ = [2/(n+1)]<sup>n/(n−1)</sup>: &nbsp; superheated steam n ≈ 1.3 → 0.546; &nbsp; dry saturated n ≈ 1.135 → 0.577</div>
  <p>Actual flow is measured by condensing and weighing the steam over a timed interval. C<sub>d</sub> = ṁ<sub>actual</sub>/ṁ<sub>isentropic</sub>.</p>`,
  procedure: ["Set the supply condition. Start with the back pressure equal to p₀ (no flow).", "Lower p<sub>b</sub> in steps. At each step weigh the condensate collected in 2 minutes.", "Plot ṁ against p<sub>b</sub>/p₀. Find where it stops rising.", "Compute the isentropic flow at that point using the lab steam table, then find C<sub>d</sub>."],
  hidden: r => ({ Cd: r.range(0.94, 0.98) }),
  params: [{ id: "p0", label: "Supply pressure p₀", unit: "kPa", min: 300, max: 1000, step: 10, value: 700 }, { id: "sup", label: "Supply steam", type: "seg", options: [["sat", "Dry saturated"], ["sh", "Superheated (+100 °C)"]], value: "sh" },
    { id: "rb", label: "Back pressure ratio p_b/p₀", min: 0.1, max: 1, step: 0.01, value: 0.8 }],
  G(S, P) { const st = VLab.steam, s0 = S._s0; const e = st.ps(P, s0.s); const V = Math.sqrt(Math.max(0, 2000 * (s0.h - e.h))); return V / e.v; },
  compute(S) { const st = VLab.steam, p0 = S.p.p0; S._s0 = S.p.sup === "sat" ? st.px(p0, 1) : st.pt(p0, st.Tsat(p0) + 100); const ratios = VLab.linspace(0.3, 0.99, 140); let best = 0, rc = 1; ratios.forEach(r => { const g = this.G(S, r * p0); if (g > best) { best = g; rc = r; } }); const r = Math.max(S.p.rb, rc); const A = 5e-6; const mis = A * this.G(S, r * p0); S.res = { rc, mis, mact: mis * S.h.Cd, choked: S.p.rb <= rc, m2: mis * S.h.Cd * 120 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, cy = h / 2, x0 = 30, xt = w * 0.42, x1 = w - 30;
    D.box(ctx, x0, cy - 60, xt - x0 - 60, 120, "rgba(248,113,113,.25)", "#475569", 2); D.text(ctx, "p₀ = " + S.p.p0 + " kPa", x0 + 6, cy - 68, { size: 11 });
    ctx.fillStyle = "#cbd5e1"; ctx.beginPath(); ctx.moveTo(xt - 60, cy - 60); ctx.quadraticCurveTo(xt - 20, cy - 60, xt, cy - 10); ctx.lineTo(xt, cy - 70); ctx.lineTo(xt - 60, cy - 70); ctx.fill(); ctx.beginPath(); ctx.moveTo(xt - 60, cy + 60); ctx.quadraticCurveTo(xt - 20, cy + 60, xt, cy + 10); ctx.lineTo(xt, cy + 70); ctx.lineTo(xt - 60, cy + 70); ctx.fill();
    D.box(ctx, xt, cy - 60, x1 - xt, 120, "rgba(226,232,240,.6)", "#475569", 2); D.text(ctx, "p_b = " + (S.p.rb * S.p.p0).toFixed(0) + " kPa", xt + 8, cy - 68, { size: 11 });
    const len = 40 + 120 * r.mact / (5e-6 * this.G(S, r.rc * S.p.p0) * S.h.Cd); for (let k = 0; k < 5; k++) { const y = cy - 20 + k * 10, spread = (k - 2) * (S.p.rb < r.rc ? 12 : 4); ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xt - 50, y * 0.3 + cy * 0.7); ctx.lineTo(xt, cy + (k - 2) * 3); ctx.lineTo(xt + len, cy + (k - 2) * 3 + spread); ctx.stroke(); } ctx.lineWidth = 1;
    if (r.choked) D.text(ctx, "CHOKED: sonic at throat", xt + 10, cy + 80, { size: 13, bold: true, color: "#b91c1c" });
    D.text(ctx, "condensate in 2 min: " + (r.m2 * 1000).toFixed(1) + " g", x1, h - 10, { align: "right", size: 13, bold: true, color: "#c2410c" });
  },
  readouts: S => [["Supply T", (S._s0.T).toFixed(1), "°C"], ["p_b", (S.p.rb * S.p.p0).toFixed(0), "kPa"], ["Condensate (2 min)", (S.res.m2 * 1000).toFixed(1), "g"], ["Throat area", 20, "mm²"]],
  plots: [{ id: "m", title: "Mass flow vs back-pressure ratio", make(S) { const rs = VLab.linspace(0.1, 1, 90), A = 5e-6; const th = rs.map(r => [r, A * S.cfg.G(S, Math.max(r, S.res.rc) * S.p.p0) * 1000]); return { xlabel: "p_b/p₀", ylabel: "ṁ (g/s)", series: [{ name: "isentropic", dash: true, pts: th }, { name: "readings", type: "scatter", pts: S.rows.filter(r => r[0] === S.p.p0 && r[1] === S.p.sup).map(r => [r[2], r[3] / 120]) }], vlines: [{ x: S.res.rc, label: "critical" }] }; } }],
  record: { cols: ["p₀ (kPa)", "supply", "p<sub>b</sub>/p₀", "m in 2 min (g)"], dp: [0, null, 2, 1], row: S => [S.p.p0, S.p.sup, S.p.rb, VLab.meas(S.res.m2 * 1000, 0.3, 0.1)] },
  checks: [{ label: "Critical pressure ratio for the current supply", unit: "", answer: S => S.res.rc, tol: .03 }, { label: "Discharge coefficient C<sub>d</sub>", unit: "", answer: S => S.h.Cd, tol: .02 }],
  viva: [["Why does the flow choke?", "When the throat velocity reaches the local speed of sound, pressure changes downstream can't travel upstream to the throat."],
    ["Why is the critical ratio different for saturated and superheated steam?", "The isentropic index differs: about 1.135 for wet/saturated steam and 1.3 for superheated."],
    ["What is supersaturation in steam nozzles?", "Expansion is so fast that the vapour doesn't condense when it crosses the saturation line, so it stays metastable and the flow rises slightly above the equilibrium value."],
    ["Why is a convergent–divergent nozzle used in turbines?", "To accelerate the steam to supersonic speed when the pressure ratio is below critical."]]
});
