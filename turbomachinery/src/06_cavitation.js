VLab.lab({
  id: "pump-cavitation-npsh", no: "6", title: "Cavitation in Centrifugal Pumps: NPSH Test", unit: "Unit 3 · Pumps", std: true,
  blurb: "Lower the suction pressure in a closed-loop pump rig until the head drops by 3%. Find NPSH required, compare with NPSH available, and check the Thoma cavitation number.",
  aim: "To determine the <b>NPSH required</b> of a centrifugal pump by the <b>3% head-drop test</b>, and to check a suction installation for <b>cavitation</b>.",
  theory: `<div class="eq">NPSH<sub>a</sub> = (p<sub>atm</sub> − p<sub>v</sub>)/ρg ± z<sub>s</sub> − h<sub>f,s</sub> &nbsp; (+ for flooded suction, − for suction lift)</div>
  <div class="eq">NPSH<sub>r</sub>: NPSH at which the head drops 3% at constant flow &nbsp;&nbsp; Thoma σ = NPSH<sub>r</sub>/H</div>
  <p>In the closed-loop rig the tank pressure is reduced by a vacuum pump; NPSH = p<sub>tank</sub>/ρg + z − h<sub>f</sub> − p<sub>v</sub>/ρg. Cavitation causes noise, vibration, a fall in head and pitting of the impeller.</p>`,
  procedure: ["Set the flow rate and water temperature. Start with the tank at atmospheric pressure.", "Reduce the tank pressure step by step, keeping the flow constant. Record the head and NPSH.", "Find the NPSH where the head has dropped by 3%.", "Repeat at other flow rates. Then check a real installation: lift, pipe loss and temperature."],
  hidden: r => ({ a: r.range(1.8, 2.6), b: r.range(0.9, 1.3) }),
  params: [{ id: "Q", label: "Flow", unit: "L/s", min: 2, max: 14, step: 0.5, value: 8 }, { id: "pt", label: "Tank absolute pressure", unit: "kPa", min: 10, max: 101, step: 1, value: 101 }, { id: "T", label: "Water temperature", unit: "°C", min: 15, max: 80, step: 1, value: 25 }, { id: "z", label: "Suction lift (installation check)", unit: "m", min: -3, max: 7, step: 0.25, value: 3 }],
  pv(T) { return 0.6112 * Math.exp(17.62 * T / (243.12 + T)); },
  compute(S) { const rho = 1000 - 0.0035 * (S.p.T - 4) ** 2, g = 9.81, hf = 0.012 * S.p.Q ** 2, NPSHa = (S.p.pt * 1000 - this.pv(S.p.T) * 1000) / (rho * g) + 1.0 - hf, NPSHr = S.h.a + S.h.b * (S.p.Q / 8) ** 2 * 1.6, H0 = 28 - 0.06 * S.p.Q ** 2, drop = NPSHa > NPSHr ? 0.03 * Math.exp(-(NPSHa - NPSHr) * 2.2) : 0.03 + 0.25 * (NPSHr - NPSHa), H = H0 * (1 - drop), inst = (101.3e3 - this.pv(S.p.T) * 1000) / (rho * g) - S.p.z - hf;
    S.res = { NPSHa, NPSHr, H0, H, drop, cav: drop > 0.01, inst, instOK: inst > NPSHr * 1.1 + 0.5, sigma: NPSHr / H0 }; },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, cx = w * 0.3, cy = h / 2; D.disc(ctx, cx, cy, 40, (S.t || 0) * 8, "#cbd5e1"); if (q.cav) for (let k = 0; k < 25; k++) { const a = k * 2.4 + (S.t || 0) * 3, r = 20 + (k * 7) % 22; ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.strokeStyle = "#64748b"; ctx.beginPath(); ctx.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), 2 + (k % 3), 0, 7); ctx.fill(); ctx.stroke(); }
    D.text(ctx, q.cav ? "CAVITATING: crackling noise, head falling" : "no cavitation", cx, cy + 62, { align: "center", size: 12.5, bold: true, color: q.cav ? "#b91c1c" : "#15803d" });
    const x = w * 0.58; D.text(ctx, "Head " + q.H.toFixed(2) + " m", x, 34, { size: 15, bold: true, color: "#c2410c" }); D.text(ctx, "NPSH (test) " + q.NPSHa.toFixed(2) + " m", x, 60, { size: 13 }); D.text(ctx, "Installation NPSHa " + q.inst.toFixed(2) + " m → " + (q.instOK ? "OK" : "insufficient margin"), x, 88, { size: 12.5, bold: true, color: q.instOK ? "#15803d" : "#b91c1c" }); },
  canvasH: 190,
  readouts: S => [["Pump head", S.res.H.toFixed(3), "m"], ["NPSH in the test", S.res.NPSHa.toFixed(3), "m"], ["Vapour pressure", VLab.S ? S.cfg.pv(S.p.T).toFixed(2) : "", "kPa"]],
  plots: [{ id: "n", title: "Head vs NPSH at constant flow (your readings)", make: S => ({ xlabel: "NPSH (m)", ylabel: "H (m)", series: [{ name: "readings", type: "scatter", pts: S.rows.filter(r => r[0] === S.p.Q).map(r => [r[2], r[3]]) }], hlines: [{ y: S.res.H0 * 0.97, label: "3% drop" }] }) }],
  record: { cols: ["Q (L/s)", "p<sub>tank</sub> (kPa)", "NPSH (m)", "H (m)"], dp: [1, 0, 2, 2], row: S => [S.p.Q, S.p.pt, S.res.NPSHa, VLab.meas(S.res.H, .02, .03)] },
  checks: [{ label: "NPSH required at this flow (3% head drop)", unit: "m", answer: S => S.res.NPSHr, tol: .06 }, { label: "NPSH available for the installation (lift, temperature)", unit: "m", answer: S => S.res.inst, tol: .03 }, { label: "Thoma cavitation number", unit: "", answer: S => S.res.sigma, tol: .06 }],
  checkNote: "Installation: atmospheric 101.3 kPa, suction pipe loss = 0.012 Q² m (Q in L/s).",
  viva: [["Why does hot water cavitate more easily?", "Its vapour pressure is higher, reducing NPSH available."],
    ["Why does NPSH required rise with flow?", "Higher velocities at the impeller eye lower the local pressure."],
    ["How can NPSH available be increased?", "Lower the pump (flooded suction), shorten/enlarge the suction pipe, cool the liquid, or pressurise the tank."],
    ["Why use a 3% head drop as the criterion?", "It's a measurable, repeatable point; cavitation actually starts earlier (incipient cavitation)."]]
});
