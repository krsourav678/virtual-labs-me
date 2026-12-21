VLab.lab({
  id: "ice-plant", no: "4", title: "Ice Plant: Freezing Time and Refrigeration Capacity", unit: "Unit 3 · Applications", std: true,
  blurb: "Can-ice freezing in a brine tank. Watch the ice grow inward from the can walls, measure the freezing time at different brine temperatures, and find the plant's capacity in tonnes of refrigeration.",
  aim: "To study an <b>ice plant</b>: determine the <b>freezing time</b> of ice cans at different brine temperatures, and the <b>refrigeration load</b> and capacity required for a given daily ice production.",
  theory: `<div class="eq">Plank's equation (can of thickness b): t<sub>f</sub> = ρL/(T<sub>f</sub> − T<sub>b</sub>) · (b/(2h) + b²/(8k))</div>
  <div class="eq">Heat removed per kg of ice from water at T<sub>w</sub>: q = c<sub>w</sub>(T<sub>w</sub> − 0) + 335 + c<sub>ice</sub>(0 − T<sub>ice</sub>)</div>
  <div class="eq">Capacity (TR) = ṁ<sub>ice</sub> q / 3.517 (×1.2 for losses)</div>
  <p>Ice: ρ = 917 kg/m³, k = 2.2 W/m·K; brine-side h = 120 W/m²K. Standard can: 0.28 m effective thickness, 150 kg.</p>`,
  procedure: ["Set the brine temperature. Fill a can with water at 25 °C and immerse it.", "Measure the time until the core freezes.", "Repeat at other brine temperatures and compare with Plank's equation.", "Find the capacity needed for the daily production target."],
  params: [{ id: "Tb", label: "Brine temperature", unit: "°C", min: -15, max: -4, step: 0.5, value: -10, reset: true }, { id: "prod", label: "Daily ice production", unit: "tonnes/day", min: 1, max: 50, step: 1, value: 10 }, { id: "b", label: "Can thickness", unit: "m", min: 0.15, max: 0.35, step: 0.01, value: 0.28, reset: true }],
  speeds: [600, 3600, 14400], speed: 3600,
  reset(S) { S.t = 0; S.x = 0; },
  compute(S) { if (S.x === undefined) this.reset(S); const rho = 917, L = 335e3, k = 2.2, hb = 120, b = S.p.b, dT = 0 - S.p.Tb, tf = rho * L / dT * (b / (2 * hb) + b * b / (8 * k)) / 3600, q = 4.186 * 25 + 335 + 2.1 * (-S.p.Tb / 2), TR = S.p.prod * 1000 / 86400 * q / 3.517 * 1.2; S.res = { tf, q, TR }; },
  step(S, dt) { const b = S.p.b, k = 2.2, hb = 120, dT = -S.p.Tb; const n = Math.ceil(dt / 60), hh = dt / n; for (let i = 0; i < n && S.x < b / 2; i++) { const dx = dT / (917 * 335e3 * (1 / hb + S.x / k)) * hh; S.x += dx; S.t += hh; } if (S.x >= b / 2) { S.x = b / 2; S.stop && S.stop(); } },
  draw(ctx, w, h, S) { const D = VLab.draw, cx = w * 0.3, cy = h / 2, W = 120, H = h - 60, f = S.x / (S.p.b / 2); D.box(ctx, cx - W / 2 - 30, cy - H / 2 - 10, W + 60, H + 20, "rgba(59,130,246,.18)", "#1e3a8a"); D.box(ctx, cx - W / 2, cy - H / 2, W, H, "#e0f2fe", "#334155"); ctx.fillStyle = "rgba(255,255,255,.95)"; const ix = W / 2 * f; ctx.fillRect(cx - W / 2, cy - H / 2, ix, H); ctx.fillRect(cx + W / 2 - ix, cy - H / 2, ix, H); ctx.strokeStyle = "#94a3b8"; ctx.strokeRect(cx - W / 2, cy - H / 2, ix, H); ctx.strokeRect(cx + W / 2 - ix, cy - H / 2, ix, H);
    const x = w * 0.58; D.text(ctx, "Elapsed " + (S.t / 3600).toFixed(2) + " h", x, 34, { size: 15, bold: true, color: "#c2410c" }); D.text(ctx, "ice thickness " + (S.x * 1000).toFixed(0) + " mm each side", x, 60, { size: 13 }); D.text(ctx, f >= 1 ? "can frozen through" : "core still water", x, 86, { size: 12, bold: true, color: f >= 1 ? "#15803d" : "#1d4ed8" }); },
  canvasH: 220,
  readouts: S => [["Elapsed", (S.t / 3600).toFixed(2), "h"], ["Ice layer", (S.x * 1000).toFixed(1), "mm"]],
  record: { cols: ["brine (°C)", "can b (m)", "freezing time (h)"], dp: [1, 2, 2], row: S => S.x >= S.p.b / 2 ? [S.p.Tb, S.p.b, S.t / 3600] : null },
  checks: [{ label: "Freezing time by Plank's equation", unit: "h", answer: S => S.res.tf, tol: .03 }, { label: "Heat removed per kg of ice", unit: "kJ/kg", answer: S => S.res.q, tol: .02 }, { label: "Plant capacity (with 20% allowance)", unit: "TR", answer: S => S.res.TR, tol: .02 }],
  checkNote: "Ice is sub-cooled on average to half the brine temperature (c<sub>ice</sub> = 2.1 kJ/kg·K).",
  viva: [["Why does freezing slow down as the ice thickens?", "The ice layer adds conduction resistance between the water and the brine."],
    ["Why is brine used instead of water?", "Its freezing point is well below 0 °C, so it stays liquid as the heat-transfer medium."],
    ["Why are ice cans tapered?", "So the ice block slides out after briefly dipping the can in warm water."],
    ["How does agitating the brine help?", "It raises the brine-side heat transfer coefficient, shortening freezing time."]]
});
