VLab.lab({
  id: "bernoulli", no: "7", title: "Verification of Bernoulli's Theorem", unit: "Unit 3 · Fluid kinematics and dynamics", std: true,
  blurb: "Converging–diverging duct with six piezometers and a movable Pitot tube. Static, dynamic and total head along the duct.",
  aim: "To verify <b>Bernoulli's theorem</b> by measuring the static (piezometric) and total heads along a converging–diverging duct, and to observe the head loss in the diverging section.",
  theory: `<p>For steady, incompressible flow along a streamline without losses:</p>
  <div class="eq">p/ρg + V²/2g + z = H = constant</div>
  <div class="eq">V<sub>i</sub> = Q/A<sub>i</sub> &nbsp;&nbsp; total head h<sub>t,i</sub> = h<sub>i</sub> + V<sub>i</sub>²/2g</div>
  <p>The duct is horizontal, with pressure tappings at six sections (table below); the throat is at E. The flow rate is measured by timing the collection of 3 L in the volumetric tank. A Pitot tube can be traversed to any section and reads the total head directly.</p>
  <div class="eq">d (mm): A 25.0 · B 13.9 · C 11.8 · D 10.7 · E 10.0 · F 25.0</div>
  <p class="note">The converging part behaves almost ideally. In the diverging part the flow decelerates against rising pressure and loses energy to eddies, so the total head at F is lower than at A.</p>
  <p><b>Choices:</b> with a sudden expansion instead of a gradual diffuser, most of the throat kinetic energy is lost as eddies (K ≈ 0.85–0.95 instead of 0.12–0.22), so the total head at section F drops sharply — Bernoulli's "constant" is only constant without losses. An air bubble trapped in a piezometer tube makes that reading wrong; spot the odd point on your total-head line and bleed the tube.</p>`,
  procedure: ["Open the flow valve and wait for the levels to settle.", "Record the time to collect 3 L, the six piezometer readings and the Pitot reading at the chosen section.", "Compute Q, V and V²/2g at each section, then the total head h + V²/2g.", "Plot the static, dynamic and total heads along the duct. Repeat for two more flow rates."],
  hidden: r => ({ kd: r.range(0.12, 0.22), H0: r.range(320, 345), kab: r.range(0.8, 0.95) }),
  params: [{ id: "Q", label: "Flow control valve (flow rate)", unit: "L/min", min: 3, max: 11, step: 0.1, value: 8 },
    { id: "df", label: "Outlet section", type: "seg", options: [["g", "Gradual diffuser (14°)"], ["a", "Sudden expansion"]], value: "g" },
    { id: "bb", label: "Piezometer tube 3", type: "seg", options: [["ok", "Bled (no air)"], ["air", "Air bubble trapped"]], value: "ok" },
    { id: "pit", label: "Pitot tube position", type: "seg", options: [[0, "A"], [1, "B"], [2, "C"], [3, "D"], [4, "E"], [5, "F"]], value: 4 }],
  init(S) { S.d = [25, 13.9, 11.8, 10.7, 10.0, 25]; S.xs = [0, 60, 69, 74, 81, 141]; },
  compute(S) {
    const Q = S.p.Q / 60000, g = 9.81, A = S.d.map(d => Math.PI * (d / 1000) ** 2 / 4), V = A.map(a => Q / a), dyn = V.map(v => v * v / (2 * g) * 1000);
    const Ve = V[4], Vf = V[5], loss = (S.p.df === "a" ? S.h.kab : S.h.kd) * (Ve - Vf) ** 2 / (2 * g) * 1000, ht = dyn.map((_, i) => S.h.H0 - (i === 5 ? loss : i === 4 ? 0.02 * dyn[4] : 0.01 * i * dyn[i] / 5));
    const hs = ht.map((t, i) => t - dyn[i] - (i === 2 && S.p.bb === "air" ? 14 : 0)); S.res = { Q, V, dyn, ht, hs, tcol: 3e-3 / Q };
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 40, x1 = w - 40, sx = (x1 - x0) / 141, base = h - 50, r = S.res, sc = (base - 50) / 360;
    // duct
    ctx.fillStyle = "rgba(59,130,246,.35)"; ctx.beginPath(); const pts = S.xs.map((x, i) => [x0 + x * sx, S.d[i] * 1.2]);
    ctx.moveTo(pts[0][0], base - pts[0][1]); pts.forEach(p => ctx.lineTo(p[0], base - p[1])); for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0], base + pts[i][1]); ctx.fill(); ctx.strokeStyle = "#334155"; ctx.stroke();
    // piezometers
    pts.forEach((p, i) => { const top = base - p[1], hy = base - r.hs[i] * sc; ctx.fillStyle = "rgba(59,130,246,.65)"; ctx.fillRect(p[0] - 3, Math.min(hy, top), 6, top - Math.min(hy, top)); ctx.strokeStyle = "#475569"; ctx.strokeRect(p[0] - 3, 30, 6, top - 30); D.text(ctx, "ABCDEF"[i], p[0], base + 34, { align: "center", size: 11, bold: true }); D.text(ctx, r.hs[i].toFixed(0), p[0], hy - 8, { align: "center", size: 10 }); });
    // energy line
    ctx.setLineDash([5, 4]); ctx.strokeStyle = "#dc2626"; ctx.beginPath(); pts.forEach((p, i) => { const y = base - r.ht[i] * sc; i ? ctx.lineTo(p[0], y) : ctx.moveTo(p[0], y); }); ctx.stroke(); ctx.setLineDash([]);
    const pp = pts[S.p.pit]; ctx.strokeStyle = "#c2410c"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pp[0] + 10, base); ctx.lineTo(pp[0] + 10, 30); ctx.stroke(); ctx.lineWidth = 1;
    D.text(ctx, "red dashed: total head (energy line)  ·  orange: Pitot tube", x0, 16, { size: 11, color: "#374151" });
  },
  readouts: S => [["Flow (rotameter guide)", S.p.Q.toFixed(1), "L/min"], ["Time for 3 L", S.res.tcol.toFixed(1), "s"], ...[0, 1, 2, 3, 4, 5].map(i => ["h" + (i + 1) + " (" + "ABCDEF"[i] + ")", S.res.hs[i].toFixed(0), "mm"]), ["Pitot h₈ at " + "ABCDEF"[S.p.pit], S.res.ht[S.p.pit].toFixed(0), "mm"]],
  plots: [{ id: "h", title: "Heads along the duct", make: S => ({ xlabel: "position (mm)", ylabel: "head (mm water)", legend: "br", series: [{ name: "static h", pts: S.xs.map((x, i) => [x, S.res.hs[i]]) }, { name: "total h + V²/2g", pts: S.xs.map((x, i) => [x, S.res.ht[i]]) }, { name: "dynamic V²/2g", pts: S.xs.map((x, i) => [x, S.res.dyn[i]]), dash: true }] }) }],
  record: { cols: ["t<sub>3L</sub> (s)", "h1", "h2", "h3", "h4", "h5", "h6", "Pitot at", "h8"], dp: [1, 0, 0, 0, 0, 0, 0, null, 0], row: S => [VLab.meas(S.res.tcol, .15, .1), ...S.res.hs.map(v => VLab.meas(v, .5, 1)), "ABCDEF"[S.p.pit], VLab.meas(S.res.ht[S.p.pit], .5, 1)] },
  checks: [{ label: "Flow rate Q from your last timing", unit: "L/s", answer: S => S.rows.length ? 3 / S.rows.at(-1)[0] : NaN, tol: .02 },
    { label: "Velocity at the throat E", unit: "m/s", answer: S => S.rows.length ? 3e-3 / S.rows.at(-1)[0] / (Math.PI * 0.01 ** 2 / 4) : NaN, tol: .03 },
    { label: "Total head at E (h5 + V²/2g)", unit: "mm", answer: S => { const r = S.rows.at(-1); if (!r) return NaN; const V = 3e-3 / r[0] / (Math.PI * 0.01 ** 2 / 4); return r[5] + V * V / 19.62 * 1000; }, tol: .03 }],
  viva: [["Why does the static head fall at the throat?", "Velocity is highest there; with total head constant, pressure head must drop (Bernoulli)."],
    ["Why is the total head lower at F than at A?", "In the diverging section the decelerating flow separates and forms eddies, which dissipate energy. Bernoulli assumes no losses."],
    ["What assumptions does Bernoulli's equation make?", "Steady, incompressible, inviscid flow along a streamline with no shaft work or heat transfer."],
    ["How does the Pitot tube measure total head?", "It faces the flow and brings it to rest at its tip, converting the dynamic head into pressure."]]
});
