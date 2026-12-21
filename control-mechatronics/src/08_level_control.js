VLab.lab({
  id: "tank-level-control", no: "8", title: "Liquid-Level Control: On–Off versus PI", unit: "Unit 2 · Controllers",
  blurb: "Keep a tank at its set level while the outflow demand changes. Compare an on–off pump with a differential gap and a PI-controlled valve: cycling, offset and actuator wear.",
  aim: "To compare <b>on–off (two-position) control</b> with a differential gap and <b>PI control</b> for a liquid-level process with varying demand.",
  theory: `<div class="eq">Tank: A dh/dt = q<sub>in</sub> − q<sub>out</sub>, &nbsp; q<sub>out</sub> = demand (changes at t = 300 s)</div>
  <p><b>On–off:</b> the pump switches on below (SP − gap/2) and off above (SP + gap/2). The level cycles; a smaller gap means faster cycling and more pump starts. <b>PI:</b> the valve opening is u = K<sub>p</sub>e + K<sub>i</sub>∫e dt (0–100%), giving smooth control with no offset.</p>
  <p>Tank area 1 m², pump capacity 0.02 m³/s, set point 1.5 m.</p>`,
  procedure: ["Choose on–off and a differential gap. Run for 600 s and count the pump starts and the cycling amplitude.", "Reduce the gap and compare.", "Switch to PI and tune it for a smooth response to the demand step.", "Compare the integrated absolute error (IAE) of the two schemes."],
  params: [{ id: "c", label: "Controller", type: "seg", options: [["on", "On–off"], ["pi", "PI"]], value: "on", reset: true }, { id: "gap", label: "Differential gap", unit: "cm", min: 2, max: 30, step: 1, value: 10, reset: true }, { id: "kp", label: "PI: Kp", unit: "%/cm", min: 0.5, max: 20, step: 0.5, value: 4, reset: true }, { id: "ki", label: "PI: Ki", unit: "%/(cm·s)", min: 0, max: 0.5, step: 0.01, value: 0.05, reset: true }],
  speeds: [10, 30, 100], speed: 30,
  reset(S) { S.t = 0; S.h0 = 1.4; S.on = false; S.I = 0; S.starts = 0; S.iae = 0; S.u = 0; S.hist = [[0, 1.4, 0]]; },
  compute(S) { if (S.h0 === undefined) this.reset(S); S.res = {}; },
  step(S, dt) { const n = Math.ceil(dt), hh = dt / n; for (let k = 0; k < n; k++) { const dem = S.t < 300 ? 0.008 : 0.013, e = (1.5 - S.h0) * 100; if (S.p.c === "on") { if (S.h0 < 1.5 - S.p.gap / 200 && !S.on) { S.on = true; S.starts++; } if (S.h0 > 1.5 + S.p.gap / 200) S.on = false; S.u = S.on ? 100 : 0; } else { S.I += e * hh; let u = S.p.kp * e + S.p.ki * S.I; if (u > 100 || u < 0) S.I -= e * hh; S.u = Math.max(0, Math.min(100, u)); } S.h0 += (0.02 * S.u / 100 - dem) * hh; S.h0 = Math.max(0, S.h0); S.iae += Math.abs(e) * hh; S.t += hh; } if (S.hist.length < 3000) S.hist.push([S.t, S.h0, S.u]); if (S.t > 600) S.stop && S.stop(); },
  draw(ctx, w, h, S) { const D = VLab.draw, cx = w * 0.3, cy = h / 2, H = h * 0.75, f = S.h0 / 2.5; D.box(ctx, cx - 60, cy - H / 2, 120, H, "#f1f5f9", "#334155"); ctx.fillStyle = "rgba(37,99,235,.5)"; ctx.fillRect(cx - 58, cy + H / 2 - H * f, 116, H * f); ctx.strokeStyle = "#16a34a"; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(cx - 70, cy + H / 2 - H * 0.6); ctx.lineTo(cx + 70, cy + H / 2 - H * 0.6); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, "SP", cx + 74, cy + H / 2 - H * 0.6, { size: 10.5, color: "#16a34a" });
    D.box(ctx, cx - 140, cy - H / 2 - 6, 50, 24, S.u > 1 ? "#22c55e" : "#e5e7eb", "#111"); D.text(ctx, "pump " + S.u.toFixed(0) + "%", cx - 115, cy - H / 2 + 6, { align: "center", size: 10 });
    const x = w * 0.6; D.text(ctx, "t = " + S.t.toFixed(0) + " s", x, 30, { size: 13, bold: true }); D.text(ctx, "level " + S.h0.toFixed(3) + " m", x, 56, { size: 16, bold: true, color: "#c2410c" }); D.text(ctx, "demand " + (S.t < 300 ? "8" : "13") + " L/s", x, 80, { size: 12 }); if (S.p.c === "on") D.text(ctx, "pump starts: " + S.starts, x, 104, { size: 12 }); D.text(ctx, "IAE: " + S.iae.toFixed(0) + " cm·s", x, 128, { size: 12 }); },
  canvasH: 220,
  readouts: S => [["Level", S.h0.toFixed(3), "m"], ["Pump/valve", S.u.toFixed(0), "%"], ["Pump starts", S.starts], ["IAE", S.iae.toFixed(0), "cm·s"]],
  plots: [{ id: "h", title: "Level and actuator", make: S => ({ xlabel: "t (s)", ylabel: "level (m)", series: [{ name: "level", pts: S.hist.map(p => [p[0], p[1]]) }, { name: "actuator/100 + 1", dash: true, pts: S.hist.map(p => [p[0], 1 + p[2] / 100 * 0.5]) }], hlines: [{ y: 1.5, label: "SP" }] }) }],
  record: { cols: ["controller", "gap/Kp,Ki", "pump starts", "IAE (cm·s)"], dp: [null, null, 0, 0], row: S => S.t >= 600 ? [S.p.c, S.p.c === "on" ? S.p.gap + " cm" : S.p.kp + ", " + S.p.ki, S.starts, S.iae] : null, note: "Record after the 600 s run." },
  checks: [{ label: "On–off cycle period before the demand change (theory)", unit: "s", answer: S => { const g = S.p.gap / 100; return g / (0.02 - 0.008) + g / 0.008; }, tol: .05 }],
  checkNote: "Fill time = gap/(pump − demand), empty time = gap/demand (area 1 m²).",
  viva: [["Why does on–off control always cycle?", "The actuator is either fully on or off; the level must overshoot the gap limits before it switches."],
    ["What does the differential gap trade off?", "A wider gap means fewer starts (less wear) but larger level swings."],
    ["Why does the PI controller avoid offset after the demand change?", "The integral term keeps adjusting until the error is zero."],
    ["Where is on–off control adequate?", "Slow processes with tolerant limits: domestic water tanks, refrigerators, room heaters."]]
});
