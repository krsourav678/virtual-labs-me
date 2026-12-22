VLab.lab({
  id: "three-wire-method", no: "6", title: "Effective Diameter of a Screw Thread: Three-Wire Method", unit: "Unit 3 · Screw threads and gears", std: true,
  blurb: "Place three precision wires in the thread grooves and measure over them with a micrometer. Find the effective (pitch) diameter and the best wire size.",
  aim: "To measure the <b>effective diameter</b> of a screw thread by the <b>three-wire method</b>, and to determine the <b>best-size wire</b>.",
  theory: `<p>Wires of diameter d sit in the thread grooves (two on one side, one on the other). The micrometer reading over the wires is M.</p>
  <div class="eq">E = M − d(1 + cosec(α/2)) + (p/2)cot(α/2)</div>
  <div class="eq">For metric threads (α = 60°): E = M − 3d + 0.866p &nbsp;&nbsp; Best wire d<sub>b</sub> = (p/2) sec(α/2) = 0.577p</div>
  <p>The best-size wire touches the flanks exactly at the effective diameter, so errors in the flank angle have the least effect.</p>
  <p><b>Choices:</b> for any flank angle α, E = M − d[1 + cosec(α/2)] + (p/2)cot(α/2) and the best wire is d = (p/2)sec(α/2). For a 55° BSW thread this is E = M − 3.1657d + 0.9605p. If the wires are not exactly their nominal size, the error in E is −δd[1 + cosec(α/2)], about three times the wire error; that is why thread-measuring wires are calibrated to a fraction of a micrometre.</p>`,
  procedure: ["Note the thread size and pitch. Pick a wire size from the set.", "Hold the wires in the grooves and take the micrometer reading over them.", "Compute E. Repeat with each wire size.", "Find the best wire size and compare the results."],
  hidden: r => ({ dE: r.range(-0.06, 0.02), ae: r.range(-0.4, 0.4) }),
  params: [{ id: "t", label: "Thread", type: "seg", options: [["M20", "M20 × 2.5"], ["M24", "M24 × 3"], ["M16", "M16 × 2"], ["B12", "½″ BSW (55°, 12 tpi)"], ["B19", "¾″ BSW (55°, 10 tpi)"]], value: "M20" }, { id: "d", label: "Wire diameter", unit: "mm", type: "select", options: [["1.155", "1.155"], ["1.443", "1.443"], ["1.732", "1.732"], ["2.020", "2.020"], ["0.866", "0.866"], ["1.0", "1.000"], ["1.193", "1.193"], ["1.432", "1.432"]], value: "1.443" }, { id: "wd", label: "Actual wire size error (wires used as if nominal)", unit: "µm", min: -5, max: 5, step: 0.5, value: 0 }],
  data: { M20: [20, 2.5, 60, 0.6495], M24: [24, 3, 60, 0.6495], M16: [16, 2, 60, 0.6495], B12: [12.7, 25.4 / 12, 55, 0.6403], B19: [19.05, 2.54, 55, 0.6403] },
  compute(S) { const [D, p, ang, kd] = this.data[S.p.t], Enom = D - kd * p, E = Enom + S.h.dE, d = +S.p.d, da = d + S.p.wd / 1000, a = (ang + S.h.ae) * Math.PI / 180, a0 = ang * Math.PI / 180, M = E + da * (1 + 1 / Math.sin(a / 2)) - p / 2 / Math.tan(a / 2), Ecalc = M - d * (1 + 1 / Math.sin(a0 / 2)) + p / 2 / Math.tan(a0 / 2); S.res = { D, p, ang, Enom, E, M, Ecalc, db: p / 2 / Math.cos(a0 / 2) }; },
  flank(S) { const [, p, ang] = this.data[S.p.t], d = +S.p.d, a = (ang + S.h.ae) * Math.PI / 180, a0 = ang * Math.PI / 180; return d * ((1 + 1 / Math.sin(a / 2)) - (1 + 1 / Math.sin(a0 / 2))) - p / 2 * (1 / Math.tan(a / 2) - 1 / Math.tan(a0 / 2)); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, sc = Math.min(w / 34, h / 30), cx = w * 0.45, cy = h / 2, p = q.p * sc, H = 0.866 * q.p * sc, top = cy - q.D / 2 * sc, bot = cy + q.D / 2 * sc, n = Math.ceil(w / p) + 2;
    ctx.fillStyle = "#cbd5e1"; ctx.strokeStyle = "#334155"; ctx.beginPath(); ctx.moveTo(0, cy); for (let i = -1; i < n; i++) { const x = i * p; ctx.lineTo(x, top + 0.75 * H * 0.85); ctx.lineTo(x + p / 2, top); } ctx.lineTo(w, cy); for (let i = n; i >= -1; i--) { const x = i * p + p / 2; ctx.lineTo(x, bot - 0.75 * H * 0.85); ctx.lineTo(x - p / 2, bot); } ctx.closePath(); ctx.fill(); ctx.stroke();
    const r = +S.p.d / 2 * sc, gx = Math.round(cx / p) * p, wy = top + 0.75 * H * 0.85 - r * 1.2; ctx.fillStyle = "#b91c1c"; [gx - p, gx + p].forEach(x => { ctx.beginPath(); ctx.arc(x, wy, r, 0, 7); ctx.fill(); }); ctx.beginPath(); ctx.arc(gx + p / 2, bot - 0.75 * H * 0.85 + r * 1.2, r, 0, 7); ctx.fill();
    D.box(ctx, gx - 2 * p, wy - r - 14, 4 * p, 12, "#475569"); D.box(ctx, gx - 2 * p, bot - 0.75 * H * 0.85 + r * 2.2 + 2, 4 * p, 12, "#475569");
    D.text(ctx, "Micrometer over wires M = " + q.M.toFixed(3) + " mm", 10, 18, { size: 14, bold: true, color: "#c2410c" });
  },
  canvasH: 260,
  readouts: S => [["Thread", S.p.t + " (pitch " + S.res.p.toFixed(3) + " mm, " + S.res.ang + "° flank angle)"], ["Wire diameter", S.p.d, "mm"], ["Micrometer reading M", S.res.M.toFixed(3), "mm"]],
  record: { cols: ["thread", "wire d (mm)", "M (mm)"], dp: [null, 3, 3], row: S => [S.p.t, +S.p.d, VLab.meas(S.res.M, .001, .002)] },
  checks: [{ label: "Effective diameter from your reading", unit: "mm", answer: S => S.res.Ecalc, tol: .003, abs: true }, { label: "Best wire size for this thread", unit: "mm", answer: S => S.res.db, tol: .003, abs: true }, { label: "Nominal effective diameter (D − 0.6495p metric, D − 0.6403p BSW)", unit: "mm", answer: S => S.res.Enom, tol: .003, abs: true }, { label: "Error in your effective diameter caused by the wire-size error", unit: "µm", answer: S => S.p.wd === 0 ? NaN : (S.res.Ecalc - S.res.E - S.cfg.flank(S)) * 1000, tol: .5, abs: true, unavailable: "set a wire-size error first" }],
  viva: [["Why use three wires instead of two?", "The third wire keeps the micrometer anvils parallel to the thread axis."],
    ["What is the effective diameter?", "The diameter of the imaginary cylinder on which thread groove and ridge widths are equal."],
    ["Why is the best-size wire preferred?", "It contacts the flanks at the pitch line, so flank-angle errors hardly affect the result."],
    ["How else can effective diameter be measured?", "With a screw-thread micrometer or on a floating-carriage micrometer, or optically on a tool-maker's microscope."]]
});
