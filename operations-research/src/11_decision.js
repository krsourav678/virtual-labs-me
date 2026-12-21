VLab.lab({
  id: "decision-analysis", no: "11", title: "Decision Making under Uncertainty and Risk", unit: "Unit 5 · Decision making",
  blurb: "A plant-capacity decision with four possible demand levels. Compare maximax, maximin, Hurwicz, Laplace and minimax regret, then use probabilities for EMV and the value of perfect information.",
  aim: "To choose the best alternative using decision criteria <b>under uncertainty</b> (maximax, maximin, Hurwicz, Laplace, minimax regret) and <b>under risk</b> (expected monetary value), and to compute the <b>expected value of perfect information</b>.",
  theory: `<div class="eq">Hurwicz: H = α·(best) + (1 − α)·(worst) &nbsp;&nbsp; Laplace: average of each row</div>
  <div class="eq">Regret r<sub>ij</sub> = (best payoff in state j) − a<sub>ij</sub>; choose the act with the smallest maximum regret</div>
  <div class="eq">EMV<sub>i</sub> = Σ p<sub>j</sub>a<sub>ij</sub>; &nbsp; EVPI = Σ p<sub>j</sub>·max<sub>i</sub> a<sub>ij</sub> − max EMV</div>`,
  procedure: ["Copy your payoff table (₹ lakh).", "Apply each uncertainty criterion and note the chosen act.", "Use the probabilities to compute the EMV of each act and the EVPI.", "See how the Hurwicz choice changes with α."],
  hidden: r => { const M = [0, 1, 2].map(() => [0, 1, 2, 3].map(() => r.int(-20, 80))); const p = [r.range(.1, .4), r.range(.1, .4), r.range(.1, .4), r.range(.1, .4)], s = p.reduce((a, b) => a + b, 0); const pr = p.map(x => Math.round(x / s * 100) / 100); pr[3] = Math.round((1 - pr[0] - pr[1] - pr[2]) * 100) / 100; return { M, p: pr }; },
  params: [{ id: "al", label: "Hurwicz optimism α", min: 0, max: 1, step: 0.05, value: 0.6 }],
  compute(S) { const { M, p } = S.h, best = [0, 1, 2, 3].map(j => Math.max(...M.map(r => r[j]))), R = M.map(r => r.map((v, j) => best[j] - v)), argmax = a => a.indexOf(Math.max(...a)), argmin = a => a.indexOf(Math.min(...a));
    const mx = M.map(r => Math.max(...r)), mn = M.map(r => Math.min(...r)), H = M.map((r, i) => S.p.al * mx[i] + (1 - S.p.al) * mn[i]), L = M.map(r => r.reduce((a, b) => a + b, 0) / 4), MR = R.map(r => Math.max(...r)), EMV = M.map(r => r.reduce((s, v, j) => s + v * p[j], 0)), EPPI = best.reduce((s, v, j) => s + v * p[j], 0);
    S.res = { R, H, L, MR, EMV, maximax: argmax(mx), maximin: argmax(mn), hur: argmax(H), lap: argmax(L), reg: argmin(MR), emv: argmax(EMV), EVPI: EPPI - Math.max(...EMV), bestEMV: Math.max(...EMV) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, { M, p } = S.h, q = S.res, cw = Math.min(70, (w - 20) / 7.5), ch = 28, rows = [["Act \\ demand", "Low", "Medium", "High", "Very high", "EMV"]]; const acts = ["Small plant", "Medium plant", "Large plant"];
    M.forEach((r, i) => rows.push([acts[i], ...r, q.EMV[i].toFixed(2)])); rows.push(["Probability", ...p, ""]); D.table(ctx, 10, 10, cw, ch, rows, { hr: 1, hc: 1, size: 11.5, fill: (r, c) => c === 5 && r - 1 === q.emv ? "rgba(34,197,94,.3)" : null });
    const crit = [["Maximax", q.maximax], ["Maximin", q.maximin], ["Hurwicz (α = " + S.p.al + ")", q.hur], ["Laplace", q.lap], ["Minimax regret", q.reg], ["Max EMV", q.emv]]; crit.forEach(([k, i], n) => D.text(ctx, k + " → " + acts[i], 10, 10 + ch * 5 + 18 + n * 18, { size: 12, bold: n === 5 }));
  },
  canvasH: 300,
  readouts: S => [["EVPI", S.res.EVPI.toFixed(3), "₹ lakh"], ["Best EMV", S.res.bestEMV.toFixed(3), "₹ lakh"]],
  record: { cols: ["α", "Hurwicz choice"], dp: [2, null], row: S => [S.p.al, ["Small", "Medium", "Large"][S.res.hur]] },
  checks: [{ label: "Maximum EMV", unit: "₹ lakh", answer: S => S.res.bestEMV, tol: .01, abs: false }, { label: "Expected value of perfect information", unit: "₹ lakh", answer: S => S.res.EVPI, tol: .02 }, { label: "Minimum of the maximum regrets", unit: "₹ lakh", answer: S => Math.min(...S.res.MR), tol: .01 }],
  viva: [["What does EVPI tell a manager?", "The most worth paying for perfect information (e.g. market research) about the future state."],
    ["Which criterion suits a cautious decision-maker?", "Maximin (pessimistic) or minimax regret."],
    ["What is the difference between uncertainty and risk?", "Under risk, the probabilities of the states are known; under uncertainty they are not."],
    ["How do decision trees extend this?", "They handle sequences of decisions and chance events, rolling back EMVs from the end."]]
});
