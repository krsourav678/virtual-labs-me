VLab.lab({
  id: "hydraulic-turbines", no: "25", title: "Hydraulic Turbines: Pelton Wheel and Francis Turbine", unit: "Unit 8 · Hydraulic machines", std: true,
  blurb: "Brake-drum test of a Pelton wheel and a Francis turbine: load, speed, brake power and efficiency curves at constant head.",
  aim: "To determine the <b>main characteristics</b> (brake power and efficiency against speed) of a Pelton wheel and a Francis turbine at constant head, and to find the speed ratio at best efficiency.",
  theory: `<p>Water at a net head H (read from the inlet pressure gauge) drives the runner. A rope brake drum (effective radius 0.3 m) is loaded with weights; a spring balance reads the slack-side tension, so the net brake load is W = W₁ − W₂ (kgf). The flow is read from an orifice meter, and the speed from a tachometer.</p>
  <div class="eq">BP = 2πNT/60, &nbsp; T = W g r<sub>b</sub> &nbsp;&nbsp; WP = ρgQH &nbsp;&nbsp; η<sub>o</sub> = BP/WP</div>
  <div class="eq">Pelton: jet V₁ = C<sub>v</sub>√(2gH), bucket speed u = πDN/60 (D = 250 mm), speed ratio φ = u/V₁; best efficiency near φ ≈ 0.46</div>
  <p>The Francis turbine (inward-flow reaction) runs at a much higher specific speed. Its efficiency curve is flatter around its design speed.</p>`,
  procedure: ["Choose the turbine and set the nozzle (spear) or guide-vane opening.", "Start with no brake load and note the runaway speed.", "Add load in steps. At each step record W, N, H and Q.", "Compute BP, WP and η. Plot them against N and find the best-efficiency speed."],
  hidden: r => ({ ep: r.range(0.82, 0.9), ef: r.range(0.84, 0.9), k: r.range(0.85, 0.92) }),
  params: [{ id: "t", label: "Turbine", type: "seg", options: [["pelton", "Pelton wheel"], ["francis", "Francis turbine"]], value: "pelton", reset: true },
    { id: "o", label: "Spear / guide-vane opening", unit: "%", min: 20, max: 100, step: 5, value: 75 },
    { id: "W", label: "Net brake load W", unit: "kgf", min: 0, max: 15, step: 0.1, value: 4 }],
  init(S) { S.rb = 0.3; S.D = 0.25; },
  state(S, W) {
    const g = 9.81, Tl = W * g * S.rb;
    if (S.p.t === "pelton") { const H = 35, Cv = 0.97, V = Cv * Math.sqrt(2 * g * H), Q = 0.012 * S.p.o / 100, R = S.D / 2, kb = S.h.k * Math.cos(15 * Math.PI / 180), mech = 1 - (1 - S.h.ep / 0.97 / 0.98) * 0;
      // torque balance: ρQR(V−u)(1+kb)·ηm − c·ω = Tl,  u = ωR
      const A = 1000 * Q * R * (1 + kb) * 0.97, c = 0.0004 * 60; let w = (A * V - Tl) / (A * R + c); w = Math.max(0, w); const N = w * 60 / (2 * Math.PI), u = w * R; return { H, Q, N, T: Tl, BP: Tl * w, WP: 1000 * g * Q * H, phi: u / V, V };
    }
    const H = 18, No = 1500, Nr = 2 * No, Q = 0.04 * S.p.o / 100, WP = 1000 * g * Q * H, T0 = 2 * S.h.ef * WP / (2 * Math.PI * No / 60); const N = Math.max(0, Nr * (1 - Tl / T0)); return { H, Q, N, T: Tl, BP: Tl * 2 * Math.PI * N / 60, WP };
  },
  compute(S) { S.res = this.state(S, S.p.W); S.res.eta = S.res.WP > 0 ? S.res.BP / S.res.WP : 0; },
  step(S, dt) { S.t += dt; }, speeds: [1], timeLabel: false,
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.32, cy = h / 2, R = Math.min(h / 2 - 30, w * 0.2), r = S.res, a = S.t * r.N / 60 * 2 * Math.PI * 0.05;
    ctx.fillStyle = "#cbd5e1"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    if (S.p.t === "pelton") { for (let k = 0; k < 16; k++) { const t = a + k * Math.PI / 8; ctx.save(); ctx.translate(cx + R * Math.cos(t), cy + R * Math.sin(t)); ctx.rotate(t); ctx.fillStyle = "#475569"; ctx.beginPath(); ctx.ellipse(0, 0, 10, 14, 0, 0, 7); ctx.fill(); ctx.restore(); } ctx.fillStyle = "rgba(37,99,235,.8)"; ctx.fillRect(10, cy - R - 6, cx - 10, 10); D.box(ctx, 10, cy - R - 14, 40, 26, "#334155"); D.text(ctx, "nozzle", 12, cy - R - 22, { size: 10.5 }); }
    else { for (let k = 0; k < 12; k++) { const t = a + k * Math.PI / 6; ctx.strokeStyle = "#334155"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + R * 0.9 * Math.cos(t), cy + R * 0.9 * Math.sin(t)); ctx.quadraticCurveTo(cx + R * 0.6 * Math.cos(t + 0.5), cy + R * 0.6 * Math.sin(t + 0.5), cx + R * 0.25 * Math.cos(t + 1), cy + R * 0.25 * Math.sin(t + 1)); ctx.stroke(); } ctx.lineWidth = 1; for (let k = 0; k < 16; k++) { const t = k * Math.PI / 8; D.arrow(ctx, cx + (R + 24) * Math.cos(t), cy + (R + 24) * Math.sin(t), cx + (R + 6) * Math.cos(t + 0.25), cy + (R + 6) * Math.sin(t + 0.25), "rgba(37,99,235,.7)", 1.5, 5); } }
    ctx.fillStyle = "#64748b"; ctx.beginPath(); ctx.arc(cx, cy, R * 0.18, 0, 7); ctx.fill();
    const x = w * 0.62; D.text(ctx, "Tachometer", x, 30, { size: 12, color: "#6b7280" }); D.text(ctx, r.N.toFixed(0) + " rpm", x, 56, { size: 22, bold: true, color: "#c2410c" });
    D.text(ctx, "Inlet gauge: H = " + r.H + " m", x, 86, { size: 12 }); D.text(ctx, "Flow meter: Q = " + (r.Q * 1000).toFixed(2) + " L/s", x, 106, { size: 12 }); D.text(ctx, "Brake load W = " + S.p.W + " kgf", x, 126, { size: 12 });
  },
  readouts: S => [["Speed N", S.res.N.toFixed(0), "rpm"], ["Head H", S.res.H, "m"], ["Flow Q", (S.res.Q * 1000).toFixed(2), "L/s"], ["Brake load", S.p.W, "kgf"]],
  plots: [{ id: "e", title: "Main characteristics (your readings)", make(S) { const rows = S.rows.filter(r => r[0] === S.p.t && r[1] === S.p.o).map(r => { const BP = r[2] * 9.81 * 0.3 * 2 * Math.PI * r[3] / 60, WP = 9810 * r[5] / 1000 * r[4]; return [r[3], BP, BP / WP]; }); return { xlabel: "N (rpm)", ylabel: "BP (W) /10 · η (%)", series: [{ name: "BP/10", type: "scatter", pts: rows.map(p => [p[0], p[1] / 10]) }, { name: "η %", type: "scatter", marker: "square", pts: rows.map(p => [p[0], p[2] * 100]) }] }; } }],
  record: { cols: ["turbine", "opening %", "W (kgf)", "N (rpm)", "H (m)", "Q (L/s)"], dp: [null, 0, 1, 0, 1, 2], row: S => [S.p.t, S.p.o, S.p.W, VLab.meas(S.res.N, 3, 1), S.res.H, VLab.meas(S.res.Q * 1000, .03, .01)] },
  checks: [{ label: "Brake power at your last reading", unit: "W", answer: S => { const r = S.rows.at(-1); return r ? r[2] * 9.81 * 0.3 * 2 * Math.PI * r[3] / 60 : NaN; }, tol: .03 },
    { label: "Overall efficiency at your last reading", unit: "", answer: S => { const r = S.rows.at(-1); if (!r) return NaN; return r[2] * 9.81 * 0.3 * 2 * Math.PI * r[3] / 60 / (9810 * r[5] / 1000 * r[4]); }, tol: .04 },
    { label: "Maximum efficiency at the current opening", unit: "", answer: S => { let m = 0; for (let W = 0; W <= 15; W += 0.05) { const s = S.cfg.state(S, W); if (s.WP > 0) m = Math.max(m, s.BP / s.WP); } return m; }, tol: .05 }],
  viva: [["Why is the best speed ratio of a Pelton wheel about 0.46 and not 0.5?", "Friction on the bucket surface (k &lt; 1) and the bucket angle short of 180° shift the optimum slightly below the ideal 0.5."],
    ["What is runaway speed?", "The speed when all load is removed. Torque falls to zero and the runner spins at its maximum safe speed limit."],
    ["Why do Francis turbines suit medium heads?", "Their specific speed (≈ 60–300) matches medium head and medium flow; Pelton wheels suit high heads and Kaplans low heads."],
    ["What is the function of the draft tube in a Francis turbine?", "It recovers kinetic energy at exit and lets the runner sit above tailwater without losing head."]]
});
