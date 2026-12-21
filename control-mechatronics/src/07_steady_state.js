VLab.lab({
  id: "steady-state-error", no: "7", title: "Steady-State Error and System Type", unit: "Unit 1 · Time response",
  blurb: "Feed step, ramp and parabolic inputs to type-0, type-1 and type-2 unity-feedback systems. Measure the steady-state error and compare with the error constants Kp, Kv and Ka.",
  aim: "To determine the <b>steady-state error</b> of unity-feedback systems of different <b>type</b> for step, ramp and parabolic inputs, using the static error constants.",
  theory: `<div class="eq">K<sub>p</sub> = lim<sub>s→0</sub> G(s), &nbsp; K<sub>v</sub> = lim s G(s), &nbsp; K<sub>a</sub> = lim s² G(s)</div>
  <div class="eq">e<sub>ss</sub>: step A → A/(1 + K<sub>p</sub>); ramp A t → A/K<sub>v</sub>; parabola A t²/2 → A/K<sub>a</sub></div>
  <table class="obs"><tr><th>Type</th><th>Step</th><th>Ramp</th><th>Parabola</th></tr><tr><td>0</td><td>A/(1+K)</td><td>∞</td><td>∞</td></tr><tr><td>1</td><td>0</td><td>A/K<sub>v</sub></td><td>∞</td></tr><tr><td>2</td><td>0</td><td>0</td><td>A/K<sub>a</sub></td></tr></table>
  <p>Systems: type 0: K/((s+1)(0.5s+1)); type 1: K/(s(0.5s+1)); type 2: K(s+0.5)/(s²(0.2s+1)). Input amplitude A = 1.</p>`,
  procedure: ["Choose the system type and the input.", "Run until the error settles and read e<sub>ss</sub>.", "Compute the relevant error constant and compare.", "Raise K and see the error fall (until stability is lost)."],
  params: [{ id: "ty", label: "System type", type: "seg", options: [["0", "Type 0"], ["1", "Type 1"], ["2", "Type 2"]], value: "1" }, { id: "in", label: "Input", type: "seg", options: [["step", "Step"], ["ramp", "Ramp"], ["par", "Parabola"]], value: "ramp" }, { id: "K", label: "Gain K", min: 0.5, max: 10, step: 0.1, value: 2 }],
  G(S) { const K = S.p.K; return { "0": [[K], [0.5, 1.5, 1]], "1": [[K], [0.5, 1, 0]], "2": [[K, 0.5 * K], [0.2, 1, 0, 0]] }[S.p.ty]; },
  compute(S) { const [n, d] = this.G(S), den = VLab.polyadd(d, n), u = { step: t => 1, ramp: t => t, par: t => t * t / 2 }[S.p.in], T = 30, y = VLab.tfsim(n, den, u, T, 0.005), e = y.map(([t, v]) => [t, u(t) - v]), stable = VLab.roots(den.slice()).every(p => p[0] < 0); const K = S.p.K, ty = +S.p.ty, Kp = ty === 0 ? K : Infinity, Kv = ty === 0 ? 0 : ty === 1 ? K : Infinity, Ka = ty < 2 ? 0 : 0.5 * K;
    const ess = { step: 1 / (1 + Kp), ramp: Kv ? 1 / Kv : Infinity, par: Ka ? 1 / Ka : Infinity }[S.p.in]; S.res = { y, e, ess, stable, Kp, Kv, Ka, eEnd: e.at(-1)[1] }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res; D.text(ctx, "Type " + S.p.ty + " system, " + { step: "step", ramp: "ramp", par: "parabolic" }[S.p.in] + " input", 12, 24, { size: 14, bold: true }); D.text(ctx, q.stable ? "error at t = 30 s: " + q.eEnd.toFixed(4) : "closed loop UNSTABLE at this K", 12, 52, { size: 15, bold: true, color: q.stable ? "#c2410c" : "#b91c1c" }); D.text(ctx, "theory: e_ss = " + (isFinite(q.ess) ? q.ess.toFixed(4) : "∞"), 12, 80, { size: 13 }); },
  canvasH: 110,
  readouts: S => [["K<sub>p</sub>", isFinite(S.res.Kp) ? S.res.Kp.toFixed(2) : "∞"], ["K<sub>v</sub>", isFinite(S.res.Kv) ? S.res.Kv.toFixed(2) : "∞"], ["K<sub>a</sub>", isFinite(S.res.Ka) ? S.res.Ka.toFixed(2) : "∞"]],
  plots: [{ id: "y", title: "Input and output", make: S => { const u = { step: t => 1, ramp: t => t, par: t => t * t / 2 }[S.p.in]; return { xlabel: "t (s)", ylabel: "", series: [{ name: "input", dash: true, pts: S.res.y.filter((_, i) => i % 20 === 0).map(p => [p[0], u(p[0])]) }, { name: "output", pts: S.res.y.filter((_, i) => i % 20 === 0) }] }; } }, { id: "e", title: "Error e(t)", make: S => ({ xlabel: "t (s)", ylabel: "e", series: [{ name: "e", pts: S.res.e.filter((_, i) => i % 20 === 0) }] }) }],
  record: { cols: ["type", "input", "K", "e at 30 s"], dp: [null, null, 1, 4], row: S => [S.p.ty, S.p.in, S.p.K, S.res.stable ? S.res.eEnd : "unstable"] },
  checks: [{ label: "Steady-state error for the current case (∞ → enter 9999)", unit: "", answer: S => isFinite(S.res.ess) ? S.res.ess : 9999, tol: .01 }],
  viva: [["What does the system type count?", "The number of pure integrators (poles at s = 0) in the open-loop transfer function."],
    ["Why can't a type-0 system follow a ramp?", "Its error must grow to drive an ever-increasing output; with no integrator the error grows without bound."],
    ["Why not just add more integrators?", "Each adds 90° of phase lag, making the loop harder to stabilise."],
    ["What is the steady-state error of a type-1 servo to a step?", "Zero."]]
});
