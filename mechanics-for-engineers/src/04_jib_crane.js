VLab.lab({
  id: "jib-crane", no: "4", title: "Forces in the Members of a Jib Crane", unit: "Unit 2 · Rigid-body equilibrium", std: true,
  blurb: "A wall-mounted jib crane model with spring balances in the tie and jib. Hang a load, read the member forces, and check them with the triangle of forces.",
  aim: "To determine the forces in the <b>jib</b> and <b>tie</b> of a jib crane experimentally and verify them using the <b>triangle of forces</b> (or Lami's theorem).",
  theory: `<p>The post AB is vertical, the tie BC (from the top of the post to the crane head) and the jib AC (from the foot of the post to the head) meet at C, where the load W hangs. The three forces at C form a triangle similar to the triangle ABC:</p>
  <div class="eq">W / AB = T / BC = C<sub>jib</sub> / AC</div>
  <p>The tie is in tension, the jib in compression. The spring balances read the member forces directly (after correcting for self weight, already zeroed).</p>`,
  procedure: ["Adjust the tie and jib lengths and measure the post length AB.", "Hang a load at C. Read the tie and jib spring balances.", "Compute T and C<sub>jib</sub> from the triangle of forces. Compare.", "Repeat with other loads and geometries."],
  hidden: r => ({ e: r.range(-0.03, 0.03) }),
  params: [{ id: "AB", label: "Post length AB", unit: "mm", min: 300, max: 600, step: 10, value: 450 }, { id: "BC", label: "Tie length BC", unit: "mm", min: 300, max: 800, step: 10, value: 500 },
    { id: "AC", label: "Jib length AC", unit: "mm", min: 300, max: 900, step: 10, value: 600 }, { id: "W", label: "Load W", unit: "N", min: 10, max: 100, step: 5, value: 50 }],
  compute(S) { const { AB, BC, AC, W } = S.p, ok = AB + BC > AC && AB + AC > BC && BC + AC > AB; if (!ok) { S.res = { ok }; return; }
    // A at origin, B above at AB; C located by distances; head projects to the right
    const y = (AB * AB + AC * AC - BC * BC) / (2 * AB), x = Math.sqrt(Math.max(0, AC * AC - y * y)); S.res = { ok, Cx: x, Cy: y, T: W * BC / AB, Cj: W * AC / AB }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res; if (!q.ok) { D.text(ctx, "These lengths can't form a triangle.", 20, 30, { size: 13, bold: true, color: "#b91c1c" }); return; }
    const sc = Math.min((w - 140) / Math.max(q.Cx, 100), (h - 70) / Math.max(S.p.AB, q.Cy + 60)) * 0.95, ax = 60, ay = h - 30, X = x => ax + x * sc, Y = y => ay - y * sc;
    D.box(ctx, ax - 30, 10, 14, h - 20, "#d6d3d1", "#57534e"); D.link(ctx, ax - 16, Y(0), ax - 16, Y(S.p.AB), "#78716c", 6);
    D.link(ctx, X(0), Y(0), X(q.Cx), Y(q.Cy), "#dc2626", 9); D.link(ctx, X(0), Y(S.p.AB), X(q.Cx), Y(q.Cy), "#2563eb", 3); D.pin(ctx, X(0), Y(0)); D.pin(ctx, X(0), Y(S.p.AB)); D.pin(ctx, X(q.Cx), Y(q.Cy));
    ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(X(q.Cx), Y(q.Cy)); ctx.lineTo(X(q.Cx), Y(q.Cy) + 34); ctx.stroke(); D.box(ctx, X(q.Cx) - 16, Y(q.Cy) + 34, 32, 26, "#334155"); D.text(ctx, S.p.W + " N", X(q.Cx), Y(q.Cy) + 47, { align: "center", size: 10.5, color: "#fff", bold: true });
    D.text(ctx, "A", X(0) + 8, Y(0) + 10, { size: 11 }); D.text(ctx, "B", X(0) + 8, Y(S.p.AB) - 10, { size: 11 }); D.text(ctx, "C", X(q.Cx) + 10, Y(q.Cy) - 6, { size: 11 });
    D.text(ctx, "tie balance " + (q.T * (1 + S.h.e)).toFixed(1) + " N", w - 10, 20, { align: "right", size: 12.5, bold: true, color: "#2563eb" }); D.text(ctx, "jib balance " + (q.Cj * (1 - S.h.e)).toFixed(1) + " N", w - 10, 40, { align: "right", size: 12.5, bold: true, color: "#dc2626" });
  },
  readouts: S => S.res.ok ? [["Tie balance (tension)", (S.res.T * (1 + S.h.e)).toFixed(1), "N"], ["Jib balance (compression)", (S.res.Cj * (1 - S.h.e)).toFixed(1), "N"]] : [["Status", "invalid geometry"]],
  record: { cols: ["AB", "BC", "AC", "W (N)", "T obs (N)", "C obs (N)"], dp: [0, 0, 0, 0, 1, 1], row: S => S.res.ok ? [S.p.AB, S.p.BC, S.p.AC, S.p.W, VLab.meas(S.res.T * (1 + S.h.e), .2, .5), VLab.meas(S.res.Cj * (1 - S.h.e), .2, .5)] : null },
  checks: [{ label: "Tie force (theory)", unit: "N", answer: S => S.res.ok ? S.res.T : NaN, tol: .01 }, { label: "Jib force (theory)", unit: "N", answer: S => S.res.ok ? S.res.Cj : NaN, tol: .01 }, { label: "Percentage error in the tie reading", unit: "%", answer: S => 100 * S.h.e, tol: 0.6, abs: true }],
  viva: [["Which member is in tension and which in compression?", "The tie is in tension; the jib is in compression."],
    ["Why is the force triangle similar to the crane triangle?", "Each force acts along one side of the crane triangle, so the force triangle has the same angles."],
    ["What happens to the jib force if the jib is lengthened (same post)?", "It increases in proportion to AC/AB."],
    ["What are sources of error?", "Friction at joints, self weight of members, and spring-balance calibration."]]
});
