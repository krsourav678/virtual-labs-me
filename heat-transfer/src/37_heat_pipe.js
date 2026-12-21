VLab.lab({
  id: "heat-pipe", no: "37", title: "Heat Pipe vs Copper Rod", unit: "Unit 10 · Applications",
  blurb: "Same size, same heater: a solid copper rod against a heat pipe. Effective conductivity, capillary limit, orientation and dry-out.",
  aim: "To compare a <b>heat pipe</b> with a solid copper rod of the same size, determine the heat pipe's <b>effective thermal conductivity</b>, and find its <b>capillary (dry-out) limit</b> and how it depends on orientation.",
  theory: `<p>Both test pieces are 8 mm in diameter and 200 mm long. The evaporator section (50 mm) is electrically heated, and the condenser section (50 mm) is cooled by a water jacket. Inside the heat pipe, working fluid evaporates, the vapour flows to the condenser and condenses, and the liquid returns through a wick by capillary action. Phase change carries large heat flows with a very small temperature difference.</p>
  <div class="eq">R = (T<sub>evap</sub> − T<sub>cond</sub>)/Q &nbsp;&nbsp; k<sub>eff</sub> = Q·L<sub>eff</sub>/(A·ΔT), &nbsp; L<sub>eff</sub> = L<sub>a</sub> + (L<sub>e</sub> + L<sub>c</sub>)/2 = 150 mm</div>
  <div class="eq">Capillary limit: ΔP<sub>cap</sub> = 2σ/r<sub>eff</sub> ≥ ΔP<sub>liquid</sub> + ΔP<sub>vapour</sub> ± ρ<sub>l</sub>gL sin θ</div>
  <p class="note">Tilting the pipe so the evaporator is <b>below</b> the condenser (gravity-assisted) raises the maximum heat flow. Running it evaporator-up (against gravity) lowers it sharply. Above Q<sub>max</sub> the wick dries out at the evaporator, which overheats quickly.</p>`,
  procedure: ["Select the copper rod. Apply 10 W, wait for steady state and record T<sub>evap</sub> and T<sub>cond</sub>.", "Repeat with the heat pipe at 10, 20 and 30 W. Compute R and k<sub>eff</sub> for each.", "Increase Q in steps until dry-out (a sudden rise in T<sub>evap</sub>). Find Q<sub>max</sub> with the pipe horizontal.", "Repeat at +45° (gravity-assisted) and −30° (against gravity)."],
  hidden: r => ({ Q0: r.range(22, 34), Rhp: r.range(0.12, 0.25) }),
  params: [{ id: "dev", label: "Test piece", type: "seg", options: [["hp", "Heat pipe"], ["rod", "Solid copper rod"]], value: "hp" },
    { id: "Q", label: "Heater power", unit: "W", min: 0, max: 60, step: 0.5, value: 10 },
    { id: "ang", label: "Inclination (+ = evaporator below)", unit: "°", min: -60, max: 90, step: 5, value: 0 }],
  speeds: [5, 20, 60], speed: 20,
  init(S) { S.d = 0.008; S.A = Math.PI * S.d ** 2 / 4; S.Leff = 0.15; S.Tw = 25; S.Rcond = 1 / (2500 * Math.PI * S.d * 0.05) + 0.05; },
  reset(S) { S.t = 0; S.Te = S.Tw; S.Tc = S.Tw; S.hist = []; },
  Qmax(S) { const s = Math.sin(S.p.ang * Math.PI / 180); return Math.max(0, S.h.Q0 * (1 + 0.9 * s)); },
  compute(S) {
    const Q = S.p.Q, Tc = S.Tw + Q * S.Rcond; let R, dry = false;
    if (S.p.dev === "rod") R = S.Leff / (386 * S.A) + 0.05;
    else if (Q <= this.Qmax(S)) R = S.h.Rhp;
    else { dry = true; const wall = Math.PI * (S.d ** 2 - (S.d - 0.0006 * 2) ** 2) / 4; R = S.Leff / (386 * wall) * 0.5; }
    S.res = { R, dry, Tcs: Tc, Tes: Tc + Q * R, keff: S.Leff / (S.A * R), Qmax: this.Qmax(S) };
    if (S.Te === undefined) this.reset(S);
  },
  step(S, dt) { S.Te += (S.res.Tes - S.Te) * (1 - Math.exp(-dt / (S.res.dry ? 40 : 25))); S.Tc += (S.res.Tcs - S.Tc) * (1 - Math.exp(-dt / 25)); S.t += dt; if (!S.hist.length || S.t - S.hist.at(-1)[0] > 2) S.hist.push([S.t, S.Te, S.Tc]); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, L = w - 120, cx = w / 2, cy = h / 2 + 10, a = -S.p.ang * Math.PI / 180, r = 18, lo = S.Tw, hi = Math.max(S.Te, 60);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    const x0 = -L / 2, n = 40;
    for (let i = 0; i < n; i++) { const f = i / (n - 1); let T; if (S.p.dev === "rod" || S.res.dry) T = f < .25 ? S.Te : f > .75 ? S.Tc : S.Te + (S.Tc - S.Te) * (f - .25) / .5; else T = f < .25 ? S.Te : f > .75 ? S.Tc : S.Te - (S.Te - S.Tc) * 0.2 - (S.Te - S.Tc) * 0.6 * (f - .25) / .5; if (S.res.dry && f < .25) T = S.Te; ctx.fillStyle = VLab.heatT(T, lo, hi); ctx.fillRect(x0 + L * i / n, -r, L / n + 1, 2 * r); }
    ctx.strokeStyle = "#374151"; ctx.lineWidth = 2; ctx.strokeRect(x0, -r, L, 2 * r); ctx.lineWidth = 1;
    if (S.p.dev === "hp") { ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(x0 + 2, -r + 2, L - 4, 4); ctx.fillRect(x0 + 2, r - 6, L - 4, 4);
      if (!S.res.dry && S.p.Q > 0) for (let k = 0; k < 5; k++) { const X = x0 + L * .15 + ((S.t * 60 + k * L / 5) % (L * .7)); D.arrow(ctx, X, 0, X + 16, 0, "rgba(255,255,255,.9)", 2, 6); const Xl = x0 + L * .85 - ((S.t * 25 + k * L / 5) % (L * .7)); ctx.fillStyle = "rgba(30,64,175,.8)"; ctx.beginPath(); ctx.arc(Xl, -r + 4, 2, 0, 7); ctx.arc(Xl, r - 4, 2, 0, 7); ctx.fill(); }
      if (S.res.dry) D.text(ctx, "DRY-OUT", x0 + L * .12, 0, { align: "center", size: 12, bold: true, color: "#fff" }); }
    D.coil(ctx, x0, -r - 8, x0 + L * .25, 5); D.coil(ctx, x0, r + 8, x0 + L * .25, 5);
    ctx.fillStyle = "rgba(59,130,246,.35)"; ctx.fillRect(x0 + L * .75, -r - 12, L * .25, 2 * r + 24);
    ctx.restore();
    D.text(ctx, "evaporator " + S.Te.toFixed(1) + " °C", 10, 18, { size: 12, bold: true, color: "#b91c1c" }); D.text(ctx, "condenser " + S.Tc.toFixed(1) + " °C", w - 10, 18, { size: 12, bold: true, color: "#1d4ed8", align: "right" });
    D.text(ctx, S.p.dev === "hp" ? "heat pipe (wick + vapour core)" : "solid copper rod", w / 2, h - 10, { align: "center", size: 11, color: "#374151" });
  },
  readouts: S => [["Q", S.p.Q, "W"], ["T<sub>evap</sub>", S.Te.toFixed(1), "°C"], ["T<sub>cond</sub>", S.Tc.toFixed(1), "°C"], ["ΔT", (S.Te - S.Tc).toFixed(2), "K"], ["Angle", S.p.ang, "°"]],
  plots: [{ id: "t", title: "Evaporator and condenser temperatures", make: S => ({ xlabel: "t (s)", ylabel: "T (°C)", series: [{ name: "evaporator", pts: S.hist.map(p => [p[0], p[1]]) }, { name: "condenser", pts: S.hist.map(p => [p[0], p[2]]) }] }) },
    { id: "r", title: "ΔT vs Q (your readings)", make: S => ({ xlabel: "Q (W)", ylabel: "ΔT (K)", series: [{ name: "heat pipe", type: "scatter", pts: S.rows.filter(r => r[0] === "hp").map(r => [r[2], r[3] - r[4]]) }, { name: "copper rod", type: "scatter", pts: S.rows.filter(r => r[0] === "rod").map(r => [r[2], r[3] - r[4]]), marker: "square" }] }) }],
  record: { cols: ["piece", "angle (°)", "Q (W)", "T<sub>evap</sub>", "T<sub>cond</sub>"], dp: [null, 0, 1, 1, 1], row: S => [S.p.dev, S.p.ang, S.p.Q, VLab.meas(S.Te, .1, .1), VLab.meas(S.Tc, .1, .1)] },
  checks: [{ label: "k<sub>eff</sub> of the heat pipe (below dry-out)", unit: "W/m·K", answer: S => S.Leff / (S.A * S.h.Rhp), tol: .12 }, { label: "Q<sub>max</sub> with the pipe horizontal", unit: "W", answer: S => S.h.Q0, tol: .1 }, { label: "k<sub>eff</sub> of the copper rod (should be near 386)", unit: "W/m·K", answer: S => S.Leff / (S.A * (S.Leff / (386 * S.A) + 0.05)), tol: .1 }],
  viva: [["Why is a heat pipe's k<sub>eff</sub> so much higher than copper's?", "It carries latent heat with only the small ΔT needed for evaporation and condensation, giving k<sub>eff</sub> of 10⁴ to 10⁵ W/m·K."],
    ["What limits the heat a heat pipe can carry?", "Mostly the capillary limit (the wick can't pump enough liquid back). The sonic, entrainment and boiling limits can also apply."],
    ["Why does orientation matter?", "Against gravity, the wick must also lift the liquid, using up capillary pressure, so Q<sub>max</sub> falls."],
    ["Name three applications.", "Laptop and server CPU cooling, satellite thermal control, and permafrost stabilisation (thermosyphons on the Alaska pipeline)."]]
});
