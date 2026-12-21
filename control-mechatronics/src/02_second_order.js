VLab.lab({
  id: "second-order-system", no: "2", title: "Second-Order Systems: Damping, Overshoot and Settling", unit: "Unit 1 · Time response",
  blurb: "A mass–spring–damper (or RLC circuit) under a step input. Move the poles in the s-plane with ζ and ωₙ and watch rise time, peak overshoot and settling time change.",
  aim: "To study the <b>step response</b> of a second-order system and relate the <b>damping ratio</b> and <b>natural frequency</b> to the time-domain specifications.",
  theory: `<div class="eq">G(s) = ωₙ²/(s² + 2ζωₙs + ωₙ²), &nbsp; poles s = −ζωₙ ± jωₙ√(1 − ζ²)</div>
  <div class="eq">M<sub>p</sub> = e<sup>−πζ/√(1−ζ²)</sup>, &nbsp; t<sub>p</sub> = π/ω<sub>d</sub>, &nbsp; t<sub>s</sub> (2%) ≈ 4/(ζωₙ), &nbsp; t<sub>r</sub> (10–90%) ≈ (1.8)/ωₙ for ζ ≈ 0.5</div>
  <p>Underdamped (0 &lt; ζ &lt; 1): oscillatory; critically damped (ζ = 1): fastest without overshoot; overdamped (ζ &gt; 1): sluggish.</p>`,
  procedure: ["Set ζ and ωₙ. Apply the step and read the response.", "Measure M<sub>p</sub>, t<sub>p</sub>, t<sub>r</sub> and t<sub>s</sub>.", "Compare with the formulas.", "Find ζ from a measured overshoot: ζ = −ln M<sub>p</sub>/√(π² + ln² M<sub>p</sub>)."],
  params: [{ id: "z", label: "Damping ratio ζ", min: 0.05, max: 2, step: 0.01, value: 0.3 }, { id: "wn", label: "Natural frequency ωₙ", unit: "rad/s", min: 1, max: 20, step: 0.5, value: 5 }],
  compute(S) { const z = S.p.z, wn = S.p.wn, T = Math.max(6, 10 / (z * wn)), y = VLab.tfsim([wn * wn], [1, 2 * z * wn, wn * wn], () => 1, T, T / 3000), si = VLab.stepinfo(y, 1); S.res = { y, ...si, wd: z < 1 ? wn * Math.sqrt(1 - z * z) : 0, Mpth: z < 1 ? 100 * Math.exp(-Math.PI * z / Math.sqrt(1 - z * z)) : 0 }; },
  draw(ctx, w, h, S) { const D = VLab.draw, z = S.p.z, wn = S.p.wn, cx = w * 0.62, cy = h / 2, sc = Math.min(w * 0.3, h * 0.42) / 20; ctx.strokeStyle = "#9ca3af"; ctx.beginPath(); ctx.moveTo(cx - 22 * sc, cy); ctx.lineTo(cx + 4 * sc, cy); ctx.moveTo(cx, cy - 20 * sc); ctx.lineTo(cx, cy + 20 * sc); ctx.stroke(); D.text(ctx, "Re", cx + 4 * sc - 14, cy - 8, { size: 10 }); D.text(ctx, "Im", cx + 4, cy - 20 * sc + 8, { size: 10 });
    ctx.strokeStyle = "#e5e7eb"; ctx.beginPath(); ctx.arc(cx, cy, wn * sc, Math.PI / 2, 1.5 * Math.PI); ctx.stroke(); const P = VLab.roots([1, 2 * z * wn, wn * wn]); P.forEach(([re, im]) => { ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2.5; const x = cx + re * sc, y = cy - im * sc; ctx.beginPath(); ctx.moveTo(x - 6, y - 6); ctx.lineTo(x + 6, y + 6); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x - 6, y + 6); ctx.stroke(); ctx.lineWidth = 1; });
    D.text(ctx, "s-plane poles", cx - 22 * sc, 14, { size: 11 }); const x0 = 20, y0 = h * 0.25; D.box(ctx, x0, y0 - 4, 20, 100, "#334155"); D.spring(ctx, x0 + 20, y0 + 20, x0 + 110, y0 + 20, 6, 6); D.box(ctx, x0 + 110, y0, 60, 60, "#64748b", "#111"); ctx.strokeStyle = "#111"; ctx.strokeRect(x0 + 40, y0 + 60, 40, 16); D.text(ctx, "c", x0 + 60, y0 + 90, { align: "center", size: 11 }); D.text(ctx, "ζ = " + z.toFixed(2) + (z < 1 ? " (underdamped)" : z === 1 ? " (critical)" : " (overdamped)"), x0, h - 20, { size: 12, bold: true }); },
  canvasH: 220,
  readouts: S => [["Peak overshoot", S.res.Mp.toFixed(2), "%"], ["Peak time", S.p.z < 1 ? S.res.tp.toFixed(3) : "—", "s"], ["Rise time (10–90%)", S.res.tr.toFixed(3), "s"], ["Settling time (2%)", S.res.ts.toFixed(3), "s"]],
  plots: [{ id: "y", title: "Unit-step response", make: S => ({ xlabel: "t (s)", ylabel: "y", series: [{ name: "y", pts: S.res.y.filter((_, i) => i % 5 === 0) }], hlines: [{ y: 1 }, { y: 1.02 }, { y: 0.98 }] }) }],
  record: { cols: ["ζ", "ωₙ", "Mp (%)", "tp (s)", "ts (s)"], dp: [2, 1, 2, 3, 3], row: S => [S.p.z, S.p.wn, S.res.Mp, S.res.tp, S.res.ts] },
  checks: [{ label: "Peak overshoot (theory)", unit: "%", answer: S => S.res.Mpth, tol: .5, abs: true }, { label: "Damped natural frequency ω<sub>d</sub>", unit: "rad/s", answer: S => S.res.wd, tol: .01, abs: true }, { label: "Settling time (2%), measured", unit: "s", answer: S => S.res.ts, tol: .06 }],
  viva: [["Why is ζ ≈ 0.7 popular in design?", "Fast rise with only ≈ 5% overshoot and nearly flat frequency response."],
    ["What sets the settling time?", "The real part of the poles: t<sub>s</sub> ≈ 4/(ζωₙ)."],
    ["What happens as ζ → 0?", "The poles approach the imaginary axis and the response oscillates indefinitely."],
    ["Name a mechanical and an electrical second-order system.", "A vehicle suspension (mass–spring–damper) and an RLC circuit."]]
});
