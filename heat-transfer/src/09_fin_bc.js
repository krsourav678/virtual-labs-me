VLab.lab({
  id: "fin-tip-conditions", no: "9", title: "Fin Tip Boundary Conditions Compared", unit: "Unit 2 · Extended surfaces",
  blurb: "Infinite, insulated-tip, convective-tip and prescribed-tip fins side by side. When does the tip condition matter?",
  aim: "To compare the four classical fin solutions (infinitely long, insulated tip, convective tip, prescribed tip temperature), and to find when a real fin can be treated as infinitely long.",
  theory: `<p>All four solve θ″ − m²θ = 0 with θ = T − T<sub>∞</sub> and θ(0) = θ<sub>b</sub>. Only the tip condition differs. With M = √(hPkA)·θ<sub>b</sub>:</p>
  <div class="eq">Infinite: θ/θ<sub>b</sub> = e<sup>−mx</sup>, &nbsp; Q = M</div>
  <div class="eq">Insulated tip: θ/θ<sub>b</sub> = cosh m(L−x)/cosh mL, &nbsp; Q = M tanh mL</div>
  <div class="eq">Convective tip: Q = M [sinh mL + (h/mk) cosh mL] / [cosh mL + (h/mk) sinh mL]</div>
  <div class="eq">Prescribed tip θ<sub>L</sub>: Q = M [cosh mL − θ<sub>L</sub>/θ<sub>b</sub>] / sinh mL</div>
  <p class="note">Corrected length: a convective tip behaves like an insulated tip on a fin of length L<sub>c</sub> = L + d/4 (pin) or L + t/2 (plate). When mL ≥ 2.65, tanh mL ≥ 0.99, so the fin is effectively infinite.</p>`,
  procedure: ["Pick the geometry, material and h.", "Vary L and watch the four curves converge as mL grows.", "Record Q for each case at several L values.",
    "Find the length L<sub>99</sub> beyond which the insulated-tip Q is within 1% of the infinite-fin Q."],
  params: [
    { id: "geo", label: "Geometry", type: "seg", options: [["pin", "Pin fin"], ["plate", "Straight plate fin"]], value: "pin" },
    { id: "mat", label: "Material", type: "select", options: VLab.matOptions(["copper", "aluminium", "brass", "steel", "ss"]), value: "aluminium" },
    { id: "d", label: "Diameter d / thickness t", unit: "mm", min: 1, max: 25, step: 0.5, value: 5 },
    { id: "L", label: "Length L", unit: "mm", min: 5, max: 400, step: 1, value: 60 },
    { id: "h", label: "h", unit: "W/m²K", min: 2, max: 500, step: 1, value: 40 },
    { id: "Tb", label: "Base temperature", unit: "°C", min: 40, max: 300, step: 1, value: 100 },
    { id: "TL", label: "Prescribed tip T (case 4)", unit: "°C", min: 25, max: 300, step: 1, value: 50 },
    { id: "lc", label: "Use corrected length L<sub>c</sub> for the insulated-tip case", type: "check", value: false }],
  init(S) { S.Ti = 25; },
  compute(S) {
    const k = VLab.materials[S.p.mat].k, d = S.p.d / 1000, L = S.p.L / 1000, h = S.p.h;
    const [P, A] = S.p.geo === "pin" ? [Math.PI * d, Math.PI * d * d / 4] : [2 * (1 + d), d]; // plate per metre width
    const m = Math.sqrt(h * P / (k * A)), tb = S.p.Tb - S.Ti, tL = S.p.TL - S.Ti, M = Math.sqrt(h * P * k * A) * tb, a = h / (m * k);
    const Lc = S.p.lc ? L + (S.p.geo === "pin" ? d / 4 : d / 2) : L;
    const ch = Math.cosh, sh = Math.sinh;
    S.res = { k, m, M, mL: m * L, P, A,
      Q: [M, M * Math.tanh(m * Lc), M * (sh(m * L) + a * ch(m * L)) / (ch(m * L) + a * sh(m * L)), M * (ch(m * L) - tL / tb) / sh(m * L)],
      prof: [x => Math.exp(-m * x), x => ch(m * (Lc - x)) / ch(m * Lc), x => (ch(m * (L - x)) + a * sh(m * (L - x))) / (ch(m * L) + a * sh(m * L)), x => (tL / tb * sh(m * x) + sh(m * (L - x))) / sh(m * L)],
      L99: 2.6467 / m * 1000 };
    S.res.eta = S.res.Q[2] / (h * (P * L + A) * tb);
    S.res.eps = S.res.Q[2] / (h * A * tb);
  },
  names: ["infinite", "insulated tip", "convective tip", "prescribed tip T"],
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 50, x1 = w - 30, cy = h / 2 + 10, r = Math.max(6, Math.min(22, S.p.d * 1.5)), L = S.p.L / 1000, f = S.res.prof[2];
    D.box(ctx, 10, cy - 50, 40, 100, VLab.heatT(S.p.Tb, S.Ti, S.p.Tb), "#374151");
    D.text(ctx, "base " + S.p.Tb + "°C", 30, cy + 62, { align: "center", size: 11 });
    const n = 60;
    for (let i = 0; i < n; i++) { const x = L * i / n; ctx.fillStyle = VLab.heatT(S.Ti + (S.p.Tb - S.Ti) * f(x), S.Ti, S.p.Tb); ctx.fillRect(x0 + (x1 - x0) * i / n, cy - r, (x1 - x0) / n + 1, 2 * r); }
    ctx.strokeStyle = "#374151"; ctx.strokeRect(x0, cy - r, x1 - x0, 2 * r);
    D.text(ctx, "convective-tip fin, L = " + S.p.L + " mm  (mL = " + S.res.mL.toFixed(2) + ")", x0, 20, { size: 12, bold: true });
    D.text(ctx, "tip " + (S.Ti + (S.p.Tb - S.Ti) * f(L)).toFixed(1) + "°C", x1, cy + r + 14, { align: "right", size: 11 });
    for (let i = 1; i < 6; i++) D.arrow(ctx, x0 + (x1 - x0) * i / 6, cy - r - 2, x0 + (x1 - x0) * i / 6, cy - r - 4 - 22 * f(L * i / 6), "#ea580c", 1.5, 5);
  },
  readouts: S => [["m", S.res.m.toFixed(3), "1/m"], ["mL", S.res.mL.toFixed(3)], ["L<sub>99</sub> (fin ≈ infinite)", S.res.L99.toFixed(1), "mm"], ...S.cfg.names.map((n, i) => ["Q " + n, S.res.Q[i].toFixed(3), S.p.geo === "pin" ? "W" : "W/m"]), ["η (convective tip)", S.res.eta.toFixed(3)], ["ε (convective tip)", S.res.eps.toFixed(2)]],
  plots: [{ id: "p", title: "Dimensionless temperature θ/θ_b along the fin", make(S) { const L = S.p.L / 1000, xs = VLab.linspace(0, L, 80); return { xlabel: "x (mm)", ylabel: "θ/θ_b", ylim: [0, 1.05], series: S.res.prof.map((f, i) => ({ name: S.cfg.names[i], pts: xs.map(x => [x * 1000, f(x)]), dash: i === 0 })) }; } },
    { id: "q", title: "Q vs fin length", make(S) { const m = S.res.m, M = S.res.M, Ls = VLab.linspace(0.002, Math.max(0.05, 4 / m), 80); return { xlabel: "L (mm)", ylabel: "Q", series: [{ name: "infinite", dash: true, pts: Ls.map(L => [L * 1000, M]) }, { name: "insulated tip", pts: Ls.map(L => [L * 1000, M * Math.tanh(m * L)]) }], vlines: [{ x: S.res.L99, label: "L99" }, { x: S.p.L, label: "now", color: "#c2410c" }] }; } }],
  record: { cols: ["L (mm)", "mL", "Q<sub>∞</sub>", "Q<sub>ins</sub>", "Q<sub>conv</sub>", "Q<sub>T_L</sub>"], dp: [0, 3, 3, 3, 3, 3],
    row: S => [S.p.L, S.res.mL, ...S.res.Q] },
  checks: [{ label: "m for the current settings", unit: "1/m", answer: S => S.res.m, tol: .02 },
    { label: "Q, insulated tip (no correction)", unit: "W (pin) or W/m (plate)", answer: S => S.res.M * Math.tanh(S.res.mL), tol: .02 },
    { label: "Length L<sub>99</sub> at which tanh mL = 0.99", unit: "mm", answer: S => S.res.L99, tol: .03 }],
  viva: [["Which tip condition gives the largest Q, and why?", "The infinite fin, unless the prescribed tip temperature is very low. A finite fin has less surface; a convective tip adds a little area back."],
    ["What is the physical meaning of the corrected length?", "It folds the tip area onto the side of a slightly longer insulated fin, so the simple tanh formula can be used."],
    ["When would the prescribed-tip case occur in practice?", "A rod joining two walls at known temperatures, such as a thermometer well or a strut between hot and cold plates."],
    ["Why does increasing L beyond 2.65/m add almost nothing?", "The far part of the fin is already at nearly T<sub>∞</sub>, so it convects almost no heat. The extra material is wasted."]]
});
