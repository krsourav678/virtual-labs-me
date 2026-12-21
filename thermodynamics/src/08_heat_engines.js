VLab.lab({
  id: "heat-engines-carnot", no: "8", title: "Heat Engines, Refrigerators and the Carnot Limit", unit: "Unit 3 · Second law and entropy",
  blurb: "Propose an engine, refrigerator or heat pump between two reservoirs. The panel tells you whether it is reversible, irreversible or impossible, and shows the entropy bookkeeping.",
  aim: "To test proposed cyclic devices against the <b>second law</b> (Kelvin–Planck and Clausius statements), using <b>Carnot efficiency</b> and <b>entropy generation</b>.",
  theory: `<div class="eq">Engine: η = W/Q<sub>H</sub> ≤ η<sub>Carnot</sub> = 1 − T<sub>L</sub>/T<sub>H</sub></div>
  <div class="eq">Refrigerator: COP<sub>R</sub> = Q<sub>L</sub>/W ≤ T<sub>L</sub>/(T<sub>H</sub> − T<sub>L</sub>) &nbsp;&nbsp; Heat pump: COP<sub>HP</sub> = Q<sub>H</sub>/W ≤ T<sub>H</sub>/(T<sub>H</sub> − T<sub>L</sub>)</div>
  <div class="eq">Entropy generated per cycle: S<sub>gen</sub> = Q<sub>out</sub>/T<sub>out</sub> − Q<sub>in</sub>/T<sub>in</sub> ≥ 0 (Clausius inequality)</div>
  <p>S<sub>gen</sub> = 0 is a reversible (Carnot) device, S<sub>gen</sub> &gt; 0 an irreversible but possible one, and S<sub>gen</sub> &lt; 0 is impossible.</p>`,
  procedure: ["Pick the device and the reservoir temperatures.", "Set the claimed performance (efficiency or COP).", "Record S<sub>gen</sub> and the verdict for several claims, including some that beat Carnot.", "Find how the Carnot limit changes with T<sub>L</sub> and T<sub>H</sub>."],
  params: [{ id: "dev", label: "Device", type: "seg", options: [["eng", "Heat engine"], ["ref", "Refrigerator"], ["hp", "Heat pump"]], value: "eng" },
    { id: "TH", label: "Hot reservoir T<sub>H</sub>", unit: "°C", min: 30, max: 1200, step: 5, value: 500 },
    { id: "TL", label: "Cold reservoir T<sub>L</sub>", unit: "°C", min: -40, max: 100, step: 1, value: 30 },
    { id: "perf", label: "Claimed efficiency / COP", min: 0.05, max: 12, step: 0.01, value: 0.45 },
    { id: "Q", label: "Heat input per cycle (Q<sub>H</sub> engine, Q<sub>L</sub> refrigerator, W heat pump)", unit: "kJ", min: 10, max: 1000, step: 10, value: 100 }],
  compute(S) { const TH = S.p.TH + 273.15, TL = S.p.TL + 273.15, p = S.p.perf, Q = S.p.Q; let QH, QL, W, lim, valid = TH > TL;
    if (S.p.dev === "eng") { QH = Q; W = p * Q; QL = QH - W; lim = 1 - TL / TH; } else if (S.p.dev === "ref") { QL = Q; W = Q / p; QH = QL + W; lim = TL / (TH - TL); } else { W = Q; QH = p * W; QL = QH - W; lim = TH / (TH - TL); }
    const Sgen = S.p.dev === "eng" ? QL / TL - QH / TH : QH / TH - QL / TL; S.res = { TH, TL, QH, QL, W, lim, Sgen, verdict: !valid ? "T_H must exceed T_L" : (Math.abs(Sgen) < 1e-4 ? "REVERSIBLE (Carnot)" : Sgen > 0 ? "possible (irreversible)" : "IMPOSSIBLE: violates the second law") }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, cx = w * 0.32, top = 30, bot = h - 30;
    D.box(ctx, cx - 110, top, 220, 34, "#fecaca", "#b91c1c", 2); D.text(ctx, "Hot reservoir " + S.p.TH + " °C", cx, top + 17, { align: "center", size: 12, bold: true });
    D.box(ctx, cx - 110, bot - 34, 220, 34, "#bfdbfe", "#1d4ed8", 2); D.text(ctx, "Cold reservoir " + S.p.TL + " °C", cx, bot - 17, { align: "center", size: 12, bold: true });
    ctx.fillStyle = "#475569"; ctx.beginPath(); ctx.arc(cx, h / 2, 32, 0, 7); ctx.fill(); D.text(ctx, { eng: "E", ref: "R", hp: "HP" }[S.p.dev], cx, h / 2, { align: "center", size: 16, bold: true, color: "#fff" });
    const sc = 20 / Math.max(r.QH, 1); const eng = S.p.dev === "eng";
    const arrow = (x1, y1, x2, y2, q, col) => { ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, q * sc); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.lineWidth = 1; D.arrow(ctx, x1, y1, x2, y2, col, 1, 12); };
    if (eng) { arrow(cx, top + 36, cx, h / 2 - 34, r.QH, "#dc2626"); arrow(cx, h / 2 + 34, cx, bot - 36, r.QL, "#1d4ed8"); arrow(cx + 34, h / 2, cx + 140, h / 2, r.W, "#16a34a"); }
    else { arrow(cx, h / 2 - 34, cx, top + 36, r.QH, "#dc2626"); arrow(cx, bot - 36, cx, h / 2 + 34, r.QL, "#1d4ed8"); arrow(cx + 140, h / 2, cx + 34, h / 2, r.W, "#16a34a"); }
    D.text(ctx, "Q_H " + r.QH.toFixed(1) + " kJ", cx + 8, (top + h / 2) / 2, { size: 11 }); D.text(ctx, "Q_L " + r.QL.toFixed(1) + " kJ", cx + 8, (bot + h / 2) / 2, { size: 11 }); D.text(ctx, "W " + r.W.toFixed(1) + " kJ", cx + 80, h / 2 - 14, { size: 11, align: "center" });
    const x = w * 0.65; D.text(ctx, r.verdict, x, 40, { size: 14, bold: true, color: r.Sgen < -1e-4 ? "#b91c1c" : r.Sgen < 1e-4 ? "#047857" : "#b45309" });
    D.text(ctx, "S_gen = " + r.Sgen.toFixed(4) + " kJ/K", x, 68, { size: 13 }); D.text(ctx, "Carnot limit = " + r.lim.toFixed(4), x, 92, { size: 13 }); D.text(ctx, "claimed = " + S.p.perf.toFixed(3), x, 116, { size: 13 });
  },
  readouts: S => [["Carnot limit", S.res.lim.toFixed(4)], ["Q<sub>H</sub>", S.res.QH.toFixed(2), "kJ"], ["Q<sub>L</sub>", S.res.QL.toFixed(2), "kJ"], ["W", S.res.W.toFixed(2), "kJ"], ["S<sub>gen</sub>", S.res.Sgen.toFixed(4), "kJ/K"]],
  plots: [{ id: "c", title: "Carnot limit vs T_L (current T_H)", make(S) { const TH = S.res.TH, ts = VLab.linspace(-40, Math.min(S.p.TH - 5, 100), 80); return { xlabel: "T_L (°C)", ylabel: S.p.dev === "eng" ? "η_Carnot" : "COP_Carnot", logy: S.p.dev !== "eng", series: [{ name: "limit", pts: ts.map(t => { const TL = t + 273.15; return [t, S.p.dev === "eng" ? 1 - TL / TH : S.p.dev === "ref" ? TL / (TH - TL) : TH / (TH - TL)]; }) }], marks: [{ x: S.p.TL, y: S.p.perf, color: S.res.Sgen < 0 ? "#b91c1c" : "#047857", label: "claim" }] }; } }],
  record: { cols: ["device", "T<sub>H</sub> (°C)", "T<sub>L</sub> (°C)", "claim", "S<sub>gen</sub> (kJ/K)"], dp: [null, 0, 0, 3, 4], row: S => [S.p.dev, S.p.TH, S.p.TL, S.p.perf, S.res.Sgen] },
  checks: [{ label: "Carnot limit for the current device and temperatures", unit: "", answer: S => S.res.lim, tol: .01 }, { label: "Entropy generated per cycle for the current claim", unit: "kJ/K", answer: S => S.res.Sgen, tol: .02, abs: false }],
  viva: [["Why can no engine be 100% efficient?", "Kelvin–Planck: some heat must be rejected to a cold reservoir to complete a cycle, otherwise entropy would be destroyed."],
    ["Why is a heat pump's COP always greater than 1?", "COP<sub>HP</sub> = Q<sub>H</sub>/W = (Q<sub>L</sub> + W)/W = 1 + COP<sub>R</sub>."],
    ["How can the Carnot efficiency of an engine be raised?", "Raise T<sub>H</sub> (material limits) or lower T<sub>L</sub> (limited by the surroundings)."],
    ["Why does a refrigerator's COP fall as the freezer gets colder?", "T<sub>H</sub> − T<sub>L</sub> grows and T<sub>L</sub> falls, so T<sub>L</sub>/(T<sub>H</sub> − T<sub>L</sub>) drops."]]
});
