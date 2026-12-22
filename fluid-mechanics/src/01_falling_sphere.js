VLab.lab({
  id: "falling-sphere-viscometer", no: "1", title: "Viscosity by the Falling-Sphere Method", unit: "Unit 1 · Fluid properties", std: true,
  blurb: "Drop steel balls through glycerine or castor oil, time them between marks and get μ from Stokes' law with a wall correction.",
  aim: "To determine the <b>dynamic viscosity</b> of a viscous liquid by timing the fall of small steel spheres, using <b>Stokes' law</b> corrected for the effect of the container wall.",
  theory: `<p>A small sphere falling through a viscous liquid quickly reaches a terminal velocity V where weight = buoyancy + drag. At low Reynolds number the drag is Stokes' drag 3πμdV:</p>
  <div class="eq">μ = (ρ<sub>s</sub> − ρ<sub>f</sub>) g d² / (18 V<sub>∞</sub>)</div>
  <div class="eq">Wall correction (Faxén), k = d/D: &nbsp; V<sub>∞</sub> = V<sub>measured</sub> / (1 − 2.104k + 2.09k³ − 0.95k⁵)</div>
  <div class="eq">Validity: Re = ρ<sub>f</sub>V d/μ &lt; about 0.5</div>
  <p>The glass cylinder has an internal diameter D = 60 mm. The steel balls have ρ<sub>s</sub> = 7800 kg/m³. The two timing marks are 300 mm apart, and the upper mark is 100 mm below the free surface so that the ball has reached terminal velocity.</p>
  <p class="note">Big balls fall fast, so Re grows and the walls slow them more. Both errors push your μ off. Use the smallest balls you can time accurately, and always apply the wall correction.</p>
  <p><b>Choices:</b> ball material (steel, glass or aluminium) changes ρ<sub>s</sub> − ρ<sub>f</sub> and so the speed; liquid temperature changes μ strongly (glycerine roughly halves its viscosity every 7 °C, so record the temperature!); a narrow tube slows the ball through the wall effect, so a large d/D needs the Faxén correction V/V∞ = 1 − 2.104(d/D) + 2.09(d/D)³ − 0.95(d/D)⁵.</p>`,
  procedure: ["Choose the liquid and a ball diameter.", "Press Start to drop the ball. Watch it pass the two marks.", "When it has passed the lower mark, press <b>Record time</b>. The stopwatch includes your reaction-time error.", "Repeat 3 times per ball size and average. Use at least three ball sizes.", "Compute V, apply the wall correction, then find μ and check Re."],
  hidden: r => ({ mu: { gly: r.range(0.9, 1.4), castor: r.range(0.55, 0.9) } }),
  BALL: { st: 7800, gl: 2500, al: 2700 },
  muT(S) { return S.h.mu[S.p.fl] * Math.exp(-(S.p.fl === "gly" ? 0.105 : 0.075) * (S.p.T - 25)); },
  params: [{ id: "fl", label: "Liquid", type: "seg", options: [["gly", "Glycerine (ρ 1260)"], ["castor", "Castor oil (ρ 960)"]], value: "gly", reset: true },
    { id: "d", label: "Ball diameter", type: "select", options: [[1.5, "1.5 mm"], [2, "2 mm"], [3, "3 mm"], [4, "4 mm"], [5, "5 mm"], [6, "6 mm"]], value: 3, reset: true },
    { id: "bm", label: "Ball material", type: "seg", options: [["st", "Steel (7800)"], ["gl", "Glass (2500)"], ["al", "Aluminium (2700)"]], value: "st", reset: true },
    { id: "T", label: "Liquid temperature", unit: "°C", min: 15, max: 40, step: 1, value: 25, reset: true },
    { id: "Dc", label: "Cylinder (tube) diameter", type: "seg", options: [["30", "30 mm"], ["60", "60 mm"], ["100", "100 mm"]], value: "60", reset: true }],
  speeds: [0.5, 1, 3], speed: 1,
  init(S) { S.Dc = 0.06; S.rs = 7800; S.top = 0.1; S.gap = 0.3; S.depth = 0.55; },
  reset(S) { S.t = 0; S.y = 0; S.v = 0; S.t1 = null; S.t2 = null; S.hist = []; },
  rho(S) { return S.p.fl === "gly" ? 1260 : 960; },
  compute(S) {
    S.Dc = +S.p.Dc / 1000; S.rs = this.BALL[S.p.bm]; const d = +S.p.d / 1000, rf = this.rho(S), mu = this.muT(S), k = d / S.Dc, g = 9.81;
    const Vs = (S.rs - rf) * g * d * d / (18 * mu);
    // Oseen-corrected terminal velocity: 3πμdV(1 + 3Re/16) = (ρs−ρf) g πd³/6
    const V = VLab.bisect(v => 3 * Math.PI * mu * d * v * (1 + 3 * rf * v * d / mu / 16) - (S.rs - rf) * g * Math.PI * d ** 3 / 6, 0, 5);
    const f = 1 - 2.104 * k + 2.09 * k ** 3 - 0.95 * k ** 5;
    S.res = { Vs, Vinf: V, Vw: V * f, f, k, mu, Re: rf * V * f * d / mu, tau: (S.rs * d * d) / (18 * mu) };
  },
  step(S, dt) {
    const n = 20, h = dt / n;
    for (let i = 0; i < n; i++) { const a = (S.res.Vw - S.v) / Math.max(S.res.tau, 1e-4); S.v += a * h; const y0 = S.y; S.y += S.v * h; S.t += h;
      if (S.t1 === null && y0 < S.top && S.y >= S.top) S.t1 = S.t; if (S.t2 === null && y0 < S.top + S.gap && S.y >= S.top + S.gap) S.t2 = S.t; if (S.y >= S.depth - 0.01) { S.y = S.depth - 0.01; S.v = 0; S.stop(); break; } }
    S.hist.push([S.t, S.y * 1000]);
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.3, top = 20, bot = h - 20, sc = (bot - top) / 0.6, cw = Math.min(80, w * 0.16);
    ctx.fillStyle = S.p.fl === "gly" ? "rgba(224,242,254,.7)" : "rgba(250,204,21,.35)"; ctx.fillRect(cx - cw / 2, top + 0.05 * sc, cw, (bot - top) - 0.05 * sc);
    ctx.strokeStyle = "#475569"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - cw / 2, top); ctx.lineTo(cx - cw / 2, bot); ctx.lineTo(cx + cw / 2, bot); ctx.lineTo(cx + cw / 2, top); ctx.stroke(); ctx.lineWidth = 1;
    const ys = y => top + (0.05 + y) * sc;
    [[S.top, "mark A"], [S.top + S.gap, "mark B"]].forEach(([y, l]) => { ctx.strokeStyle = "#b91c1c"; ctx.beginPath(); ctx.moveTo(cx - cw / 2 - 10, ys(y)); ctx.lineTo(cx + cw / 2 + 10, ys(y)); ctx.stroke(); D.text(ctx, l, cx + cw / 2 + 14, ys(y), { size: 11, color: "#b91c1c" }); });
    const r = Math.max(2.5, +S.p.d * 1.2); ctx.fillStyle = "#64748b"; ctx.beginPath(); ctx.arc(cx, ys(S.y) - r, r, 0, 7); ctx.fill(); ctx.strokeStyle = "#111"; ctx.stroke();
    const x = w * 0.58;
    D.text(ctx, "Stopwatch", x, 34, { size: 12, color: "#6b7280" });
    const sw = S.t1 === null ? 0 : (S.t2 === null ? S.t - S.t1 : S.t2 - S.t1);
    D.text(ctx, sw.toFixed(2) + " s", x, 62, { size: 26, bold: true, color: S.t2 ? "#047857" : "#c2410c" });
    D.text(ctx, S.t1 === null ? "waiting for mark A" : S.t2 === null ? "timing…" : "stopped at mark B", x, 90, { size: 12 });
    D.text(ctx, "ball " + S.p.d + " mm steel   ·   cylinder Ø 60 mm", x, 120, { size: 12, color: "#6b7280" });
    D.text(ctx, "A→B = 300 mm", x, 140, { size: 12, color: "#6b7280" });
  },
  readouts: S => [["Ball d", S.p.d, "mm"], ["Liquid ρ", S.cfg.rho(S), "kg/m³"], ["Ball ρ", 7800, "kg/m³"], ["Depth fallen", (S.y * 1000).toFixed(0), "mm"]],
  plots: [{ id: "y", title: "Ball position vs time", make: S => ({ xlabel: "t (s)", ylabel: "depth (mm)", series: [{ name: "ball", pts: S.hist }], hlines: [{ y: 100, label: "A" }, { y: 400, label: "B" }] }) },
    { id: "v", title: "Your results: V against d² (Stokes ⇒ straight line)", make(S) { const pts = S.rows.filter(r => r[0] === S.p.fl).map(r => [r[1] ** 2, 300 / r[2]]); return { xlabel: "d² (mm²)", ylabel: "V (mm/s)", series: [{ name: "readings", type: "scatter", pts }] }; } }],
  record: { cols: ["liquid", "d (mm)", "t<sub>AB</sub> (s)", "ball / T / tube"], dp: [null, 1, 2, null], button: "Record time", note: "Available after the ball passes mark B.",
    row: S => S.t2 === null ? null : [S.p.fl, +S.p.d, VLab.meas(S.t2 - S.t1, 0.07, 0.01), S.p.bm + " / " + S.p.T + " °C / Ø" + S.p.Dc] },
  checks: [{ label: "Terminal velocity for the current ball (corrected for the wall)", unit: "mm/s", answer: S => S.res.Vinf * 1000, tol: .06 },
    { label: "Viscosity μ of your liquid at this temperature", unit: "Pa·s", answer: S => S.res.mu, tol: .08 },
    { label: "Wall-correction factor V/V∞ (Faxén) for this ball and tube", unit: "", answer: S => S.res.f, tol: .02 },
    { label: "Reynolds number for the current ball", unit: "", answer: S => S.res.Re, tol: .12 }],
  checkNote: "μ is checked against the true viscosity of your sample at today's temperature.",
  viva: [["Why must the ball have reached terminal velocity before mark A?", "Only then is the net force zero, which is the balance Stokes' law assumes. The 100 mm lead-in gives it time to stop accelerating."],
    ["Why does the wall slow the ball?", "Fluid displaced by the ball has to flow back up through the narrow annulus, which raises the drag. Faxén's factor corrects for this."],
    ["Why do larger balls give a poorer result?", "Re grows with V·d. Inertial (Oseen) drag then adds to Stokes drag, and the wall effect grows too."],
    ["How does the viscosity of glycerine change with temperature?", "It falls steeply, by roughly 7–10% per °C near room temperature, so the temperature must be recorded."]]
});
