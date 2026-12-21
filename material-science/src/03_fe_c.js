VLab.lab({
  id: "iron-carbon-diagram", no: "3", title: "Iron–Carbon Phase Diagram and the Lever Rule", unit: "Unit 2 · Phase diagrams", std: true,
  blurb: "Move a point around the Fe–Fe₃C diagram. See which phases are present, their compositions and amounts by the lever rule, and the room-temperature microstructure of your steel.",
  aim: "To study the <b>iron–iron carbide</b> equilibrium diagram, identify phases and invariant reactions, and apply the <b>lever rule</b> to steels of different carbon content.",
  theory: `<p>Key points: eutectoid 0.76% C at 727 °C (γ → α + Fe₃C, pearlite); eutectic 4.30% C at 1147 °C (L → γ + Fe₃C, ledeburite); maximum solubility of C in γ 2.14% and in α 0.022%.</p>
  <div class="eq">Lever rule: W<sub>α</sub> = (C<sub>β</sub> − C₀)/(C<sub>β</sub> − C<sub>α</sub>), &nbsp; W<sub>β</sub> = 1 − W<sub>α</sub></div>
  <p>Just below 727 °C, a hypoeutectoid steel (C₀ &lt; 0.76) contains proeutectoid ferrite and pearlite: W<sub>pearlite</sub> = (C₀ − 0.022)/(0.76 − 0.022). A hypereutectoid steel contains proeutectoid cementite and pearlite: W<sub>pearlite</sub> = (6.70 − C₀)/(6.70 − 0.76).</p>`,
  procedure: ["Set the carbon content and temperature. Read the phases present.", "Draw the tie line and apply the lever rule for the phase fractions.", "Find the fractions of proeutectoid phase and pearlite just below 727 °C.", "Sketch the room-temperature microstructure."],
  hidden: r => ({ C: r.pick([0.2, 0.3, 0.4, 0.45, 0.55, 0.6, 1.0, 1.2, 1.4]) }),
  params: [{ id: "C", label: "Carbon content", unit: "wt %", min: 0, max: 6.7, step: 0.01, value: 0.4 }, { id: "T", label: "Temperature", unit: "°C", min: 400, max: 1600, step: 1, value: 800 }, { id: "useH", label: "Use my assigned steel", type: "check", value: false }],
  lines: { A3: c => 912 - (912 - 727) * c / 0.76, Acm: c => 727 + (1147 - 727) * (c - 0.76) / (2.14 - 0.76), liqL: c => 1538 - (1538 - 1147) * c / 4.3, liqR: c => 1147 + (1252 - 1147) * (c - 4.3) / (6.7 - 4.3) * 1.0, sol: c => 1495 - (1495 - 1147) * (c - 0.17) / (2.14 - 0.17), A1: 727 },
  region(C, T) { const L = this.lines; if (T >= 727 && T < 1147) { if (C <= 0.022 * 0 + 0.76 && T < L.A3(C) && C < 0.76) { const ca = 0.022 * 0, cg = (912 - T) / (912 - 727) * 0.76; return { ph: "α + γ", a: ["α", Math.min(0.022, 0.022)], b: ["γ", cg] }; } if (C > 0.76 && C < 6.7 && T < L.Acm(C)) { const cg = 0.76 + (T - 727) / (1147 - 727) * (2.14 - 0.76); return { ph: "γ + Fe₃C", a: ["γ", cg], b: ["Fe₃C", 6.7] }; } if (C <= 2.14 && (C < 0.76 ? T >= L.A3(C) : T >= L.Acm(C))) { if (T > 912 || C > 0) return { ph: "γ (austenite)" }; } if (C > 2.14) return { ph: "γ + Fe₃C (ledeburite region)", a: ["γ", 2.14], b: ["Fe₃C", 6.7] }; }
    if (T < 727) { if (C <= 0.022) return { ph: "α (ferrite)" }; return { ph: "α + Fe₃C", a: ["α", 0.022], b: ["Fe₃C", 6.7] }; }
    if (T >= 1147) { const liq = C <= 4.3 ? L.liqL(C) : L.liqR(C); if (T >= liq) return { ph: "L (liquid)" }; if (C < 2.14 && T < L.sol(Math.max(C, 0.17))) return { ph: "γ (austenite)" }; if (C <= 4.3) { const cl = 4.3 * (1538 - T) / (1538 - 1147), cs = 0.17 + (1495 - T) / (1495 - 1147) * (2.14 - 0.17); return { ph: "L + γ", a: ["γ", Math.max(0, cs)], b: ["L", cl] }; } const cl = 4.3 + (T - 1147) / (1252 - 1147) * 2.4; return { ph: "L + Fe₃C", a: ["L", Math.min(cl, 6.7)], b: ["Fe₃C", 6.7] }; }
    return { ph: "—" }; },
  compute(S) { const C = S.p.useH ? S.h.C : S.p.C, T = S.p.T, r = this.region(C, T); let fa = null; if (r.a) fa = (r.b[1] - C) / (r.b[1] - r.a[1]); const Wp = C <= 0.76 ? (C - 0.022) / (0.76 - 0.022) : (6.7 - C) / (6.7 - 0.76), Wpro = 1 - Wp, Wfe3c = (C - 0.022) / (6.7 - 0.022);
    S.res = { C, T, r, fa, Wp: Math.max(0, Math.min(1, Wp)), Wpro: Math.max(0, Math.min(1, Wpro)), Wfe3c }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, L = this.lines, x0 = 44, gw = w - 64, top = 14, gh = h - 44, X = c => x0 + gw * c / 6.7, Y = t => top + gh * (1600 - t) / 1200;
    ctx.strokeStyle = "#111"; ctx.strokeRect(x0, top, gw, gh); const seg = (f, a, b) => { ctx.beginPath(); for (let c = a; c <= b + 1e-9; c += (b - a) / 40) { const t = f(c); c === a ? ctx.moveTo(X(c), Y(t)) : ctx.lineTo(X(c), Y(t)); } ctx.stroke(); };
    ctx.strokeStyle = "#1e3a8a"; ctx.lineWidth = 1.6; seg(L.liqL, 0, 4.3); seg(L.liqR, 4.3, 6.7); seg(L.A3, 0, 0.76); seg(L.Acm, 0.76, 2.14); seg(L.sol, 0.17, 2.14); ctx.beginPath(); ctx.moveTo(X(0.022), Y(727)); ctx.lineTo(X(6.7), Y(727)); ctx.moveTo(X(2.14), Y(1147)); ctx.lineTo(X(6.7), Y(1147)); ctx.stroke(); ctx.lineWidth = 1;
    [["L", 3, 1450], ["γ", 0.6, 1050], ["α+Fe₃C", 3.2, 560], ["γ+Fe₃C", 3.2, 950], ["L+γ", 2, 1300], ["α+γ", 0.16, 790]].forEach(([t, c, T]) => D.text(ctx, t, X(c), Y(T), { align: "center", size: 11, color: "#1e3a8a", bold: true }));
    for (let c = 0; c <= 6; c++) D.text(ctx, String(c), X(c), top + gh + 12, { align: "center", size: 10 }); for (let t = 400; t <= 1600; t += 200) D.text(ctx, String(t), x0 - 4, Y(t), { align: "right", size: 10 }); D.text(ctx, "wt% C", X(6.2), top + gh + 26, { size: 10.5 });
    const q = S.res; if (q.r.a) { ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(q.r.a[1]), Y(q.T)); ctx.lineTo(X(q.r.b[1]), Y(q.T)); ctx.stroke(); ctx.lineWidth = 1; }
    ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(X(q.C), Y(q.T), 5, 0, 7); ctx.fill(); D.text(ctx, q.r.ph, Math.min(X(q.C) + 8, w - 120), Y(q.T) - 12, { size: 12, bold: true, color: "#b91c1c", bg: "rgba(255,255,255,.85)" });
  },
  canvasH: 320,
  readouts: S => { const q = S.res, o = [["Point", q.C.toFixed(2) + "% C, " + q.T + " °C"], ["Phases", q.r.ph]]; if (q.r.a) o.push([q.r.a[0] + " composition", q.r.a[1].toFixed(3), "% C"], [q.r.b[0] + " composition", q.r.b[1].toFixed(3), "% C"], ["Fraction of " + q.r.a[0], q.fa.toFixed(3)]); return o; },
  record: { cols: ["C (%)", "T (°C)", "phases", "fraction 1st phase"], dp: [2, 0, null, 3], row: S => [S.res.C, S.res.T, S.res.r.ph, S.res.fa ?? 1] },
  checks: [{ label: "Fraction of pearlite just below 727 °C (your assigned steel)", unit: "", answer: S => { const C = S.h.C; return C <= 0.76 ? (C - 0.022) / (0.738) : (6.7 - C) / 5.94; }, tol: .02 }, { label: "Total fraction of Fe₃C at room temperature (assigned steel)", unit: "", answer: S => (S.h.C - 0.022) / (6.7 - 0.022), tol: .03 }],
  checkNote: "Tick ‘Use my assigned steel’ to see your steel's carbon content.",
  viva: [["What is pearlite?", "A lamellar mixture of ferrite and cementite formed from austenite at the eutectoid (727 °C, 0.76% C)."],
    ["Why are steels below 2.14% C and cast irons above it?", "Up to 2.14% all the carbon can dissolve in austenite; above it the eutectic forms on solidification."],
    ["What is the eutectoid reaction?", "γ (0.76% C) → α (0.022% C) + Fe₃C (6.70% C) on cooling at 727 °C."],
    ["What does the lever rule tell you?", "The relative amounts of two phases in a two-phase region, from the tie-line lengths."]]
});
