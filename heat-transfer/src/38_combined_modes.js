VLab.lab({
  id: "combined-convection-radiation", no: "38", title: "Combined Convection and Radiation from a Hot Pipe", unit: "Unit 10 · Applications",
  blurb: "A steam pipe in a room loses heat by natural convection and radiation. Split the loss, see the effect of paint, and find the combined h.",
  aim: "To determine the heat loss from a hot horizontal pipe by <b>simultaneous natural convection and radiation</b>, to compare the two modes, and to see how surface finish changes the balance.",
  theory: `<div class="eq">Q = Q<sub>conv</sub> + Q<sub>rad</sub> = (h<sub>c</sub> + h<sub>r</sub>) πDL (T<sub>s</sub> − T<sub>∞</sub>)</div>
  <div class="eq">h<sub>r</sub> = εσ(T<sub>s</sub> + T<sub>sur</sub>)(T<sub>s</sub>² + T<sub>sur</sub>²) &nbsp; (K) &nbsp;&nbsp; h<sub>c</sub>: Churchill–Chu for a horizontal cylinder, Nu = {0.60 + 0.387Ra<sup>1/6</sup>/[1+(0.559/Pr)<sup>9/16</sup>]<sup>8/27</sup>}²</div>
  <p>In the experiment, a pipe heated internally with a known power settles at a surface temperature T<sub>s</sub>. From P and T<sub>s</sub>, the combined coefficient is h<sub>exp</sub> = P/[πDL(T<sub>s</sub> − T<sub>∞</sub>)].</p>
  <p class="note">At room temperature radiation and natural convection are about equal for a painted surface (ε ≈ 0.9). Ignoring radiation halves the predicted loss. A polished or aluminium-painted surface cuts radiation dramatically.</p>
  <p><b>Wind:</b> outdoors, even a light breeze turns natural into mixed convection. Combine the two as h<sub>c</sub> = (h<sub>nat</sub>³ + h<sub>forced</sub>³)<sup>1/3</sup>, with Churchill–Bernstein for the forced part. Radiation then becomes a smaller share of the loss. Try a cold and a warm room at the same power and compare the radiation share in your readings.</p>`,
  procedure: ["Choose the surface finish and set the heater power.", "Press Start and wait for T<sub>s</sub> to settle. Record P and T<sub>s</sub>.", "Compute h<sub>exp</sub>, then h<sub>c</sub> and h<sub>r</sub> from theory, and compare h<sub>c</sub> + h<sub>r</sub> with h<sub>exp</sub>.", "Repeat with a different finish at the same power."],
  hidden: r => ({ f: r.range(0.95, 1.08) }),
  params: [{ id: "fin", label: "Surface finish", type: "select", options: [["0.95", "Matt black paint (ε 0.95)"], ["0.85", "Oxidised steel (ε 0.85)"], ["0.3", "Aluminium paint (ε 0.30)"], ["0.05", "Polished aluminium (ε 0.05)"]], value: "0.85", reset: true },
    { id: "D", label: "Pipe outer diameter", unit: "mm", min: 15, max: 150, step: 1, value: 50, reset: true },
    { id: "P", label: "Heater power per metre", unit: "W/m", min: 10, max: 600, step: 5, value: 150 },
    { id: "Ta", label: "Room air and wall temperature", unit: "°C", min: 5, max: 45, step: 1, value: 27, reset: true },
    { id: "wd", label: "Air movement", type: "seg", options: [["0", "Still air"], ["1", "Light breeze 1 m/s"], ["3", "Wind 3 m/s"]], value: "0", reset: true }],
  speeds: [10, 60, 300], speed: 60,
  init(S) { S.Ta = 27; S.L = 1; },
  reset(S) { S.Ta = S.p.Ta; S.t = 0; S.Ts = S.Ta; S.hist = []; },
  hc(S, Ts) { const D = S.p.D / 1000, Tf = VLab.K((Ts + S.Ta) / 2), a = VLab.air(Tf), Ra = 9.81 / Tf * Math.max(0.1, Ts - S.Ta) * D ** 3 / (a.nu * a.alpha), hn = Math.pow(0.60 + 0.387 * Math.pow(Ra, 1 / 6) / Math.pow(1 + Math.pow(0.559 / a.Pr, 9 / 16), 8 / 27), 2) * a.k / D, U = +(S.p.wd || 0); if (!U) return hn; const Re = U * D / a.nu, hf = (0.3 + 0.62 * Math.sqrt(Re) * Math.cbrt(a.Pr) / Math.pow(1 + Math.pow(0.4 / a.Pr, 2 / 3), .25) * Math.pow(1 + Math.pow(Re / 282000, 5 / 8), 0.8)) * a.k / D; return Math.cbrt(hn ** 3 + hf ** 3); },
  hr(S, Ts) { const e = +S.p.fin, T1 = VLab.K(Ts), T2 = VLab.K(S.Ta); return e * 5.67e-8 * (T1 + T2) * (T1 * T1 + T2 * T2); },
  compute(S) { S.Ta = S.p.Ta; const D = S.p.D / 1000, A = Math.PI * D; const Tss = VLab.bisect(T => (this.hc(S, T) * S.h.f + this.hr(S, T)) * A * (T - S.Ta) - S.p.P, S.Ta + 0.01, 1200); S.res = { Tss, A }; if (S.Ts === undefined) this.reset(S); const T = S.Ts; S.res.hcNow = this.hc(S, T); S.res.hrNow = this.hr(S, T); },
  step(S, dt) { S.Ts += (S.res.Tss - S.Ts) * (1 - Math.exp(-dt / 400)); S.t += dt; if (!S.hist.length || S.t - S.hist.at(-1)[0] > 15) S.hist.push([S.t, S.Ts]); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * .3, cy = h / 2 + 10, R = Math.min(60, 12 + S.p.D * .45), e = +S.p.fin, lo = S.Ta, hi = Math.max(80, S.res.Tss);
    for (let k = 0; k < 7; k++) { const ph = (S.t * 0.8 + k / 7) % 1; ctx.strokeStyle = `rgba(234,88,12,${0.4 * (1 - ph)})`; ctx.beginPath(); ctx.moveTo(cx - R * .6 + k * R * .2, cy - R); ctx.bezierCurveTo(cx - R * .3 + k * 3, cy - R - 40, cx + R * .3 - k * 3, cy - R - 70, cx + Math.sin(S.t + k) * 8, 10); ctx.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; D.arrow(ctx, cx + (R + 4) * Math.cos(a), cy + (R + 4) * Math.sin(a), cx + (R + 4 + 34 * e) * Math.cos(a), cy + (R + 4 + 34 * e) * Math.sin(a), "rgba(220,38,38,.6)", 1.5, 5); }
    ctx.fillStyle = e > .8 ? "#1f2937" : e > .2 ? "#9ca3af" : "#e5e7eb"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = VLab.heatT(S.Ts, lo, hi); ctx.lineWidth = 4; ctx.stroke(); ctx.lineWidth = 1;
    D.text(ctx, "red: radiation · orange: convective plume", cx, h - 8, { align: "center", size: 10.5, color: "#374151" });
    const x = w * .6, Qc = S.res.hcNow * S.h.f * S.res.A * (S.Ts - S.Ta), Qr = S.res.hrNow * S.res.A * (S.Ts - S.Ta), tot = Qc + Qr || 1;
    D.text(ctx, "T_s = " + S.Ts.toFixed(1) + " °C", x, 34, { size: 18, bold: true, color: "#c2410c" });
    ctx.fillStyle = "#f59e0b"; ctx.fillRect(x, 60, (w - x - 20) * Qc / tot, 18); ctx.fillStyle = "#dc2626"; ctx.fillRect(x + (w - x - 20) * Qc / tot, 60, (w - x - 20) * Qr / tot, 18);
    D.text(ctx, "convection " + (100 * Qc / tot).toFixed(0) + "%", x, 92, { size: 12, color: "#b45309" }); D.text(ctx, "radiation " + (100 * Qr / tot).toFixed(0) + "%", w - 20, 92, { size: 12, color: "#b91c1c", align: "right" });
  },
  readouts: S => [["Heater P", S.p.P, "W/m"], ["Surface T<sub>s</sub>", S.Ts.toFixed(1), "°C"], ["Room T∞ = T<sub>sur</sub>", S.Ta, "°C"], ["Pipe D", S.p.D, "mm"]],
  plots: [{ id: "h", title: "h_c and h_r vs surface temperature", make(S) { const Ts = VLab.linspace(S.Ta + 2, 400, 80); return { xlabel: "T_s (°C)", ylabel: "h (W/m²K)", series: [{ name: "h_conv", pts: Ts.map(T => [T, S.cfg.hc(S, T)]) }, { name: "h_rad (ε " + S.p.fin + ")", pts: Ts.map(T => [T, S.cfg.hr(S, T)]) }, { name: "readings: h_exp", type: "scatter", pts: S.rows.map(r => [r[3], r[2] / (Math.PI * r[1] / 1000 * (r[3] - r[4]))]) }], vlines: [{ x: S.Ts, label: "now" }] }; } }, { id: "t", title: "Warm-up", make: S => ({ xlabel: "time (min)", ylabel: "T_s (°C)", series: [{ name: "T_s", pts: S.hist.map(p => [p[0] / 60, p[1]]) }] }) }],
  record: { cols: ["ε", "D (mm)", "P (W/m)", "T<sub>s</sub>", "T∞", "wind (m/s)"], dp: [2, 0, 0, 1, 1, 0], row: S => [+S.p.fin, S.p.D, S.p.P, VLab.meas(S.Ts, .1, .1), S.Ta, S.p.wd] },
  red(S, r) { const Ts = r[3], hexp = r[2] / (Math.PI * r[1] / 1000 * (Ts - r[4])); const save = S.p.fin, sD = S.p.D; const sW = S.p.wd; S.p.fin = String(r[0]); S.p.D = r[1]; S.p.wd = String(r[5]); const hc = this.hc(S, Ts), hr = this.hr(S, Ts); S.p.fin = save; S.p.D = sD; S.p.wd = sW; return { hexp, hc, hr, frac: hr / (hc + hr) }; },
  checks: [{ label: "Combined h<sub>exp</sub> (last reading)", unit: "W/m²K", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).hexp : NaN, tol: .04 }, { label: "Radiation coefficient h<sub>r</sub>", unit: "W/m²K", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).hr : NaN, tol: .04 }, { label: "Convection h<sub>c</sub> (Churchill–Chu; combined with Churchill–Bernstein if windy)", unit: "W/m²K", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).hc : NaN, tol: .06 }],
  viva: [["Why can't radiation be neglected for a steam pipe in still air?", "h<sub>c</sub> and h<sub>r</sub> are both about 5–10 W/m²K at these temperatures, so radiation is roughly half the loss."],
    ["Why does h<sub>r</sub> rise so fast with temperature?", "It contains (T<sub>s</sub> + T<sub>sur</sub>)(T<sub>s</sub>² + T<sub>sur</sub>²), which grows roughly as T³."],
    ["Why are electric kettles and hot-water tanks often shiny?", "Low ε cuts the radiative loss, which matters most when convection is weak."],
    ["Is linearising radiation with h<sub>r</sub> exact?", "Yes. It's an exact algebraic factorisation of T<sub>s</sub>⁴ − T<sub>sur</sub>⁴, but h<sub>r</sub> depends on T<sub>s</sub>, so iteration may be needed."]]
});
