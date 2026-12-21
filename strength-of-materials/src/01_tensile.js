VLab.lab({
  id: "tensile-test", no: "1", title: "Tension Test on a Universal Testing Machine", unit: "Unit 1 · Material testing", std: true,
  blurb: "Pull a round specimen to fracture. Load–extension curve live, yield point, necking and fracture. Find E, yield stress, UTS, % elongation and reduction in area.",
  aim: "To conduct a <b>tension test</b> on mild steel (and other metals) and determine the <b>modulus of elasticity</b>, <b>yield stress</b> (or 0.2% proof stress), <b>ultimate tensile strength</b>, <b>percentage elongation</b> and <b>percentage reduction in area</b>.",
  theory: `<p>Specimen: diameter d₀ = 10 mm, gauge length L₀ = 50 mm (= 5d₀). Engineering stress σ = P/A₀ and strain ε = ΔL/L₀.</p>
  <div class="eq">E = slope of the linear part &nbsp;&nbsp; σ<sub>y</sub> = P<sub>y</sub>/A₀ &nbsp;&nbsp; σ<sub>u</sub> = P<sub>max</sub>/A₀</div>
  <div class="eq">% elongation = (L<sub>f</sub> − L₀)/L₀ × 100 &nbsp;&nbsp; % reduction in area = (A₀ − A<sub>f</sub>)/A₀ × 100</div>
  <p>Mild steel shows a distinct <b>upper and lower yield point</b>. Aluminium and copper yield gradually: use the <b>0.2% proof stress</b> (offset line parallel to the elastic slope). Cast iron is brittle and breaks with almost no plastic strain. The extensometer is used only in the elastic range and is then removed.</p>`,
  procedure: ["Measure d₀ and mark the gauge length. Grip the specimen and attach the extensometer.", "Start loading. Record load and extensometer reading at regular intervals in the elastic range.", "Remove the extensometer after yield. Continue to fracture, noting the yield load and the maximum load.", "Fit the broken pieces together and measure the final gauge length and neck diameter."],
  hidden: r => ({ k: r.range(0.96, 1.04), kE: r.range(0.96, 1.04) }),
  params: [{ id: "mat", label: "Material", type: "seg", options: [["ms", "Mild steel"], ["al", "Aluminium"], ["cu", "Copper"], ["ci", "Cast iron"]], value: "ms", reset: true }],
  speeds: [1, 3, 10], speed: 3,
  M: { ms: { E: 205e3, sp: 250, su: 420, uy: 285, eL: 0.018, eu: 0.2, ef: 0.32, n: 0.45, fd: 0.6 }, al: { E: 70e3, sp: 120, su: 190, eL: 0, eu: 0.12, ef: 0.18, n: 0.3, fd: 0.72 }, cu: { E: 117e3, sp: 70, su: 225, eL: 0, eu: 0.32, ef: 0.45, n: 0.45, fd: 0.55 }, ci: { E: 100e3, sp: 120, su: 210, eL: 0, eu: 0.006, ef: 0.006, n: 0.6, fd: 1 } },
  mat(S) { const m = this.M[S.p.mat], k = S.h.k; return { ...m, E: m.E * S.h.kE, sp: m.sp * k, su: m.su * k, uy: (m.uy || 0) * k }; },
  sig(m, e) { const ee = m.sp / m.E; if (e <= ee) return m.E * e; if (m.uy) { if (e < ee + 0.0015) return m.uy - (m.uy - m.sp) * (e - ee) / 0.0015; if (e < m.eL) return m.sp * (1 + 0.004 * Math.sin(e * 3000)); }
    const es = Math.max(ee, m.eL); if (e <= m.eu) { const f = (e - es) / (m.eu - es); return m.sp + (m.su - m.sp) * Math.pow(Math.max(0, f), m.n) * (m.uy ? 1 : 1) + (m.uy ? 0 : 0); } const f = (e - m.eu) / Math.max(1e-9, m.ef - m.eu); return m.su * (1 - 0.25 * f * f); },
  reset(S) { S.t = 0; S.e = 0; S.broken = false; S.Pmax = 0; S.Py = 0; },
  compute(S) { if (S.e === undefined) this.reset(S); const m = this.mat(S), A0 = Math.PI / 4 * 100, s = this.sig(m, S.e); S.res = { m, A0, P: s * A0 / 1000, s, df: 10 * Math.sqrt(m.fd) }; },
  step(S, dt) { if (S.broken) return; const m = this.mat(S), rate = S.e < 0.01 ? 0.0006 : 0.006; S.e += rate * dt; const P = this.sig(m, S.e) * Math.PI * 25 / 1000; if (P > S.Pmax) S.Pmax = P; if (S.e >= m.ef) { S.broken = true; S.e = m.ef; S.stop && S.stop(); } S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, m = q.m, cx = w * 0.25, top = 30, L = h - 90, ext = S.e * L * 0.5, neck = S.e > m.eu ? (S.e - m.eu) / (m.ef - m.eu) : 0, gw = 26;
    D.box(ctx, cx - 50, 8, 100, 18, "#334155"); D.box(ctx, cx - 50, h - 28 + 0, 100, 18, "#334155");
    const yTop = top + 20, yBot = h - 50, mid = (yTop + yBot) / 2;
    if (!S.broken) { ctx.fillStyle = "#94a3b8"; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const y = yTop + (yBot - yTop) * i / 40, nk = 1 - (1 - Math.sqrt(m.fd)) * neck * Math.exp(-(((y - mid) / 14) ** 2)); ctx.lineTo(cx - gw / 2 * nk, y); } for (let i = 40; i >= 0; i--) { const y = yTop + (yBot - yTop) * i / 40, nk = 1 - (1 - Math.sqrt(m.fd)) * neck * Math.exp(-(((y - mid) / 14) ** 2)); ctx.lineTo(cx + gw / 2 * nk, y); } ctx.fill(); }
    else { const gap = 10, fd = Math.sqrt(m.fd); ctx.fillStyle = "#94a3b8"; ctx.fillRect(cx - gw / 2, yTop, gw, mid - yTop - gap); ctx.fillRect(cx - gw / 2, mid + gap, gw, yBot - mid - gap); ctx.beginPath(); ctx.moveTo(cx - gw / 2, mid - gap); ctx.lineTo(cx - gw / 2 * fd, mid - gap + 6); ctx.lineTo(cx + gw / 2 * fd, mid - gap + 6); ctx.lineTo(cx + gw / 2, mid - gap); ctx.fill(); D.text(ctx, S.p.mat === "ci" ? "flat brittle fracture" : "cup-and-cone fracture", cx, mid, { align: "center", size: 10.5, color: "#b91c1c", bold: true }); }
    D.box(ctx, cx - 22, yTop - 22, 44, 22, "#475569"); D.box(ctx, cx - 22, yBot, 44, 22, "#475569");
    const x = w * 0.48; D.text(ctx, "Load", x, 30, { size: 12, color: "#6b7280" }); D.text(ctx, q.P.toFixed(2) + " kN", x, 56, { size: 22, bold: true, color: "#c2410c" }); D.text(ctx, "max pointer " + S.Pmax.toFixed(2) + " kN", x, 82, { size: 12 });
    D.text(ctx, S.e < 0.01 ? "extensometer: " + (S.e * 50 * 1000).toFixed(1) + " µm" : "extensometer removed", x, 110, { size: 12.5 }); D.text(ctx, "crosshead travel ≈ " + (S.e * 50).toFixed(2) + " mm", x, 134, { size: 12.5 });
    if (S.broken) D.text(ctx, "FRACTURE", x, 166, { size: 16, bold: true, color: "#b91c1c" });
  },
  readouts: S => [["Load", S.res.P.toFixed(2), "kN"], ["Extension", (S.e * 50).toFixed(3), "mm"], ["Max load", S.Pmax.toFixed(2), "kN"], S.broken ? ["Final gauge length / neck diameter", (50 * (1 + S.res.m.ef * 0.92)).toFixed(1) + " / " + S.res.df.toFixed(2), "mm"] : ["Status", "loading"]],
  plots: [{ id: "c", title: "Load–extension curve", make(S) { const m = S.res.m, es = VLab.linspace(0, S.e, 300); return { xlabel: "extension (mm)", ylabel: "load (kN)", y0zero: true, series: [{ name: "curve", pts: es.map(e => [e * 50, S.cfg.sig(m, e) * Math.PI * 25 / 1000]) }] }; } },
    { id: "el", title: "Elastic range (your extensometer readings)", make: S => ({ xlabel: "extension (µm)", ylabel: "load (kN)", series: [{ name: "readings", type: "scatter", pts: S.rows.filter(r => r[2] !== "–").map(r => [r[2], r[0]]) }] }) }],
  record: { cols: ["load (kN)", "extension (mm)", "extensometer (µm)"], dp: [2, 3, 1], row: S => [VLab.meas(S.res.P, .02, .01), S.e * 50, S.e < 0.01 ? VLab.meas(S.e * 50000, .5, .5) : "–"] },
  checks: [{ label: "Modulus of elasticity E", unit: "GPa", answer: S => S.res.m.E / 1000, tol: .05 }, { label: "Yield stress (lower yield or 0.2% proof)", unit: "MPa", answer: S => S.p.mat === "ci" ? NaN : S.p.mat === "ms" ? S.res.m.sp : (() => { const m = S.res.m; for (let e = 0; e < m.eu; e += 1e-5) if (S.cfg.sig(m, e) <= m.E * (e - 0.002)) return S.cfg.sig(m, e); return NaN; })(), tol: .04, unavailable: "no yield for cast iron" }, { label: "Ultimate tensile strength", unit: "MPa", answer: S => S.res.m.su, tol: .02 }, { label: "Percentage elongation", unit: "%", answer: S => 100 * S.res.m.ef * 0.92, tol: .05 }, { label: "Percentage reduction in area", unit: "%", answer: S => 100 * (1 - S.res.m.fd), tol: .05 }],
  checkNote: "Final gauge length excludes the elastic recovery (already removed in the readout).",
  viva: [["Why does mild steel show an upper and lower yield point?", "Carbon and nitrogen atoms pin dislocations; a higher stress is needed to free them, after which they move at a lower stress."],
    ["Why does the load fall after the maximum?", "Necking: the cross-section shrinks locally faster than strain hardening raises the true stress."],
    ["Why is the gauge length 5d₀?", "Percentage elongation depends on gauge length; a standard ratio makes results comparable."],
    ["What is the difference between engineering and true stress?", "Engineering stress uses the original area; true stress uses the instantaneous area and keeps rising to fracture."]]
});
