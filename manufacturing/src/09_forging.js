VLab.lab({
  id: "upset-forging", no: "9", title: "Open-Die Upset Forging: Force and Barrelling", unit: "Unit 4 · Metal forming",
  blurb: "Upset a cylindrical billet between flat dies. Watch it barrel as friction grows, and compare the measured forging force with the slab-method estimate.",
  aim: "To study <b>upset forging</b> of a cylinder between flat dies, the effect of <b>friction</b> on barrelling and <b>forging force</b>, and the variation of force with height reduction.",
  theory: `<div class="eq">Volume constancy: d = d₀√(h₀/h); &nbsp; true strain ε = ln(h₀/h)</div>
  <div class="eq">Flow stress Y<sub>f</sub> = Kεⁿ (cold) or C ε̇ᵐ (hot)</div>
  <div class="eq">Forging force (slab method): F = Y<sub>f</sub> π r² (1 + 2μr/(3h))</div>
  <p>Friction at the die faces restrains the ends, so the middle bulges (barrelling). With μ = 0 the cylinder stays straight.</p>
  <p><b>Choices:</b> in <b>hot forging</b> the flow stress no longer depends on strain (no strain hardening) but rises with <b>strain rate</b> ε̇ = v/h: a hammer blow at 5 m/s needs more force than a slow hydraulic press for the same hot billet, while cold metals hardly notice the speed. Upsetting is limited by <b>buckling</b>: a billet taller than about three diameters bends sideways instead of shortening, so long upsets are done in stages.</p>`,
  procedure: ["Choose material, lubrication and target reduction.", "Press the billet and record the force against height.", "Compare with the slab-method estimate.", "Repeat with and without lubricant and compare the barrelling."],
  hidden: r => ({ k: r.range(0.95, 1.05) }),
  params: [{ id: "m", label: "Material", type: "seg", options: [["al", "Al 6061-O, cold (K 205, n 0.20)"], ["cu", "Copper, cold (K 315, n 0.54)"], ["sth", "Steel 1045, hot at 1100 °C (C 120, m 0.10)"]], value: "al", reset: true }, { id: "v", label: "Press / ram speed", type: "seg", options: [["10", "Hydraulic press (10 mm/s)"], ["200", "Mechanical press (200 mm/s)"], ["5000", "Drop hammer (5 m/s)"]], value: "10", reset: true }, { id: "h0", label: "Billet height (diameter 30 mm)", unit: "mm", min: 20, max: 110, step: 5, value: 50, reset: true }, { id: "mu", label: "Die friction μ", type: "seg", options: [["0.05", "Lubricated (0.05)"], ["0.2", "Dry (0.2)"], ["0.5", "Sticking-ish (0.5)"]], value: "0.2", reset: true }, { id: "red", label: "Target height reduction", unit: "%", min: 10, max: 70, step: 5, value: 50, reset: true }],
  speeds: [1, 3], speed: 1,
  reset(S) { S.t = 0; S.f = 0; },
  F(S, frac) { const h0 = S.p.h0, d0 = 30, h = h0 * (1 - frac), e = Math.log(h0 / h), r = d0 / 2 * Math.sqrt(h0 / h), ed = +S.p.v / h, Y = (S.p.m === "sth" ? 120 * Math.pow(ed, 0.1) : (S.p.m === "al" ? 205 : 315) * Math.pow(Math.max(e, 0.002), S.p.m === "al" ? 0.2 : 0.54) * (1 + 0.012 * Math.log10(Math.max(ed, 1)))) * S.h.k; return { h, r, ed, F: Y * Math.PI * r * r * (1 + 2 * +S.p.mu * r / (3 * h)) / 1000, Y }; },
  compute(S) { if (S.f === undefined) this.reset(S); S.res = { ...this.F(S, S.f), end: this.F(S, S.p.red / 100), buckle: S.p.h0 / 30 > 3 }; },
  step(S, dt) { S.f = Math.min(S.p.red / 100, S.f + dt * 0.05); S.t += dt; if (S.f >= S.p.red / 100) S.stop && S.stop(); },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, sc = Math.min(3, (h - 60) / 50), cx = w * 0.32, base = h - 20, hh = q.h * sc, barrel = +S.p.mu * 0.5 * S.f; D.box(ctx, cx - 120, base, 240, 14, "#334155"); D.box(ctx, cx - 120, base - hh - 14, 240, 14, "#334155");
    ctx.fillStyle = "#f59e0b"; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const y = base - hh * i / 20, b = 1 + barrel * Math.sin(Math.PI * i / 20); ctx.lineTo(cx - q.r * sc * b / (1 + barrel * 0.6), y); } for (let i = 20; i >= 0; i--) { const y = base - hh * i / 20, b = 1 + barrel * Math.sin(Math.PI * i / 20); ctx.lineTo(cx + q.r * sc * b / (1 + barrel * 0.6), y); } ctx.closePath(); ctx.fill();
    D.text(ctx, "Press load " + q.F.toFixed(1) + " kN", w * 0.62, 34, { size: 16, bold: true, color: "#c2410c" }); D.text(ctx, "height " + q.h.toFixed(1) + " mm (" + (S.f * 100).toFixed(0) + "% reduction)", w * 0.62, 60, { size: 12.5 }); },
  canvasH: 220,
  readouts: S => [["Height", S.res.h.toFixed(2), "mm"], ["Mean diameter", (2 * S.res.r).toFixed(2), "mm"], ["Strain rate v/h", S.res.ed.toFixed(1), "1/s"], ["Flow stress now", S.res.Y.toFixed(0), "MPa"], ["Press load", S.res.F.toFixed(1), "kN"], ["Billet h₀/d₀", (S.p.h0 / 30).toFixed(2) + (S.res.buckle ? " — will BUCKLE (> 3)" : "")]],
  plots: [{ id: "f", title: "Forging load vs reduction", make: S => ({ xlabel: "reduction (%)", ylabel: "load (kN)", series: [{ name: "μ = " + S.p.mu, pts: VLab.linspace(0.01, S.p.red / 100, 60).map(f => [f * 100, S.cfg.F(S, f).F]) }], vlines: [{ x: S.f * 100, label: "now" }] }) }],
  record: { cols: ["material", "speed (mm/s)", "h₀ (mm)", "μ", "reduction (%)", "load (kN)"], dp: [null, 0, 0, 2, 1, 1], row: S => [S.p.m, +S.p.v, S.p.h0, +S.p.mu, S.f * 100, VLab.meas(S.res.F, .3, .5)] },
  checks: [{ label: "Forging load at the target reduction", unit: "kN", answer: S => S.res.end.F, tol: .04 }, { label: "Diameter at the target reduction (no barrelling)", unit: "mm", answer: S => 2 * S.res.end.r, tol: .01 }, { label: "Flow stress at the target reduction", unit: "MPa", answer: S => S.res.end.Y, tol: .05 }],
  checkNote: "Billet diameter 30 mm. Cold: Y = Kεⁿ (rate effect is small). Hot steel: Y = Cε̇ᵐ with ε̇ = v/h, C = 120 MPa, m = 0.10. Upsetting a billet with h₀/d₀ > 3 buckles instead of upsetting.",
  viva: [["Why does the load rise steeply near the end of upsetting?", "The diameter-to-height ratio grows, so friction (the 2μr/3h term) becomes dominant."],
    ["What causes barrelling?", "Friction at the die faces restrains radial flow at the ends."],
    ["Why is hot forging preferred for large parts?", "The flow stress is much lower, so smaller presses suffice and ductility is higher."],
    ["How is flash used in closed-die forging?", "The thin flash cools quickly and resists flow, forcing metal to fill the die cavity."]]
});
