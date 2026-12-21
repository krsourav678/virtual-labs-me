VLab.lab({
  id: "semi-infinite", no: "15", title: "Semi-Infinite Solids: Frost Penetration and the Touch Test", unit: "Unit 4 · Transient conduction",
  blurb: "A buried thermocouple measures a cold wave entering the soil. Find soil diffusivity and the safe depth for water mains. Why metal feels cold.",
  aim: "To study heat penetration into a semi-infinite solid for the three surface conditions, to determine the <b>thermal diffusivity of soil</b> from a buried thermocouple, and to explain contact temperature (why metal feels colder than wood).",
  theory: `<p>Near the surface of a thick body, the far side never 'feels' the change during the time of interest. The similarity variable is η = x/(2√(αt)).</p>
  <div class="eq">Sudden surface T<sub>s</sub>: (T − T<sub>s</sub>)/(T<sub>i</sub> − T<sub>s</sub>) = erf η, &nbsp; q<sub>s</sub> = k(T<sub>s</sub> − T<sub>i</sub>)/√(παt)</div>
  <div class="eq">Constant flux q<sub>s</sub>: T − T<sub>i</sub> = (2q<sub>s</sub>/k)√(αt/π)·e<sup>−η²</sup> − (q<sub>s</sub>x/k)·erfc η</div>
  <div class="eq">Convection h: (T − T<sub>i</sub>)/(T<sub>∞</sub> − T<sub>i</sub>) = erfc η − exp(hx/k + h²αt/k²)·erfc(η + h√(αt)/k)</div>
  <div class="eq">Penetration depth δ ≈ 4√(αt) &nbsp;&nbsp; Contact: T<sub>c</sub> = (e₁T₁ + e₂T₂)/(e₁ + e₂), &nbsp; e = √(kρc)</div>`,
  procedure: ["<b>Frost mode</b>: a cold spell suddenly drops the ground surface to T<sub>s</sub>. A thermocouple is buried at depth x in your site's soil, whose α is unknown.",
    "Run the clock (×86400 = one day per second) and record T at the probe every few days.", "For any reading, (T − T<sub>s</sub>)/(T<sub>i</sub> − T<sub>s</sub>) = erf η gives η, so α = x²/(4η²t).",
    "Find the minimum burial depth so that a water main stays above 0 °C after 60 days.", "<b>Touch mode</b>: choose materials and compare contact temperatures."],
  hidden: r => ({ alpha: r.range(0.12e-6, 0.3e-6) }),
  params: [
    { id: "mode", label: "Mode", type: "seg", options: [["T", "Frost: sudden T_s"], ["q", "Constant flux"], ["h", "Convection"], ["touch", "Touch test"]], value: "T", reset: true },
    { id: "Ti", label: "Initial ground T<sub>i</sub>", unit: "°C", min: 0, max: 30, step: 1, value: 15, reset: true },
    { id: "Ts", label: "Surface T<sub>s</sub> / air T<sub>∞</sub>", unit: "°C", min: -30, max: 80, step: 1, value: -10, reset: true },
    { id: "qs", label: "Surface flux q<sub>s</sub> (flux mode)", unit: "W/m²", min: -300, max: 1000, step: 10, value: 400, reset: true },
    { id: "hh", label: "h (convection mode)", unit: "W/m²K", min: 2, max: 200, step: 1, value: 20, reset: true },
    { id: "x", label: "Thermocouple depth x", unit: "m", min: 0.05, max: 2, step: 0.05, value: 0.5 },
    { id: "obj", label: "Touch: object", type: "select", options: [["copper", "Copper"], ["aluminium", "Aluminium"], ["steel", "Steel"], ["glass", "Glass"], ["concrete", "Concrete"], ["wood", "Wood"], ["glasswool", "Foam/wool"]], value: "steel" },
    { id: "Tobj", label: "Touch: object T", unit: "°C", min: -20, max: 90, step: 1, value: 10 }],
  speeds: [3600, 86400, 864000], speed: 86400, timeLabel: false,
  init(S) { S.k = 0.52; },
  reset(S) { S.t = 0; S.hist = []; },
  compute(S) { if (!S.hist) this.reset(S); S.res = { days: S.t / 86400 }; },
  T(S, x, t) {
    const a = S.h.alpha, k = S.k, Ti = S.p.Ti; if (t <= 0) return Ti; const s = Math.sqrt(a * t), eta = x / (2 * s);
    if (S.p.mode === "q") return Ti + 2 * S.p.qs / k * Math.sqrt(a * t / Math.PI) * Math.exp(-eta * eta) - S.p.qs * x / k * VLab.erfc(eta);
    if (S.p.mode === "h") { const hk = S.p.hh / k, b = hk * s; const ex = hk * x + b * b; const term = ex > 600 ? 0 : Math.exp(ex) * VLab.erfc(eta + b); return Ti + (S.p.Ts - Ti) * (VLab.erfc(eta) - term); }
    return S.p.Ts + (Ti - S.p.Ts) * VLab.erf(eta);
  },
  step(S, dt) { if (S.p.mode === "touch") return; S.t += dt; if (!S.hist.length || S.t - S.hist.at(-1)[0] > 3600 * 6) S.hist.push([S.t, this.T(S, S.p.x, S.t), this.T(S, 0, S.t)]); if (S.t > 86400 * 120) S.stop(); },
  draw(ctx, w, h, S) {
    const D = VLab.draw;
    if (S.p.mode === "touch") {
      const skin = { k: 0.37, rho: 1000, cp: 3500 }, m = VLab.materials[S.p.obj], e1 = Math.sqrt(skin.k * skin.rho * skin.cp), e2 = Math.sqrt(m.k * m.rho * m.cp), Tc = (e1 * 34 + e2 * S.p.Tobj) / (e1 + e2);
      S.res.Tc = Tc; S.res.e2 = e2;
      D.box(ctx, 40, h - 90, w - 80, 50, VLab.heatT(S.p.Tobj, -20, 90), "#374151"); D.text(ctx, m.name + " at " + S.p.Tobj + "°C   e = " + e2.toFixed(0), 50, h - 65, { size: 12, bold: true });
      ctx.fillStyle = "#f2c7a5"; ctx.beginPath(); ctx.ellipse(w / 2, h - 110, 70, 26, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#a16207"; ctx.stroke();
      D.text(ctx, "finger 34°C, e = " + e1.toFixed(0), w / 2, h - 150, { align: "center", size: 12 });
      D.text(ctx, "contact temperature " + Tc.toFixed(1) + " °C", w / 2, 40, { align: "center", size: 20, bold: true, color: Tc < 25 ? "#1d4ed8" : Tc > 45 ? "#b91c1c" : "#374151" });
      D.text(ctx, Tc < 20 ? "feels very cold" : Tc < 28 ? "feels cool" : Tc > 45 ? "feels hot: may burn" : "feels neutral", w / 2, 66, { align: "center", size: 13 });
      return;
    }
    const x0 = 40, x1 = w - 120, y0 = 30, y1 = h - 20, depth = 2.5, n = 50;
    for (let i = 0; i < n; i++) { const xx = depth * i / n; ctx.fillStyle = VLab.heatT(this.T(S, xx, S.t), -20, 30); ctx.fillRect(x0, y0 + (y1 - y0) * i / n, x1 - x0, (y1 - y0) / n + 1); }
    ctx.fillStyle = "rgba(120,80,40,.15)"; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = "#e0f2fe"; ctx.fillRect(x0, 0, x1 - x0, y0); D.text(ctx, S.p.mode === "q" ? "surface flux " + S.p.qs + " W/m²" : (S.p.mode === "h" ? "air " : "surface ") + S.p.Ts + "°C", x0 + 6, y0 / 2, { size: 11 });
    for (let d = 0; d <= depth; d += 0.5) { const Y = y0 + (y1 - y0) * d / depth; D.text(ctx, d.toFixed(1) + " m", x1 + 6, Y, { size: 10, color: "#6b7280" }); }
    const Yp = y0 + (y1 - y0) * S.p.x / depth; ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(x0 + (x1 - x0) * .7, y0); ctx.lineTo(x0 + (x1 - x0) * .7, Yp); ctx.stroke(); D.tc(ctx, x0 + (x1 - x0) * .7, Yp, "probe", this.T(S, S.p.x, S.t));
    if (S.p.mode === "T" && S.p.Ts < 0 && S.p.Ti > 0 && S.t > 0) { const eta0 = VLab.bisect(e => S.p.Ts + (S.p.Ti - S.p.Ts) * VLab.erf(e), 0, 6), xf = 2 * eta0 * Math.sqrt(S.h.alpha * S.t); const Y = y0 + (y1 - y0) * xf / depth; ctx.strokeStyle = "#1d4ed8"; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(x0, Y); ctx.lineTo(x1, Y); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, "0 °C front " + xf.toFixed(2) + " m", x0 + 6, Y - 9, { size: 11, color: "#1d4ed8", bg: "rgba(255,255,255,.8)" }); }
    D.text(ctx, "day " + (S.t / 86400).toFixed(1), x1 - 6, y0 + 14, { align: "right", size: 13, bold: true });
  },
  readouts: S => S.p.mode === "touch" ? [["Contact T", S.res.Tc ? S.res.Tc.toFixed(1) : "—", "°C"], ["e of object", S.res.e2 ? S.res.e2.toFixed(0) : "—", "J/m²K√s"]] : [["Elapsed", (S.t / 86400).toFixed(2), "days"], ["Probe depth", S.p.x, "m"], ["Probe T", S.cfg.T(S, S.p.x, S.t).toFixed(2), "°C"], ["Surface T", S.cfg.T(S, 0, S.t).toFixed(2), "°C"], ["Soil k", S.k, "W/m·K"]],
  plots: [{ id: "x", title: "Temperature vs depth", make(S) { if (S.p.mode === "touch") return null; const xs = VLab.linspace(0, 2.5, 80); return { xlabel: "depth x (m)", ylabel: "T (°C)", series: [1, 7, 30, 60].map(d => ({ name: "day " + d, dash: true, width: 1.3, pts: xs.map(x => [x, S.cfg.T(S, x, d * 86400)]) })).concat([{ name: "now", color: "#c2410c", width: 3, pts: xs.map(x => [x, S.cfg.T(S, x, S.t)]) }]), hlines: [{ y: 0, label: "0 °C" }] }; } },
    { id: "t", title: "Probe reading vs time", make: S => S.p.mode === "touch" ? null : ({ xlabel: "days", ylabel: "T (°C)", series: [{ name: "probe", pts: S.hist.map(p => [p[0] / 86400, p[1]]) }, { name: "readings", type: "scatter", pts: S.rows.map(r => [r[0], r[2]]) }] }) }],
  record: { cols: ["t (days)", "x (m)", "T<sub>probe</sub> (°C)"], dp: [2, 2, 2], button: "Record probe", row: S => S.p.mode === "touch" ? null : [+(S.t / 86400).toFixed(2), S.p.x, VLab.meas(S.cfg.T(S, S.p.x, S.t), .05, .01)] },
  checks: [{ label: "Thermal diffusivity of your soil α (×10⁻⁶ m²/s)", unit: "×10⁻⁶ m²/s", answer: S => S.h.alpha * 1e6, tol: .1 },
    { label: "Minimum depth to keep a main above 0 °C after 60 days (T<sub>i</sub> 15 °C, T<sub>s</sub> −10 °C)", unit: "m", answer: S => 2 * VLab.bisect(e => -10 + 25 * VLab.erf(e), 0, 6) * Math.sqrt(S.h.alpha * 60 * 86400), tol: .06 }],
  viva: [["Why does a metal door handle feel colder than a wooden door at the same temperature?", "Metal's thermal effusivity √(kρc) is much higher, so the contact temperature sits close to the metal's temperature."],
    ["What is the penetration depth after time t?", "About 4√(αt). Beyond it the solid hasn't noticed the surface change (within about 1%)."],
    ["Why do the daily temperature swings hardly reach 1 m depth?", "For a periodic surface temperature the penetration depth is √(αP/π), only a few cm for a 1-day period, but metres for the yearly cycle."],
    ["When can a finite wall be treated as semi-infinite?", "When Fo = αt/L² &lt; about 0.05, before the disturbance reaches the far side."]]
});
