VLab.lab({
  id: "centrifugal-compressor-map", no: "5", title: "Centrifugal Compressor Map: Surge and Choke", unit: "Unit 4 · Compressors and turbines",
  blurb: "Run a turbocharger compressor at different speeds and throttle settings. Trace speed lines on the pressure-ratio vs flow map, find the surge and choke limits, and the island of best efficiency.",
  aim: "To obtain the <b>performance map</b> of a centrifugal compressor (pressure ratio and isentropic efficiency against corrected mass flow), and to identify the <b>surge</b> and <b>choke</b> limits.",
  theory: `<div class="eq">Corrected mass flow ṁ√T₀₁/p₀₁, &nbsp; corrected speed N/√T₀₁</div>
  <div class="eq">Isentropic efficiency η<sub>c</sub> = T₀₁[(p₀₂/p₀₁)<sup>(γ−1)/γ</sup> − 1]/(T₀₂ − T₀₁)</div>
  <p>At each speed, closing the throttle raises the pressure ratio until flow reverses in the impeller and diffuser: <b>surge</b> (violent, noisy oscillation). Opening it increases flow until the passages reach sonic velocity: <b>choke</b>. Ideal pressure ratio from the tip speed: p₀₂/p₀₁ = [1 + σψu₂²/(c<sub>p</sub>T₀₁)]<sup>γ/(γ−1)</sup>.</p>`,
  procedure: ["Set the speed. Close the throttle gradually and record ṁ, p₂/p₁ and T₂ at each step, until surge.", "Compute the isentropic efficiency.", "Repeat for 4–5 speeds and draw the map with surge and choke lines.", "Find the point of maximum efficiency."],
  params: [{ id: "N", label: "Speed", unit: "krpm", min: 60, max: 140, step: 5, value: 100 }, { id: "th", label: "Throttle opening", unit: "%", min: 10, max: 100, step: 1, value: 60 }],
  line(S, N) { const u = N / 140, mc = 0.05 + 0.25 * u ** 1.3, ms = 0.35 * mc + 0.02, pr0 = 1 + 2.6 * u * u; return { mc, ms, PR: m => { const x = (m - ms) / (mc - ms); return 1 + (pr0 - 1) * (1.12 - 0.12 * x * x - (x > 0.85 ? 4 * (x - 0.85) ** 2 : 0) * 3); }, eta: m => { const x = (m - ms) / (mc - ms); return Math.max(0.4, 0.79 - 0.25 * (x - 0.45) ** 2 - 0.12 * (u - 0.7) ** 2 - (x > 0.85 ? 1.2 * (x - 0.85) ** 2 * 6 : 0)); } }; },
  compute(S) { const L = this.line(S, S.p.N), f = S.p.th / 100, m = L.ms + (L.mc - L.ms) * Math.pow(f, 0.8) * 1.0, surge = f < 0.12, PR = L.PR(m), eta = L.eta(m), T1 = 298, T2 = T1 * (1 + (Math.pow(PR, 0.2857) - 1) / eta); S.res = { L, m, PR, eta, T2, surge }; },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, cx = w * 0.25, cy = h / 2, sh = q.surge ? 6 * Math.sin((S.t || 0) * 40) : 0; D.disc(ctx, cx + sh, cy, 50, (S.t || 0) * S.p.N * 0.05, "#cbd5e1"); D.text(ctx, q.surge ? "SURGE! flow reversing" : "stable", cx, cy + 70, { align: "center", size: 13, bold: true, color: q.surge ? "#b91c1c" : "#15803d" });
    const x = w * 0.55; D.text(ctx, "ṁ " + q.m.toFixed(3) + " kg/s", x, 34, { size: 13, bold: true }); D.text(ctx, "p₂/p₁ " + q.PR.toFixed(3), x, 58, { size: 15, bold: true, color: "#c2410c" }); D.text(ctx, "T₂ " + (q.T2 - 273.15).toFixed(1) + " °C (T₁ 25 °C)", x, 82, { size: 12.5 }); },
  canvasH: 180,
  readouts: S => [["Mass flow", S.res.m.toFixed(4), "kg/s"], ["Pressure ratio", S.res.PR.toFixed(3)], ["Outlet temperature", (S.res.T2 - 273.15).toFixed(2), "°C"]],
  plots: [{ id: "map", title: "Compressor map (speed lines; your readings)", height: 300, make: S => { const sp = [60, 80, 100, 120, 140], ser = sp.map(N => { const L = S.cfg.line(S, N); return { name: N + " krpm", pts: VLab.linspace(L.ms, L.mc, 30).map(m => [m, L.PR(m)]) }; }), surge = sp.map(N => { const L = S.cfg.line(S, N); return [L.ms, L.PR(L.ms)]; }); return { xlabel: "ṁ (kg/s)", ylabel: "p₂/p₁", series: ser.concat([{ name: "surge line", color: "#b91c1c", width: 2.5, pts: surge }, { name: "your readings", type: "scatter", pts: S.rows.map(r => [r[2], r[3]]) }]), marks: [{ x: S.res.m, y: S.res.PR, label: "now" }] }; } }],
  record: { cols: ["N (krpm)", "throttle %", "ṁ (kg/s)", "PR", "T₂ (°C)"], dp: [0, 0, 4, 3, 1], row: S => S.res.surge ? null : [S.p.N, S.p.th, S.res.m, VLab.meas(S.res.PR, .002, .002), VLab.meas(S.res.T2 - 273.15, .2, .2)] },
  checks: [{ label: "Isentropic efficiency at the current point", unit: "%", answer: S => 100 * S.res.eta, tol: 1.5, abs: true }, { label: "Choke mass flow at this speed", unit: "kg/s", answer: S => S.res.L.mc, tol: .03 }],
  viva: [["What causes surge?", "At low flow, the pressure rise exceeds what the impeller can sustain; flow separates and reverses, then recovers, cyclically."],
    ["What causes choke?", "The flow reaches sonic velocity in the narrowest passage; it can't increase further at that speed."],
    ["Why use corrected flow and speed?", "They make the map independent of inlet temperature and pressure."],
    ["How do turbochargers avoid surge?", "Blow-off/recirculation valves and matching the compressor to the engine's airflow range."]]
});
