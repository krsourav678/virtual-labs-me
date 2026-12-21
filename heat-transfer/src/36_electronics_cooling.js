VLab.lab({
  id: "electronics-cooling", no: "36", title: "Electronics Cooling: CPU Heat-Sink Design", unit: "Unit 10 · Applications",
  blurb: "Thermal resistance chain from junction to air: TIM, finned heat sink, fan speed. Keep the chip below 85 °C.",
  aim: "To design the cooling of a processor using a <b>thermal resistance network</b> and a <b>finned heat sink</b>, keeping the junction temperature below its limit.",
  theory: `<div class="eq">T<sub>j</sub> = T<sub>a</sub> + P (R<sub>jc</sub> + R<sub>TIM</sub> + R<sub>base</sub> + R<sub>sink</sub>)</div>
  <div class="eq">R<sub>TIM</sub> = t/(k A), &nbsp;&nbsp; R<sub>sink</sub> = 1/(η<sub>o</sub> h A<sub>total</sub>), &nbsp;&nbsp; η<sub>o</sub> = 1 − (A<sub>fin</sub>/A<sub>total</sub>)(1 − η<sub>f</sub>), &nbsp; η<sub>f</sub> = tanh(mH)/(mH)</div>
  <p>Air in the channels between fins: forced flow uses a developing laminar channel correlation, Nu = 7.54 + 0.03(D<sub>h</sub>/L)Re Pr/[1 + 0.016((D<sub>h</sub>/L)Re Pr)<sup>2/3</sup>]. With the fan off, use natural convection: h ≈ 1.42(ΔT/H)<sup>1/4</sup>.</p>
  <p class="note">More fins mean more area but narrower channels. With the fan off, closely spaced fins choke the natural flow (this is accounted for crudely here). There is an optimum fin count.</p>`,
  procedure: ["Set the CPU power (TDP) and room temperature.", "Pick the interface material and heat-sink geometry.", "Adjust the fan speed until T<sub>j</sub> &lt; 85 °C with some margin.", "Find the fin count that minimises R<sub>sink</sub> at a fixed fan speed."],
  params: [{ id: "P", label: "Processor power", unit: "W", min: 10, max: 250, step: 5, value: 95 },
    { id: "Ta", label: "Air inlet temperature", unit: "°C", min: 15, max: 45, step: 1, value: 35 },
    { id: "tim", label: "Interface material", type: "select", options: [["air", "Nothing (air gap 50 μm)"], ["paste", "Thermal paste (k 4, 50 μm)"], ["pad", "Thermal pad (k 1.5, 500 μm)"], ["metal", "Liquid metal (k 40, 30 μm)"]], value: "paste" },
    { id: "mat", label: "Heat-sink material", type: "seg", options: [["aluminium", "Aluminium"], ["copper", "Copper"]], value: "aluminium" },
    { id: "N", label: "Number of fins", min: 4, max: 60, step: 1, value: 30 },
    { id: "H", label: "Fin height", unit: "mm", min: 10, max: 60, step: 1, value: 35 },
    { id: "t", label: "Fin thickness", unit: "mm", min: 0.3, max: 3, step: 0.1, value: 0.8 },
    { id: "V", label: "Fan air velocity (0 = fanless)", unit: "m/s", min: 0, max: 6, step: 0.1, value: 2.5 }],
  init(S) { S.Wsk = 0.08; S.Lb = 0.08; S.tb = 0.006; S.Rjc = 0.12; S.Adie = 0.03 * 0.03; },
  compute(S) {
    const p = S.p, k = VLab.materials[p.mat].k, N = p.N, H = p.H / 1000, t = p.t / 1000, s = (S.Wsk - N * t) / (N - 1), tims = { air: [0.026, 50e-6], paste: [4, 50e-6], pad: [1.5, 500e-6], metal: [40, 30e-6] }[p.tim];
    const Rtim = tims[1] / (tims[0] * S.Adie), Rbase = S.tb / (k * S.Wsk * S.Lb) + 0.05 * (380 / k) * 0.2; // conduction + spreading estimate
    const a = VLab.air(VLab.K(p.Ta + 15)); let hc, Dh = 2 * s * H / (s + H), Re = 0;
    if (s <= 0) { S.res = { bad: true }; return; }
    if (p.V > 0.05) { const Vch = p.V * S.Wsk / (S.Wsk - N * t); Re = Vch * Dh / a.nu; const g = Dh / S.Lb * Re * a.Pr; hc = (7.54 + 0.03 * g / (1 + 0.016 * Math.pow(g, 2 / 3))) * a.k / Dh; }
    else { let dT = 30; for (let i = 0; i < 6; i++) { hc = 1.42 * Math.pow(dT / H, .25) * (1 - Math.exp(-Math.pow(s / 0.007, 1.5))); const Af = N * 2 * H * S.Lb, Ab = (N - 1) * s * S.Lb; const m = Math.sqrt(2 * hc / (k * t)); const etaf = Math.tanh(m * H) / (m * H); dT = p.P / (hc * (Ab + etaf * Af)); } }
    const Af = N * 2 * H * S.Lb, Ab = (N - 1) * s * S.Lb, At = Af + Ab, m = Math.sqrt(2 * hc / (k * t)), etaf = Math.tanh(m * H) / (m * H), etao = 1 - Af / At * (1 - etaf);
    const Rsink = 1 / (etao * hc * At), Rtot = S.Rjc + Rtim + Rbase + Rsink, Tj = p.Ta + p.P * Rtot;
    S.res = { s, h: hc, etaf, etao, At, Rtim, Rbase, Rsink, Rtot, Tj, Re, mass: k > 300 ? 8933 : 2702 };
    S.res.mass *= (N * t * H * S.Lb + S.tb * S.Wsk * S.Lb);
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res; if (r.bad) { D.text(ctx, "Fins overlap: reduce the number or thickness", w / 2, h / 2, { align: "center", size: 14, color: "#b91c1c", bold: true }); return; }
    const x0 = 30, sw = Math.min(w * .5, 280), base = h - 60, sc = sw / 80, N = S.p.N, Tb = S.p.Ta + S.p.P * r.Rsink, lo = S.p.Ta, hi = Math.max(r.Tj, 60);
    ctx.fillStyle = VLab.heatT(Tb, lo, hi); ctx.fillRect(x0, base, sw, 6 * sc * .8);
    for (let i = 0; i < N; i++) { const X = x0 + i * (sw - S.p.t * sc) / (N - 1), H = S.p.H * sc * .8; const g = ctx.createLinearGradient(0, base, 0, base - H); g.addColorStop(0, VLab.heatT(Tb, lo, hi)); g.addColorStop(1, VLab.heatT(S.p.Ta + (Tb - S.p.Ta) / Math.cosh(Math.sqrt(2 * r.h / (VLab.materials[S.p.mat].k * S.p.t / 1000)) * S.p.H / 1000), lo, hi)); ctx.fillStyle = g; ctx.fillRect(X, base - H, Math.max(1.2, S.p.t * sc), H); }
    ctx.fillStyle = VLab.heatT(r.Tj, lo, hi); ctx.fillRect(x0 + sw / 2 - 15 * sc * .8, base + 6 * sc * .8, 30 * sc * .8, 8); D.text(ctx, "CPU", x0 + sw / 2, base + 6 * sc * .8 + 20, { align: "center", size: 11, bold: true });
    if (S.p.V > 0) D.text(ctx, "fan air → into page, " + S.p.V + " m/s", x0, 14, { size: 11, color: "#2563eb" }); else D.text(ctx, "fanless (natural convection)", x0, 14, { size: 11, color: "#c2410c" });
    // resistance bar
    const bx = x0 + sw + 40, bw = w - bx - 20, parts = [["R_jc", S.Rjc, "#7c3aed"], ["R_TIM", r.Rtim, "#db2777"], ["R_base", r.Rbase, "#d97706"], ["R_sink", r.Rsink, "#2563eb"]];
    if (bw > 120) { let y = 40; D.text(ctx, "Resistance chain (K/W)", bx, 24, { size: 12, bold: true }); const tot = r.Rtot; parts.forEach(([n, v, c]) => { ctx.fillStyle = c; ctx.fillRect(bx, y, bw * v / tot, 16); D.text(ctx, n + " " + v.toFixed(3), bx + 4, y + 26, { size: 11 }); y += 42; }); }
    D.text(ctx, "T_j = " + r.Tj.toFixed(1) + " °C", bx, h - 30, { size: 18, bold: true, color: r.Tj > 85 ? "#b91c1c" : "#047857" }); D.text(ctx, r.Tj > 100 ? "THROTTLING / SHUTDOWN" : r.Tj > 85 ? "above 85 °C limit" : "within limit", bx, h - 10, { size: 12, color: r.Tj > 85 ? "#b91c1c" : "#047857" });
  },
  readouts: S => S.res.bad ? [["Error", "fins overlap"]] : [["Fin gap", (S.res.s * 1000).toFixed(2), "mm"], ["h", S.res.h.toFixed(1), "W/m²K"], ["Fin efficiency η<sub>f</sub>", S.res.etaf.toFixed(3)], ["Overall η<sub>o</sub>", S.res.etao.toFixed(3)], ["Total area", (S.res.At * 1e4).toFixed(0), "cm²"], ["R<sub>sink</sub>", S.res.Rsink.toFixed(3), "K/W"], ["R<sub>total</sub>", S.res.Rtot.toFixed(3), "K/W"], ["Junction T<sub>j</sub>", S.res.Tj.toFixed(1), "°C"], ["Heat-sink mass", (S.res.mass * 1000).toFixed(0), "g"]],
  plots: [{ id: "n", title: "R_sink vs number of fins", make(S) { const save = S.p.N, pts = []; for (let n = 4; n <= 60; n++) { S.p.N = n; S.cfg.compute(S); if (!S.res.bad) pts.push([n, S.res.Rsink]); } S.p.N = save; S.cfg.compute(S); return { xlabel: "number of fins", ylabel: "R_sink (K/W)", series: [{ name: S.p.V > 0 ? "fan " + S.p.V + " m/s" : "fanless", pts }], vlines: [{ x: save, label: "now" }] }; } },
    { id: "v", title: "Junction temperature vs fan speed", make(S) { const save = S.p.V, pts = []; for (let v = 0; v <= 6; v += 0.1) { S.p.V = v; S.cfg.compute(S); if (!S.res.bad) pts.push([v, S.res.Tj]); } S.p.V = save; S.cfg.compute(S); return { xlabel: "fan velocity (m/s)", ylabel: "T_j (°C)", series: [{ name: "T_j", pts }], hlines: [{ y: 85, label: "85 °C limit", color: "#b91c1c" }] }; } }],
  record: { cols: ["P (W)", "fins", "H (mm)", "V (m/s)", "TIM", "R<sub>sink</sub>", "T<sub>j</sub> (°C)"], dp: [0, 0, 0, 1, null, 3, 1], row: S => S.res.bad ? null : [S.p.P, S.p.N, S.p.H, S.p.V, S.p.tim, S.res.Rsink, S.res.Tj] },
  checks: [{ label: "R<sub>TIM</sub> for the chosen interface", unit: "K/W", answer: S => S.res.Rtim, tol: .03 }, { label: "Junction temperature T<sub>j</sub>", unit: "°C", answer: S => S.res.Tj, tol: .02 }],
  viva: [["Why does thermal paste matter so much?", "Without it, microscopic air gaps (k = 0.026) sit between chip and sink. R<sub>TIM</sub> can exceed all the other resistances combined."],
    ["Why is there an optimum number of fins?", "More fins add area but narrow the channels. The flow per channel and h fall, and with no fan, natural convection is choked."],
    ["Why are high-end heat sinks copper at the base but aluminium in the fins?", "Copper spreads heat from the small die (high k), while aluminium fins save weight and cost where the flux is lower."],
    ["What is the role of heat pipes in laptop coolers?", "They carry heat from the chip to a remote fin stack with very low ΔT (see Exp 37)."]]
});
