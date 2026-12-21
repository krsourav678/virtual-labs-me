VLab.lab({
  id: "pumps-series-parallel", no: "24", title: "Pumps in Series and Parallel with a System Curve", unit: "Unit 8 · Hydraulic machines",
  blurb: "Two identical pumps feeding a pipeline: single, series and parallel operating points, and when each arrangement pays off.",
  aim: "To find the <b>operating point</b> of one pump, two pumps in <b>series</b> and two in <b>parallel</b> against a pipeline <b>system curve</b>, and to see how the static lift and pipe friction decide which arrangement gives more flow.",
  theory: `<div class="eq">Pump curve (each): H = H₀ − aQ², with H₀ = 30 m, a = 0.6 m/(L/s)²</div>
  <div class="eq">Series: H = 2(H₀ − aQ²) &nbsp;&nbsp; Parallel: H = H₀ − a(Q/2)²</div>
  <div class="eq">System curve: H = H<sub>s</sub> + KQ² (static lift + friction)</div>
  <p>The operating point is where the combined pump curve meets the system curve. Series doubles the head (good for high static lift); parallel doubles the flow at the same head (good for flat, friction-light systems).</p>`,
  procedure: ["Set the static lift and the system friction.", "Record the flow and head with one pump, two in series and two in parallel.", "Find a system where series gives more flow, and one where parallel does.", "Check one operating point by hand."],
  hidden: r => ({ a: r.range(0.56, 0.64) }),
  params: [{ id: "m", label: "Arrangement", type: "seg", options: [["one", "One pump"], ["ser", "Series"], ["par", "Parallel"]], value: "one" },
    { id: "Hs", label: "Static lift H<sub>s</sub>", unit: "m", min: 0, max: 45, step: 1, value: 10 },
    { id: "K", label: "System friction coefficient K", unit: "m/(L/s)²", min: 0.1, max: 4, step: 0.05, value: 1 }],
  pump(S, m, Q) { const H0 = 30, a = S.h.a; if (m === "ser") return 2 * (H0 - a * Q * Q); if (m === "par") return H0 - a * (Q / 2) ** 2; return H0 - a * Q * Q; },
  opp(S, m) { const f = Q => this.pump(S, m, Q) - (S.p.Hs + S.p.K * Q * Q); if (f(0) <= 0) return { Q: 0, H: this.pump(S, m, 0) }; const Q = VLab.bisect(f, 0, 20); return { Q, H: S.p.Hs + S.p.K * Q * Q }; },
  compute(S) { S.res = { one: this.opp(S, "one"), ser: this.opp(S, "ser"), par: this.opp(S, "par") }; S.res.now = S.res[S.p.m]; },
  step(S, dt) { S.t += dt; }, speeds: [1], timeLabel: false,
  draw(ctx, w, h, S) {
    const D = VLab.draw, m = S.p.m, r = S.res.now, y = h * 0.6;
    const pumpAt = (x, yy) => { ctx.fillStyle = "#94a3b8"; ctx.beginPath(); ctx.arc(x, yy, 18, 0, 7); ctx.fill(); ctx.strokeStyle = "#111"; ctx.stroke(); const a = S.t * 6; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 14 * Math.cos(a), yy + 14 * Math.sin(a)); ctx.stroke(); };
    ctx.strokeStyle = "#475569"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(w - 80, y); ctx.lineTo(w - 80, 40); ctx.stroke(); ctx.lineWidth = 1;
    if (m === "one") pumpAt(w * 0.3, y); if (m === "ser") { pumpAt(w * 0.25, y); pumpAt(w * 0.42, y); }
    if (m === "par") { ctx.strokeStyle = "#475569"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * 0.2, y); ctx.lineTo(w * 0.2, y + 50); ctx.lineTo(w * 0.45, y + 50); ctx.lineTo(w * 0.45, y); ctx.stroke(); ctx.lineWidth = 1; pumpAt(w * 0.33, y); pumpAt(w * 0.33, y + 50); }
    D.box(ctx, w - 110, 10, 60, 30, "rgba(59,130,246,.35)", "#475569"); D.text(ctx, "+" + S.p.Hs + " m", w - 104, 25, { size: 11 });
    D.box(ctx, 10, y + 10, 60, 40, "rgba(59,130,246,.35)", "#475569");
    D.text(ctx, "Q = " + r.Q.toFixed(2) + " L/s   H = " + r.H.toFixed(1) + " m", w / 2, 20, { align: "center", size: 14, bold: true, color: "#c2410c" });
  },
  readouts: S => [["Flow (one)", S.res.one.Q.toFixed(2), "L/s"], ["Flow (series)", S.res.ser.Q.toFixed(2), "L/s"], ["Flow (parallel)", S.res.par.Q.toFixed(2), "L/s"], ["Head now", S.res.now.H.toFixed(2), "m"]],
  plots: [{ id: "c", title: "Pump and system curves", height: 300, make(S) { const Qs = VLab.linspace(0, 16, 120), c = S.cfg; const sp = m => ({ name: { one: "one pump", ser: "series", par: "parallel" }[m], pts: Qs.map(Q => [Q, c.pump(S, m, Q)]).filter(p => p[1] >= 0), width: m === S.p.m ? 3 : 1.5, dash: m !== S.p.m }); return { xlabel: "Q (L/s)", ylabel: "H (m)", ylim: [0, 65], series: [sp("one"), sp("ser"), sp("par"), { name: "system", color: "#111", pts: Qs.map(Q => [Q, S.p.Hs + S.p.K * Q * Q]).filter(p => p[1] <= 65) }], marks: [{ x: S.res.now.Q, y: S.res.now.H, color: "#c2410c", label: "operating point" }] }; } }],
  record: { cols: ["arrangement", "H<sub>s</sub> (m)", "K", "Q (L/s)", "H (m)"], dp: [null, 0, 2, 2, 2], row: S => [S.p.m, S.p.Hs, S.p.K, VLab.meas(S.res.now.Q, .02, .01), VLab.meas(S.res.now.H, .1, .1)] },
  checks: [{ label: "Operating flow with the current arrangement", unit: "L/s", answer: S => S.res.now.Q, tol: .03 }, { label: "Operating head with the current arrangement", unit: "m", answer: S => S.res.now.H, tol: .03 }],
  viva: [["When is series operation preferred?", "When the static lift is high, or exceeds the shut-off head of one pump: then only series can deliver any flow."],
    ["Why doesn't parallel operation double the flow?", "The system curve rises with Q², so the extra flow raises friction head and each pump moves back along its curve."],
    ["What is the risk of running dissimilar pumps in parallel?", "The weaker pump may be pushed to shut-off or even reverse flow, overheating it."],
    ["How can a single pump's operating point be changed without changing pumps?", "Throttling (a steeper system curve), speed control (VFD), or trimming the impeller."]]
});
