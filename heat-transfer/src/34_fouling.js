VLab.lab({
  id: "fouling", no: "34", title: "Fouling of a Heat Exchanger over Months", unit: "Unit 9 · Heat exchangers",
  blurb: "Plant data from a cooling-water exchanger that scales up over time. Back out the fouling resistance and plan the cleaning schedule.",
  aim: "To determine the <b>fouling resistance</b> of a heat exchanger from plant operating data over time, and to see how fouling reduces duty and how cleaning restores it.",
  theory: `<p>Deposits (scale, biological growth, corrosion products) add a thermal resistance R<sub>f</sub> in series with the clean resistance:</p>
  <div class="eq">1/U<sub>dirty</sub> = 1/U<sub>clean</sub> + R<sub>f</sub> &nbsp;⇒&nbsp; R<sub>f</sub> = 1/U<sub>dirty</sub> − 1/U<sub>clean</sub></div>
  <div class="eq">Asymptotic fouling (Kern–Seaton): R<sub>f</sub>(t) = R<sub>f,∞</sub>(1 − e<sup>−t/t<sub>c</sub></sup>)</div>
  <p>U is found from operating data at any time: q = C<sub>h</sub>(T<sub>h,i</sub> − T<sub>h,o</sub>), then U = q/(A·ΔT<sub>lm</sub>). The exchanger is a counter-flow unit with A = 40 m², oil (C<sub>h</sub> = 8 kW/K) cooled by water (C<sub>c</sub> = 12 kW/K). It was clean on day 0.</p>
  <p><b>Water quality:</b> hard, untreated cooling water scales faster and to a larger R<sub>f,∞</sub>; softened water at higher velocity (which shears deposits away) fouls less. Compare the cleaning interval needed in each case.</p>
  <p class="note">TEMA tables give design fouling factors, typically 0.0001–0.0009 m²K/W. Designers oversize the area to allow for this.</p>`,
  procedure: ["Run the plant clock. Every 15–30 days, record the four terminal temperatures.", "For each record, compute q, ΔT<sub>lm</sub>, U and R<sub>f</sub>. Use the day-0 reading for U<sub>clean</sub>.", "Plot R<sub>f</sub> against days and estimate R<sub>f,∞</sub> and t<sub>c</sub>.", "Clean the exchanger when the duty has fallen by about 15%, and see U recover."],
  hidden: r => ({ Rinf: r.range(0.00025, 0.0006), tc: r.range(40, 100) }),
  WQ: { t: [1, 1], h: [2.2, 0.7], s: [0.5, 1.3] },
  params: [{ id: "Thi", label: "Oil inlet", unit: "°C", min: 80, max: 160, step: 1, value: 120 }, { id: "Tci", label: "Cooling water inlet", unit: "°C", min: 20, max: 40, step: 1, value: 30 }, { id: "wq", label: "Cooling water", type: "seg", options: [["t", "Treated (normal)"], ["h", "Hard, untreated"], ["s", "Softened + high velocity"]], value: "t", reset: true }],
  speeds: [5, 20, 60], speed: 20, timeLabel: false,
  init(S) { S.A = 40; S.Ch = 8000; S.Cc = 12000; S.Uc = 450; },
  reset(S) { S.t = 0; S.cleanAt = 0; S.hist = []; },
  Rf(S) { const w = this.WQ[S.p.wq || "t"]; return S.h.Rinf * w[0] * (1 - Math.exp(-(S.t - S.cleanAt) / (S.h.tc * w[1]))); },
  compute(S) { if (S.cleanAt === undefined) this.reset(S); const U = 1 / (1 / S.Uc + this.Rf(S)), NTU = U * S.A / S.Ch, Cr = S.Ch / S.Cc, e = (1 - Math.exp(-NTU * (1 - Cr))) / (1 - Cr * Math.exp(-NTU * (1 - Cr))), q = e * S.Ch * (S.p.Thi - S.p.Tci); S.res = { U, q, Tho: S.p.Thi - q / S.Ch, Tco: S.p.Tci + q / S.Cc, Rf: this.Rf(S) }; },
  step(S, dt) { S.t += dt; this.compute(S); if (!S.hist.length || S.t - S.hist.at(-1)[0] > 1) S.hist.push([S.t, S.res.q / 1000, S.res.Rf]); if (S.t > 400) S.stop(); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 40, x1 = w - 40, cy = h / 2, R = 50, f = S.res.Rf / 0.0006;
    D.box(ctx, x0, cy - R, x1 - x0, 2 * R, "#f1f5f9", "#475569", 2);
    for (let k = 0; k < 4; k++) { const y = cy - R + 20 + k * (2 * R - 40) / 3; ctx.fillStyle = "#94a3b8"; ctx.fillRect(x0 + 10, y - 5, x1 - x0 - 20, 10); ctx.fillStyle = `rgba(146,64,14,${Math.min(.9, f * 1.2)})`; ctx.fillRect(x0 + 10, y - 5, x1 - x0 - 20, 2 + 3 * f); ctx.fillRect(x0 + 10, y + 3 - 3 * f, x1 - x0 - 20, 2 + 3 * f); }
    D.text(ctx, "scale build-up (exaggerated)", x0 + 6, cy + R + 14, { size: 10.5, color: "#92400e" });
    D.text(ctx, "Day " + Math.floor(S.t), w / 2, 18, { align: "center", size: 16, bold: true });
    D.text(ctx, "oil " + S.p.Thi + " → " + S.res.Tho.toFixed(1) + " °C", x0, cy - R - 10, { size: 12, color: "#b91c1c" }); D.text(ctx, "water " + S.res.Tco.toFixed(1) + " ← " + S.p.Tci + " °C", x1, cy - R - 10, { size: 12, color: "#1d4ed8", align: "right" });
    D.text(ctx, "duty " + (S.res.q / 1000).toFixed(1) + " kW", w / 2, h - 12, { align: "center", size: 13, bold: true, color: "#c2410c" });
  },
  readouts: S => [["Day", Math.floor(S.t)], ["Oil in / out", S.p.Thi + " / " + S.res.Tho.toFixed(1), "°C"], ["Water in / out", S.p.Tci + " / " + S.res.Tco.toFixed(1), "°C"], ["Duty", (S.res.q / 1000).toFixed(1), "kW"], ["Days since cleaning", Math.floor(S.t - S.cleanAt)]],
  plots: [{ id: "q", title: "Duty vs time", make: S => ({ xlabel: "days", ylabel: "q (kW)", series: [{ name: "duty", pts: S.hist.map(p => [p[0], p[1]]) }] }) }, { id: "r", title: "Fouling resistance from your readings", make: S => ({ xlabel: "days", ylabel: "R_f (m²K/W)", series: [{ name: "true", color: "#9ca3af", pts: S.hist.map(p => [p[0], p[2]]) }, { name: "from readings", type: "scatter", pts: S.rows.map(r => [r[0], S.cfg.red(S, r).Rf]) }] }) }],
  extra: `<b>Maintenance:</b> <button onclick="VLab.S.cleanAt=VLab.S.t; VLab.S.update()">Clean the exchanger now</button> <span class="hint">Cleaning resets the deposit, but the plant clock keeps running.</span>`,
  record: { cols: ["day", "T<sub>h,i</sub>", "T<sub>h,o</sub>", "T<sub>c,i</sub>", "T<sub>c,o</sub>"], dp: [0, 1, 2, 1, 2], row: S => [Math.floor(S.t), S.p.Thi, VLab.meas(S.res.Tho, .03, .01), S.p.Tci, VLab.meas(S.res.Tco, .03, .01)] },
  red(S, r) { const q = S.Ch * (r[1] - r[2]), d1 = r[1] - r[4], d2 = r[2] - r[3], lm = (d1 - d2) / Math.log(d1 / d2), U = q / (S.A * lm); return { q, U, Rf: 1 / U - 1 / S.Uc }; },
  checks: [{ label: "U<sub>clean</sub> (from the day-0 reading)", unit: "W/m²K", answer: () => 450, tol: .04 }, { label: "R<sub>f</sub> at your last reading", unit: "m²K/W", answer: S => { const r = S.rows.at(-1), w = S.cfg.WQ[S.p.wq]; return r ? S.h.Rinf * w[0] * (1 - Math.exp(-(r[0] - S.cleanAt) / (S.h.tc * w[1]))) : NaN; }, tol: .12 }, { label: "Asymptotic R<sub>f,∞</sub> for this water", unit: "m²K/W", answer: S => S.h.Rinf * S.cfg.WQ[S.p.wq][0], tol: .15 }],
  viva: [["Why does fouling hurt water-side exchangers more than gas-side ones?", "R<sub>f</sub> is compared with 1/h. With water's high h, the same deposit is a far larger fraction of the total resistance."],
    ["How do designers allow for fouling?", "They add TEMA fouling factors to 1/U, which increases the required area by 10–50%."],
    ["Name two ways to reduce fouling.", "Higher velocity (more shear), water treatment and filtration, smooth surfaces, and online cleaning (sponge balls, brushes)."],
    ["Why does R<sub>f</sub> often level off with time?", "Deposition rate is balanced by removal (shear erosion) as the deposit grows. That's the Kern–Seaton asymptotic model."]]
});
