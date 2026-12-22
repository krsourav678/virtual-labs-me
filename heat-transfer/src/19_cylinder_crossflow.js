VLab.lab({
  id: "cylinder-crossflow", no: "19", title: "Heated Cylinder in Cross-Flow", unit: "Unit 5 · Forced convection",
  blurb: "Electrically heated cylinder (circular, square or diamond section) in a wind tunnel, with adjustable free-stream turbulence. Average h via Churchill–Bernstein, local Nu around the circumference, vortex shedding.",
  aim: "To find the average heat transfer coefficient from a heated cylinder in cross-flow, compare it with the <b>Churchill–Bernstein</b> correlation, and to see how the local Nu varies around the cylinder.",
  theory: `<p>A cylinder of length 200 mm is heated internally (power P = VI) and placed across a wind tunnel. Surface thermocouples give T<sub>s</sub>. You choose the section (circular of diameter D, or a square of side D facing the flow flat-on or corner-on as a diamond), the air temperature and the free-stream turbulence (a grid upstream raises it from about 0.5% to 5%).</p>
  <div class="eq">h = P / [πDL (T<sub>s</sub> − T<sub>∞</sub>)] &nbsp;&nbsp; Re = VD/ν &nbsp;&nbsp; Nu = hD/k</div>
  <div class="eq">Churchill–Bernstein: Nu = 0.3 + [0.62 Re<sup>1/2</sup>Pr<sup>1/3</sup> / (1 + (0.4/Pr)<sup>2/3</sup>)<sup>1/4</sup>] · [1 + (Re/282 000)<sup>5/8</sup>]<sup>4/5</sup></div>
  <div class="eq">Non-circular sections (Hilpert/Jakob form): Nu = C Re<sup>n</sup> Pr<sup>1/3</sup>; square: C = 0.102, n = 0.675; diamond: C = 0.246, n = 0.588 (5×10³ &lt; Re &lt; 10⁵). Use the perimeter 4D for the area.</div>
  <div class="eq">Vortex shedding: St = fD/V ≈ 0.2 for 300 &lt; Re &lt; 2×10⁵</div>
  <p class="note">The local Nu peaks at the front stagnation point and falls toward separation (about 80° for a laminar boundary layer). It rises again in the wake at high Re. The rear of the cylinder can transfer more heat than the front once Re exceeds about 10⁵. Free-stream turbulence thins the front boundary layer and raises the average h by up to about 20%, so a correlation from a quiet tunnel under-predicts it.</p>`,
  procedure: ["Set the tunnel speed and heater power. Press Start and wait for T<sub>s</sub> to settle.", "Record V, P and T<sub>s</sub>.", "Compute h, Nu and Re, then compare with Churchill–Bernstein.", "Repeat for several speeds and plot Nu against Re."],
  hidden: r => ({ f: r.range(0.95, 1.08) }),
  params: [{ id: "U", label: "Tunnel air speed", unit: "m/s", min: 0.5, max: 30, step: 0.5, value: 8 },
    { id: "D", label: "Cylinder diameter", unit: "mm", min: 5, max: 60, step: 1, value: 25 },
    { id: "P", label: "Heater power", unit: "W", min: 5, max: 150, step: 1, value: 40 },
    { id: "sh", label: "Cross-section", type: "seg", options: [["c", "Circular"], ["s", "Square"], ["d", "Diamond"]], value: "c", reset: true },
    { id: "tu", label: "Free-stream turbulence", type: "seg", options: [["l", "Low (0.5%)"], ["h", "Grid (5%)"]], value: "l", reset: true },
    { id: "Ta", label: "Air temperature", unit: "°C", min: 10, max: 45, step: 1, value: 27, reset: true }],
  speeds: [1, 5, 30], speed: 5,
  init(S) { S.Ta = 27; S.Lc = 0.2; },
  per(S, D) { return S.p.sh === "c" ? Math.PI * D : 4 * D; },
  corr(S, Re, Pr) { return S.p.sh === "c" ? this.CB(Re, Pr) : S.p.sh === "s" ? 0.102 * Re ** 0.675 * Math.cbrt(Pr) : 0.246 * Re ** 0.588 * Math.cbrt(Pr); },
  tuf(S, Re) { return S.p.tu === "h" ? 1 + 0.2 * Math.min(1, Math.sqrt(Re / 2e4)) : 1; },
  reset(S) { S.Ta = S.p.Ta; S.t = 0; S.Ts = S.Ta; S.hist = []; },
  CB(Re, Pr) { return 0.3 + 0.62 * Math.sqrt(Re) * Math.cbrt(Pr) / Math.pow(1 + Math.pow(0.4 / Pr, 2 / 3), .25) * Math.pow(1 + Math.pow(Re / 282000, 5 / 8), 0.8); },
  compute(S) {
    S.Ta = S.p.Ta; const D = S.p.D / 1000; let Ts = S.Ta + 30, a, Re, Nu, h;
    for (let i = 0; i < 6; i++) { a = VLab.air(VLab.K((Ts + S.Ta) / 2)); Re = S.p.U * D / a.nu; Nu = this.corr(S, Re, a.Pr); h = Nu * a.k / D * S.h.f * this.tuf(S, Re); Ts = S.Ta + S.p.P / (h * this.per(S, D) * S.Lc); }
    S.res = { Re, Nu, h, TsS: Ts, f: (S.p.sh === "c" ? 0.2 : S.p.sh === "s" ? 0.13 : 0.18) * S.p.U / D, a };
  },
  step(S, dt) { S.Ts += (S.res.TsS - S.Ts) * (1 - Math.exp(-dt / 60)); S.t += dt; if (!S.hist.length || S.t - S.hist.at(-1)[0] > 2) S.hist.push([S.t, S.Ts]); },
  local(S, th) { const Re = S.res.Re, d = th * 180 / Math.PI; const front = 1 - Math.pow(d / 90, 3); const sep = Re < 1.5e5 ? 82 : 110; let v = d < sep ? Math.max(0.25, front) : 0.25 + (d - sep) / (180 - sep) * (Re < 5e3 ? 0.25 : Re < 5e4 ? 0.7 : 1.1); return v; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.35, cy = h / 2, R = Math.min(40, 10 + S.p.D * 0.8);
    // potential-flow streamlines upstream + wake with shedding
    ctx.strokeStyle = "rgba(37,99,235,.35)";
    for (let k = -5; k <= 5; k++) { if (k === 0) continue; const psi = k * R * 0.55; ctx.beginPath(); for (let x = -cx + 5; x < 0; x += 4) { let y = psi; for (let it = 0; it < 30; it++) { const r2 = x * x + y * y; y = psi / (1 - R * R / Math.max(r2, R * R * 1.0001)); } y = Math.max(-h, Math.min(h, y)); x === -cx + 5 ? ctx.moveTo(cx + x, cy - y) : ctx.lineTo(cx + x, cy - y); } ctx.stroke(); }
    const ph = S.t * S.res.f * 2 * Math.PI;
    for (let i = 0; i < 6; i++) { const s = ((S.t * S.res.f + i / 2) % 3) / 3, X = cx + R + s * (w - cx - R), sgn = i % 2 ? 1 : -1, Y = cy + sgn * R * 0.5 * (1 + s * 0.5), r = R * 0.45 * (1 + s); ctx.strokeStyle = `rgba(${sgn > 0 ? "220,38,38" : "37,99,235"},${0.6 * (1 - s)})`; ctx.beginPath(); ctx.arc(X, Y, r, ph * sgn, ph * sgn + 5); ctx.stroke(); }
    for (let i = 0; i < 72; i++) { const th = i * Math.PI / 36, l = this.local(S, Math.min(th, 2 * Math.PI - th)); ctx.fillStyle = VLab.heat(l / 1.4); const a = Math.PI - th; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a - .05, a + .05); ctx.fill(); }
    if (S.p.sh === "c") { ctx.fillStyle = "#e5e7eb"; ctx.beginPath(); ctx.arc(cx, cy, R * 0.6, 0, 7); ctx.fill(); ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); } else { ctx.save(); ctx.translate(cx, cy); if (S.p.sh === "d") ctx.rotate(Math.PI / 4); const a2 = R * 0.9; ctx.fillStyle = "#e5e7eb"; ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.fillRect(-a2, -a2, 2 * a2, 2 * a2); ctx.strokeRect(-a2, -a2, 2 * a2, 2 * a2); ctx.restore(); ctx.lineWidth = 1; }
    if (S.p.tu === "h") { ctx.strokeStyle = "#64748b"; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(18, 30 + k * (h - 40) / 8); ctx.lineTo(28, 30 + k * (h - 40) / 8); ctx.stroke(); } D.text(ctx, "grid", 23, h - 6, { align: "center", size: 10 }); }
    D.text(ctx, S.p.sh === "c" ? "rim colour = local Nu" : (S.p.sh === "s" ? "square section" : "diamond section"), cx, cy + R + 14, { align: "center", size: 10.5, color: "#374151" });
    D.arrow(ctx, 10, 20, 60, 20, "#2563eb", 2); D.text(ctx, S.p.U + " m/s", 64, 20, { size: 11, color: "#2563eb" });
    const x = w * .68; D.text(ctx, "Surface T", x, 40, { size: 12, color: "#6b7280" }); D.text(ctx, S.Ts.toFixed(1) + " °C", x, 64, { size: 22, bold: true, color: "#c2410c" });
    D.text(ctx, "Re = " + VLab.fmt(S.res.Re, 3), x, 92, { size: 12 }); D.text(ctx, "shedding f ≈ " + S.res.f.toFixed(1) + " Hz", x, 112, { size: 12 });
  },
  readouts: S => [["Air speed", S.p.U, "m/s"], ["Power P", S.p.P, "W"], ["Surface T<sub>s</sub>", S.Ts.toFixed(1), "°C"], ["Air T∞", S.Ta, "°C"], ["Cylinder D × L", S.p.D + " × 200", "mm"], ["Section / turbulence", ({ c: "circular", s: "square", d: "diamond" })[S.p.sh] + " / " + (S.p.tu === "h" ? "5%" : "0.5%")]],
  plots: [{ id: "l", title: "Local Nu around the cylinder (normalised)", make: S => ({ xlabel: "angle from front stagnation (°)", ylabel: "Nu_θ / Nu_0", series: [{ name: "Re = " + VLab.fmt(S.res.Re, 2), pts: VLab.linspace(0, Math.PI, 90).map(t => [t * 180 / Math.PI, S.cfg.local(S, t)]) }] }) },
    { id: "n", title: "Nu vs Re", make(S) { const Re = VLab.logspace(100, 2e5, 60); const pts = S.rows.map(r => S.cfg.red(S, r)); return { xlabel: "Re", ylabel: "Nu", logx: true, logy: true, series: [{ name: S.p.sh === "c" ? "Churchill–Bernstein" : "Hilpert/Jakob (" + (S.p.sh === "s" ? "square" : "diamond") + ")", dash: true, pts: Re.map(x => [x, S.cfg.corr(S, x, 0.7)]) }, { name: "experiment", type: "scatter", pts: pts.map(p => [p.Re, p.Nu]) }] }; } }],
  record: { cols: ["V (m/s)", "D (mm)", "P (W)", "T<sub>s</sub> (°C)", "T∞ (°C)", "section/Tu"], dp: [1, 0, 1, 1, 1, null], row: S => [S.p.U, S.p.D, VLab.meas(S.p.P, .2, .1), VLab.meas(S.Ts, .1, .1), S.Ta, S.p.sh + "/" + S.p.tu] },
  red(S, r) { const D = r[1] / 1000, a = VLab.air(VLab.K((r[3] + r[4]) / 2)), h = r[2] / (this.per(S, D) * 0.2 * (r[3] - r[4])); return { h, Nu: h * D / a.k, Re: r[0] * D / a.nu, NuCB: this.corr(S, r[0] * D / a.nu, a.Pr) }; },
  checks: [{ label: "Experimental h (last reading)", unit: "W/m²K", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).h : NaN, tol: .06 },
    { label: "Re (film-temperature properties)", unit: "", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).Re : NaN, tol: .05 },
    { label: "Nu from the correlation for your section (Churchill–Bernstein or Hilpert/Jakob)", unit: "", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).NuCB : NaN, tol: .05 },
    { label: "Vortex shedding frequency (St = 0.2 circle, 0.13 square, 0.18 diamond)", unit: "Hz", answer: S => S.res.f, tol: .05 }],
  viva: [["Why is the local Nu highest at the front stagnation point?", "The boundary layer is thinnest there and the fresh free stream hits the surface directly."],
    ["Why does heat transfer rise again behind the cylinder?", "In the separated wake, turbulent vortices sweep the rear surface and mix fluid at T<sub>∞</sub> into it."],
    ["What is the Strouhal number, and why does it matter?", "St = fD/V ≈ 0.2. Shedding exerts periodic forces, and when f matches a structural natural frequency, vortex-induced vibration (lock-in) occurs."],
    ["Why use film temperature for properties?", "Properties vary across the boundary layer, and the mean of T<sub>s</sub> and T<sub>∞</sub> is a simple representative value."]]
});
