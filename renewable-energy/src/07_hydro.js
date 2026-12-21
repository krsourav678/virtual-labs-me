VLab.lab({
  id: "hydro-site-turbine-selection", no: "7", title: "Small Hydro: Flow Duration Curve, Power and Turbine Selection", unit: "Unit 4 · Hydro and storage",
  blurb: "Use a river's flow record to draw the flow duration curve, choose a design flow, compute the plant's power and annual energy, and pick the turbine type from its specific speed.",
  aim: "To assess a <b>small hydropower site</b>: draw the <b>flow duration curve</b>, choose a design discharge, estimate <b>power output</b> and <b>annual energy</b>, and select a <b>turbine</b> using specific speed.",
  theory: `<div class="eq">P = ηρgQH (η ≈ 0.8 overall), &nbsp; annual energy = Σ P(Q<sub>t</sub>) over the year with Q limited to the design flow</div>
  <div class="eq">Specific speed N<sub>s</sub> = N√P/H<sup>5/4</sup> (N in rpm, P in kW, H in m)</div>
  <p>Typical ranges: Pelton 10–35 (single jet), Francis 60–300, Kaplan/propeller 300–1000. Generator speed for 50 Hz: N = 3000/(number of pole pairs). Turbines are not run below about 30–40% of design flow.</p>`,
  procedure: ["Sort the monthly flows to draw the flow duration curve.", "Choose the design flow (often the flow exceeded 30–40% of the time).", "Compute the rated power and annual energy (capacity factor).", "Choose N and compute N<sub>s</sub>. Select the turbine."],
  hidden: r => ({ H: r.range(15, 200), Qm: r.range(2, 8) }),
  params: [{ id: "Qd", label: "Design flow", unit: "m³/s", min: 0.5, max: 15, step: 0.1, value: 4 }, { id: "N", label: "Turbine speed", unit: "rpm", type: "select", options: [["1500", "1500 (2 poles pairs)"], ["1000", "1000"], ["750", "750"], ["600", "600"], ["500", "500"], ["375", "375"], ["300", "300"]], value: "750" }],
  flows(S) { const m = [0.45, 0.35, 0.3, 0.28, 0.4, 1.4, 2.6, 2.9, 2.0, 1.1, 0.7, 0.55]; return m.map(f => f * S.h.Qm); },
  compute(S) { const Q = this.flows(S), H = S.h.H, eta = 0.8, P = q => eta * 1000 * 9.81 * q * H / 1000, days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; let E = 0; Q.forEach((q, i) => { const qq = Math.min(q, S.p.Qd); if (qq >= 0.35 * S.p.Qd) E += P(qq) * days[i] * 24; }); const Pr = P(S.p.Qd), Ns = +S.p.N * Math.sqrt(Pr) / Math.pow(H, 1.25), type = Ns < 35 ? "Pelton" : Ns < 60 ? "multi-jet Pelton / Turgo" : Ns < 300 ? "Francis" : "Kaplan / propeller";
    S.res = { Q, H, Pr, E, CF: E / (Pr * 8760), Ns, type, sorted: Q.slice().sort((a, b) => b - a) }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, x0 = 30, top = 20; ctx.fillStyle = "#a3a3a3"; ctx.beginPath(); ctx.moveTo(x0, top + 20); ctx.lineTo(w * 0.5, h - 30); ctx.lineTo(x0, h - 30); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + 20, top + 40); ctx.lineTo(w * 0.45, h - 44); ctx.stroke(); ctx.lineWidth = 1; D.box(ctx, w * 0.45, h - 60, 40, 30, "#334155"); D.text(ctx, "gross head " + q.H.toFixed(1) + " m", x0 + 10, top + 10, { size: 12, bold: true });
    const x = w * 0.58; D.text(ctx, "Rated power " + q.Pr.toFixed(0) + " kW", x, 40, { size: 15, bold: true, color: "#c2410c" }); D.text(ctx, "Specific speed " + q.Ns.toFixed(1) + " → " + q.type, x, 68, { size: 13, bold: true }); D.text(ctx, "Annual energy " + (q.E / 1000).toFixed(0) + " MWh, CF " + (100 * q.CF).toFixed(1) + "%", x, 94, { size: 12.5 }); },
  canvasH: 200,
  readouts: S => [["Monthly mean flows (Jan–Dec), m³/s", S.res.Q.map(v => v.toFixed(2)).join(", ")], ["Gross head", S.res.H.toFixed(1), "m"]],
  plots: [{ id: "f", title: "Flow duration curve (monthly)", make: S => ({ xlabel: "% of time exceeded", ylabel: "m³/s", series: [{ name: "FDC", pts: S.res.sorted.map((q, i) => [(i + 1) / 12 * 100, q]) }], hlines: [{ y: S.p.Qd, label: "design flow" }] }) }],
  record: { cols: ["Q<sub>d</sub> (m³/s)", "P (kW)", "E (MWh/yr)", "CF"], dp: [1, 0, 0, 3], row: S => [S.p.Qd, S.res.Pr, S.res.E / 1000, S.res.CF] },
  checks: [{ label: "Rated power at the design flow", unit: "kW", answer: S => S.res.Pr, tol: .01 }, { label: "Specific speed", unit: "", answer: S => S.res.Ns, tol: .02 }, { label: "Annual energy at this design flow", unit: "MWh", answer: S => S.res.E / 1000, tol: .03 }],
  checkNote: "Overall efficiency 0.8; the plant shuts down in months when the flow is below 35% of design flow.",
  viva: [["Why not design for the highest flow?", "The plant would sit underused most of the year; the capacity factor and economics suffer."],
    ["Why do high heads suit Pelton wheels?", "High head gives low specific speed; impulse turbines are efficient there."],
    ["What is the role of the penstock and surge tank?", "The penstock carries water under pressure; the surge tank absorbs pressure rises (water hammer) when the flow changes."],
    ["What does a flow duration curve show?", "The percentage of time a given flow is equalled or exceeded."]]
});
