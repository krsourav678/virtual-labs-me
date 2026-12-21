VLab.lab({
  id: "closed-system-processes", no: "5", title: "First Law for Closed Systems: Processes of an Ideal Gas", unit: "Unit 2 · First law of thermodynamics",
  blurb: "Expand or compress 1 kg of air isobarically, isochorically, isothermally, adiabatically or polytropically. Work, heat and ΔU on live p–v and T–s diagrams.",
  aim: "To apply the <b>first law</b> Q − W = ΔU to the standard processes of an ideal gas in a piston–cylinder, and to compare their <b>work</b> (area under p–v) and <b>heat</b> (area under T–s).",
  theory: `<p>Air (R = 0.287, c<sub>v</sub> = 0.718, c<sub>p</sub> = 1.005 kJ/kg·K, γ = 1.4) in a piston–cylinder goes from state 1 to state 2 along pv<sup>n</sup> = constant:</p>
  <div class="eq">n = 0 isobaric · n = 1 isothermal · n = γ adiabatic (reversible) · n → ∞ isochoric</div>
  <div class="eq">W = (p₂V₂ − p₁V₁)/(1 − n) &nbsp;(n ≠ 1), &nbsp; W = p₁V₁ ln(V₂/V₁) &nbsp;(n = 1)</div>
  <div class="eq">ΔU = m c<sub>v</sub>(T₂ − T₁), &nbsp; Q = ΔU + W, &nbsp; ΔS = m[c<sub>v</sub> ln(T₂/T₁) + R ln(V₂/V₁)]</div>
  <p class="note">For a polytropic process with 1 &lt; n &lt; γ, heat is added during expansion even though the temperature falls.</p>`,
  procedure: ["Pick a process and set the end state.", "Watch the path on both diagrams: work is the area under p–v, heat is the area under T–s.", "Record W, Q and ΔU for each process between the same volumes.", "Find the n for which Q = 0."],
  params: [{ id: "proc", label: "Process", type: "select", options: [["isobaric", "Isobaric (n = 0)"], ["isochoric", "Isochoric (n = ∞)"], ["isothermal", "Isothermal (n = 1)"], ["adiabatic", "Reversible adiabatic (n = 1.4)"], ["poly", "Polytropic (choose n)"]], value: "poly" },
    { id: "n", label: "Polytropic index n", min: 0, max: 2, step: 0.01, value: 1.3 },
    { id: "p1", label: "Initial pressure p₁", unit: "kPa", min: 100, max: 1000, step: 10, value: 100 },
    { id: "T1", label: "Initial temperature T₁", unit: "°C", min: 0, max: 300, step: 1, value: 27 },
    { id: "r", label: "Volume ratio V₂/V₁ (or T₂/T₁ for isochoric)", min: 0.1, max: 5, step: 0.01, value: 0.2 }],
  nOf(S) { return { isobaric: 0, isochoric: Infinity, isothermal: 1, adiabatic: 1.4, poly: S.p.n }[S.p.proc]; },
  state(S, f) { const R = .287, n = this.nOf(S), p1 = S.p.p1, T1 = S.p.T1 + 273.15, V1 = R * T1 / p1; if (n === Infinity) { const T = T1 * (1 + (S.p.r - 1) * f); return { V: V1, p: p1 * T / T1, T }; } const V = V1 * (1 + (S.p.r - 1) * f), p = p1 * Math.pow(V1 / V, n); return { V, p, T: p * V / R }; },
  compute(S) { const R = .287, cv = .718, n = this.nOf(S), s1 = this.state(S, 0), s2 = this.state(S, 1); let W; if (n === Infinity) W = 0; else if (Math.abs(n - 1) < 1e-9) W = s1.p * s1.V * Math.log(s2.V / s1.V); else W = (s2.p * s2.V - s1.p * s1.V) / (1 - n); const dU = cv * (s2.T - s1.T), Q = dU + W, dS = cv * Math.log(s2.T / s1.T) + R * Math.log(s2.V / s1.V); S.res = { s1, s2, W, dU, Q, dS, n }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, cx = w * 0.2, bot = h - 30, cw = 80, vmax = Math.max(r.s1.V, r.s2.V), f = (Math.sin((S.t || 0) * 1.5) + 1) / 2, st = this.state(S, f), top = bot - 20 - (st.V / vmax) * (h - 80);
    ctx.fillStyle = VLab.heatT(st.T, 250, 900); ctx.fillRect(cx - cw / 2, top, cw, bot - top); ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.strokeRect(cx - cw / 2, 20, cw, bot - 20); ctx.lineWidth = 1; D.box(ctx, cx - cw / 2, top - 12, cw, 12, "#475569");
    D.text(ctx, "p " + st.p.toFixed(0) + " kPa", cx + cw / 2 + 8, top + 10, { size: 11 }); D.text(ctx, "T " + (st.T - 273.15).toFixed(0) + " °C", cx + cw / 2 + 8, top + 26, { size: 11 });
    const x = w * 0.45, rows = [["Work done by gas W", r.W], ["Change in internal energy ΔU", r.dU], ["Heat added Q", r.Q]], mx = Math.max(...rows.map(a => Math.abs(a[1])), 1);
    rows.forEach(([l, v], i) => { const y = 40 + i * 50, bw = (w - x - 30) * Math.abs(v) / mx; D.text(ctx, l + " = " + v.toFixed(2) + " kJ/kg", x, y, { size: 13, bold: true }); ctx.fillStyle = v >= 0 ? "#ea580c" : "#2563eb"; ctx.fillRect(x, y + 10, bw, 12); });
    D.text(ctx, "ΔS = " + r.dS.toFixed(4) + " kJ/kg·K", x, 190, { size: 13 });
  },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  readouts: S => [["T₂", (S.res.s2.T - 273.15).toFixed(1), "°C"], ["p₂", S.res.s2.p.toFixed(1), "kPa"], ["V₁", S.res.s1.V.toFixed(4), "m³/kg"], ["V₂", S.res.s2.V.toFixed(4), "m³/kg"], ["W", S.res.W.toFixed(2), "kJ/kg"], ["Q", S.res.Q.toFixed(2), "kJ/kg"], ["ΔU", S.res.dU.toFixed(2), "kJ/kg"]],
  plots: [{ id: "pv", title: "p–v diagram (area = work)", make(S) { const pts = VLab.linspace(0, 1, 60).map(f => { const s = S.cfg.state(S, f); return [s.V, s.p]; }); return { xlabel: "v (m³/kg)", ylabel: "p (kPa)", y0zero: true, series: [{ name: "path", pts, fill: true, width: 3 }], marks: [{ x: S.res.s1.V, y: S.res.s1.p, label: "1" }, { x: S.res.s2.V, y: S.res.s2.p, label: "2", color: "#c2410c" }] }; } },
    { id: "ts", title: "T–s diagram (area = heat)", make(S) { const s1 = S.cfg.state(S, 0); const pts = VLab.linspace(0, 1, 60).map(f => { const s = S.cfg.state(S, f); return [0.718 * Math.log(s.T / s1.T) + 0.287 * Math.log(s.V / s1.V), s.T - 273.15]; }); return { xlabel: "s − s₁ (kJ/kg·K)", ylabel: "T (°C)", series: [{ name: "path", pts, width: 3 }] }; } }],
  record: { cols: ["process", "n", "V₂/V₁", "W (kJ/kg)", "Q (kJ/kg)", "ΔU (kJ/kg)"], dp: [null, 2, 2, 2, 2, 2], row: S => [S.p.proc, S.res.n, S.p.r, S.res.W, S.res.Q, S.res.dU] },
  checks: [{ label: "Work W for the current process", unit: "kJ/kg", answer: S => S.res.W, tol: .02 }, { label: "Heat Q for the current process", unit: "kJ/kg", answer: S => S.res.Q, tol: .03 }],
  viva: [["Why is no work done in an isochoric process?", "The boundary doesn't move, so ∫p dV = 0."],
    ["Why does an isothermal expansion of an ideal gas need heat input equal to the work?", "u depends only on T, so ΔU = 0 and Q = W."],
    ["Which compression process needs the least work?", "Isothermal, because the gas stays cool. That's why multi-stage compressors use intercooling."],
    ["Is a reversible adiabatic process isentropic?", "Yes. With no heat transfer and no irreversibility, entropy stays constant."]]
});
