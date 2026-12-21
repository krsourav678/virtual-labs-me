VLab.lab({
  id: "pipe-network-hardy-cross", no: "16", title: "Pipe Network Analysis by the Hardy Cross Method", unit: "Unit 5 · Flow through pipes",
  blurb: "A two-loop water distribution network. Step through Hardy Cross iterations and watch the loop corrections shrink.",
  aim: "To find the flows in a looped <b>pipe network</b> by the <b>Hardy Cross</b> iterative method, and to see how pipe size redistributes the flow.",
  theory: `<p>Each pipe obeys h<sub>f</sub> = rQ|Q|, with r = 8fL/(π²gD⁵) (Darcy, f = 0.02). In each loop the algebraic sum of head losses must be zero, and flows must balance at every node.</p>
  <div class="eq">Loop correction: ΔQ = −Σ r Q|Q| / Σ 2r|Q|</div>
  <p>Start from any guess that satisfies continuity. Apply ΔQ to every pipe in the loop (with sign), and repeat until ΔQ is negligible. A pipe shared by two loops receives both corrections.</p>
  <p>The network: supply of 100 L/s enters at A; demands are 20 L/s at B, 50 L/s at C and 30 L/s at D. Loop I is A-B-C, loop II is A-C-D. Clockwise flow is positive.</p>
  <div class="eq">Pipes (L m, D mm): AB 500/300 · BC 400/250 · DC 500/250 · AD 400/300 · AC 640/variable</div>`,
  procedure: ["With the diagonal at 200 mm, press Start to apply one iteration every half-second (or step manually with Pause).", "Record the flows after iterations 1, 2 and the converged state.", "Do the first iteration by hand and check ΔQ for loop I.", "Change the diagonal size and see how the flow redistributes."],
  params: [{ id: "Dac", label: "Diagonal AC diameter", unit: "mm", min: 100, max: 400, step: 10, value: 200, reset: true },
    { id: "note", type: "note", html: "Initial guess (L/s): AB 60, BC 40, AD 40, DC 10, AC 0." }],
  speeds: [1, 3], speed: 1, timeLabel: false,
  init(S) { S.P = { AB: [500, 300], BC: [400, 250], DC: [500, 250], AD: [400, 300], AC: [640, 200] }; S.N = { A: [0.15, 0.2], B: [0.85, 0.2], C: [0.85, 0.85], D: [0.15, 0.85] }; },
  r(S, k) { const [L, D] = k === "AC" ? [640, S.p.Dac] : S.P[k]; return 8 * 0.02 * L / (Math.PI ** 2 * 9.81 * (D / 1000) ** 5); },
  reset(S) { S.Q = { AB: 0.06, BC: 0.04, DC: 0.01, AD: 0.04, AC: 0 }; S.it = 0; S.hist = []; S.lastD = [NaN, NaN]; S.acc = 0; },
  loops: [[["AB", 1], ["BC", 1], ["AC", -1]], [["AC", 1], ["DC", -1], ["AD", -1]]],
  dQ(S, Q) { Q = Q || S.Q; return this.loops.map(L => { let n = 0, d = 0; L.forEach(([k, s]) => { const q = s * Q[k], r = this.r(S, k); n += r * q * Math.abs(q); d += 2 * r * Math.abs(q); }); return -n / Math.max(d, 1e-9); }); },
  solve(S, Q, n) { Q = Object.assign({}, Q); for (let j = 0; j < n; j++) { const d = this.dQ(S, Q); this.loops.forEach((L, i) => L.forEach(([k, s]) => { Q[k] += s * d[i]; })); } return Q; },
  iterate(S) { const d = this.dQ(S); this.loops.forEach((L, i) => L.forEach(([k, s]) => { S.Q[k] += s * d[i]; })); S.it++; S.lastD = d; S.hist.push([S.it, Math.abs(d[0]) * 1000, Math.abs(d[1]) * 1000]); },
  step(S, dt) { S.acc += dt; if (S.acc > 0.5) { S.acc = 0; this.iterate(S); if (S.it >= 25) S.stop(); } },
  compute(S) { if (!S.Q) this.reset(S); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, P = k => [S.N[k][0] * w, 20 + S.N[k][1] * (h - 40)];
    Object.keys(S.Q).forEach(k => { const [a, b] = [k[0], k[1]], A = P(a), B = P(b), q = S.Q[k], Dm = k === "AC" ? S.p.Dac : S.P[k][1]; ctx.strokeStyle = "#475569"; ctx.lineWidth = 2 + Dm / 50; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.stroke(); ctx.lineWidth = 1;
      const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (Math.abs(q) > 1e-5) { const dir = q > 0 ? 1 : -1, ux = (B[0] - A[0]) * dir, uy = (B[1] - A[1]) * dir, l = Math.hypot(ux, uy); D.arrow(ctx, m[0] - ux / l * 15, m[1] - uy / l * 15, m[0] + ux / l * 15, m[1] + uy / l * 15, "#c2410c", 3, 10); }
      D.text(ctx, k + ": " + (Math.abs(q) * 1000).toFixed(2) + " L/s", m[0] + 8, m[1] - 16, { size: 12, bold: true, bg: "rgba(255,255,255,.9)" }); });
    const dem = { A: "+100 in", B: "20 out", C: "50 out", D: "30 out" };
    Object.keys(S.N).forEach(k => { const p = P(k); ctx.fillStyle = "#1e3a8a"; ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0, 7); ctx.fill(); D.text(ctx, k, p[0], p[1], { align: "center", size: 11, bold: true, color: "#fff" }); D.text(ctx, dem[k], p[0], p[1] + 22, { align: "center", size: 11, color: "#1e3a8a" }); });
    D.text(ctx, "iteration " + S.it + (Number.isFinite(S.lastD[0]) ? "   ΔQ_I = " + (S.lastD[0] * 1000).toFixed(3) + ", ΔQ_II = " + (S.lastD[1] * 1000).toFixed(3) + " L/s" : ""), w / 2, h - 6, { align: "center", size: 12, bold: true });
  },
  readouts: S => [["Iterations", S.it], ...Object.keys(S.Q).map(k => [k + " flow", (S.Q[k] * 1000).toFixed(2), "L/s"]), ["Head loss A→C (direct)", (S.cfg.r(S, "AC") * S.Q.AC * Math.abs(S.Q.AC)).toFixed(3), "m"]],
  plots: [{ id: "c", title: "Size of loop corrections", make: S => ({ xlabel: "iteration", ylabel: "|ΔQ| (L/s)", logy: true, series: [{ name: "loop I", pts: S.hist.map(p => [p[0], Math.max(p[1], 1e-6)]) }, { name: "loop II", pts: S.hist.map(p => [p[0], Math.max(p[2], 1e-6)]) }] }) }],
  record: { cols: ["iter", "AB", "BC", "DC", "AD", "AC"], dp: [0, 2, 2, 2, 2, 2], row: S => [S.it, ...["AB", "BC", "DC", "AD", "AC"].map(k => S.Q[k] * 1000)] },
  checks: [{ label: "ΔQ for loop I in the first iteration (from the initial guess)", unit: "L/s", answer: S => S.cfg.dQ(S, { AB: 0.06, BC: 0.04, DC: 0.01, AD: 0.04, AC: 0 })[0] * 1000, tol: .03 },
    { label: "Converged flow in the diagonal AC", unit: "L/s", answer: S => Math.abs(S.cfg.solve(S, { AB: 0.06, BC: 0.04, DC: 0.01, AD: 0.04, AC: 0 }, 80).AC) * 1000, tol: .02 }],
  viva: [["Why must the initial guess satisfy continuity?", "Hardy Cross corrections only adjust loop flows, which preserve node balances. They can't fix a continuity error."],
    ["Why does the method converge?", "Each correction is a Newton–Raphson step on the loop-head equation, with the derivative 2r|Q|."],
    ["What happens to the diagonal flow if its diameter is doubled?", "Its resistance falls by 2⁵ = 32×, so it carries a much larger share of the flow."],
    ["What is the head-loss analogue of Kirchhoff's voltage law here?", "The sum of head losses around any closed loop is zero."]]
});
