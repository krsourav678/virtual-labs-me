VLab.lab({
  id: "velocity-triangles-euler", no: "1", title: "Velocity Triangles and Euler's Turbomachine Equation", unit: "Unit 1 · Fundamentals",
  blurb: "Draw inlet and outlet velocity triangles for a centrifugal pump impeller. Change blade angles, speed and flow; see the Euler head, the effect of backward- or forward-curved blades and slip.",
  aim: "To construct <b>velocity triangles</b> for a radial-flow impeller and apply <b>Euler's equation</b> to find the theoretical head, and to study the effect of <b>blade outlet angle</b> and <b>slip</b>.",
  theory: `<div class="eq">Euler head H<sub>e</sub> = (u₂V<sub>w2</sub> − u₁V<sub>w1</sub>)/g; with radial (shock-free) inlet V<sub>w1</sub> = 0</div>
  <div class="eq">u = πDN/60, &nbsp; V<sub>f2</sub> = Q/(πD₂b₂), &nbsp; V<sub>w2</sub> = u₂ − V<sub>f2</sub> cot β₂</div>
  <div class="eq">Stodola slip factor σ = 1 − π sin β₂/z; actual V<sub>w2</sub>′ = σu₂ − V<sub>f2</sub> cot β₂</div>
  <p>Impeller: D₁ = 100 mm, D₂ = 250 mm, b₂ = 20 mm, z = 7 blades. β₂ &lt; 90° backward-curved (stable, falling H–Q curve), = 90° radial, &gt; 90° forward-curved (rising curve, unstable).</p>`,
  procedure: ["Set speed, flow and blade outlet angle.", "Draw the outlet velocity triangle; compute V<sub>w2</sub> and the Euler head.", "Apply the slip factor and compare.", "Plot theoretical H against Q for backward, radial and forward blades."],
  params: [{ id: "N", label: "Speed", unit: "rpm", min: 600, max: 3000, step: 50, value: 1450 }, { id: "Q", label: "Flow", unit: "L/s", min: 5, max: 80, step: 1, value: 30 }, { id: "b2", label: "Blade outlet angle β₂", unit: "°", min: 15, max: 150, step: 1, value: 30 }, { id: "slip", label: "Apply slip factor", type: "check", value: true }],
  calc(S, Q) { const D2 = 0.25, b2 = 0.02, z = 7, u2 = Math.PI * D2 * S.p.N / 60, Vf2 = Q / 1000 / (Math.PI * D2 * b2), be = S.p.b2 * Math.PI / 180, sig = S.p.slip ? 1 - Math.PI * Math.sin(be) / z : 1, Vw2 = sig * u2 - Vf2 / Math.tan(be); return { u2, Vf2, Vw2, sig, H: u2 * Vw2 / 9.81 }; },
  compute(S) { S.res = this.calc(S, S.p.Q); },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, cx = w * 0.25, cy = h / 2, R = Math.min(w * 0.2, h * 0.42); ctx.strokeStyle = "#334155"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.arc(cx, cy, R * 0.4, 0, 7); ctx.stroke(); const be = S.p.b2 * Math.PI / 180;
    for (let k = 0; k < 7; k++) { const a0 = k * 2 * Math.PI / 7; ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const r = R * (0.4 + 0.6 * i / 20), ang = a0 + (Math.PI / 2 - be) * 0.9 * (i / 20) ** 1.2 * (be < Math.PI / 2 ? 1 : 1); ctx.lineTo(cx + r * Math.cos(-ang), cy + r * Math.sin(-ang)); } ctx.stroke(); ctx.lineWidth = 1; }
    const ox = w * 0.55, oy = h * 0.72, sc = Math.min((w * 0.4) / Math.max(q.u2, 1), (h * 0.6) / Math.max(q.Vf2 * 3, 1)); D.arrow(ctx, ox, oy, ox + q.u2 * sc, oy, "#111", 2); D.text(ctx, "u₂ " + q.u2.toFixed(2), ox + q.u2 * sc / 2, oy + 14, { align: "center", size: 11 });
    D.arrow(ctx, ox, oy, ox + q.Vw2 * sc, oy - q.Vf2 * sc * 3, "#dc2626", 2); D.text(ctx, "V₂", ox + q.Vw2 * sc / 2 - 14, oy - q.Vf2 * sc * 1.5, { size: 11, color: "#dc2626", bold: true }); D.arrow(ctx, ox + q.u2 * sc, oy, ox + q.Vw2 * sc, oy - q.Vf2 * sc * 3, "#16a34a", 2); D.text(ctx, "Vr₂", ox + (q.u2 + q.Vw2) * sc / 2 + 6, oy - q.Vf2 * sc * 1.5, { size: 11, color: "#16a34a", bold: true }); D.text(ctx, "outlet triangle (V_f exaggerated ×3)", ox, 20, { size: 11 });
    D.text(ctx, "Euler head " + q.H.toFixed(2) + " m", ox, 44, { size: 15, bold: true, color: "#c2410c" }); },
  canvasH: 240,
  readouts: S => [["Blade tip speed u₂", S.res.u2.toFixed(2), "m/s"], ["Flow velocity V<sub>f2</sub>", S.res.Vf2.toFixed(3), "m/s"], ["Whirl velocity V<sub>w2</sub>", S.res.Vw2.toFixed(3), "m/s"], ["Slip factor", S.res.sig.toFixed(3)]],
  plots: [{ id: "hq", title: "Theoretical head vs flow for three blade types", make: S => { const sv = S.p.b2, ser = [[30, "backward 30°"], [90, "radial 90°"], [140, "forward 140°"]].map(([b, n]) => { S.p.b2 = b; return { name: n, pts: VLab.linspace(1, 80, 40).map(Q => [Q, S.cfg.calc(S, Q).H]) }; }); S.p.b2 = sv; return { xlabel: "Q (L/s)", ylabel: "H (m)", series: ser, vlines: [{ x: S.p.Q, label: "now" }] }; } }],
  record: { cols: ["N", "Q (L/s)", "β₂", "H (m)"], dp: [0, 0, 0, 2], row: S => [S.p.N, S.p.Q, S.p.b2, S.res.H] },
  checks: [{ label: "Euler head at the current settings", unit: "m", answer: S => S.res.H, tol: .01 }, { label: "Shut-off (Q → 0) theoretical head", unit: "m", answer: S => S.cfg.calc(S, 0).H, tol: .01 }],
  viva: [["Why are backward-curved blades used in pumps?", "Their head falls with flow, giving stable operation and a non-overloading power curve."],
    ["What is slip?", "The fluid leaves the impeller at a smaller whirl velocity than the blade angle suggests, because of relative circulation between blades."],
    ["Why is a radial inlet (V<sub>w1</sub> = 0) assumed?", "It gives maximum Euler head for given outlet conditions; inlet guide vanes or volute design aim for it."],
    ["Why is the actual head lower than the Euler head?", "Slip, friction, shock and leakage losses."]]
});
