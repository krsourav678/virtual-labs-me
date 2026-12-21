VLab.lab({
  id: "shear-force-bending-moment", no: "7", title: "Shear Force and Bending Moment Diagrams", unit: "Unit 2 · Beams",
  blurb: "Build a beam: simply supported, cantilever or overhanging, with point loads, a UDL and an applied couple. The shear force and bending moment diagrams update as you change anything.",
  aim: "To draw <b>shear force</b> and <b>bending moment diagrams</b> for beams with different supports and loadings, and to locate the maximum bending moment and points of contraflexure.",
  theory: `<div class="eq">dM/dx = V, &nbsp; dV/dx = −w(x)</div>
  <p>Sign convention: shear force positive when the left part tends to move up relative to the right; bending moment positive when sagging. The maximum bending moment occurs where V = 0 (or under a point load where V changes sign). A <b>point of contraflexure</b> is where M changes sign, which happens in overhanging beams.</p>`,
  procedure: ["Choose the support type and place the loads.", "Find the reactions from ΣF<sub>y</sub> = 0 and ΣM = 0.", "Compute V and M at key sections and sketch the diagrams.", "Locate M<sub>max</sub> and any points of contraflexure. Compare with the plots."],
  params: [{ id: "sup", label: "Beam", type: "select", options: [["ss", "Simply supported, span 6 m"], ["cn", "Cantilever, 6 m (fixed at left)"], ["oh", "Overhanging: supports at 0 and 4.5 m, length 6 m"]], value: "ss" },
    { id: "P1", label: "Point load P₁", unit: "kN", min: 0, max: 50, step: 1, value: 20 }, { id: "x1", label: "P₁ position", unit: "m", min: 0, max: 6, step: 0.25, value: 2 },
    { id: "P2", label: "Point load P₂", unit: "kN", min: 0, max: 50, step: 1, value: 0 }, { id: "x2", label: "P₂ position", unit: "m", min: 0, max: 6, step: 0.25, value: 6 },
    { id: "w", label: "UDL intensity w", unit: "kN/m", min: 0, max: 20, step: 0.5, value: 5 }, { id: "u1", label: "UDL from", unit: "m", min: 0, max: 6, step: 0.25, value: 0 }, { id: "u2", label: "UDL to", unit: "m", min: 0, max: 6, step: 0.25, value: 6 },
    { id: "C", label: "Applied couple (clockwise +)", unit: "kN·m", min: -40, max: 40, step: 1, value: 0 }, { id: "xc", label: "Couple position", unit: "m", min: 0, max: 6, step: 0.25, value: 3 }],
  compute(S) { const p = S.p, L = 6, u1 = Math.min(p.u1, p.u2), u2 = Math.max(p.u1, p.u2), W = p.w * (u2 - u1), xw = (u1 + u2) / 2, sB = p.sup === "oh" ? 4.5 : 6;
    let RA = 0, RB = 0, MA = 0; const sumF = p.P1 + p.P2 + W, sumM0 = p.P1 * p.x1 + p.P2 * p.x2 + W * xw + p.C; // moments about x=0, clockwise positive (loads down)
    if (p.sup === "cn") { RA = sumF; MA = sumM0; } else { RB = sumM0 / sB; RA = sumF - RB; }
    const V = x => { let v = RA - (p.P1 * (x >= p.x1 ? 1 : 0)) - (p.P2 * (x >= p.x2 ? 1 : 0)) - p.w * Math.max(0, Math.min(x, u2) - u1); if (p.sup !== "cn" && x >= sB) v += RB; return v; };
    const M = x => { let m = RA * x - MA - (x >= p.x1 ? p.P1 * (x - p.x1) : 0) - (x >= p.x2 ? p.P2 * (x - p.x2) : 0); const a = Math.max(0, Math.min(x, u2) - u1); if (a > 0) m -= p.w * a * (x - u1 - a / 2); if (x >= p.xc) m -= p.C; if (p.sup !== "cn" && x >= sB) m += RB * (x - sB); return m; };
    // cantilever fixed at left: reaction moment MA counter-clockwise; with M(0) = -MA (hogging)
    let Mm = 0, xm = 0; const cf = []; let prev = M(0.0005); for (let x = 0; x <= L + 1e-9; x += 0.005) { const m = M(x); if (Math.abs(m) > Math.abs(Mm)) { Mm = m; xm = x; } if (x > 0.01 && x < L - 0.01 && Math.sign(m) !== Math.sign(prev) && Math.abs(m - prev) < 2 && Math.abs(prev) > 1e-6) cf.push(x); prev = m; }
    S.res = { RA, RB, MA, V, M, Mm, xm, cf, sB, L, u1, u2 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, p = S.p, x0 = 40, x1 = w - 30, y = h * 0.55, X = x => x0 + (x1 - x0) * x / 6;
    D.box(ctx, x0, y - 6, x1 - x0, 12, "#d6d3d1", "#57534e");
    if (p.sup === "cn") D.box(ctx, x0 - 18, y - 40, 18, 80, "#334155"); else { D.ground(ctx, X(0), y + 6); D.ground(ctx, X(q.sB), y + 6); }
    if (p.w > 0 && q.u2 > q.u1) { ctx.fillStyle = "rgba(37,99,235,.15)"; ctx.fillRect(X(q.u1), y - 34, X(q.u2) - X(q.u1), 28); for (let x = q.u1; x <= q.u2 + 1e-9; x += 0.5) D.arrow(ctx, X(x), y - 34, X(x), y - 8, "#2563eb", 1.2, 5); D.text(ctx, p.w + " kN/m", (X(q.u1) + X(q.u2)) / 2, y - 42, { align: "center", size: 11, color: "#2563eb" }); }
    [[p.P1, p.x1, "P₁"], [p.P2, p.x2, "P₂"]].forEach(([P, x, l]) => { if (P > 0) { D.arrow(ctx, X(x), y - 80, X(x), y - 8, "#b91c1c", 2.5); D.text(ctx, l + " " + P + " kN", X(x), y - 88, { align: "center", size: 11, bold: true, color: "#b91c1c" }); } });
    if (p.C) { ctx.strokeStyle = "#7c3aed"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(p.xc), y, 18, Math.PI * 0.2, Math.PI * 1.6); ctx.stroke(); ctx.lineWidth = 1; D.text(ctx, p.C + " kN·m", X(p.xc), y + 32, { align: "center", size: 11, color: "#7c3aed" }); }
    D.text(ctx, p.sup === "cn" ? "R = " + q.RA.toFixed(2) + " kN, M_fix = " + q.MA.toFixed(2) + " kN·m" : "R_A = " + q.RA.toFixed(2) + " kN, R_B = " + q.RB.toFixed(2) + " kN", 10, 16, { size: 12, bold: true });
  },
  readouts: S => [["R<sub>A</sub>", S.res.RA.toFixed(3), "kN"], S.p.sup === "cn" ? ["Fixing moment", S.res.MA.toFixed(3), "kN·m"] : ["R<sub>B</sub>", S.res.RB.toFixed(3), "kN"], ["M<sub>max</sub> (abs)", Math.abs(S.res.Mm).toFixed(3), "kN·m"], ["Contraflexure at", S.res.cf.length ? S.res.cf.map(x => x.toFixed(2)).join(", ") : "none", "m"]],
  plots: [{ id: "v", title: "Shear force diagram", make: S => ({ xlabel: "x (m)", ylabel: "V (kN)", xlim: [0, 6], series: [{ name: "V", fill: true, pts: VLab.linspace(0, 6, 1201).map(x => [x, S.res.V(x)]) }], hlines: [{ y: 0 }] }) },
    { id: "m", title: "Bending moment diagram (sagging +)", make: S => ({ xlabel: "x (m)", ylabel: "M (kN·m)", xlim: [0, 6], series: [{ name: "M", fill: true, pts: VLab.linspace(0, 6, 601).map(x => [x, S.res.M(x)]) }], hlines: [{ y: 0 }], marks: [{ x: S.res.xm, y: S.res.Mm, label: "M_max" }] }) }],
  record: { cols: ["beam", "R<sub>A</sub> (kN)", "R<sub>B</sub> (kN)", "M<sub>max</sub> (kN·m)", "at x (m)"], dp: [null, 2, 2, 2, 2], row: S => [S.p.sup, S.res.RA, S.res.RB, S.res.Mm, S.res.xm] },
  checks: [{ label: "Reaction at the left support (or fixed end)", unit: "kN", answer: S => S.res.RA, tol: .01 }, { label: "Maximum bending moment (signed, sagging +)", unit: "kN·m", answer: S => S.res.Mm, tol: .02 }, { label: "Position of maximum bending moment", unit: "m", answer: S => S.res.xm, tol: .05, abs: true }],
  viva: [["How are the SFD and BMD related?", "The slope of the BMD equals the shear force; the BMD peaks where the SFD crosses zero."],
    ["What shape is the BMD under a UDL?", "Parabolic (second-degree); under point loads only, it is made of straight lines."],
    ["What does an applied couple do to the diagrams?", "It causes a sudden jump in the BMD but no change in the SFD."],
    ["Why are overhangs used in practice?", "They create negative moment over the support, reducing the maximum sagging moment in the span."]]
});
