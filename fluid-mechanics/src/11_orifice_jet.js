VLab.lab({
  id: "orifice-jet", no: "11", title: "Flow through an Orifice: C_c, C_v and C_d by Jet Trajectory", unit: "Unit 4 · Flow measurement", std: true,
  blurb: "A constant-head tank discharges through a small sharp orifice. Needle gauges trace the jet. Find C_v, C_d and C_c.",
  aim: "To determine the coefficients of <b>velocity</b>, <b>discharge</b> and <b>contraction</b> of a small sharp-edged orifice, using the jet trajectory and measured discharge.",
  theory: `<p>A tank with a constant head H discharges horizontally through a 6 mm sharp-edged orifice. The jet follows a parabola; needles on a traverse touch it at horizontal distance x and vertical drop y.</p>
  <div class="eq">x = V t, &nbsp; y = ½ g t² &nbsp;⇒&nbsp; V = x √(g/2y) &nbsp;⇒&nbsp; C<sub>v</sub> = V/√(2gH) = x / (2√(yH))</div>
  <div class="eq">C<sub>d</sub> = Q<sub>act</sub> / (a √(2gH)), &nbsp; a = πd²/4 &nbsp;&nbsp; C<sub>c</sub> = C<sub>d</sub> / C<sub>v</sub></div>
  <p class="note">C<sub>v</sub> is just below 1 because of small friction losses. C<sub>c</sub> ≈ 0.61–0.65 because the streamlines cannot turn sharply at the edge and the jet contracts to a vena contracta.</p>
  <p><b>Choices:</b> a sharp-edged orifice forms a vena contracta (C<sub>c</sub> ≈ 0.62, C<sub>d</sub> ≈ 0.6). A rounded bell-mouth removes most of the contraction (C<sub>c</sub> ≈ 0.96, C<sub>d</sub> ≈ 0.94). A short external tube (mouthpiece) runs full (C<sub>c</sub> ≈ 1) but loses energy in the internal contraction, so C<sub>v</sub> drops to about 0.82. Use the orifice diameter you selected in your calculations.</p>`,
  procedure: ["Set the head H. Wait for the level to settle.", "For each needle, read x and the drop y where the needle touches the jet.", "Time the collection of 2 L to get Q<sub>act</sub>.", "Plot x against √(yH). The slope is 2C<sub>v</sub>. Compute C<sub>d</sub> and C<sub>c</sub>. Repeat for two more heads."],
  hidden: r => ({ cc: r.range(0.6, 0.65), cv: r.range(0.96, 0.99), ccR: r.range(0.94, 0.98), cvR: r.range(0.97, 0.99), ccM: r.range(0.97, 1), cvM: r.range(0.8, 0.84) }),
  co(S) { return S.p.ed === "s" ? [S.h.cc, S.h.cv] : S.p.ed === "r" ? [S.h.ccR, S.h.cvR] : [S.h.ccM, S.h.cvM]; },
  params: [{ id: "H", label: "Constant head H", unit: "mm", min: 100, max: 450, step: 5, value: 300 },
    { id: "n", label: "Needle number", type: "seg", options: [[1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"], [6, "6"], [7, "7"], [8, "8"]], value: 4 },
    { id: "dm", label: "Orifice diameter", type: "seg", options: [["4", "4 mm"], ["6", "6 mm"], ["8", "8 mm"]], value: "6" },
    { id: "ed", label: "Orifice type", type: "seg", options: [["s", "Sharp-edged"], ["r", "Rounded (bell-mouth)"], ["m", "Short tube (mouthpiece)"]], value: "s" }],
  init(S) { S.d = 0.006; S.a = Math.PI * S.d ** 2 / 4; },
  compute(S) { S.d = +S.p.dm / 1000; S.a = Math.PI * S.d ** 2 / 4; const [cc, cv] = this.co(S), H = S.p.H / 1000, V = cv * Math.sqrt(2 * 9.81 * H), Q = cc * cv * S.a * Math.sqrt(2 * 9.81 * H), x = 0.05 * S.p.n; S.res = { V, Q, x, y: 9.81 * x * x / (2 * V * V), t2L: 2e-3 / Q }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, tx = 20, tw = 70, oy = 70, sc = Math.min((w - tw - 60) / 0.45, (h - 90) / 0.35), r = S.res;
    D.box(ctx, tx, oy - S.p.H / 1000 * sc * 0.35 - 10, tw, S.p.H / 1000 * sc * 0.35 + 40, "rgba(59,130,246,.3)", "#475569", 2);
    D.text(ctx, "H = " + S.p.H + " mm (scaled)", tx, oy - S.p.H / 1000 * sc * 0.35 - 18, { size: 10.5 });
    const ox = tx + tw; ctx.strokeStyle = "rgba(37,99,235,.85)"; ctx.lineWidth = 4; ctx.beginPath();
    for (let i = 0; i <= 80; i++) { const x = 0.45 * i / 80, y = 9.81 * x * x / (2 * r.V * r.V); const X = ox + x * sc, Y = oy + y * sc; if (Y > h - 10) break; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); ctx.lineWidth = 1;
    for (let k = 1; k <= 8; k++) { const x = 0.05 * k, y = 9.81 * x * x / (2 * r.V * r.V), X = ox + x * sc, Y = oy + y * sc; ctx.strokeStyle = k === S.p.n ? "#c2410c" : "#64748b"; ctx.lineWidth = k === S.p.n ? 2 : 1; ctx.beginPath(); ctx.moveTo(X, 30); ctx.lineTo(X, Math.min(Y - 3, h - 10)); ctx.stroke(); D.text(ctx, String(k), X, 22, { align: "center", size: 10 }); }
    ctx.lineWidth = 1;
    D.text(ctx, "needle " + S.p.n + ": x = " + (r.x * 1000).toFixed(0) + " mm, y = " + (r.y * 1000).toFixed(1) + " mm", w - 10, h - 12, { align: "right", size: 13, bold: true, color: "#c2410c", bg: "rgba(255,255,255,.85)" });
  },
  readouts: S => [["Head H", S.p.H, "mm"], ["Needle x", (S.res.x * 1000).toFixed(0), "mm"], ["Needle drop y", (S.res.y * 1000).toFixed(1), "mm"], ["Time to collect 2 L", S.res.t2L.toFixed(1), "s"], ["Orifice d", 6, "mm"]],
  plots: [{ id: "x", title: "x vs √(yH) (your readings): slope = 2C_v", make(S) { const pts = S.rows.map(r => [Math.sqrt(r[2] * r[0]), r[1]]); const f = pts.length > 1 ? VLab.linfit(pts.map(p => p[0]), pts.map(p => p[1])) : null; return { xlabel: "√(yH) (mm)", ylabel: "x (mm)", series: [{ name: "readings", type: "scatter", pts }, f ? { name: "slope " + f.m.toFixed(3), dash: true, pts: pts.map(p => [p[0], f.m * p[0] + f.c]) } : null] }; } }],
  record: { cols: ["H (mm)", "x (mm)", "y (mm)", "t<sub>2L</sub> (s)", "orifice"], dp: [0, 0, 1, 1, null], row: S => [S.p.H, Math.round(S.res.x * 1000), VLab.meas(S.res.y * 1000, .4, .5), VLab.meas(S.res.t2L, .15, .1), S.p.dm + " mm " + S.p.ed] },
  checks: [{ label: "Coefficient of velocity C<sub>v</sub>", unit: "", answer: S => S.cfg.co(S)[1], tol: .02 }, { label: "Coefficient of discharge C<sub>d</sub>", unit: "", answer: S => S.cfg.co(S)[0] * S.cfg.co(S)[1], tol: .025 }, { label: "Coefficient of contraction C<sub>c</sub>", unit: "", answer: S => S.cfg.co(S)[0], tol: .03 }],
  viva: [["Why is C<sub>c</sub> less than 1 for a sharp-edged orifice?", "Fluid approaching from the sides cannot turn the corner instantly, so the jet keeps contracting after the orifice to a minimum area, the vena contracta."],
    ["How would a bell-mouthed orifice differ?", "C<sub>c</sub> ≈ 1, so C<sub>d</sub> rises to about 0.97, close to C<sub>v</sub>."],
    ["Why should H be kept constant?", "Discharge depends on √H. A falling level would change V and Q during the measurement."],
    ["What sources of error affect the trajectory method?", "Air resistance, the needle disturbing the jet, misreading the needle–jet contact, and the jet's own width."]]
});
