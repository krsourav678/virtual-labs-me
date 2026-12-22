VLab.lab({
  id: "venturi-orifice-meter", no: "10", title: "Venturimeter and Orificemeter: Coefficient of Discharge", unit: "Unit 4 · Flow measurement", std: true,
  blurb: "Mercury manometer across a venturi or orifice, collecting-tank flow measurement. Find C_d and the meter law Q = K hⁿ.",
  aim: "To calibrate a <b>venturimeter</b> and an <b>orificemeter</b>: determine the coefficient of discharge C<sub>d</sub>, and the constants K and n in Q = K hⁿ.",
  theory: `<p>Both meters sit in a 25 mm pipe and have a 12.5 mm throat/orifice (β = d₂/d₁ = 0.5). A mercury–water differential manometer reads x. The equivalent water head is:</p>
  <div class="eq">h = x (ρ<sub>Hg</sub>/ρ<sub>w</sub> − 1) = 12.6 x</div>
  <div class="eq">Q<sub>th</sub> = A₂ √(2gh) / √(1 − β⁴) &nbsp;&nbsp; Q<sub>act</sub> = A<sub>tank</sub> Δz / t &nbsp;&nbsp; C<sub>d</sub> = Q<sub>act</sub>/Q<sub>th</sub></div>
  <p>The collecting tank is 0.4 m × 0.4 m; time a 100 mm rise. A log–log plot of Q<sub>act</sub> against h gives a straight line of slope n (≈ 0.5) and intercept log K.</p>
  <p class="note">A venturi recovers most of the pressure in its long diffuser (C<sub>d</sub> ≈ 0.96–0.99). The sharp-edged orifice forms a vena contracta and loses much more (C<sub>d</sub> ≈ 0.6–0.65) but is cheap and compact.</p>
  <p><b>Choices:</b> the throat (or orifice) diameter sets β = d₂/d₁ — a smaller throat gives a bigger, easier-to-read deflection but more head loss. A CCl₄ manometer (h = x(ρ<sub>m</sub>/ρ<sub>w</sub> − 1) = 0.59x) is far more sensitive than mercury (12.6x) at low flows. An elbow just upstream distorts the velocity profile and shifts the apparent C<sub>d</sub> by a few percent — that is why codes demand 10–20 diameters of straight pipe before a meter.</p>`,
  procedure: ["Select the meter. Open the valve to set a flow.", "Record the manometer reading x and the time for a 100 mm rise in the tank.", "Repeat for 6 flow rates.", "Compute h, Q<sub>th</sub>, Q<sub>act</sub> and C<sub>d</sub> for each. Plot log Q against log h to find K and n."],
  hidden: r => ({ cdv: r.range(0.955, 0.985), cdo: r.range(0.6, 0.645), el: r.range(0.03, 0.05) }),
  MF: { hg: 12.6, cc: 0.59 },
  params: [{ id: "m", label: "Meter", type: "seg", options: [["v", "Venturimeter"], ["o", "Orificemeter"]], value: "v" },
    { id: "Q", label: "Valve (flow rate)", unit: "L/s", min: 0.15, max: 0.8, step: 0.01, value: 0.5 },
    { id: "d2m", label: "Throat / orifice diameter", type: "seg", options: [["10", "10 mm"], ["12.5", "12.5 mm"], ["15", "15 mm"]], value: "12.5" },
    { id: "mf", label: "Differential manometer liquid", type: "seg", options: [["hg", "Mercury (factor 12.6)"], ["cc", "CCl₄ (factor 0.59)"]], value: "hg" },
    { id: "up", label: "Upstream pipe", type: "seg", options: [["s", "Long straight run"], ["e", "Elbow just upstream"]], value: "s" }],
  init(S) { S.d1 = 0.025; S.d2 = 0.0125; S.At = 0.16; },
  compute(S) { S.d2 = +S.p.d2m / 1000; const Q = S.p.Q / 1000, A2 = Math.PI * S.d2 ** 2 / 4, b4 = (S.d2 / S.d1) ** 4, Cd0 = S.p.m === "v" ? S.h.cdv * (1 - 0.6 / Math.sqrt(Q * 4 / (Math.PI * S.d1 * 1e-6))) : S.h.cdo * (1 + 0.25 * ((S.d2 / S.d1) ** 4 - 0.0625)); const Cd = Cd0 * (S.p.up === "e" ? 1 + S.h.el : 1);
    const h = (Q / (Cd * A2)) ** 2 * (1 - b4) / (2 * 9.81), x = h / this.MF[S.p.mf]; S.res = { Cd, h, x, t: S.At * 0.1 / Q, V1: Q / (Math.PI * S.d1 ** 2 / 4) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cy = h * 0.35, x0 = 20, x1 = w - 20, r1 = 22, r2 = 11, mid = (x0 + x1) / 2;
    ctx.fillStyle = "rgba(59,130,246,.35)"; ctx.beginPath();
    if (S.p.m === "v") { const pts = [[x0, r1], [mid - 80, r1], [mid - 30, r2], [mid, r2], [mid + 120, r1], [x1, r1]]; ctx.moveTo(x0, cy - r1); pts.forEach(p => ctx.lineTo(p[0], cy - p[1])); for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0], cy + pts[i][1]); ctx.fill(); ctx.strokeStyle = "#334155"; ctx.stroke(); }
    else { ctx.fillRect(x0, cy - r1, x1 - x0, 2 * r1); ctx.strokeStyle = "#334155"; ctx.strokeRect(x0, cy - r1, x1 - x0, 2 * r1); ctx.fillStyle = "#334155"; ctx.fillRect(mid - 2, cy - r1, 4, r1 - r2); ctx.fillRect(mid - 2, cy + r2, 4, r1 - r2); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.moveTo(mid, cy - r2); ctx.quadraticCurveTo(mid + 25, cy - r2 * 0.75, mid + 80, cy - r1 * 0.9); ctx.moveTo(mid, cy + r2); ctx.quadraticCurveTo(mid + 25, cy + r2 * 0.75, mid + 80, cy + r1 * 0.9); ctx.stroke(); D.text(ctx, "vena contracta", mid + 20, cy - r1 - 10, { size: 10.5 }); }
    for (let k = 0; k < 6; k++) { const X = x0 + ((S.t * S.res.V1 * 60 + k * (x1 - x0) / 6) % (x1 - x0 - 20)); D.arrow(ctx, X, cy, X + 14, cy, "rgba(255,255,255,.8)", 1.5, 5); }
    // manometer
    const t1 = mid - 110, t2 = S.p.m === "v" ? mid - 15 : mid + 30, my = h - 20, xp = Math.min(S.res.x * 1000, 520) * (h - cy - 60) / 560;
    ctx.strokeStyle = "#475569"; [t1, t2].forEach(x => { ctx.beginPath(); ctx.moveTo(x, cy + r1); ctx.lineTo(x, my); ctx.stroke(); });
    ctx.fillStyle = "#94a3b8"; const base = my - 20; ctx.fillRect(t1 - 3, base - 30 + xp / 2, 6, 30 - xp / 2 + 20); ctx.fillRect(t2 - 3, base - 30 - xp / 2, 6, 30 + xp / 2 + 20); ctx.fillRect(t1 - 3, my - 4, t2 - t1 + 6, 6);
    D.text(ctx, "Hg manometer x = " + (S.res.x * 1000).toFixed(1) + " mm", t2 + 14, base - 30, { size: 13, bold: true, color: "#c2410c" });
  },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  readouts: S => [["Manometer x", (S.res.x * 1000).toFixed(1), "mm Hg"], ["Time for 100 mm rise", S.res.t.toFixed(1), "s"], ["Tank area", "0.4 × 0.4", "m"]],
  plots: [{ id: "l", title: "log Q_act vs log h (your readings)", make(S) { const pts = S.rows.filter(r => r[0] === S.p.m).map(r => [r[1] / 1000 * S.cfg.MF[r[4]], 0.016 / r[2]]); const f = pts.length > 1 ? VLab.linfit(pts.map(p => Math.log10(p[0])), pts.map(p => Math.log10(p[1]))) : null; return { xlabel: "h (m of water)", ylabel: "Q_act (m³/s)", logx: true, logy: true, series: [{ name: "readings", type: "scatter", pts }, f ? { name: "n = " + f.m.toFixed(3) + ", K = " + Math.pow(10, f.c).toExponential(3), dash: true, pts: pts.map(p => [p[0], Math.pow(10, f.c + f.m * Math.log10(p[0]))]) } : null] }; } }],
  record: { cols: ["meter", "x (mm)", "t<sub>100mm</sub> (s)", "d₂ (mm)", "manometer", "upstream"], dp: [null, 1, 1, 1, null, null], row: S => [S.p.m, VLab.meas(S.res.x * 1000, .4, .5), VLab.meas(S.res.t, .15, .1), S.p.d2m, S.p.mf, S.p.up] },
  checks: [{ label: "C<sub>d</sub> from your last reading", unit: "", answer: S => { const r = S.rows.at(-1); if (!r) return NaN; const d2 = r[3] / 1000, h = r[1] / 1000 * S.cfg.MF[r[4]], A2 = Math.PI * d2 ** 2 / 4, Qt = A2 * Math.sqrt(2 * 9.81 * h) / Math.sqrt(1 - (d2 / 0.025) ** 4); return 0.016 / r[2] / Qt; }, tol: .02 },
    { label: "True C<sub>d</sub> of the current meter at this flow", unit: "", answer: S => S.res.Cd, tol: .025 }],
  viva: [["Why is a venturimeter's C<sub>d</sub> so close to 1?", "Its gradual convergence avoids separation, and the long diffuser recovers pressure, so the losses are small."],
    ["Why is the diffuser angle of a venturi small (5–7°)?", "To avoid flow separation in the adverse pressure gradient, which would waste energy."],
    ["What is the vena contracta?", "The narrowest section of the jet just downstream of a sharp orifice, where the streamlines become parallel. The pressure tap is ideally placed there."],
    ["Why is n close to 0.5?", "Q ∝ √h from Bernoulli. Small departures arise because C<sub>d</sub> varies slightly with Re."]]
});
