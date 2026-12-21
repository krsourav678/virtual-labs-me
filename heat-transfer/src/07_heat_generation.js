VLab.lab({
  id: "heat-generation", no: "7", title: "Conduction with Internal Heat Generation", unit: "Unit 1 · Steady conduction",
  blurb: "A current-carrying wire or a heat-generating plate: parabolic profiles, centre temperature and finding h of the bath.",
  aim: "To study steady conduction with uniform volumetric heat generation in a <b>wire</b> (electric heating) and a <b>plane wall</b> (e.g. a nuclear fuel plate), and to find the surface heat transfer coefficient from measurements.",
  theory: `<p>With generation q‴ (W/m³) the heat flow grows with distance from the centre, so the profile is a <b>parabola</b> with its maximum at the centre.</p>
  <div class="eq">Wire, radius R: &nbsp; q‴ = I²ρ<sub>e</sub>/(πR²)² &nbsp;&nbsp; T<sub>s</sub> = T<sub>∞</sub> + q‴R/(2h) &nbsp;&nbsp; T₀ − T<sub>s</sub> = q‴R²/(4k)</div>
  <div class="eq">Plane wall, half-thickness L: &nbsp; T<sub>s</sub> = T<sub>∞</sub> + q‴L/h &nbsp;&nbsp; T<sub>max</sub> − T<sub>s</sub> = q‴L²/(2k)</div>
  <p class="note">The internal rise q‴R²/(4k) is tiny for metal wires but large for poor conductors such as fuel pellets. Most of the temperature rise is usually across the <b>surface film</b> (1/h).</p>`,
  procedure: ["Choose the geometry and material.", "In wire mode, set the current. The bath's h is unknown (it's your apparatus).",
    "Record I, the surface thermocouple T<sub>s</sub> and the bath temperature.", "Compute q‴ from I, then h = q‴R/[2(T<sub>s</sub> − T<sub>∞</sub>)].", "Predict the centre temperature."],
  hidden: r => ({ hw: r.range(600, 1100), ha: r.range(25, 45) }),
  params: [
    { id: "geo", label: "Geometry", type: "seg", options: [["wire", "Wire (cylinder)"], ["wall", "Plane wall"]], value: "wire" },
    { id: "mat", label: "Material", type: "select", options: [["nichrome", "Nichrome wire (k=12, ρe=1.1 μΩm)"], ["ss", "Stainless steel (k=16, ρe=0.72 μΩm)"], ["copper", "Copper (k=386, ρe=0.017 μΩm)"], ["uo2", "UO₂ fuel (k=3, wall mode)"]], value: "nichrome" },
    { id: "bath", label: "Surroundings", type: "select", options: [["water", "Stirred water bath"], ["air", "Air jet"]], value: "water" },
    { id: "D", label: "Wire diameter / wall thickness 2L", unit: "mm", min: 0.5, max: 20, step: 0.1, value: 2 },
    { id: "I", label: "Current (wire mode)", unit: "A", min: 0, max: 40, step: 0.5, value: 15 },
    { id: "q", label: "q‴ (wall mode)", unit: "MW/m³", min: 1, max: 200, step: 1, value: 50 }],
  init(S) { S.Tinf = 25; },
  M: { nichrome: [12, 1.1e-6], ss: [16, 0.72e-6], copper: [386, 1.7e-8], uo2: [3, 1] },
  compute(S) {
    const [k, re] = this.M[S.p.mat], R = S.p.D / 2000, h = S.p.bath === "water" ? S.h.hw : S.h.ha;
    let q, Ts, T0;
    if (S.p.geo === "wire") { q = S.p.mat === "uo2" ? S.p.q * 1e6 : S.p.I * S.p.I * re / Math.pow(Math.PI * R * R, 2); Ts = S.Tinf + q * R / (2 * h); T0 = Ts + q * R * R / (4 * k); }
    else { q = S.p.q * 1e6; Ts = S.Tinf + q * R / h; T0 = Ts + q * R * R / (2 * k); }
    S.res = { k, R, h, q, Ts, T0, P: q * (S.p.geo === "wire" ? Math.PI * R * R : 2 * R) };
  },
  T(S, r) { const { q, R, k, Ts } = S.res; return Ts + q * (R * R - r * r) / ((S.p.geo === "wire" ? 4 : 2) * k); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cy = h / 2, hi = Math.max(S.res.T0, 60), lo = S.Tinf;
    if (S.p.geo === "wire") {
      const cx = w * 0.28, Rp = Math.min(w * .2, h / 2 - 30);
      for (let i = 40; i >= 1; i--) { const r = S.res.R * i / 40; ctx.fillStyle = VLab.heatT(this.T(S, r), lo, hi); ctx.beginPath(); ctx.arc(cx, cy, Rp * i / 40, 0, 7); ctx.fill(); }
      ctx.strokeStyle = "#374151"; ctx.beginPath(); ctx.arc(cx, cy, Rp, 0, 7); ctx.stroke();
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; D.arrow(ctx, cx + (Rp + 4) * Math.cos(a), cy + (Rp + 4) * Math.sin(a), cx + (Rp + 26) * Math.cos(a), cy + (Rp + 26) * Math.sin(a), S.p.bath === "water" ? "#2563eb" : "#0891b2", 1.5, 6); }
      D.text(ctx, "magnified cross-section, Ø " + S.p.D + " mm", cx, h - 10, { align: "center", size: 11, color: "#6b7280" });
      D.tc(ctx, cx + Rp, cy, "T_s", S.res.Ts); D.text(ctx, "T₀ " + S.res.T0.toFixed(1) + "°C", cx, cy, { align: "center", size: 11, bg: "rgba(255,255,255,.85)" });
    } else {
      const x0 = w * .15, x1 = w * .45, n = 50;
      for (let i = 0; i < n; i++) { const x = -S.res.R + 2 * S.res.R * i / n; ctx.fillStyle = VLab.heatT(this.T(S, x), lo, hi); ctx.fillRect(x0 + (x1 - x0) * i / n, 30, (x1 - x0) / n + 1, h - 70); }
      ctx.strokeStyle = "#374151"; ctx.strokeRect(x0, 30, x1 - x0, h - 70);
      D.arrow(ctx, x0 - 4, cy, x0 - 34, cy, "#2563eb"); D.arrow(ctx, x1 + 4, cy, x1 + 34, cy, "#2563eb");
      D.text(ctx, "T_max " + S.res.T0.toFixed(1) + "°C", (x0 + x1) / 2, cy, { align: "center", size: 11, bg: "rgba(255,255,255,.85)" });
      D.text(ctx, "plate, 2L = " + S.p.D + " mm", (x0 + x1) / 2, h - 18, { align: "center", size: 11, color: "#6b7280" });
    }
    const x = w * .6;
    D.text(ctx, "q‴ = " + VLab.fmt(S.res.q / 1e6, 3) + " MW/m³", x, 40, { size: 13, bold: true });
    D.text(ctx, "Surface T_s = " + S.res.Ts.toFixed(1) + " °C", x, 66, { size: 13 });
    D.text(ctx, "Centre T = " + S.res.T0.toFixed(2) + " °C", x, 90, { size: 13 });
    D.text(ctx, "internal rise " + (S.res.T0 - S.res.Ts).toFixed(2) + " K", x, 114, { size: 12, color: "#6b7280" });
    D.text(ctx, "film rise " + (S.res.Ts - S.Tinf).toFixed(2) + " K", x, 134, { size: 12, color: "#6b7280" });
    if (S.p.mat === "nichrome" && S.res.T0 > 1100) D.text(ctx, "⚠ above nichrome's limit: wire would fail", x, 164, { size: 12, color: "#b91c1c", bold: true });
  },
  readouts: S => [["q‴", VLab.fmt(S.res.q, 3), "W/m³"], ["Surface T", S.res.Ts.toFixed(1), "°C"], ["Bath T", S.Tinf, "°C"], ["Centre T", S.res.T0.toFixed(2), "°C"], ["Power per m (or per m²)", VLab.fmt(S.res.P, 4), S.p.geo === "wire" ? "W/m" : "W/m²"]],
  plots: [{ id: "p", title: "Temperature profile", make(S) { const rs = VLab.linspace(S.p.geo === "wire" ? 0 : -S.res.R, S.res.R, 60); return { xlabel: S.p.geo === "wire" ? "r (mm)" : "x (mm)", ylabel: "T (°C)", series: [{ name: "T", pts: rs.map(r => [r * 1000, S.cfg.T(S, r)]), width: 3 }], hlines: [{ y: S.Tinf, label: "fluid T∞" }] }; } },
    { id: "i", title: "Surface temperature vs current (wire)", make(S) { if (S.p.geo !== "wire") return null; const rec = S.rows.filter(r => r[0] === "wire").map(r => [r[2], r[3]]); const [k, re] = S.cfg.M[S.p.mat]; const R = S.res.R; return { xlabel: "I (A)", ylabel: "T_s (°C)", series: [{ name: "theory (your h)", color: "#9ca3af", pts: VLab.linspace(0, 40, 40).map(I => [I, S.Tinf + I * I * re / Math.pow(Math.PI * R * R, 2) * R / (2 * S.res.h)]) }, { name: "readings", type: "scatter", pts: rec }] }; } }],
  record: { cols: ["geometry", "D (mm)", "I (A)", "T<sub>s</sub> (°C)", "T<sub>∞</sub> (°C)"], dp: [null, 2, 1, 1, 1],
    row: S => [S.p.geo, S.p.D, S.p.I, VLab.meas(S.res.Ts, .15, .1), S.Tinf] },
  checks: [{ label: "q‴ at the current setting", unit: "W/m³", answer: S => S.res.q, tol: .03 },
    { label: "h of your bath (current surroundings)", unit: "W/m²K", answer: S => S.res.h, tol: .1 },
    { label: "Centre temperature T₀", unit: "°C", answer: S => S.res.T0, tol: .02 }],
  viva: [["Where does the maximum temperature occur and why?", "At the centre, by symmetry dT/dr = 0 there, while all the generated heat must flow outward."],
    ["Why is the internal temperature rise of a copper wire negligible?", "q‴R²/4k is tiny because k is very large. Nearly all the rise is across the convective film."],
    ["How would a fuse wire be designed using this analysis?", "Pick a diameter and material so that T₀ reaches the melting point at the rated fault current."],
    ["Why do nuclear fuel pellets have a large centre-to-surface ΔT?", "UO₂ has low k (~3 W/m·K) and very high q‴."]]
});
