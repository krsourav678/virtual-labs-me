VLab.lab({
  id: "hx-design-challenge", no: "35", title: "Heat Exchanger Design Challenge", unit: "Unit 9 · Heat exchangers",
  blurb: "Each student gets a unique oil-cooler specification. Choose tube size, number of tubes and passes to meet duty, velocity, length and pressure-drop limits.",
  aim: "To <b>design</b> a shell-and-tube oil cooler that meets a specified duty within limits on tube length, water velocity and pressure drop, the way a thermal design engineer would.",
  theory: `<p>Your specification (unique to your roll number) gives the oil flow, inlet and target outlet temperatures, and the cooling-water inlet and flow. Water flows inside the tubes; oil is on the shell side.</p>
  <div class="eq">q = ṁ<sub>oil</sub>c<sub>p,oil</sub>(T<sub>oil,in</sub> − T<sub>oil,out</sub>) &nbsp;&nbsp; T<sub>w,out</sub> from the energy balance</div>
  <div class="eq">Tube side: V = ṁ<sub>w</sub>/(ρ N<sub>t</sub>/N<sub>p</sub> · πd<sub>i</sub>²/4), &nbsp; h<sub>i</sub> from Dittus–Boelter (Gnielinski if transitional)</div>
  <div class="eq">1/U<sub>o</sub> = d<sub>o</sub>/(d<sub>i</sub>h<sub>i</sub>) + R<sub>f</sub> + 1/h<sub>o</sub> &nbsp;&nbsp; A = q/(U<sub>o</sub>F·ΔT<sub>lm,cf</sub>) &nbsp;&nbsp; L = A/(N<sub>t</sub>πd<sub>o</sub>)</div>
  <div class="eq">Δp<sub>tube</sub> = N<sub>p</sub>[f(L/d<sub>i</sub>) + 4]·ρV²/2, &nbsp; f = 0.316 Re<sup>−0.25</sup></div>
  <p class="note">Design limits: 1.0 ≤ V ≤ 2.5 m/s (fouling vs erosion), tube length ≤ 6 m, Δp<sub>tube</sub> ≤ 70 kPa, F ≥ 0.8. Use h<sub>o</sub> = 600 W/m²K (shell side) and R<sub>f</sub> = 0.0002 m²K/W.</p>`,
  procedure: ["Read your specification in the apparatus panel.", "Compute q, the water outlet temperature, ΔT<sub>lm</sub> and F.", "Choose tube size, number of tubes and passes. Watch the checklist turn green.", "Find the design with the smallest area that meets every limit. Record it and check your key numbers."],
  hidden: r => ({ mo: r.range(2, 5), Toi: r.int(85, 110), Too: r.int(45, 60), mw: r.range(4, 8), Twi: r.int(25, 33) }),
  params: [{ id: "tube", label: "Tube size", type: "select", options: [["19.05,15.75", "3/4″ OD, 16 BWG (d_i 15.75 mm)"], ["25.4,22.1", "1″ OD, 16 BWG (d_i 22.1 mm)"], ["15.88,12.6", "5/8″ OD, 16 BWG (d_i 12.6 mm)"]], value: "19.05,15.75" },
    { id: "Nt", label: "Number of tubes N<sub>t</sub>", min: 10, max: 400, step: 2, value: 120 },
    { id: "Np", label: "Tube passes N<sub>p</sub>", type: "seg", options: [[1, "1"], [2, "2"], [4, "4"], [6, "6"]], value: 2 }],
  compute(S) {
    const h = S.h, cpo = 2100, q = h.mo * cpo * (h.Toi - h.Too), Two = h.Twi + q / (h.mw * 4180);
    const [do_, di] = S.p.tube.split(",").map(v => +v / 1000), Np = +S.p.Np, Nt = S.p.Nt, w = VLab.water(VLab.K((h.Twi + Two) / 2));
    const V = h.mw / (w.rho * (Nt / Np) * Math.PI * di * di / 4), Re = V * di / w.nu, f = Re > 2300 ? 0.316 * Re ** -0.25 : 64 / Re;
    const Nu = Re > 3000 ? (f / 8) * (Re - 1000) * w.Pr / (1 + 12.7 * Math.sqrt(f / 8) * (w.Pr ** (2 / 3) - 1)) : 3.66, hi = Nu * w.k / di;
    const Uo = 1 / (do_ / (di * hi) + 0.0002 + 1 / 600);
    const d1 = h.Toi - Two, d2 = h.Too - h.Twi, lm = (d1 - d2) / Math.log(d1 / d2);
    const P = (Two - h.Twi) / (h.Toi - h.Twi), R = (h.Toi - h.Too) / (Two - h.Twi), s = Math.sqrt(R * R + 1);
    let F = Np === 1 ? 1 : s / (R - 1) * Math.log((1 - P) / (1 - P * R)) / Math.log((2 - P * (R + 1 - s)) / (2 - P * (R + 1 + s)));
    if (!Number.isFinite(F)) F = NaN;
    const A = q / (Uo * F * lm), L = A / (Nt * Math.PI * do_), dp = Np * (f * L / di + 4) * w.rho * V * V / 2;
    S.res = { q, Two, V, Re, hi, Uo, lm, P, R, F, A, L, dp, ok: { V: V >= 1 && V <= 2.5, L: L <= 6 && L > 0, dp: dp <= 70000, F: F >= 0.8 } };
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, H = S.h;
    D.text(ctx, "YOUR SPECIFICATION", 14, 18, { size: 12, bold: true, color: "#7c2d12" });
    [["Oil flow", H.mo.toFixed(2) + " kg/s (c_p 2.1 kJ/kg·K)"], ["Oil in → out", H.Toi + " → " + H.Too + " °C"], ["Water flow", H.mw.toFixed(2) + " kg/s"], ["Water inlet", H.Twi + " °C"]].forEach(([k, v], i) => { D.text(ctx, k, 14, 42 + i * 20, { size: 12, color: "#6b7280" }); D.text(ctx, v, 120, 42 + i * 20, { size: 12, bold: true }); });
    const x = Math.max(w * .55, 330); D.text(ctx, "DESIGN CHECKLIST", x, 18, { size: 12, bold: true, color: "#7c2d12" });
    [["Velocity " + r.V.toFixed(2) + " m/s (1.0–2.5)", r.ok.V], ["Length " + (Number.isFinite(r.L) ? r.L.toFixed(2) : "—") + " m (≤ 6)", r.ok.L], ["Δp " + (r.dp / 1000).toFixed(1) + " kPa (≤ 70)", r.ok.dp], ["F " + (Number.isFinite(r.F) ? r.F.toFixed(3) : "no solution") + " (≥ 0.8)", r.ok.F]].forEach(([s, ok], i) => D.text(ctx, (ok ? "✓ " : "✗ ") + s, x, 42 + i * 20, { size: 12, bold: true, color: ok ? "#047857" : "#b91c1c" }));
    const all = Object.values(r.ok).every(Boolean);
    D.text(ctx, all ? "DESIGN ACCEPTED: area " + r.A.toFixed(2) + " m²" : "Design does not yet meet all limits", w / 2, h - 50, { align: "center", size: 15, bold: true, color: all ? "#047857" : "#b91c1c" });
    // simple exchanger sketch
    const sx = 40, sw = w - 80, sy = h - 34; D.box(ctx, sx, sy - 10, sw, 20, "#e2e8f0", "#475569"); const n = Math.min(12, Math.round(S.p.Nt / 20)); for (let i = 0; i < n; i++) { ctx.strokeStyle = "#1d4ed8"; ctx.beginPath(); ctx.moveTo(sx + 4, sy - 8 + 16 * i / Math.max(1, n - 1)); ctx.lineTo(sx + Math.min(sw - 8, sw * Math.min(1, (r.L || 0) / 6)), sy - 8 + 16 * i / Math.max(1, n - 1)); ctx.stroke(); }
    D.text(ctx, "tube length to scale (box = 6 m)", sx, sy + 20, { size: 10, color: "#6b7280" });
  },
  readouts: S => [["Duty q", (S.res.q / 1000).toFixed(2), "kW"], ["Water out", S.res.Two.toFixed(2), "°C"], ["ΔT<sub>lm,cf</sub>", S.res.lm.toFixed(2), "K"], ["F", Number.isFinite(S.res.F) ? S.res.F.toFixed(3) : "—"], ["Re (tube)", S.res.Re.toFixed(0)], ["h<sub>i</sub>", S.res.hi.toFixed(0), "W/m²K"], ["U<sub>o</sub>", S.res.Uo.toFixed(0), "W/m²K"], ["Area", Number.isFinite(S.res.A) ? S.res.A.toFixed(2) : "—", "m²"]],
  plots: [{ id: "a", title: "Tube length and velocity vs number of tubes", make(S) { const save = S.p.Nt, L = [], V = []; for (let n = 10; n <= 400; n += 5) { S.p.Nt = n; S.cfg.compute(S); L.push([n, S.res.L]); V.push([n, S.res.V]); } S.p.Nt = save; S.cfg.compute(S); return { xlabel: "N_t", ylabel: "L (m) / V (m/s)", ylim: [0, 10], series: [{ name: "length L", pts: L }, { name: "velocity V", pts: V }], hlines: [{ y: 6, label: "L max" }, { y: 2.5, label: "V max" }, { y: 1, label: "V min" }], vlines: [{ x: S.p.Nt, label: "now" }] }; } }],
  record: { cols: ["tube", "N<sub>t</sub>", "N<sub>p</sub>", "A (m²)", "L (m)", "V (m/s)", "Δp (kPa)", "OK?"], dp: [null, 0, 0, 2, 2, 2, 1, null], row: S => [S.p.tube.split(",")[0] + " mm", S.p.Nt, +S.p.Np, S.res.A, S.res.L, S.res.V, S.res.dp / 1000, Object.values(S.res.ok).every(Boolean) ? "yes" : "no"] },
  checks: [{ label: "Duty q", unit: "kW", answer: S => S.res.q / 1000, tol: .01 }, { label: "Water outlet temperature", unit: "°C", answer: S => S.res.Two, tol: .005 }, { label: "ΔT<sub>lm</sub> (counter-flow basis)", unit: "K", answer: S => S.res.lm, tol: .02 }, { label: "Required area for your current design", unit: "m²", answer: S => S.res.A, tol: .05 }],
  viva: [["Why is cooling water usually put in the tubes?", "Tubes are easy to clean mechanically, and water fouls. High-pressure or corrosive fluids also go tube-side."],
    ["What happens if the tube velocity is too low or too high?", "Too low: poor h and rapid fouling. Too high: erosion, vibration and excessive pressure drop (∝ V²)."],
    ["Why add more tube passes?", "To raise velocity and h when the flow is small. The cost is lower F and higher Δp."],
    ["Why might a long, thin exchanger be rejected?", "Plot space, tube-pulling clearance and cost. Shells longer than about 6 m are awkward to maintain."]]
});
