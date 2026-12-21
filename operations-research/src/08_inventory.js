VLab.lab({
  id: "inventory-eoq", no: "8", title: "Inventory Control: EOQ, Shortages and Quantity Discounts", unit: "Unit 4 · Queueing and inventory",
  blurb: "Your company's annual demand and costs. Slide the order quantity, watch the saw-tooth stock pattern and the cost curves, and find the economic order quantity with and without shortages and discounts.",
  aim: "To determine the <b>economic order quantity</b> (EOQ) and the minimum total inventory cost for the basic model, the model with <b>planned shortages</b>, and with <b>quantity discounts</b>.",
  theory: `<p>Annual demand D, ordering cost C<sub>o</sub> per order, holding cost C<sub>h</sub> per unit per year, shortage cost C<sub>s</sub> per unit per year.</p>
  <div class="eq">Basic: Q* = √(2DC<sub>o</sub>/C<sub>h</sub>), &nbsp; TC = DC<sub>o</sub>/Q + QC<sub>h</sub>/2 (+ purchase cost DP)</div>
  <div class="eq">With shortages: Q* = √(2DC<sub>o</sub>/C<sub>h</sub>) · √((C<sub>h</sub> + C<sub>s</sub>)/C<sub>s</sub>), &nbsp; max shortage S* = Q*C<sub>h</sub>/(C<sub>h</sub> + C<sub>s</sub>)</div>
  <p><b>Quantity discounts:</b> the price falls at break quantities. Compute EOQ at each price (with C<sub>h</sub> = iP); if it is below that price's break, use the break quantity. Pick the option with the lowest total cost including purchase.</p>`,
  procedure: ["Copy D, C<sub>o</sub> and C<sub>h</sub>. Compute Q* and the minimum cost.", "Move the Q slider and confirm the minimum of the total-cost curve.", "Switch on shortages and repeat.", "Switch to the discount model and find the best order size."],
  hidden: r => ({ D: r.int(6, 30) * 1000, Co: r.int(10, 40) * 25, P: r.int(20, 60), i: r.range(0.15, 0.25), Cs: r.int(20, 60) }),
  params: [{ id: "mdl", label: "Model", type: "seg", options: [["eoq", "Basic EOQ"], ["sh", "With shortages"], ["disc", "Quantity discounts"]], value: "eoq" }, { id: "Q", label: "Order quantity Q", unit: "units", min: 50, max: 10000, step: 10, value: 1500 }],
  compute(S) { const { D, Co, P, i, Cs } = S.h, Ch = i * P, Qs = Math.sqrt(2 * D * Co / Ch), Q = S.p.Q, Qsh = Qs * Math.sqrt((Ch + Cs) / Cs), Ssh = Qsh * Ch / (Ch + Cs);
    const TC = q => D * Co / q + q * Ch / 2, TCsh = (q, s) => D * Co / q + Ch * (q - s) ** 2 / (2 * q) + Cs * s * s / (2 * q);
    const br = [[0, P], [2000, P * 0.95], [5000, P * 0.9]], opts = br.map(([b, p]) => { const h = i * p, e = Math.sqrt(2 * D * Co / h), q = Math.max(e, b), ok = br.findIndex(x => x[1] === p) === br.length - 1 || q < br[br.findIndex(x => x[1] === p) + 1][0]; return { b, p, e, q, ok, tc: D * Co / q + q * h / 2 + D * p }; }).filter(o => o.ok), best = opts.reduce((a, o) => o.tc < a.tc ? o : a, opts[0]);
    const price = q => q >= 5000 ? P * 0.9 : q >= 2000 ? P * 0.95 : P, TCd = q => D * Co / q + q * i * price(q) / 2 + D * price(q);
    S.res = { Ch, Qs, TCs: TC(Qs), Qsh, Ssh, TCsh: TCsh(Qsh, Ssh), TCnow: S.p.mdl === "eoq" ? TC(Q) : S.p.mdl === "sh" ? TCsh(Q, Q * Ch / (Ch + Cs)) : TCd(Q), TC, TCsh, TCd, best, opts, N: D / Qs, cyc: Qs / D * 365 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, Q = S.p.Q, sh = S.p.mdl === "sh" ? Q * q.Ch / (q.Ch + S.h.Cs) : 0, cyc = Q / S.h.D * 365, Tshow = Math.max(cyc * 3, 30), x0 = 40, gw = w - 60, gh = h - 60, top = 20, X = t => x0 + gw * t / Tshow, ymax = Q, Y = v => top + gh * (1 - (v + sh) / (ymax + 1e-9)) * 0.85;
    ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0, top + gh); ctx.lineTo(x0 + gw, top + gh); ctx.stroke(); ctx.strokeStyle = "#cbd5e1"; ctx.beginPath(); ctx.moveTo(x0, Y(0)); ctx.lineTo(x0 + gw, Y(0)); ctx.stroke();
    ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 2; ctx.beginPath(); for (let t0 = 0; t0 < Tshow; t0 += cyc) { ctx.moveTo(X(t0), Y(Q - sh)); ctx.lineTo(X(Math.min(t0 + cyc, Tshow)), Y(Q - sh - Q * Math.min(1, (Tshow - t0) / cyc))); if (t0 + cyc < Tshow) ctx.lineTo(X(t0 + cyc), Y(Q - sh)); } ctx.stroke(); ctx.lineWidth = 1;
    D.text(ctx, "stock level", x0 + 4, top + 6, { size: 11 }); D.text(ctx, "days →", x0 + gw - 40, top + gh + 14, { size: 11 }); D.text(ctx, "cycle " + cyc.toFixed(1) + " days, " + (S.h.D / Q).toFixed(2) + " orders/yr", x0 + gw, top + 6, { align: "right", size: 12, bold: true }); if (sh > 0) D.text(ctx, "shortage " + sh.toFixed(0), x0 + 6, Y(-sh) + 12, { size: 11, color: "#b91c1c" });
  },
  readouts: S => [["Demand D", S.h.D, "/yr"], ["Ordering cost Cₒ", S.h.Co, "₹/order"], ["Unit price P", S.h.P, "₹"], ["Holding cost Cₕ (= " + (100 * S.h.i).toFixed(1) + "% of P)", S.res.Ch.toFixed(2), "₹/unit/yr"], ["Shortage cost Cₛ", S.h.Cs, "₹/unit/yr"], ["Total cost at this Q" + (S.p.mdl === "disc" ? " (incl. purchase)" : ""), S.res.TCnow.toFixed(0), "₹/yr"]],
  plots: [{ id: "tc", title: "Total cost vs order quantity", make(S) { const Qs = VLab.linspace(100, 10000, 300), f = S.p.mdl === "eoq" ? q => S.res.TC(q) : S.p.mdl === "sh" ? q => S.res.TCsh(q, q * S.res.Ch / (S.res.Ch + S.h.Cs)) : q => S.res.TCd(q); return { xlabel: "Q", ylabel: "₹/yr", series: [{ name: "total cost", pts: Qs.map(q => [q, f(q)]) }], vlines: [{ x: S.p.Q, label: "Q" }] }; } }],
  record: { cols: ["model", "Q", "TC (₹/yr)"], dp: [null, 0, 0], row: S => [S.p.mdl, S.p.Q, S.res.TCnow] },
  checks: [{ label: "EOQ (basic model)", unit: "units", answer: S => S.res.Qs, tol: .01 }, { label: "Minimum annual ordering + holding cost (basic)", unit: "₹", answer: S => S.res.TCs, tol: .01 }, { label: "Optimal order quantity with shortages", unit: "units", answer: S => S.res.Qsh, tol: .01 }, { label: "Best order quantity with discounts (2000 → 5%, 5000 → 10% off)", unit: "units", answer: S => S.res.best.q, tol: .01 }],
  viva: [["Why are ordering and holding costs equal at the EOQ?", "The total-cost curve's minimum occurs where the falling ordering-cost curve crosses the rising holding-cost curve."],
    ["Why allow planned shortages?", "When shortage cost is moderate, carrying less stock saves holding cost and permits larger, less frequent orders."],
    ["How is the reorder point found?", "Daily demand × lead time (plus safety stock for uncertain demand)."],
    ["Why is the EOQ insensitive near the optimum?", "TC is flat near Q*; a 20% error in Q raises cost by only about 2%."]]
});
