VLab.lab({
  id: "capillary-rise", no: "3", title: "Surface Tension by Capillary Rise", unit: "Unit 1 · Fluid properties",
  blurb: "Glass tubes of different bores in water, ethanol and mercury. Plot h against 1/r and find surface tension.",
  aim: "To determine the <b>surface tension</b> of a liquid from the capillary rise (or depression) in glass tubes of different bore.",
  theory: `<p>In a narrow tube, surface tension acting around the contact line supports a column of liquid. Balancing the vertical force with the weight of the column:</p>
  <div class="eq">2πrσ cos θ = ρ g πr² h &nbsp;⇒&nbsp; h = 2σ cos θ / (ρ g r)</div>
  <p>Water and ethanol wet clean glass (θ ≈ 0°), so they rise. Mercury does not wet it (θ ≈ 140°), so cos θ &lt; 0 and it is depressed. A plot of h against 1/r is a straight line with slope 2σ cos θ/(ρg).</p>
  <p class="note">Heights are read with a travelling microscope (least count 0.05 mm). Tap water is usually slightly contaminated, so its σ is a little below the textbook 0.0728 N/m.</p>
  <p><b>Choices:</b> surface tension falls as the liquid warms (water by about 0.2% per °C). Greasy tubes are not wetted properly: the contact angle for water and ethanol rises to 35–50°, the rise drops, and σ calculated with θ = 0° comes out far too low. That is why the tubes are cleaned with chromic acid before the experiment.</p>`,
  procedure: ["Choose the liquid.", "Select each tube in turn and record the meniscus height relative to the free surface.", "Plot h against 1/r and fit a straight line through the origin.", "From the slope, compute σ."],
  hidden: r => ({ s: { water: r.range(0.064, 0.0725), eth: r.range(0.0215, 0.0228), hg: r.range(0.465, 0.485) }, gth: r.range(35, 50) }),
  sT(S) { return S.h.s[S.p.fl] * (1 - ({ water: 0.0021, eth: 0.0037, hg: 0.0004 })[S.p.fl] * (S.p.T - 20)); },
  th(S) { const t0 = this.L[S.p.fl][1]; return S.p.cl === "g" && S.p.fl !== "hg" ? S.h.gth : t0; },
  params: [{ id: "fl", label: "Liquid", type: "seg", options: [["water", "Water"], ["eth", "Ethanol"], ["hg", "Mercury"]], value: "water" },
    { id: "tube", label: "Tube under the microscope", type: "seg", options: [[0.25, "r 0.25"], [0.5, "0.5"], [0.75, "0.75"], [1, "1.0"], [1.5, "1.5 mm"]], value: 0.5 },
    { id: "T", label: "Liquid temperature", unit: "°C", min: 10, max: 60, step: 1, value: 20 },
    { id: "cl", label: "Glass tubes", type: "seg", options: [["c", "Cleaned (chromic acid)"], ["g", "Greasy fingerprints"]], value: "c" }],
  L: { water: [998, 0], eth: [789, 0], hg: [13534, 140] },
  hgt(S, rmm) { const rho = this.L[S.p.fl][0], th = this.th(S); return 2 * this.sT(S) * Math.cos(th * Math.PI / 180) / (rho * 9.81 * rmm / 1000) * 1000; },
  compute(S) { S.res = { h: this.hgt(S, +S.p.tube) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, base = h * 0.62, rs = [0.25, 0.5, 0.75, 1, 1.5], x0 = 50, dx = Math.min(70, (w - 120) / 5), sc = 2.2;
    const col = ({ water: "rgba(59,130,246,.45)", eth: "rgba(168,85,247,.35)", hg: "#9ca3af" })[S.p.fl];
    ctx.fillStyle = col; ctx.fillRect(20, base, x0 + dx * 5, h - base - 10); ctx.strokeStyle = "#475569"; ctx.strokeRect(20, base - 60, x0 + dx * 5, h - base + 50);
    rs.forEach((r, i) => { const X = x0 + i * dx, tw = 4 + r * 10, hh = this.hgt(S, r) * sc, top = base - Math.max(hh, 0) - 30;
      ctx.fillStyle = col; ctx.fillRect(X - tw / 2, Math.min(base, base - hh), tw, Math.abs(hh) + (hh < 0 ? 0 : 0)); if (hh < 0) { ctx.fillStyle = "#fff"; ctx.fillRect(X - tw / 2, base, tw, -hh); }
      ctx.strokeStyle = +S.p.tube === r ? "#c2410c" : "#334155"; ctx.lineWidth = +S.p.tube === r ? 2 : 1; ctx.strokeRect(X - tw / 2, 14, tw, h - 40); ctx.lineWidth = 1;
      ctx.strokeStyle = "#111"; ctx.beginPath(); const yM = base - hh; ctx.moveTo(X - tw / 2, yM); ctx.quadraticCurveTo(X, yM + (S.p.fl === "hg" ? -6 : 6), X + tw / 2, yM); ctx.stroke();
      D.text(ctx, "r=" + r, X, h - 14, { align: "center", size: 10 }); });
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "#475569"; ctx.beginPath(); ctx.moveTo(20, base); ctx.lineTo(x0 + dx * 5 + 20, base); ctx.stroke(); ctx.setLineDash([]);
    const x = x0 + dx * 5 + 40; if (x < w - 100) { D.text(ctx, "Microscope reading", x, 40, { size: 12, color: "#6b7280" }); D.text(ctx, "h = " + S.res.h.toFixed(2) + " mm", x, 66, { size: 20, bold: true, color: "#c2410c" }); D.text(ctx, "tube r = " + S.p.tube + " mm", x, 92, { size: 12 }); }
  },
  readouts: S => [["Tube radius", S.p.tube, "mm"], ["Meniscus height h", S.res.h.toFixed(2), "mm"], ["Liquid ρ", S.cfg.L[S.p.fl][0], "kg/m³"], ["Contact angle", S.cfg.L[S.p.fl][1], "°"]],
  plots: [{ id: "h", title: "h vs 1/r (your readings)", make(S) { const pts = S.rows.filter(r => r[0] === S.p.fl).map(r => [1 / r[1], r[2]]); return { xlabel: "1/r (1/mm)", ylabel: "h (mm)", series: [{ name: "readings", type: "scatter", pts }], y0zero: true }; } }],
  record: { cols: ["liquid", "r (mm)", "h (mm)", "condition"], dp: [null, 2, 2, null], row: S => [S.p.fl, +S.p.tube, VLab.meas(S.res.h, 0.05, 0.05), S.p.T + " °C " + (S.p.cl === "g" ? "greasy" : "clean")] },
  checks: [{ label: "Apparent σ from your slope, assuming the textbook contact angle (0° or 140°)", unit: "N/m", answer: S => S.cfg.sT(S) * Math.cos(S.cfg.th(S) * Math.PI / 180) / Math.cos(S.cfg.L[S.p.fl][1] * Math.PI / 180), tol: .05 },
    { label: "True surface tension of the current liquid at this temperature", unit: "N/m", answer: S => S.cfg.sT(S), tol: .05 }],
  viva: [["Why does mercury fall in a glass tube?", "Its cohesion exceeds its adhesion to glass, so θ &gt; 90° and cos θ is negative."],
    ["Why use several tube sizes?", "Fitting h against 1/r averages out reading errors and checks the 1/r law."],
    ["How does detergent affect capillary rise?", "It lowers σ, so the liquid rises less."],
    ["Give two engineering examples of capillarity.", "Wicks in heat pipes, soil moisture rise, ink in pens, and errors in small-bore manometer tubes."]]
});
