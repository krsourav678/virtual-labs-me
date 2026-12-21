VLab.lab({
  id: "transportation-problem", no: "3", title: "Transportation Problem: NWCR, Least Cost, VAM and MODI", unit: "Unit 2 · Transportation and assignment",
  blurb: "Ship goods from three factories to four warehouses at minimum cost. Compare the three starting methods, then test optimality with the MODI (u–v) method.",
  aim: "To find an <b>initial basic feasible solution</b> of a balanced transportation problem by the <b>North-West Corner Rule</b>, <b>Least Cost Method</b> and <b>Vogel's Approximation Method</b>, and to reach the optimum by the <b>MODI method</b>.",
  theory: `<p>m sources with supplies a<sub>i</sub>, n destinations with demands b<sub>j</sub> (Σa = Σb), unit costs c<sub>ij</sub>. A basic solution has m + n − 1 allocated cells.</p>
  <ul><li><b>NWCR:</b> allocate as much as possible to the top-left cell, then move right or down.</li><li><b>Least cost:</b> allocate to the cheapest remaining cell each time.</li><li><b>VAM:</b> for each row and column find the penalty (difference between the two lowest costs); allocate in the cheapest cell of the line with the largest penalty.</li></ul>
  <div class="eq">MODI: u<sub>i</sub> + v<sub>j</sub> = c<sub>ij</sub> for allocated cells (set u₁ = 0); opportunity cost d<sub>ij</sub> = c<sub>ij</sub> − (u<sub>i</sub> + v<sub>j</sub>) for empty cells</div>
  <p>The solution is optimal when every d<sub>ij</sub> ≥ 0. Otherwise bring the most negative cell into the basis round a closed loop.</p>`,
  procedure: ["Copy your cost matrix, supplies and demands.", "Find the initial solution and its cost by each method.", "Compute u, v and the opportunity costs for your VAM solution.", "Improve until optimal. Compare the optimal cost with the three starting costs."],
  hidden: r => { const S = [r.int(5, 12) * 10, r.int(5, 12) * 10, r.int(5, 12) * 10], tot = S[0] + S[1] + S[2], d = [r.range(0.15, 0.35), r.range(0.15, 0.35), r.range(0.15, 0.35)]; const s3 = d.reduce((a, b) => a + b, 0); let D = d.map(x => Math.round(x / Math.max(s3, 1) * tot * 0.8 / 5) * 5); D.push(tot - D.reduce((a, b) => a + b, 0)); return { C: [0, 1, 2].map(() => [0, 1, 2, 3].map(() => r.int(2, 15))), a: S, b: D }; },
  params: [{ id: "m", label: "Show allocation from", type: "seg", options: [["nw", "NWCR"], ["lc", "Least cost"], ["vam", "VAM"], ["opt", "Optimal"]], value: "nw" }, { id: "uv", label: "Show u, v and opportunity costs", type: "check", value: false }],
  init(S) { },
  alloc(S, m) { const C = S.h.C, a = S.h.a.slice(), b = S.h.b.slice(), X = C.map(r => r.map(() => null)), rows = new Set([0, 1, 2]), cols = new Set([0, 1, 2, 3]);
    const take = (i, j) => { const q = Math.min(a[i], b[j]); X[i][j] = q; a[i] -= q; b[j] -= q; if (a[i] === 0 && rows.size + cols.size > 1 && (b[j] !== 0 || rows.size >= cols.size)) rows.delete(i); else if (b[j] === 0) cols.delete(j); else rows.delete(i); };
    if (m === "nw") { let i = 0, j = 0; while (i < 3 && j < 4) { const q = Math.min(a[i], b[j]); X[i][j] = q; a[i] -= q; b[j] -= q; if (a[i] === 0 && i < 2) i++; else j++; } return X; }
    while (rows.size && cols.size) { let bi = -1, bj = -1;
      if (m === "lc") { let mn = Infinity; rows.forEach(i => cols.forEach(j => { if (C[i][j] < mn) { mn = C[i][j]; bi = i; bj = j; } })); }
      else { const pen = (vals) => { const s = vals.slice().sort((x, y) => x - y); return s.length > 1 ? s[1] - s[0] : s[0]; }; let best = -1, line = null; rows.forEach(i => { const p = pen([...cols].map(j => C[i][j])); if (p > best) { best = p; line = ["r", i]; } }); cols.forEach(j => { const p = pen([...rows].map(i => C[i][j])); if (p > best) { best = p; line = ["c", j]; } });
        if (line[0] === "r") { bi = line[1]; let mn = Infinity; cols.forEach(j => { if (C[bi][j] < mn) { mn = C[bi][j]; bj = j; } }); } else { bj = line[1]; let mn = Infinity; rows.forEach(i => { if (C[i][bj] < mn) { mn = C[i][bj]; bi = i; } }); } }
      const q = Math.min(a[bi], b[bj]); X[bi][bj] = q; a[bi] -= q; b[bj] -= q; if (a[bi] === 0 && b[bj] === 0 && rows.size + cols.size > 2) { rows.delete(bi); } else { if (a[bi] === 0) rows.delete(bi); if (b[bj] === 0) cols.delete(bj); } }
    return X; },
  optimal(S) { const C = S.h.C, a = S.h.a, b = S.h.b, n = 9, src = 7, snk = 8, E = []; const add = (u, v, cap, cost) => { E.push({ u, v, cap, cost, f: 0 }); E.push({ u: v, v: u, cap: 0, cost: -cost, f: 0 }); };
    for (let i = 0; i < 3; i++) add(src, i, a[i], 0); for (let j = 0; j < 4; j++) add(3 + j, snk, b[j], 0); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) add(i, 3 + j, 1e9, C[i][j]);
    const need = a.reduce((x, y) => x + y, 0); let sent = 0; while (sent < need) { const dist = new Array(n).fill(Infinity), pe = new Array(n).fill(-1); dist[src] = 0; for (let k = 0; k < n; k++) E.forEach((e, idx) => { if (e.cap - e.f > 0 && dist[e.u] + e.cost < dist[e.v]) { dist[e.v] = dist[e.u] + e.cost; pe[e.v] = idx; } }); if (!isFinite(dist[snk])) break;
      let fl = Infinity, v = snk; while (v !== src) { const e = E[pe[v]]; fl = Math.min(fl, e.cap - e.f); v = e.u; } v = snk; while (v !== src) { const idx = pe[v]; E[idx].f += fl; E[idx ^ 1].f -= fl; v = E[idx].u; } sent += fl; }
    const X = C.map(r => r.map(() => null)); E.forEach(e => { if (e.u < 3 && e.v >= 3 && e.v < 7 && e.f > 0) X[e.u][e.v - 3] = e.f; }); return X; },
  cost(S, X) { return X.reduce((s, r, i) => s + r.reduce((t, q, j) => t + (q || 0) * S.h.C[i][j], 0), 0); },
  uv(S, X) { const C = S.h.C, u = [0, null, null], v = [null, null, null, null]; const cells = []; X.forEach((r, i) => r.forEach((q, j) => { if (q !== null) cells.push([i, j]); })); for (let k = 0; k < 12; k++) cells.forEach(([i, j]) => { if (u[i] !== null && v[j] === null) v[j] = C[i][j] - u[i]; else if (v[j] !== null && u[i] === null) u[i] = C[i][j] - v[j]; }); return { u, v, ok: cells.length === 6 }; },
  compute(S) { const methods = { nw: this.alloc(S, "nw"), lc: this.alloc(S, "lc"), vam: this.alloc(S, "vam"), opt: this.optimal(S) }, X = methods[S.p.m]; S.res = { methods, X, cost: this.cost(S, X), costs: Object.fromEntries(Object.entries(methods).map(([k, M]) => [k, this.cost(S, M)])), uv: this.uv(S, X) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, C = S.h.C, q = S.res, cw = Math.min(80, (w - 20) / 6.4), ch = 44, x0 = 10, y0 = 30, uv = S.p.uv && q.uv.ok;
    const rows = [["", "W1", "W2", "W3", "W4", "Supply", uv ? "u" : ""]]; for (let i = 0; i < 3; i++) rows.push(["F" + (i + 1), ...[0, 1, 2, 3].map(j => ""), S.h.a[i], uv ? (q.uv.u[i] ?? "?") : ""]); rows.push(["Demand", ...S.h.b, S.h.a.reduce((x, y) => x + y, 0), ""]); if (uv) rows.push(["v", ...q.uv.v.map(v => v ?? "?"), "", ""]);
    D.table(ctx, x0, y0, cw, ch, rows, { hr: 1, hc: 1, fill: (r, c) => r >= 1 && r <= 3 && c >= 1 && c <= 4 && q.X[r - 1][c - 1] !== null ? "rgba(234,88,12,.14)" : null });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const X = x0 + (j + 1) * cw, Y = y0 + (i + 1) * ch; D.text(ctx, String(C[i][j]), X + cw - 6, Y + 9, { align: "right", size: 10.5, color: "#6b7280" }); if (q.X[i][j] !== null) D.text(ctx, String(q.X[i][j]), X + cw / 2, Y + ch / 2 + 4, { align: "center", size: 15, bold: true, color: "#c2410c" }); else if (uv && q.uv.u[i] !== null && q.uv.v[j] !== null) { const d = C[i][j] - q.uv.u[i] - q.uv.v[j]; D.text(ctx, "(" + d + ")", X + cw / 2, Y + ch / 2 + 4, { align: "center", size: 12, color: d < 0 ? "#b91c1c" : "#15803d", bold: d < 0 }); } }
    D.text(ctx, "Total cost = " + q.cost, x0, y0 + ch * rows.length + 22, { size: 14, bold: true }); D.text(ctx, "Small grey numbers are unit costs; bold orange numbers are allocations" + (uv ? "; (d) = opportunity cost" : ""), x0, y0 + ch * rows.length + 44, { size: 11, color: "#6b7280" });
  },
  canvasH: 340,
  readouts: S => [["Allocated cells", S.res.X.flat().filter(v => v !== null).length, "(need 6)"], ["Total cost", S.res.cost]],
  record: { cols: ["method", "cost"], dp: [null, 0], row: S => [S.p.m, S.res.cost] },
  checks: [{ label: "Initial cost by NWCR", unit: "", answer: S => S.res.costs.nw, tol: 0.5, abs: true }, { label: "Initial cost by Least Cost Method", unit: "", answer: S => S.res.costs.lc, tol: 0.5, abs: true }, { label: "Initial cost by VAM", unit: "", answer: S => S.res.costs.vam, tol: 0.5, abs: true }, { label: "Optimal transportation cost", unit: "", answer: S => S.res.costs.opt, tol: 0.5, abs: true }],
  checkNote: "Ties in Least Cost and VAM are broken by the first row, then the first column, found. Other tie-breaks can give a different (equally valid) starting cost.",
  viva: [["Why must a basic solution have m + n − 1 allocations?", "There are m + n constraints, but one is redundant because total supply equals total demand."],
    ["What is degeneracy, and how is it handled?", "Fewer than m + n − 1 allocations; put a tiny ε in an empty independent cell so the u–v values can be found."],
    ["Why is VAM usually closest to optimal?", "Its penalties capture the cost of not using each line's cheapest cell."],
    ["How is an unbalanced problem handled?", "Add a dummy row or column with zero cost to absorb the difference."]]
});
