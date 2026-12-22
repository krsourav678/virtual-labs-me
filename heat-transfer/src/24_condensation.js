VLab.lab({
  id: "condensation", no: "24", title: "Dropwise and Filmwise Condensation", unit: "Unit 7 · Boiling and condensation", std: true,
  blurb: "Steam condenses on two water-cooled vertical tubes: a plain one (film) and a promoter-coated one (drops). Change tube length, cooling-water temperature and let air leak into the chamber. Compare h with Nusselt theory.",
  aim: "To observe <b>filmwise</b> and <b>dropwise</b> condensation of steam on vertical tubes, and to determine the condensation heat transfer coefficient for each, comparing filmwise results with <b>Nusselt's theory</b>.",
  theory: `<p>Two copper tubes (OD 19 mm, ID 16 mm, exposed length 160 mm) stand in a glass chamber filled with steam at 1 atm. One tube is plain (filmwise). The other is coated with a promoter so that the condensate does not wet it (dropwise). Cooling water flows through the selected tube. Surface thermocouples give T<sub>s</sub>. You can change the exposed tube length (standard 160 mm), the cooling-water inlet temperature, and whether the chamber has been properly vented.</p>
  <p><b>Non-condensable gas:</b> if air leaks into the chamber it collects at the cold surface; steam must diffuse through it, so h falls dramatically (by half or more with only a few percent air). <b>Tube length:</b> Nusselt's h falls as L<sup>−1/4</sup>, because the film thickens down the tube.</p>
  <div class="eq">Q = ṁ<sub>w</sub>c<sub>p</sub>(T<sub>w,out</sub> − T<sub>w,in</sub>) &nbsp;&nbsp; h<sub>exp</sub> = Q / [πD<sub>o</sub>L(T<sub>sat</sub> − T̄<sub>s</sub>)]</div>
  <div class="eq">Nusselt (vertical surface): h̄ = 0.943 [ρ<sub>l</sub>(ρ<sub>l</sub> − ρ<sub>v</sub>) g h′<sub>fg</sub> k<sub>l</sub>³ / (μ<sub>l</sub> L (T<sub>sat</sub> − T<sub>s</sub>))]<sup>1/4</sup>, &nbsp; h′<sub>fg</sub> = h<sub>fg</sub> + 0.68c<sub>p,l</sub>(T<sub>sat</sub> − T<sub>s</sub>)</div>
  <p class="note">Use liquid properties at the film temperature (T<sub>sat</sub> + T<sub>s</sub>)/2. Dropwise condensation gives coefficients 5–10 times higher because most of the surface is bare metal between the drops. It's hard to sustain in industry because promoters wear off.</p>`,
  procedure: ["Select a tube and set the cooling water flow (rotameter, LPH).", "Admit steam and press Start. Wait for steady water outlet and tube temperatures.", "Record the flow, T<sub>w,in</sub>, T<sub>w,out</sub>, T<sub>s</sub> (mean) and T<sub>sat</sub>.", "Compute Q, h<sub>exp</sub> and the Nusselt h. Repeat for the other tube."],
  hidden: r => ({ hd: r.range(45000, 90000), ff: r.range(1.05, 1.25), air: r.range(0.35, 0.55) }),
  params: [{ id: "tube", label: "Tube in use", type: "seg", options: [["film", "Plain (filmwise)"], ["drop", "Coated (dropwise)"]], value: "film", reset: true },
    { id: "lph", label: "Cooling water flow", unit: "LPH", min: 40, max: 300, step: 5, value: 120 },
    { id: "Lmm", label: "Exposed tube length", unit: "mm", min: 100, max: 300, step: 10, value: 160, reset: true },
    { id: "Tin", label: "Cooling water inlet", unit: "°C", min: 15, max: 40, step: 1, value: 27, reset: true },
    { id: "air", label: "Chamber", type: "seg", options: [["v", "Vented (pure steam)"], ["a", "Air leak"]], value: "v", reset: true }],
  speeds: [5, 30, 120], speed: 30,
  init(S) { S.Do = 0.019; S.Di = 0.016; S.L = 0.16; S.Tsat = 100; S.Tin = 27; },
  reset(S) { S.L = S.p.Lmm / 1000; S.Tin = S.p.Tin; S.t = 0; S.Ts = 60; S.Tout = S.Tin; S.hist = []; S.drops = Array.from({ length: 60 }, () => ({ y: Math.random(), r: Math.random() * 3 + .5, s: Math.random() < .5 ? -1 : 1 })); },
  hNus(S, Ts) { const Tf = (S.Tsat + Ts) / 2, w = VLab.water(VLab.K(Tf)), dT = Math.max(0.1, S.Tsat - Ts), hfgp = 2257e3 + 0.68 * w.cp * dT; return 0.943 * Math.pow(w.rho * (w.rho - 0.6) * 9.81 * hfgp * w.k ** 3 / (w.mu * S.L * dT), .25); },
  compute(S) {
    S.L = S.p.Lmm / 1000; S.Tin = S.p.Tin; const md = S.p.lph / 3600, w = VLab.water(VLab.K(S.Tin + 5)), cp = 4180;
    const Re = 4 * md / (Math.PI * S.Di * w.mu), hi = 0.023 * Re ** .8 * w.Pr ** .4 * w.k / S.Di * (Re < 2300 ? 0.3 : 1);
    let Ts = 80, ho = 1e4, Q = 0, Tout = S.Tin;
    for (let i = 0; i < 40; i++) { ho = (S.p.tube === "drop" ? S.h.hd : this.hNus(S, Ts) * S.h.ff) * (S.p.air === "a" ? S.h.air : 1); const UA = 1 / (1 / (ho * Math.PI * S.Do * S.L) + 1 / (hi * Math.PI * S.Di * S.L) + Math.log(S.Do / S.Di) / (2 * Math.PI * 386 * S.L)); Tout = S.Tsat - (S.Tsat - S.Tin) * Math.exp(-UA / (md * cp)); Q = md * cp * (Tout - S.Tin); const Tn = S.Tsat - Q / (ho * Math.PI * S.Do * S.L); Ts = 0.5 * Ts + 0.5 * Tn; }
    S.res = { ho, hi, Q, ToutS: Tout, TsS: Ts, Re, md };
  },
  step(S, dt) { const f = 1 - Math.exp(-dt / 90); S.Ts += (S.res.TsS - S.Ts) * f; S.Tout += (S.res.ToutS - S.Tout) * f; S.t += dt;
    S.drops.forEach(d => { d.r += dt * 0.05 * (S.p.tube === "drop" ? 1 : 0); if (d.r > 4.5) { d.y += dt * 0.5; } if (d.y > 1) { d.y = Math.random() * .2; d.r = .5; } });
    if (!S.hist.length || S.t - S.hist.at(-1)[0] > 10) S.hist.push([S.t, S.Ts, S.Tout]); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.32, y0 = 30, y1 = h - 30, r = 22;
    D.box(ctx, cx - 110, 12, 220, h - 24, "rgba(226,232,240,.55)", "#94a3b8"); for (let k = 0; k < 18; k++) { const X = cx - 100 + ((k * 53 + S.t * 9) % 200), Y = 20 + ((k * 31 + S.t * 5) % (h - 40)); ctx.fillStyle = "rgba(148,163,184,.25)"; ctx.beginPath(); ctx.arc(X, Y, 6 + k % 4, 0, 7); ctx.fill(); }
    D.text(ctx, S.p.air === "a" ? "steam + air leak" : "steam 100 °C", cx - 102, 24, { size: 11, color: "#475569" });
    ctx.fillStyle = "#b45309"; ctx.fillRect(cx - r, y0, 2 * r, y1 - y0);
    if (S.p.tube === "film") { ctx.fillStyle = "rgba(59,130,246,.55)"; ctx.beginPath(); ctx.moveTo(cx + r, y0); for (let i = 0; i <= 30; i++) { const z = i / 30; ctx.lineTo(cx + r + 1 + 6 * Math.pow(z, .25), y0 + (y1 - y0) * z); } ctx.lineTo(cx + r, y1); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx - r, y0); for (let i = 0; i <= 30; i++) { const z = i / 30; ctx.lineTo(cx - r - 1 - 6 * Math.pow(z, .25), y0 + (y1 - y0) * z); } ctx.lineTo(cx - r, y1); ctx.fill(); D.text(ctx, "continuous liquid film thickens downward", cx, y1 + 14, { align: "center", size: 10.5 }); }
    else { S.drops.forEach((d, i) => { const X = cx + d.s * (r + d.r * .6), Y = y0 + (y1 - y0) * d.y; ctx.fillStyle = "rgba(59,130,246,.7)"; ctx.beginPath(); ctx.arc(X, Y, d.r, 0, 7); ctx.fill(); }); D.text(ctx, "drops grow, merge and roll off", cx, y1 + 14, { align: "center", size: 10.5 }); }
    D.arrow(ctx, cx, y1 + 4, cx, y1 - 30, "#1d4ed8", 2); D.arrow(ctx, cx, y0 + 30, cx, y0 - 8, "#dc2626", 2);
    const x = w * .62; D.text(ctx, "cooling water " + S.p.lph + " LPH", x, 34, { size: 12, bold: true });
    D.text(ctx, "in " + S.Tin.toFixed(1) + " °C", x, 58, { size: 12, color: "#1d4ed8" }); D.text(ctx, "out " + S.Tout.toFixed(1) + " °C", x, 78, { size: 12, color: "#b91c1c" });
    D.text(ctx, "tube surface " + S.Ts.toFixed(1) + " °C", x, 104, { size: 13, bold: true }); D.text(ctx, "steam " + S.Tsat + " °C (1 atm)", x, 126, { size: 12 });
  },
  readouts: S => [["Rotameter", S.p.lph, "LPH"], ["T<sub>w,in</sub>", S.Tin.toFixed(1), "°C"], ["T<sub>w,out</sub>", S.Tout.toFixed(1), "°C"], ["Mean T<sub>s</sub>", S.Ts.toFixed(1), "°C"], ["T<sub>sat</sub>", S.Tsat, "°C"]],
  plots: [{ id: "t", title: "Approach to steady state", make: S => ({ xlabel: "time (s)", ylabel: "T (°C)", series: [{ name: "tube surface", pts: S.hist.map(p => [p[0], p[1]]) }, { name: "water out", pts: S.hist.map(p => [p[0], p[2]]) }] }) },
    { id: "h", title: "h vs (T_sat − T_s) (your readings)", make(S) { const d = VLab.linspace(2, 60, 50); return { xlabel: "T_sat − T_s (K)", ylabel: "h (W/m²K)", logy: true, series: [{ name: "Nusselt film theory", dash: true, pts: d.map(x => [x, S.cfg.hNus(S, 100 - x)]) }, { name: "readings", type: "scatter", pts: S.rows.map(r => { const q = S.cfg.red(S, r); return [100 - r[4], q.h]; }) }] }; } }],
  record: { cols: ["tube", "flow (LPH)", "T<sub>in</sub>", "T<sub>out</sub>", "T<sub>s</sub>", "T<sub>sat</sub>", "set-up"], dp: [null, 0, 1, 1, 1, 1, null], row: S => [S.p.tube, S.p.lph, S.Tin, VLab.meas(S.Tout, .1, .1), VLab.meas(S.Ts, .15, .1), S.Tsat, "L" + S.p.Lmm + (S.p.air === "a" ? " air" : "")] },
  red(S, r) { const md = r[1] / 3600, Q = md * 4180 * (r[3] - r[2]); return { Q, h: Q / (Math.PI * S.Do * S.L * (r[5] - r[4])), hN: this.hNus(S, r[4]) }; },
  checks: [{ label: "Heat removed Q (last reading)", unit: "W", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).Q : NaN, tol: .05 },
    { label: "Experimental h (last reading)", unit: "W/m²K", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).h : NaN, tol: .08 },
    { label: "Nusselt theoretical h at that T<sub>s</sub>", unit: "W/m²K", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).hN : NaN, tol: .06 }],
  viva: [["Why is dropwise condensation so much better?", "Most of the surface is bare between drops, so the conduction resistance of a continuous liquid film is avoided."],
    ["Why does the measured filmwise h usually exceed Nusselt's prediction?", "Waves and ripples on the film thin it locally. Nusselt assumed a smooth laminar film, and experiments run about 20% higher."],
    ["Why must non-condensable gases be vented?", "Air accumulates at the interface and adds a diffusion resistance. Even 1% air can cut h by half."],
    ["Why does the film thicken downward?", "Condensate accumulates as it drains, so δ ∝ x<sup>1/4</sup> and the local h falls down the tube."]]
});
