VLab.lab({
  id: "beam-support-reactions", no: "3", title: "Support Reactions of a Simply Supported Beam", unit: "Unit 2 · Rigid-body equilibrium", std: true,
  blurb: "A beam rests on two spring balances. Hang loads anywhere along it, read the reactions, and check them by taking moments. Shear-force and bending-moment diagrams included.",
  aim: "To determine the <b>support reactions</b> of a simply supported beam carrying point loads experimentally and verify them using the <b>conditions of equilibrium</b>.",
  theory: `<div class="eq">ΣF<sub>y</sub> = 0: R<sub>A</sub> + R<sub>B</sub> = ΣW<sub>i</sub> + W<sub>beam</sub></div>
  <div class="eq">ΣM<sub>A</sub> = 0: R<sub>B</sub> L = ΣW<sub>i</sub> x<sub>i</sub> + W<sub>beam</sub> L/2</div>
  <p>The spring balances are zeroed with the beam in place, so they read the reactions due to the hung loads only. Span L = 1.0 m.</p>
  <p><b>Beam weight:</b> a heavy beam (40 N, uniform) adds 20 N to each support. If the spring balances are zeroed with the empty beam in place, they read only the applied loads; if not, every reading carries the extra 20 N, and ΣR = ΣW appears to fail unless you include the beam's weight at its centre.</p>`,
  procedure: ["Zero both spring balances with the beam resting on them.", "Hang loads at chosen positions. Record the balance readings R<sub>A</sub> and R<sub>B</sub>.", "Compute the reactions by taking moments and compare.", "Draw the shear-force and bending-moment diagrams."],
  params: [{ id: "W1", label: "Load W₁", unit: "N", min: 0, max: 50, step: 1, value: 20 }, { id: "x1", label: "Position x₁", unit: "mm", min: 0, max: 1000, step: 10, value: 250 },
    { id: "W2", label: "Load W₂", unit: "N", min: 0, max: 50, step: 1, value: 30 }, { id: "x2", label: "Position x₂", unit: "mm", min: 0, max: 1000, step: 10, value: 600 },
    { id: "W3", label: "Load W₃", unit: "N", min: 0, max: 50, step: 1, value: 0 }, { id: "x3", label: "Position x₃", unit: "mm", min: 0, max: 1000, step: 10, value: 850 },
    { id: "bw", label: "Beam", type: "seg", options: [["l", "Light (weight negligible)"], ["h", "Heavy steel beam (40 N)"]], value: "l" },
    { id: "tr", label: "Spring balances", type: "seg", options: [["t", "Zeroed with the beam in place"], ["n", "Not zeroed"]], value: "t" }],
  loads(S) { return [[S.p.W1, S.p.x1 / 1000], [S.p.W2, S.p.x2 / 1000], [S.p.W3, S.p.x3 / 1000]].filter(l => l[0] > 0); },
  sw(S) { return S.p.bw === "h" && S.p.tr === "n" ? 20 : 0; },
  compute(S) { const L = this.loads(S), tot = L.reduce((s, l) => s + l[0], 0), RB = L.reduce((s, l) => s + l[0] * l[1], 0), RA = tot - RB; const V = x => RA - L.filter(l => l[1] <= x).reduce((s, l) => s + l[0], 0), M = x => RA * x - L.filter(l => l[1] <= x).reduce((s, l) => s + l[0] * (x - l[1]), 0);
    let Mm = 0, xm = 0; for (let x = 0; x <= 1; x += 0.001) { if (Math.abs(M(x)) > Math.abs(Mm)) { Mm = M(x); xm = x; } } S.res = { RA, RB, V, M, Mm, xm }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 50, x1 = w - 50, y = h * 0.45, X = x => x0 + (x1 - x0) * x;
    D.box(ctx, x0 - 10, y - 8, x1 - x0 + 20, 14, "#d6d3d1", "#57534e");
    [[x0, S.res.RA, "A"], [x1, S.res.RB, "B"]].forEach(([x, R, l]) => { D.box(ctx, x - 16, y + 10, 32, 50, "#e5e7eb", "#111"); D.text(ctx, R.toFixed(1) + " N", x, y + 72, { align: "center", size: 13, bold: true, color: "#c2410c" }); D.text(ctx, "R" + l, x, y + 90, { align: "center", size: 11 }); });
    this.loads(S).forEach(([W, x], i) => { ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(X(x), y - 8); ctx.lineTo(X(x), y - 30); ctx.stroke(); D.box(ctx, X(x) - 12, y - 30 - 10 - W * 0.6, 24, 10 + W * 0.6, "#334155"); D.text(ctx, W + " N", X(x), y - 50 - W * 0.6, { align: "center", size: 11, bold: true }); });
    for (let i = 0; i <= 10; i++) { ctx.strokeStyle = "#9ca3af"; ctx.beginPath(); ctx.moveTo(X(i / 10), y + 6); ctx.lineTo(X(i / 10), y + 10); ctx.stroke(); }
  },
  readouts: S => [["Balance A", S.res.RA.toFixed(2), "N"], ["Balance B", S.res.RB.toFixed(2), "N"], ["Total load", (S.res.RA + S.res.RB).toFixed(1), "N"]],
  plots: [{ id: "sf", title: "Shear force diagram", make: S => ({ xlabel: "x (m)", ylabel: "V (N)", xlim: [0, 1], series: [{ name: "V", pts: VLab.linspace(0, 1, 1001).map(x => [x, S.res.V(x)]), fill: true }], hlines: [{ y: 0 }] }) },
    { id: "bm", title: "Bending moment diagram", make: S => ({ xlabel: "x (m)", ylabel: "M (N·m)", xlim: [0, 1], series: [{ name: "M", pts: VLab.linspace(0, 1, 501).map(x => [x, S.res.M(x)]), fill: true }], marks: [{ x: S.res.xm, y: S.res.Mm, label: "M_max " + S.res.Mm.toFixed(2) }] }) }],
  record: { cols: ["loads", "R<sub>A</sub> read (N)", "R<sub>B</sub> read (N)", "beam"], dp: [null, 2, 2, null], row: S => [S.cfg.loads(S).map(l => l[0] + "N@" + Math.round(l[1] * 1000)).join(", "), VLab.meas(S.res.RA + S.cfg.sw(S), .1, .1), VLab.meas(S.res.RB + S.cfg.sw(S), .1, .1), S.p.bw === "h" ? (S.p.tr === "n" ? "heavy, not zeroed" : "heavy, zeroed") : "light"] },
  checks: [{ label: "Reaction R<sub>A</sub> (theory)", unit: "N", answer: S => S.res.RA, tol: .01 }, { label: "Reaction R<sub>B</sub> (theory)", unit: "N", answer: S => S.res.RB, tol: .01 }, { label: "Maximum bending moment", unit: "N·m", answer: S => S.res.Mm, tol: .02 }, { label: "Spring-balance reading at A (including any beam weight not zeroed out)", unit: "N", answer: S => S.res.RA + S.cfg.sw(S), tol: .01 }],
  viva: [["What are the conditions of equilibrium for a coplanar force system?", "ΣF<sub>x</sub> = 0, ΣF<sub>y</sub> = 0 and ΣM = 0 about any point."],
    ["Where does the maximum bending moment occur?", "Where the shear force changes sign (passes through zero)."],
    ["Why are the balances zeroed with the beam in place?", "So the readings show only the reactions due to the added loads."],
    ["What is a simply supported beam?", "One resting on supports that give vertical reactions but no moment."]]
});
