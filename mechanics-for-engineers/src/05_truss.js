VLab.lab({
  id: "truss-method-of-joints", no: "5", title: "Plane Trusses: Method of Joints", unit: "Unit 2 · Rigid-body equilibrium",
  blurb: "Warren, Pratt and Howe trusses under joint loads. Every member coloured by tension or compression, with an exaggerated deflected shape. Work out the force in any member.",
  aim: "To analyse <b>statically determinate plane trusses</b> by the <b>method of joints</b> (and sections), and to identify tension and compression members in common truss types.",
  theory: `<p>Each joint is a pin; each member carries only axial force. For a joint, ΣF<sub>x</sub> = 0 and ΣF<sub>y</sub> = 0. A truss with j joints and m members is statically determinate when m + 3 = 2j.</p>
  <p>Start at a joint with at most two unknown members (usually a support), solve, and move on joint by joint. The <b>method of sections</b> cuts through three members and uses moment equilibrium to find one force directly.</p>
  <p>Sign convention here: <b>+ tension</b> (red), <b>− compression</b> (blue). Panel width 2 m, height 2 m. Left support pinned, right support on rollers.</p>`,
  procedure: ["Choose a truss type and apply loads at the bottom joints.", "Find the support reactions from overall equilibrium.", "Solve joint by joint for the member you have been asked about.", "Check with the method of sections. Note which members are zero-force members."],
  params: [{ id: "t", label: "Truss", type: "seg", options: [["warren", "Warren"], ["pratt", "Pratt"], ["howe", "Howe"]], value: "pratt" },
    { id: "P1", label: "Load at bottom joint 1", unit: "kN", min: 0, max: 50, step: 1, value: 10 }, { id: "P2", label: "Load at bottom joint 2", unit: "kN", min: 0, max: 50, step: 1, value: 20 }, { id: "P3", label: "Load at bottom joint 3", unit: "kN", min: 0, max: 50, step: 1, value: 10 },
    { id: "mem", label: "Member to check (number)", min: 1, max: 15, step: 1, value: 5 }],
  geo(t) { const s = 2, N = [], M = []; for (let i = 0; i <= 4; i++) N.push([i * s, 0]);
    if (t === "warren") { for (let k = 0; k < 4; k++) N.push([s / 2 + k * s, s]); for (let i = 0; i < 4; i++) M.push([i, i + 1]); for (let k = 0; k < 3; k++) M.push([5 + k, 6 + k]); for (let k = 0; k < 4; k++) { M.push([k, 5 + k]); M.push([5 + k, k + 1]); } }
    else { for (let i = 1; i <= 3; i++) N.push([i * s, s]); for (let i = 0; i < 4; i++) M.push([i, i + 1]); M.push([5, 6], [6, 7]); M.push([1, 5], [2, 6], [3, 7]); M.push([0, 5], [7, 4]); if (t === "pratt") M.push([5, 2], [7, 2]); else M.push([1, 6], [3, 6]); }
    return { N, M }; },
  solve(G, loads) { const n = G.N.length, m = G.M.length, nu = m + 3, A = Array.from({ length: 2 * n }, () => new Array(nu).fill(0)), b = new Array(2 * n).fill(0);
    G.M.forEach(([i, j], k) => { const dx = G.N[j][0] - G.N[i][0], dy = G.N[j][1] - G.N[i][1], L = Math.hypot(dx, dy); A[2 * i][k] += dx / L; A[2 * i + 1][k] += dy / L; A[2 * j][k] -= dx / L; A[2 * j + 1][k] -= dy / L; });
    A[0][m] = 1; A[1][m + 1] = 1; A[2 * 4 + 1][m + 2] = 1; loads.forEach(([node, P]) => { b[2 * node + 1] += P; });
    const nn = 2 * n; for (let c = 0; c < nu; c++) { let p = c; for (let r = c + 1; r < nn; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]]; for (let r = 0; r < nn; r++) { if (r === c || !A[r][c]) continue; const f = A[r][c] / A[c][c]; for (let q = c; q < nu; q++) A[r][q] -= f * A[c][q]; b[r] -= f * b[c]; } }
    return Array.from({ length: nu }, (_, c) => b[c] / A[c][c]); },
  compute(S) { const G = this.geo(S.p.t), x = this.solve(G, [[1, S.p.P1], [2, S.p.P2], [3, S.p.P3]]), m = G.M.length; S.res = { G, F: x.slice(0, m), RAx: x[m], RAy: x[m + 1], RBy: x[m + 2], m }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, { G, F } = S.res, sc = Math.min((w - 80) / 8, (h - 90) / 2), ox = (w - 8 * sc) / 2, oy = h - 50, X = p => ox + p[0] * sc, Y = p => oy - p[1] * sc, Fm = Math.max(1, ...F.map(Math.abs));
    G.M.forEach(([i, j], k) => { const f = F[k], col = Math.abs(f) < 1e-6 ? "#9ca3af" : f > 0 ? "#dc2626" : "#2563eb"; D.link(ctx, X(G.N[i]), Y(G.N[i]), X(G.N[j]), Y(G.N[j]), col, 2 + 5 * Math.abs(f) / Fm); const mx = (X(G.N[i]) + X(G.N[j])) / 2, my = (Y(G.N[i]) + Y(G.N[j])) / 2; D.text(ctx, String(k + 1), mx, my, { align: "center", size: 10.5, bold: true, bg: k + 1 === S.p.mem ? "#fde68a" : "#fff" }); });
    G.N.forEach(p => D.pin(ctx, X(p), Y(p))); D.ground(ctx, X(G.N[0]), Y(G.N[0]) + 4); ctx.fillStyle = "#111"; [-8, 8].forEach(d => { ctx.beginPath(); ctx.arc(X(G.N[4]) + d, Y(G.N[4]) + 12, 4, 0, 7); ctx.fill(); });
    [[1, S.p.P1], [2, S.p.P2], [3, S.p.P3]].forEach(([n, P]) => { if (P > 0) { D.arrow(ctx, X(G.N[n]), Y(G.N[n]) + 8, X(G.N[n]), Y(G.N[n]) + 36, "#111", 2); D.text(ctx, P + " kN", X(G.N[n]) + 6, Y(G.N[n]) + 30, { size: 10.5 }); } });
    D.text(ctx, "red = tension, blue = compression, grey = zero-force", 10, 14, { size: 11 });
  },
  readouts: S => [["R<sub>A</sub> (vertical)", S.res.RAy.toFixed(2), "kN"], ["R<sub>B</sub> (vertical)", S.res.RBy.toFixed(2), "kN"], ["Members", S.res.m], ["Selected member", S.p.mem <= S.res.m ? "member " + S.p.mem : "not in this truss"]],
  record: { cols: ["truss", "member", "force (kN)", "nature"], dp: [null, 0, 3, null], button: "Record selected member", row: S => S.p.mem <= S.res.m ? [S.p.t, S.p.mem, S.res.F[S.p.mem - 1], Math.abs(S.res.F[S.p.mem - 1]) < 1e-6 ? "zero" : S.res.F[S.p.mem - 1] > 0 ? "tension" : "compression"] : null },
  checks: [{ label: "Reaction at the left support R<sub>A</sub>", unit: "kN", answer: S => S.res.RAy, tol: .01 }, { label: "Force in the selected member (+ tension, − compression)", unit: "kN", answer: S => S.p.mem <= S.res.m ? S.res.F[S.p.mem - 1] : NaN, tol: .02, abs: false, unavailable: "member not in this truss" }],
  checkNote: "Enter 0 for a zero-force member.",
  viva: [["What is a zero-force member?", "A member carrying no force under the given loads, e.g. at an unloaded joint where two of three members are collinear."],
    ["Why are truss members assumed to carry only axial force?", "Joints are taken as frictionless pins and loads act only at joints, so no bending is transmitted."],
    ["How do Pratt and Howe trusses differ?", "In a Pratt truss the diagonals are in tension under gravity loads; in a Howe truss the diagonals are in compression and the verticals in tension."],
    ["When is the method of sections preferred?", "When you need the force in one member in the middle of a large truss."]]
});
