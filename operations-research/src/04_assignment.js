VLab.lab({
  id: "assignment-problem", no: "4", title: "Assignment Problem: Hungarian Method", unit: "Unit 2 · Transportation and assignment",
  blurb: "Assign five operators to five machines at minimum total time. Step through row and column reduction, then make your own assignment by tapping cells.",
  aim: "To solve an <b>assignment problem</b> by the <b>Hungarian method</b> and verify that the assignment gives the minimum total cost.",
  theory: `<ol><li><b>Row reduction:</b> subtract the smallest element of each row from that row.</li><li><b>Column reduction:</b> subtract the smallest element of each column.</li>
  <li>Cover all zeros with the minimum number of lines. If this equals n, an optimal assignment exists among the zeros.</li>
  <li>Otherwise subtract the smallest uncovered element from all uncovered elements and add it at line intersections. Repeat.</li></ol>
  <p>Make the assignment one zero per row and column. For a maximisation problem, first subtract every element from the largest one. Total cost is taken from the <b>original</b> matrix.</p>
  <p><b>Problem types:</b> for <b>maximisation</b> the profit matrix is turned into an opportunity-loss matrix (largest profit − each profit) and the Hungarian method is applied to that; the total is then read from the original profits. An <b>unbalanced</b> problem (fewer operators than machines) gets a dummy row of zeros; the machine given to the dummy is the one left idle. A <b>prohibited</b> assignment gets a very large cost M so it can never be chosen.</p>`,
  procedure: ["Write down your cost matrix (time in minutes).", "Do the row and column reductions. Compare with the view options.", "Tap one cell in each row and column to make an assignment. The total is shown.", "Find the minimum total time and check it."],
  hidden: r => ({ C: [0, 1, 2, 3, 4].map(() => [0, 1, 2, 3, 4].map(() => r.int(10, 40))) }),
  params: [{ id: "pt", label: "Problem", type: "select", options: [["min", "Minimise time (balanced)"], ["max", "Maximise profit"], ["unb", "Unbalanced: 4 operators, 5 machines"], ["pro", "Prohibited assignments (M)"]], value: "min", reset: true }, { id: "v", label: "Matrix shown", type: "seg", options: [["o", "Original"], ["r", "Row reduced"], ["c", "Row + column reduced"]], value: "o" }, { id: "clr", label: "Clear my assignment", type: "check", value: false }],
  init(S) { S.pick = [-1, -1, -1, -1, -1]; },
  reset(S) { S.pick = [-1, -1, -1, -1, -1]; },
  Tp(S) { const t = S.p.pt, H = S.h.C; let C = H.map(r => r.slice()), K = H.map(r => r.slice()), rn = [1, 2, 3, 4, 5].map(i => "Op " + i), pro = [];
    if (t === "max") { const P = H.map(r => r.map(x => x * 10)); C = P; const mx = Math.max(...P.flat()); K = P.map(r => r.map(x => mx - x)); }
    if (t === "unb") { C[4] = [0, 0, 0, 0, 0]; K[4] = [0, 0, 0, 0, 0]; rn[4] = "Dummy"; }
    if (t === "pro") { let bs = Infinity, bq = null; const pm = (k, u, q, sm) => { if (sm >= bs) return; if (k === 5) { bs = sm; bq = q.slice(); return; } for (let j = 0; j < 5; j++) if (!u[j]) { u[j] = 1; q[k] = j; pm(k + 1, u, q, sm + H[k][j]); u[j] = 0; } }; pm(0, [0, 0, 0, 0, 0], [], 0); [0, 2].forEach(i => { pro.push([i, bq[i]]); K[i][bq[i]] = 999; }); }
    return { C, K, rn, pro, isPro: (i, j) => pro.some(([a, b]) => a === i && b === j) }; },
  compute(S) { S.T = this.Tp(S); const C = S.T.K, V = S.T.C; if (S.p.clr) { S.pick = [-1, -1, -1, -1, -1]; S.set("clr", false); } const R = C.map(r => { const m = Math.min(...r); return r.map(v => v - m); }), cm = [0, 1, 2, 3, 4].map(j => Math.min(...R.map(r => r[j]))), RC = R.map(r => r.map((v, j) => v - cm[j]));
    let best = Infinity, bp = null; const perm = (k, used, p, s) => { if (s >= best) return; if (k === 5) { best = s; bp = p.slice(); return; } for (let j = 0; j < 5; j++) if (!used[j]) { used[j] = 1; p[k] = j; perm(k + 1, used, p, s + C[k][j]); used[j] = 0; } }; perm(0, [0, 0, 0, 0, 0], [], 0);
    const val = p => p.reduce((s, j, i) => s + V[i][j], 0), mineK = S.pick.every(v => v >= 0) ? S.pick.reduce((s, j, i) => s + C[i][j], 0) : null, mine = mineK === null ? null : val(S.pick), badPick = S.pick.some((j, i) => j >= 0 && S.T.isPro(i, j)); S.res = { R, RC, best: val(bp), bestK: best, bp, mine, mineOpt: mineK === best, badPick, rowMin: C.map(r => Math.min(...r)), colMin: cm }; },
  onPointer(S, x, y, t) { if (t !== "down" || !S.lay) return; const { x0, y0, cw, ch } = S.lay, c = Math.floor((x - x0) / cw) - 1, r = Math.floor((y - y0) / ch) - 1; if (r < 0 || r > 4 || c < 0 || c > 4) return; for (let i = 0; i < 5; i++) if (S.pick[i] === c) S.pick[i] = -1; S.pick[r] = S.pick[r] === c ? -1 : c; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, M = S.p.v === "o" ? S.T.C : S.p.v === "r" ? q.R : q.RC, cw = Math.min(64, (w - 20) / 7), ch = 38, x0 = 10, y0 = 30; S.lay = { x0, y0, cw, ch };
    const rows = [["", "M1", "M2", "M3", "M4", "M5"]]; M.forEach((r, i) => rows.push([S.T.rn[i], ...r.map((v, j) => S.T.isPro(i, j) ? "M" : v)]));
    D.table(ctx, x0, y0, cw, ch, rows, { hr: 1, hc: 1, size: 14, fill: (r, c) => r > 0 && c > 0 && S.pick[r - 1] === c - 1 ? "rgba(234,88,12,.35)" : r > 0 && c > 0 && M[r - 1][c - 1] === 0 && S.p.v !== "o" ? "rgba(34,197,94,.18)" : null });
    D.text(ctx, "Tap cells to assign (one per row and column)", x0, 16, { size: 12, bold: true });
    D.text(ctx, q.mine !== null ? (q.badPick ? "A prohibited (M) cell is used — not allowed" : "Your assignment: total " + (S.p.pt === "max" ? "profit = ₹" : "time = ") + q.mine + (q.mineOpt ? "  ✓ optimal" : "  (not yet optimal)")) : "Assigned " + S.pick.filter(v => v >= 0).length + " of 5", x0, y0 + ch * 6 + 22, { size: 14, bold: true, color: q.mineOpt && !q.badPick ? "#15803d" : "#7c2d12" });
  },
  canvasH: 300,
  readouts: S => [["Solved as", S.p.pt === "max" ? "minimise opportunity loss = max profit − profit" : S.p.pt === "unb" ? "5 × 5 with a dummy operator (zero row)" : S.p.pt === "pro" ? "M = very large cost in prohibited cells" : "minimise time"], ["Row minima", S.res.rowMin.join(", ")], ["Column minima (after row reduction)", S.res.colMin.join(", ")], ["Your total", S.res.mine ?? "incomplete"]],
  record: { cols: ["problem", "assignment (Op→M)", "total"], dp: [null, null, 0], row: S => S.res.mine !== null ? [S.p.pt, S.pick.map((j, i) => (i + 1) + "→" + (j + 1)).join(" "), S.res.mine] : null },
  checks: [{ label: "Optimal total (minimum time, or maximum profit in ₹)", unit: "", answer: S => S.res.best, tol: 0.5, abs: true }, { label: "Machine assigned to operator 1 in an optimal solution", unit: "", answer: S => S.res.bp[0] + 1, tol: 0.5, abs: true }, { label: "Machine left idle (unbalanced case)", unit: "", unavailable: "only for the unbalanced problem", answer: S => S.p.pt === "unb" ? S.res.bp[4] + 1 : NaN, tol: 0.5, abs: true }],
  checkNote: "If there are several optimal assignments, any one gives the same minimum total; the machine for operator 1 shown is from one of them.",
  viva: [["Why does subtracting a constant from a row not change the optimal assignment?", "Every assignment uses exactly one cell from that row, so all totals fall by the same amount."],
    ["How is an unbalanced assignment problem handled?", "Add dummy rows or columns of zeros to make the matrix square."],
    ["How are prohibited assignments handled?", "Give those cells a very large cost (M)."],
    ["Why is the assignment problem a special transportation problem?", "All supplies and demands are 1, so each row and column has exactly one allocation."]]
});
