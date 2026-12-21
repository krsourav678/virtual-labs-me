VLab.lab({
  id: "fin-optimiser", no: "10", title: "Fin Design Optimiser", unit: "Unit 2 · Extended surfaces",
  blurb: "Fixed metal budget: find the fin thickness that removes the most heat, and see when fins stop paying off.",
  aim: "To find the <b>optimum thickness</b> of a straight rectangular fin for a fixed amount of material (fixed profile area A<sub>p</sub> = t·L), and to understand when fins are worthwhile.",
  theory: `<p>For a fixed mass of metal, a thin fin is long but has little cross-section to conduct along, so its efficiency is poor. A thick fin is short and has little surface area. In between there is an optimum.</p>
  <div class="eq">Q′ = √(2hk t)·θ<sub>b</sub>·tanh(m L<sub>c</sub>), &nbsp; m = √(2h/kt), &nbsp; L<sub>c</sub> = A<sub>p</sub>/t + t/2</div>
  <div class="eq">Optimum (Schmidt): m L<sub>c</sub> ≈ 1.419 &nbsp;⇒&nbsp; t<sub>opt</sub> ≈ 0.791·(h A<sub>p</sub>²/k)<sup>1/3</sup></div>
  <p class="note">The fin is only worth adding if the effectiveness ε = Q<sub>fin</sub>/(h t θ<sub>b</sub>) is well above 2. The rule of thumb is that fins pay off when Bi = h(t/2)/k ≪ 1, which is why they appear on the gas side of heat exchangers, not the water side.</p>`,
  procedure: ["Pick the material and the profile area (metal budget).", "Your apparatus has an unknown h. Sweep t from thin to thick and record Q′ each time.",
    "Find t<sub>opt</sub> from your table, then compare it with the formula using the h shown by the anemometer reading.", "Try water-side h (≈ 2000) and see the effectiveness collapse."],
  hidden: r => ({ h: r.range(25, 70) }),
  params: [
    { id: "mat", label: "Material", type: "select", options: VLab.matOptions(["copper", "aluminium", "steel", "ss"]), value: "aluminium" },
    { id: "Ap", label: "Profile area A<sub>p</sub> = t·L", unit: "mm²", min: 20, max: 1000, step: 5, value: 150 },
    { id: "t", label: "Fin thickness t", unit: "mm", min: 0.2, max: 12, step: 0.1, value: 2 },
    { id: "hmode", label: "Convection", type: "seg", options: [["air", "Air (your apparatus)"], ["water", "Water (h = 2000)"]], value: "air" },
    { id: "Tb", label: "Base excess θ<sub>b</sub>", unit: "K", min: 10, max: 150, step: 1, value: 60 }],
  hval(S) { return S.p.hmode === "air" ? S.h.h : 2000; },
  Q(S, tmm) { const k = VLab.materials[S.p.mat].k, h = this.hval(S), t = tmm / 1000, Lc = S.p.Ap / tmm / 1000 + t / 2, m = Math.sqrt(2 * h / (k * t)); return { Q: Math.sqrt(2 * h * k * t) * S.p.Tb * Math.tanh(m * Lc), mLc: m * Lc, L: S.p.Ap / tmm, eta: Math.tanh(m * Lc) / (m * Lc), eps: Math.sqrt(2 * h * k * t) * Math.tanh(m * Lc) / (h * t) }; },
  compute(S) {
    S.res = this.Q(S, S.p.t);
    const ts = VLab.logspace(0.05, 30, 400); let best = ts[0], bq = 0; ts.forEach(t => { const q = this.Q(S, t).Q; if (q > bq) { bq = q; best = t; } });
    S.res.topt = best; S.res.Qopt = bq; S.res.Bi = this.hval(S) * S.p.t / 2000 / VLab.materials[S.p.mat].k;
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, by = h - 30, bx = 40, sc = Math.min((h - 70) / Math.max(5, S.res.L + S.p.t), 6);
    D.box(ctx, bx - 30, by, w - 20, 22, "#7f1d1d"); D.text(ctx, "hot base, θ_b = " + S.p.Tb + " K", bx - 20, by + 11, { color: "#fff", size: 11 });
    const n = Math.max(1, Math.min(9, Math.floor((w - 100) / (S.p.t * sc + 22))));
    for (let j = 0; j < n; j++) {
      const x = bx + 20 + j * (w - 100) / n, tw = Math.max(2, S.p.t * sc), L = S.res.L * sc, steps = 30;
      const m = S.res.mLc / ((S.res.L + S.p.t / 2) / 1000);
      for (let i = 0; i < steps; i++) { const xx = (S.res.L / 1000) * i / steps; ctx.fillStyle = VLab.heat(Math.cosh(m * ((S.res.L + S.p.t / 2) / 1000 - xx)) / Math.cosh(S.res.mLc) * 0.9 + 0.05); ctx.fillRect(x, by - L * (i + 1) / steps, tw, L / steps + 1); }
      ctx.strokeStyle = "#374151"; ctx.strokeRect(x, by - L, tw, L);
    }
    D.text(ctx, "t = " + S.p.t + " mm, L = " + S.res.L.toFixed(1) + " mm  (same metal each time)", 10, 14, { size: 12, bold: true });
    D.text(ctx, "Q′ = " + S.res.Q.toFixed(1) + " W/m per fin", 10, 32, { size: 12, color: "#c2410c", bold: true });
  },
  readouts: S => [["Anemometer-based h", S.cfg.hval(S).toFixed(0), "W/m²K"], ["Fin length L", S.res.L.toFixed(1), "mm"], ["mL<sub>c</sub>", S.res.mLc.toFixed(3)], ["Q′ per fin", S.res.Q.toFixed(2), "W/m"], ["Efficiency η", S.res.eta.toFixed(3)], ["Effectiveness ε", S.res.eps.toFixed(2)], ["Biot (h t/2k)", VLab.fmt(S.res.Bi, 3)]],
  plots: [{ id: "q", title: "Heat removed vs thickness (fixed metal)", make(S) { const ts = VLab.logspace(0.1, 20, 200); return { xlabel: "t (mm)", ylabel: "Q′ (W/m)", logx: true, series: [{ name: "theory", color: "#9ca3af", pts: ts.map(t => [t, S.cfg.Q(S, t).Q]) }, { name: "your readings", type: "scatter", pts: S.rows.map(r => [r[1], r[3]]) }], marks: [{ x: S.p.t, y: S.res.Q, color: "#c2410c" }] }; } },
    { id: "e", title: "Efficiency and effectiveness", make(S) { const ts = VLab.logspace(0.1, 20, 200); return { xlabel: "t (mm)", ylabel: "η, ε/10", logx: true, series: [{ name: "η", pts: ts.map(t => [t, S.cfg.Q(S, t).eta]) }, { name: "ε / 10", pts: ts.map(t => [t, S.cfg.Q(S, t).eps / 10]) }], hlines: [{ y: 0.2, label: "ε = 2" }] }; } }],
  record: { cols: ["A<sub>p</sub> (mm²)", "t (mm)", "L (mm)", "Q′ (W/m)"], dp: [0, 2, 1, 2], row: S => [S.p.Ap, S.p.t, S.res.L, VLab.meas(S.res.Q, S.res.Q * .005, .01)] },
  checks: [{ label: "Optimum thickness for your apparatus (air)", unit: "mm", answer: S => { const m = S.p.hmode; S.p.hmode = "air"; S.cfg.compute(S); const t = S.res.topt; S.p.hmode = m; S.cfg.compute(S); return t; }, tol: .08 },
    { label: "Maximum heat removal Q′<sub>max</sub> (air)", unit: "W/m", answer: S => { const m = S.p.hmode; S.p.hmode = "air"; S.cfg.compute(S); const q = S.res.Qopt; S.p.hmode = m; S.cfg.compute(S); return q; }, tol: .03 }],
  viva: [["Why is there an optimum thickness for a given mass?", "A thin fin has high surface area but poor conduction along it (low η). A thick fin conducts well but is short. Q′ peaks in between, at mL<sub>c</sub> ≈ 1.42."],
    ["Why are fins on car radiators on the air side, not the coolant side?", "h of air is about 100 times lower, so the air side controls the overall resistance. Fins only make sense where h is low (ε ≫ 1)."],
    ["Why are real fins often tapered?", "The heat flow falls along the fin, so less cross-section is needed near the tip. A triangular or parabolic profile gives more Q per kg."],
    ["What does an effectiveness below 1 mean?", "The fin acts as insulation and the bare surface would lose more heat. That happens when Bi is large."]]
});
