VLab.lab({
  id: "replacement-analysis", no: "10", title: "Replacement Analysis: When to Replace a Machine", unit: "Unit 5 · Decision making",
  blurb: "A machine's running cost rises every year while its resale value falls. Find the age at which the average annual cost is lowest, with and without the time value of money.",
  aim: "To determine the <b>optimal replacement period</b> of equipment whose maintenance cost increases with time, ignoring and then including the <b>time value of money</b>.",
  theory: `<p>Purchase price C, running cost R<sub>t</sub> in year t, resale value S<sub>n</sub> at the end of year n.</p>
  <div class="eq">Average annual cost A(n) = [C − S<sub>n</sub> + Σ<sub>t=1</sub><sup>n</sup> R<sub>t</sub>] / n</div>
  <p>Replace at the end of the year n where A(n) is minimum; this is where the next year's running cost first exceeds the current average cost. With interest rate i, discount factor v = 1/(1 + i):</p>
  <div class="eq">Weighted average W(n) = [C + Σ R<sub>t</sub>v<sup>t−1</sup> − S<sub>n</sub>vⁿ] / Σ<sub>t=1</sub><sup>n</sup> v<sup>t−1</sup> &nbsp; (equals A(n) when i = 0)</div>`,
  procedure: ["Copy the cost table.", "Compute the cumulative running cost and A(n) for each year.", "Find the year of minimum A(n).", "Repeat with the discount rate and compare."],
  hidden: r => { const C = r.int(8, 20) * 5000, R = [], Sv = []; let rr = r.int(3, 8) * 500, s = C; for (let t = 0; t < 8; t++) { R.push(Math.round(rr / 100) * 100); rr *= r.range(1.25, 1.6); s *= r.range(0.6, 0.75); Sv.push(Math.round(s / 500) * 500); } return { C, R, Sv }; },
  params: [{ id: "i", label: "Discount rate i (0 = ignore money value)", unit: "%", min: 0, max: 20, step: 1, value: 0 }],
  compute(S) { const { C, R, Sv } = S.h, A = [], W = []; let cum = 0; for (let n = 1; n <= 8; n++) { cum += R[n - 1]; A.push((C - Sv[n - 1] + cum) / n); } const v = 1 / (1 + S.p.i / 100); let num = C, den = 0; for (let n = 1; n <= 8; n++) { num += R[n - 1] * v ** (n - 1); den += v ** (n - 1); W.push((num - Sv[n - 1] * v ** n) / den); }
    const nA = A.indexOf(Math.min(...A)) + 1, nW = W.indexOf(Math.min(...W)) + 1; S.res = { A, W, nA, nW }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, { C, R, Sv } = S.h, q = S.res, cw = Math.min(78, (w - 20) / 6.2), ch = 26; const rows = [["Year", "Running cost", "Resale value", "A(n)", S.p.i ? "W(n) @" + S.p.i + "%" : "W(n)"]]; for (let n = 1; n <= 8; n++) rows.push([n, R[n - 1], Sv[n - 1], q.A[n - 1].toFixed(0), q.W[n - 1].toFixed(0)]);
    D.table(ctx, 10, 28, cw * 1.2, ch, rows, { hr: 1, size: 12, fill: (r, c) => (c === 3 && r === q.nA) || (c === 4 && r === q.nW && S.p.i > 0) ? "rgba(34,197,94,.3)" : null });
    D.text(ctx, "Purchase price C = ₹" + C.toLocaleString("en-IN"), 10, 14, { size: 12.5, bold: true });
  },
  canvasH: 280,
  readouts: S => [["Year of minimum A(n)", S.res.nA], ["Minimum A(n)", S.res.A[S.res.nA - 1].toFixed(0), "₹/yr"], S.p.i ? ["Year of minimum W(n)", S.res.nW] : ["Money value", "ignored"]],
  plots: [{ id: "a", title: "Average annual cost vs age", make: S => ({ xlabel: "age (years)", ylabel: "₹/yr", series: [{ name: "A(n)", pts: S.res.A.map((v, i) => [i + 1, v]) }].concat(S.p.i ? [{ name: "W(n) discounted", dash: true, pts: S.res.W.map((v, i) => [i + 1, v]) }] : []) }) }],
  record: { cols: ["i (%)", "best year (A)", "best year (W)"], dp: [0, 0, 0], row: S => [S.p.i, S.res.nA, S.res.nW] },
  checks: [{ label: "Optimal replacement age (money value ignored)", unit: "years", answer: S => S.res.nA, tol: 0.5, abs: true }, { label: "Minimum average annual cost", unit: "₹/yr", answer: S => S.res.A[S.res.nA - 1], tol: .01 }, { label: "Optimal age with discounting at the current rate", unit: "years", answer: S => S.res.nW, tol: 0.5, abs: true }],
  viva: [["Why does the average annual cost first fall and then rise?", "The capital cost is spread over more years (falling), while running costs climb (rising)."],
    ["What rule tells you to replace?", "Replace when next year's running cost exceeds the current average annual cost."],
    ["Why does discounting usually delay replacement?", "Future running costs are worth less today, while the purchase cost is paid now."],
    ["What is group replacement?", "Replacing all items (like street lamps) at fixed intervals, plus individual failures in between, when that is cheaper than individual replacement."]]
});
