VLab.lab({
  id: "assignment-problem", no: "4", title: "Assignment Problem: Hungarian Method", unit: "Unit 2 · Transportation and assignment",
  blurb: "Assign five operators to five machines at minimum total time. Step through row and column reduction, then make your own assignment by tapping cells.",
  aim: "To solve an <b>assignment problem</b> by the <b>Hungarian method</b> and verify that the assignment gives the minimum total cost.",
  theory: `<ol><li><b>Row reduction:</b> subtract the smallest element of each row from that row.</li><li><b>Column reduction:</b> subtract the smallest element of each column.</li>
  <li>Cover all zeros with the minimum number of lines. If this equals n, an optimal assignment exists among the zeros.</li>
  <li>Otherwise subtract the smallest uncovered element from all uncovered elements and add it at line intersections. Repeat.</li></ol>
  <p>Make the assignment one zero per row and column. For a maximisation problem, first subtract every element from the largest one. Total cost is taken from the <b>original</b> matrix.</p>`,
  procedure: ["Write down your cost matrix (time in minutes).", "Do the row and column reductions. Compare with the view options.", "Tap one cell in each row and column to make an assignment. The total is shown.", "Find the minimum total time and check it."],
  hidden: r => ({ C: [0, 1, 2, 3, 4].map(() => [0, 1, 2, 3, 4].map(() => r.int(10, 40))) }),
  params: [{ id: "v", label: "Matrix shown", type: "seg", options: [["o", "Original"], ["r", "Row reduced"], ["c", "Row + column reduced"]], value: "o" }, { id: "clr", label: "Clear my assignment", type: "check", value: false }],
  init(S) { S.pick = [-1, -1, -1, -1, -1]; },
  reset(S) { S.pick = [-1, -1, -1, -1, -1]; },
  compute(S) { const C = S.h.C; if (S.p.clr) { S.pick = [-1, -1, -1, -1, -1]; S.set("clr", false); } const R = C.map(r => { const m = Math.min(...r); return r.map(v => v - m); }), cm = [0, 1, 2, 3, 4].map(j => Math.min(...R.map(r => r[j]))), RC = R.map(r => r.map((v, j) => v - cm[j]));
    let best = Infinity, bp = null; const perm = (k, used, p, s) => { if (s >= best) return; if (k === 5) { best = s; bp = p.slice(); return; } for (let j = 0; j < 5; j++) if (!used[j]) { used[j] = 1; p[k] = j; perm(k + 1, used, p, s + C[k][j]); used[j] = 0; } }; perm(0, [0, 0, 0, 0, 0], [], 0);
    const mine = S.pick.every(v => v >= 0) ? S.pick.reduce((s, j, i) => s + C[i][j], 0) : null; S.res = { R, RC, best, bp, mine, rowMin: C.map(r => Math.min(...r)), colMin: cm }; },
  onPointer(S, x, y, t) { if (t !== "down" || !S.lay) return; const { x0, y0, cw, ch } = S.lay, c = Math.floor((x - x0) / cw) - 1, r = Math.floor((y - y0) / ch) - 1; if (r < 0 || r > 4 || c < 0 || c > 4) return; for (let i = 0; i < 5; i++) if (S.pick[i] === c) S.pick[i] = -1; S.pick[r] = S.pick[r] === c ? -1 : c; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, M = S.p.v === "o" ? S.h.C : S.p.v === "r" ? q.R : q.RC, cw = Math.min(64, (w - 20) / 7), ch = 38, x0 = 10, y0 = 30; S.lay = { x0, y0, cw, ch };
    const rows = [["", "M1", "M2", "M3", "M4", "M5"]]; M.forEach((r, i) => rows.push(["Op " + (i + 1), ...r]));
    D.table(ctx, x0, y0, cw, ch, rows, { hr: 1, hc: 1, size: 14, fill: (r, c) => r > 0 && c > 0 && S.pick[r - 1] === c - 1 ? "rgba(234,88,12,.35)" : r > 0 && c > 0 && M[r - 1][c - 1] === 0 && S.p.v !== "o" ? "rgba(34,197,94,.18)" : null });
    D.text(ctx, "Tap cells to assign (one per row and column)", x0, 16, { size: 12, bold: true });
    D.text(ctx, q.mine !== null ? "Your assignment: total time = " + q.mine + (q.mine === q.best ? "  ✓ optimal" : "  (not yet optimal)") : "Assigned " + S.pick.filter(v => v >= 0).length + " of 5", x0, y0 + ch * 6 + 22, { size: 14, bold: true, color: q.mine === q.best ? "#15803d" : "#7c2d12" });
  },
  canvasH: 300,
  readouts: S => [["Row minima", S.res.rowMin.join(", ")], ["Column minima (after row reduction)", S.res.colMin.join(", ")], ["Your total", S.res.mine ?? "incomplete"]],
  record: { cols: ["assignment (Op→M)", "total"], dp: [null, 0], row: S => S.res.mine !== null ? [S.pick.map((j, i) => (i + 1) + "→" + (j + 1)).join(" "), S.res.mine] : null },
  checks: [{ label: "Minimum total time", unit: "min", answer: S => S.res.best, tol: 0.5, abs: true }, { label: "Machine assigned to operator 1 in an optimal solution", unit: "", answer: S => S.res.bp[0] + 1, tol: 0.5, abs: true }],
  checkNote: "If there are several optimal assignments, any one gives the same minimum total; the machine for operator 1 shown is from one of them.",
  viva: [["Why does subtracting a constant from a row not change the optimal assignment?", "Every assignment uses exactly one cell from that row, so all totals fall by the same amount."],
    ["How is an unbalanced assignment problem handled?", "Add dummy rows or columns of zeros to make the matrix square."],
    ["How are prohibited assignments handled?", "Give those cells a very large cost (M)."],
    ["Why is the assignment problem a special transportation problem?", "All supplies and demands are 1, so each row and column has exactly one allocation."]]
});
