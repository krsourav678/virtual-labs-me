VLab.lab({
  id: "simplex-method", no: "2", title: "Simplex Method: Step-by-Step Tableau", unit: "Unit 1 · Linear programming",
  blurb: "Solve your own three-variable LP by pivoting the tableau yourself. Click the entering column, then the pivot row; the lab checks the ratio test and shows each iteration.",
  aim: "To solve a linear programming problem by the <b>simplex method</b>, performing each pivot by hand, and to read the optimal solution and <b>shadow prices</b> from the final tableau.",
  theory: `<p>Maximise Z = c·x subject to Ax ≤ b, x ≥ 0. Add slack variables s<sub>i</sub> so each constraint becomes an equation, and start from the basis of slacks (x = 0).</p>
  <ol><li><b>Entering variable:</b> the most negative entry in the Z-row (Z − c<sub>j</sub>). If none is negative, the tableau is optimal.</li>
  <li><b>Leaving variable (ratio test):</b> minimum of b<sub>i</sub>/a<sub>ij</sub> over rows with a<sub>ij</sub> &gt; 0.</li>
  <li><b>Pivot:</b> divide the pivot row by the pivot element, then eliminate the entering column from every other row.</li></ol>
  <p>In the final tableau, the Z-row entries under the slack columns are the <b>shadow prices</b> (dual values) of the constraints: the increase in Z per unit increase in each b<sub>i</sub>.</p>`,
  procedure: ["Read your problem and write the initial tableau.", "Click a column header in the tableau to choose the entering variable.", "Click a row to choose the pivot row. The lab pivots only if your row passes the ratio test.", "Repeat until no Z-row entry is negative. Read x, Z and the shadow prices."],
  hidden: r => ({ c: [r.int(3, 9), r.int(3, 9), r.int(3, 9)], A: [[r.int(1, 4), r.int(1, 3), r.int(1, 4)], [r.int(2, 5), r.int(1, 4), r.int(0, 2)], [r.int(1, 3), r.int(2, 5), r.int(1, 3)]], b: [r.int(20, 40), r.int(25, 50), r.int(20, 45)] }),
  params: [{ id: "auto", label: "Hint: highlight the correct pivot", type: "check", value: false }],
  init(S) { },
  reset(S) { const { c, A, b } = S.h; S.T = A.map((a, i) => [...a, ...[0, 1, 2].map(j => j === i ? 1 : 0), b[i]]); S.T.push([...c.map(v => -v), 0, 0, 0, 0]); S.basis = [3, 4, 5]; S.enter = -1; S.msg = "Click a column header to choose the entering variable."; S.iter = 0; },
  names: ["x₁", "x₂", "x₃", "s₁", "s₂", "s₃"],
  solve(S) { const { c, A, b } = S.h; let T = A.map((a, i) => [...a, ...[0, 1, 2].map(j => j === i ? 1 : 0), b[i]]); T.push([...c.map(v => -v), 0, 0, 0, 0]); const B = [3, 4, 5];
    for (let it = 0; it < 20; it++) { const z = T[3]; let e = -1, mn = -1e-9; for (let j = 0; j < 6; j++) if (z[j] < mn) { mn = z[j]; e = j; } if (e < 0) break; let l = -1, rb = Infinity; for (let i = 0; i < 3; i++) if (T[i][e] > 1e-9 && T[i][6] / T[i][e] < rb - 1e-12) { rb = T[i][6] / T[i][e]; l = i; } if (l < 0) break; T = this.pivot(T, l, e); B[l] = e; }
    const x = [0, 0, 0]; B.forEach((v, i) => { if (v < 3) x[v] = T[i][6]; }); return { x, Z: T[3][6], dual: [T[3][3], T[3][4], T[3][5]] }; },
  pivot(T, l, e) { const P = T.map(r => r.slice()), pv = P[l][e]; P[l] = P[l].map(v => v / pv); for (let i = 0; i < P.length; i++) if (i !== l) { const f = P[i][e]; P[i] = P[i].map((v, j) => v - f * P[l][j]); } return P; },
  correct(S) { const z = S.T[3]; let e = -1, mn = -1e-9; for (let j = 0; j < 6; j++) if (z[j] < mn) { mn = z[j]; e = j; } if (e < 0) return null; let l = -1, rb = Infinity; for (let i = 0; i < 3; i++) if (S.T[i][e] > 1e-9 && S.T[i][6] / S.T[i][e] < rb - 1e-12) { rb = S.T[i][6] / S.T[i][e]; l = i; } return { e, l }; },
  compute(S) { if (!S.T) this.reset(S); S.res = { opt: this.solve(S), done: !this.correct(S) }; },
  onPointer(S, x, y, t) { if (t !== "down" || !S.lay) return; const { x0, y0, cw, ch } = S.lay, c = Math.floor((x - x0) / cw) - 1, r = Math.floor((y - y0) / ch) - 1; if (S.res.done) { S.msg = "Optimal. No negative entries in the Z-row."; return; }
    if (r === -1 && c >= 0 && c < 6) { if (S.T[3][c] >= -1e-9) { S.msg = this.names[c] + " has a non-negative Z-row entry: it would not improve Z."; return; } S.enter = c; S.msg = this.names[c] + " enters. Now click the pivot row (ratio test)."; return; }
    if (r >= 0 && r < 3 && S.enter >= 0) { const e = S.enter; if (S.T[r][e] <= 1e-9) { S.msg = "That row has a non-positive entry in the entering column: it cannot be the pivot row."; return; } const ratios = S.T.slice(0, 3).map(row => row[e] > 1e-9 ? row[6] / row[e] : Infinity), mn = Math.min(...ratios); if (ratios[r] > mn + 1e-9) { S.msg = "Not the minimum ratio: that would make another variable negative."; return; }
      S.T = this.pivot(S.T, r, e); S.basis[r] = e; S.iter++; S.enter = -1; S.msg = "Pivot done (iteration " + S.iter + "). " + (this.correct(S) ? "Choose the next entering variable." : "Optimal tableau reached!"); } },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cw = Math.min(70, (w - 20) / 9), ch = 30, x0 = 10, y0 = 34; S.lay = { x0, y0, cw, ch }; const cor = S.p.auto ? this.correct(S) : null;
    const f = v => Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(3);
    const rows = [["Basis", ...this.names, "RHS", "Ratio"]]; S.T.forEach((r, i) => { const ratio = i < 3 && S.enter >= 0 ? (r[S.enter] > 1e-9 ? f(r[6] / r[S.enter]) : "—") : ""; rows.push([i < 3 ? this.names[S.basis[i]] : "Z", ...r.slice(0, 6).map(f), f(r[6]), ratio]); });
    D.table(ctx, x0, y0, cw, ch, rows, { hr: 1, hc: 1, size: 12, fill: (r, c) => { if (cor && ((c - 1 === cor.e && r > 0) || r - 1 === cor.l)) return "rgba(250,204,21,.35)"; if (S.enter >= 0 && c - 1 === S.enter) return "rgba(234,88,12,.15)"; if (r === 4) return "#ecfdf5"; return null; } });
    D.text(ctx, "Iteration " + S.iter, 10, 16, { size: 13, bold: true }); D.text(ctx, S.msg, 10, y0 + ch * 5 + 20, { size: 12.5, bold: true, color: S.res.done ? "#15803d" : "#7c2d12" });
    const { c, A, b } = S.h; D.text(ctx, "max Z = " + c.map((v, i) => v + "x" + "₁₂₃"[i]).join(" + "), 10, y0 + ch * 5 + 48, { size: 12 }); A.forEach((a, i) => D.text(ctx, a.map((v, j) => v + "x" + "₁₂₃"[j]).join(" + ") + " ≤ " + b[i], 10, y0 + ch * 5 + 68 + i * 18, { size: 12 }));
  },
  canvasH: 340,
  readouts: S => [["Iteration", S.iter], ["Current Z", S.T[3][6].toFixed(3)], ["Status", S.res.done ? "optimal" : "not optimal"]],
  record: { cols: ["iteration", "basis", "Z"], dp: [0, null, 3], row: S => [S.iter, S.basis.map(v => S.cfg.names[v]).join(", "), S.T[3][6]] },
  checks: [{ label: "Optimal Z", unit: "", answer: S => S.res.opt.Z, tol: .005 }, { label: "Optimal x₁", unit: "", answer: S => S.res.opt.x[0], tol: .02, abs: true }, { label: "Optimal x₂", unit: "", answer: S => S.res.opt.x[1], tol: .02, abs: true }, { label: "Optimal x₃", unit: "", answer: S => S.res.opt.x[2], tol: .02, abs: true }, { label: "Shadow price of constraint 1", unit: "", answer: S => S.res.opt.dual[0], tol: .02, abs: true }],
  viva: [["Why add slack variables?", "To turn inequalities into equations and give an obvious starting basic feasible solution."],
    ["What does the ratio test guarantee?", "That all basic variables stay non-negative after the pivot (feasibility)."],
    ["How do you recognise an unbounded problem in the tableau?", "An entering column with no positive entries: no row limits the increase."],
    ["What does a zero Z-row entry for a non-basic variable at the optimum mean?", "Alternative optimal solutions exist."]]
});
