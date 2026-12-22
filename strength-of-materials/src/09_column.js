VLab.lab({
  id: "column-buckling", no: "9", title: "Buckling of Columns: Euler, Rankine and the Southwell Plot", unit: "Unit 3 · Columns and springs", std: true,
  blurb: "Load a slender strut with different end conditions. Watch the lateral deflection grow as the load nears the critical value, and use a Southwell plot to find it without destroying the strut.",
  aim: "To determine the <b>critical buckling load</b> of slender struts with different end conditions, compare it with the <b>Euler</b> and <b>Rankine</b> formulas, and to use the <b>Southwell plot</b>.",
  theory: `<div class="eq">Euler: P<sub>cr</sub> = π²EI/L<sub>e</sub>², &nbsp; L<sub>e</sub> = L (pinned–pinned), 2L (fixed–free), 0.7L (fixed–pinned), 0.5L (fixed–fixed)</div>
  <div class="eq">Rankine: 1/P<sub>R</sub> = 1/P<sub>c</sub> + 1/P<sub>cr</sub>, &nbsp; P<sub>c</sub> = σ<sub>c</sub>A</div>
  <p>A real strut has a small initial crookedness e₀, so its mid-height deflection grows as δ = e₀P/(P<sub>cr</sub> − P). Rearranged, δ/P = δ/P<sub>cr</sub> + e₀/P<sub>cr</sub>: plotting δ/P against δ gives a line of slope 1/P<sub>cr</sub> (the <b>Southwell plot</b>).</p>
  <p>Strut: steel strip 20 × 3 mm, σ<sub>c</sub> = 320 MPa.</p>
  <p><b>Choices:</b> the strut buckles about its weakest axis, so a flat strip uses I = bt³/12; a round rod is equally stiff in all directions. Aluminium (E ≈ 70 GPa) buckles at about a third of the steel load. An initially bent strut deflects much more at every load, but the Southwell plot (δ/P against δ) still gives P<sub>cr</sub> as the inverse slope — the method works precisely because real struts are never perfectly straight.</p>`,
  procedure: ["Set the end conditions and length. Apply load in small steps.", "Record the dial-gauge lateral deflection at mid-height for each load.", "Stop well before the deflection runs away. Draw the Southwell plot to find P<sub>cr</sub>.", "Compare with Euler's and Rankine's formulas and with the slenderness ratio."],
  hidden: r => ({ E: r.range(195e3, 208e3), e0: r.range(0.2, 0.6) }),
  params: [{ id: "end", label: "End conditions", type: "select", options: [["pp", "Pinned–pinned"], ["ff0", "Fixed–free"], ["fp", "Fixed–pinned"], ["ff", "Fixed–fixed"]], value: "pp" }, { id: "L", label: "Length L", unit: "mm", min: 300, max: 900, step: 50, value: 600 }, { id: "P", label: "Applied load P", unit: "N", min: 0, max: 6000, step: 10, value: 200 },
    { id: "sec", label: "Strut section", type: "seg", options: [["s1", "Strip 20 × 3"], ["s2", "Strip 25 × 4"], ["r", "Round rod Ø8"]], value: "s1" },
    { id: "mt", label: "Material", type: "seg", options: [["st", "Steel"], ["al", "Aluminium"]], value: "st" },
    { id: "cr", label: "Initial straightness", type: "seg", options: [["s", "Straight"], ["b", "Slightly bent (×4)"]], value: "s" }],
  sct(S) { if (S.p.sec === "r") return { I: Math.PI * 8 ** 4 / 64, A: Math.PI * 16 }; const [b, t] = S.p.sec === "s1" ? [20, 3] : [25, 4]; return { I: b * t ** 3 / 12, A: b * t }; },
  Em(S) { return S.h.E * (S.p.mt === "al" ? 0.35 : 1); },
  compute(S) { const k = { pp: 1, ff0: 2, fp: 0.7, ff: 0.5 }[S.p.end], { I, A } = this.sct(S), E = this.Em(S), Le = k * S.p.L, Pcr = Math.PI ** 2 * E * I / Le ** 2, rg = Math.sqrt(I / A), Pc = (S.p.mt === "al" ? 150 : 320) * A, PR = 1 / (1 / Pc + 1 / Pcr);
    const e0 = S.h.e0 * (S.p.cr === "b" ? 4 : 1), d = S.p.P < Pcr ? e0 * S.p.P / (Pcr - S.p.P) : Infinity; S.res = { Le, Pcr, PR, lam: Le / rg, d, I, A }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, cx = w * 0.3, top = 30, bot = h - 30, L = bot - top, d = Math.min(isFinite(q.d) ? q.d : 999, 60) * 2.2, end = S.p.end;
    const shape = u => end === "ff0" ? 1 - Math.cos(Math.PI * u / 2) : end === "ff" ? (1 - Math.cos(2 * Math.PI * u)) / 2 : end === "fp" ? Math.sin(Math.PI * u) * (u < 0.5 ? 1 : 1) : Math.sin(Math.PI * u);
    ctx.strokeStyle = "#475569"; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 50; i++) { const u = i / 50; ctx.lineTo(cx + d * shape(u), bot - u * L); } ctx.stroke(); ctx.lineWidth = 1;
    D.box(ctx, cx - 40, bot, 80, 12, "#334155"); if (end !== "ff0") D.box(ctx, cx - 40 + (end === "ff0" ? d : 0), top - 12, 80, 12, "#334155"); D.arrow(ctx, cx + (end === "ff0" ? d : 0), top - 50, cx + (end === "ff0" ? d : 0), top - 14, "#b91c1c", 3); D.text(ctx, "P = " + S.p.P + " N", cx + 50, top - 30, { size: 12, bold: true, color: "#b91c1c" });
    D.text(ctx, "δ (dial) = " + (isFinite(q.d) ? q.d.toFixed(3) + " mm" : "BUCKLED"), w * 0.58, 40, { size: 15, bold: true, color: isFinite(q.d) && q.d < 10 ? "#c2410c" : "#b91c1c" });
    if (!isFinite(q.d) || q.d > 15) D.text(ctx, "Unload! Deflection running away near P_cr", w * 0.58, 66, { size: 12, color: "#b91c1c", bold: true });
  },
  readouts: S => [["Lateral deflection δ", isFinite(S.res.d) ? S.res.d.toFixed(3) : "∞", "mm"], ["Effective length", S.res.Le.toFixed(0), "mm"], ["Section", "20 × 3", "mm"]],
  plots: [{ id: "sw", title: "Southwell plot: δ/P vs δ (your readings)", make(S) { const pts = S.rows.filter(r => r[0] === S.p.end && r[1] === S.p.L && r[2] > 0 && isFinite(r[3])).map(r => [r[3], r[3] / r[2]]); const f = pts.length > 1 ? VLab.linfit(pts.map(p => p[0]), pts.map(p => p[1])) : null; return { xlabel: "δ (mm)", ylabel: "δ/P (mm/N)", series: [{ name: "readings", type: "scatter", pts }, f ? { name: "P_cr ≈ " + (1 / f.m).toFixed(0) + " N", dash: true, pts: [[0, f.c], [Math.max(...pts.map(p => p[0])), f.c + f.m * Math.max(...pts.map(p => p[0]))]] } : null] }; } }],
  record: { cols: ["ends", "L (mm)", "P (N)", "δ (mm)", "strut"], dp: [null, 0, 0, 3, null], row: S => isFinite(S.res.d) ? [S.p.end, S.p.L, S.p.P, VLab.meas(S.res.d, .005, .005), S.p.sec + " " + S.p.mt + (S.p.cr === "b" ? " bent" : "")] : null },
  checks: [{ label: "Euler critical load", unit: "N", answer: S => S.res.Pcr, tol: .04 }, { label: "Slenderness ratio L<sub>e</sub>/k", unit: "", answer: S => S.res.lam, tol: .01 }, { label: "Rankine load", unit: "N", answer: S => S.res.PR, tol: .04 }],
  viva: [["Why is Euler's formula unsafe for short columns?", "It ignores crushing; for low slenderness it predicts loads above the material's compressive strength."],
    ["What is the advantage of the Southwell plot?", "It finds P<sub>cr</sub> from small deflections without loading the strut to failure."],
    ["Why is a fixed–free column the weakest?", "Its effective length is twice its actual length, so P<sub>cr</sub> is 1/4 of the pinned case."],
    ["About which axis does a strip buckle?", "The axis of minimum second moment of area (the weak axis)."]]
});
