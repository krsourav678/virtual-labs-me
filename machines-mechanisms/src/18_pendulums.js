VLab.lab({
  id: "compound-bifilar-trifilar", no: "18", title: "Radius of Gyration: Compound Pendulum, Bifilar and Trifilar Suspensions", unit: "Unit 6 · Vibrations", std: true,
  blurb: "Three classic set-ups for finding moment of inertia by timing oscillations: a bar with holes swinging as a pendulum, a bar on two strings, and a disc on three.",
  aim: "To determine the <b>radius of gyration</b> (and moment of inertia) of a rigid body using a <b>compound pendulum</b>, a <b>bifilar suspension</b> and a <b>trifilar suspension</b>.",
  theory: `<p><b>Compound pendulum</b> (steel bar, length 1 m, pivoted at distance h from its centre of gravity):</p>
  <div class="eq">T = 2π√[(k<sub>G</sub>² + h²)/(g h)] &nbsp; (minimum T at h = k<sub>G</sub>; equivalent simple pendulum length L = (k<sub>G</sub>² + h²)/h)</div>
  <p><b>Bifilar suspension</b> (bar hung on two vertical wires of length l at distance a either side of the centre, twisted slightly about the vertical axis):</p>
  <div class="eq">T = 2π (k/a) √(l/g)</div>
  <p><b>Trifilar suspension</b> (disc hung on three wires of length l at radius R):</p>
  <div class="eq">T = 2π (k/R) √(l/g)</div>`,
  procedure: ["Compound: hang the bar from each hole in turn and time 20 oscillations. Plot T against h and find k<sub>G</sub>.", "Bifilar: set the wire length and spacing, twist slightly and time 20 oscillations. Find k.", "Trifilar: repeat with the disc for several wire lengths.", "Compare each measured k with the value from the body's dimensions."],
  hidden: r => ({ kb: r.range(0.27, 0.3), kd: r.range(0.105, 0.112) }),
  params: [{ id: "mode", label: "Set-up", type: "seg", options: [["cp", "Compound"], ["bf", "Bifilar"], ["tf", "Trifilar"]], value: "cp", reset: true },
    { id: "h", label: "Compound: pivot distance from CG h", unit: "mm", min: 50, max: 450, step: 50, value: 300, reset: true }, { id: "l", label: "Bifilar/trifilar: wire length l", unit: "mm", min: 300, max: 1200, step: 50, value: 800, reset: true },
    { id: "a", label: "Bifilar: half-spacing a", unit: "mm", min: 100, max: 450, step: 25, value: 250, reset: true }],
  speeds: [0.5, 1], speed: 1,
  init(S) { S.R = 0.15; },
  period(S) { const g = 9.81, h = S.p.h / 1000, l = S.p.l / 1000; if (S.p.mode === "cp") return 2 * Math.PI * Math.sqrt((S.h.kb ** 2 + h * h) / (g * h)); if (S.p.mode === "bf") return 2 * Math.PI * (S.h.kb / (S.p.a / 1000)) * Math.sqrt(l / g); return 2 * Math.PI * (S.h.kd / S.R) * Math.sqrt(l / g); },
  reset(S) { S.t = 0; },
  compute(S) { S.res = { T: this.period(S) }; },
  step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, T = S.res.T, ph = Math.sin(2 * Math.PI * S.t / T), cx = w * 0.32;
    if (S.p.mode === "cp") { const L = h - 40, a = 0.2 * ph, piv = 20 + (0.5 - S.p.h / 1000) * L, ang = a; ctx.save(); ctx.translate(cx, piv); ctx.rotate(-ang); D.box(ctx, -10, -(0.5 - S.p.h / 1000) * L - 0, 20, L, "#94a3b8", "#334155"); for (let i = 0; i < 10; i++) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, -(0.5 - S.p.h / 1000) * L + 0.05 * L + i * 0.1 * L, 3, 0, 7); ctx.fill(); } ctx.restore(); D.ground(ctx, cx, piv); }
    else { const l = S.p.l / 1200 * (h - 70), yb = 20 + l, tw = 0.25 * ph; if (S.p.mode === "bf") { const a = S.p.a / 500 * (w * 0.25); [-1, 1].forEach(s => { ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(cx + s * a, 14); ctx.lineTo(cx + s * a * Math.cos(tw), yb); ctx.stroke(); }); D.box(ctx, cx - w * 0.25 * Math.cos(tw), yb, 2 * w * 0.25 * Math.cos(tw), 14, "#94a3b8", "#334155"); }
      else { const R = w * 0.12; ctx.fillStyle = "#cbd5e1"; ctx.beginPath(); ctx.ellipse(cx, yb, R * 1.25, R * 0.4, 0, 0, 7); ctx.fill(); ctx.stroke(); [0, 1, 2].forEach(i => { const a = i * 2 * Math.PI / 3 + tw; ctx.beginPath(); ctx.moveTo(cx + R * Math.cos(i * 2 * Math.PI / 3), 14); ctx.lineTo(cx + R * 1.25 * Math.cos(a) * 0.8, yb + R * 0.4 * Math.sin(a) * 0.8); ctx.stroke(); }); }
      D.box(ctx, cx - w * 0.28, 6, w * 0.56, 8, "#334155"); }
    const x = w * 0.62; D.text(ctx, "Stopwatch", x, 30, { size: 12, color: "#6b7280" }); D.text(ctx, S.t.toFixed(2) + " s", x, 54, { size: 20, bold: true, color: "#c2410c" }); D.text(ctx, "oscillations: " + Math.floor(S.t / T), x, 84, { size: 13 });
  },
  readouts: S => [["Set-up", { cp: "compound pendulum", bf: "bifilar", tf: "trifilar" }[S.p.mode]], ["Time", S.t.toFixed(2), "s"], ["Oscillations", Math.floor(S.t / S.res.T)]],
  plots: [{ id: "c", title: "Compound pendulum: T vs h (your readings)", make: S => ({ xlabel: "h (mm)", ylabel: "T (s)", series: [{ name: "readings", type: "scatter", pts: S.rows.filter(r => r[0] === "cp").map(r => [r[1], r[4] / 20]) }] }) }],
  record: { cols: ["set-up", "h (mm)", "l (mm)", "a (mm)", "t<sub>20</sub> (s)"], dp: [null, 0, 0, 0, 2], button: "Record (time 20 osc.)", row: S => [S.p.mode, S.p.mode === "cp" ? S.p.h : "–", S.p.mode === "cp" ? "–" : S.p.l, S.p.mode === "bf" ? S.p.a : "–", VLab.meas(20 * S.res.T, .1, .3)] },
  checks: [{ label: "Radius of gyration of the bar about its CG", unit: "mm", answer: S => S.h.kb * 1000, tol: .03 }, { label: "Radius of gyration of the disc (trifilar)", unit: "mm", answer: S => S.h.kd * 1000, tol: .03 }, { label: "Equivalent simple pendulum length (compound, current h)", unit: "mm", answer: S => (S.h.kb ** 2 + (S.p.h / 1000) ** 2) / (S.p.h / 1000) * 1000, tol: .03 }],
  checkNote: "Disc radius to the wires R = 150 mm.",
  viva: [["What is the radius of gyration?", "The distance from the axis at which the whole mass could be concentrated to give the same moment of inertia: I = m k²."],
    ["Why does a compound pendulum have the same period from two different pivot points?", "Centres of suspension and oscillation are interchangeable: h₁h₂ = k<sub>G</sub>²."],
    ["Why must the twist in a bifilar suspension be small?", "The formula assumes small angles, where the restoring torque is proportional to the twist."],
    ["What is the trifilar suspension used for?", "Measuring moments of inertia of flywheels, gears and connecting rods."]]
});
