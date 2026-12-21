VLab.lab({
  id: "game-theory", no: "9", title: "Game Theory: Saddle Points, Dominance and the Graphical Method", unit: "Unit 5 · Decision making",
  blurb: "Two competing firms choose strategies. Find a saddle point if there is one; otherwise use dominance and the graphical method for 2 × n games to get the optimal mixed strategy and the value.",
  aim: "To solve <b>two-person zero-sum games</b>: find pure-strategy solutions by the <b>saddle point</b>, reduce games by <b>dominance</b>, and solve 2 × n games by the <b>graphical method</b>.",
  theory: `<p>Payoffs are to player A (rows); B (columns) loses what A gains.</p>
  <div class="eq">Maximin (A) = max over rows of the row minimum &nbsp;&nbsp; Minimax (B) = min over columns of the column maximum</div>
  <p>If maximin = minimax, that entry is a <b>saddle point</b> and both play pure strategies. Otherwise A mixes rows with probabilities p and 1 − p. In the 2 × n graphical method, plot A's expected payoff p·a<sub>1j</sub> + (1 − p)a<sub>2j</sub> for each of B's columns j; A maximises the <b>lower envelope</b>. The highest point of the envelope gives p* and the value v.</p>`,
  procedure: ["Copy your payoff matrix. Find row minima and column maxima.", "Check for a saddle point. If none, try to remove dominated columns.", "Plot the payoff lines and find the highest point of the lower envelope.", "Report A's optimal mix, B's active strategies and the value of the game."],
  hidden: r => ({ M: [[r.int(-6, 9), r.int(-6, 9), r.int(-6, 9), r.int(-6, 9)], [r.int(-6, 9), r.int(-6, 9), r.int(-6, 9), r.int(-6, 9)]] }),
  params: [{ id: "p", label: "A's probability of playing row 1 (p)", min: 0, max: 1, step: 0.01, value: 0.5 }],
  compute(S) { const M = S.h.M, rmin = M.map(r => Math.min(...r)), cmax = [0, 1, 2, 3].map(j => Math.max(M[0][j], M[1][j])), maximin = Math.max(...rmin), minimax = Math.min(...cmax), saddle = maximin === minimax;
    const env = p => Math.min(...[0, 1, 2, 3].map(j => p * M[0][j] + (1 - p) * M[1][j])); let bp = 0, bv = -Infinity; for (let k = 0; k <= 100000; k++) { const p = k / 100000, v = env(p); if (v > bv + 1e-12) { bv = v; bp = p; } }
    S.res = { rmin, cmax, maximin, minimax, saddle, p: bp, v: bv, env, now: env(S.p.p) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, M = S.h.M, q = S.res, cw = 50, ch = 28; D.table(ctx, 10, 10, cw, ch, [["A \\ B", "B1", "B2", "B3", "B4", "row min"], ["A1", ...M[0], q.rmin[0]], ["A2", ...M[1], q.rmin[1]], ["col max", ...q.cmax, ""]], { hr: 1, hc: 1, fill: (r, c) => (r === 3 && c > 0 && q.cmax[c - 1] === q.minimax) || (c === 5 && r > 0 && r < 3 && q.rmin[r - 1] === q.maximin) ? "rgba(250,204,21,.35)" : null });
    D.text(ctx, "maximin = " + q.maximin + ", minimax = " + q.minimax + (q.saddle ? " → saddle point" : " → no saddle point: mixed strategies"), 10, 10 + ch * 4 + 16, { size: 12.5, bold: true, color: q.saddle ? "#15803d" : "#7c2d12" });
  },
  canvasH: 170,
  readouts: S => [["A's expected payoff at p (worst case over B)", S.res.now.toFixed(3)], ["Saddle point?", S.res.saddle ? "yes" : "no"]],
  plots: [{ id: "g", title: "Graphical method: A's payoff vs p for each B strategy", height: 300, make(S) { const M = S.h.M, ps = [0, 1]; return { xlabel: "p (prob. A plays row 1)", ylabel: "expected payoff", xlim: [0, 1], series: [0, 1, 2, 3].map(j => ({ name: "B" + (j + 1), pts: ps.map(p => [p, p * M[0][j] + (1 - p) * M[1][j]]) })).concat([{ name: "lower envelope", width: 3, color: "#111", pts: VLab.linspace(0, 1, 201).map(p => [p, S.res.env(p)]) }]), marks: [{ x: S.res.p, y: S.res.v, label: "optimum" }], vlines: [{ x: S.p.p, label: "your p" }] }; } }],
  record: { cols: ["p", "guaranteed payoff"], dp: [2, 3], row: S => [S.p.p, S.res.now] },
  checks: [{ label: "Value of the game", unit: "", answer: S => S.res.v, tol: .02, abs: true }, { label: "A's optimal probability of row 1 (p*)", unit: "", answer: S => S.res.p, tol: .01, abs: true }],
  checkNote: "With a saddle point, p* is 0 or 1 and the value is the saddle entry.",
  viva: [["What is a zero-sum game?", "One player's gain is exactly the other's loss."],
    ["What does a saddle point mean?", "Neither player can gain by deviating from their pure strategy; the game is stable."],
    ["When is a strategy dominated?", "When another strategy is at least as good against every opponent choice (and better against one)."],
    ["Why does A maximise the lower envelope?", "B will respond with the column that hurts A most, so A protects the worst case."]]
});
