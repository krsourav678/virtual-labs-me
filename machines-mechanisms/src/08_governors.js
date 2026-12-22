VLab.lab({
  id: "governors", no: "8", title: "Centrifugal Governors: Watt, Porter and Hartnell", unit: "Unit 3 · Governors and gyroscope", std: true,
  blurb: "Spin the governor up and down. Record sleeve lift against speed, then find the governor's range, sensitiveness and the effect of sleeve friction.",
  aim: "To determine the <b>characteristic curve</b> (sleeve lift vs speed) of Watt, Porter and Hartnell governors, and to find their <b>range of speed</b>, <b>sensitiveness</b> and <b>effort</b>.",
  theory: `<p><b>Watt / Porter</b> (equal arms of length l pivoted on the axis, ball mass m, central load M, sleeve friction F):</p>
  <div class="eq">h = (g/ω²)·[m + (M ± F/g)]/m &nbsp; (Watt: M = 0) &nbsp;&nbsp; r = √(l² − h²), &nbsp; sleeve lift x = 2(h₀ − h)</div>
  <p>Use +F when the speed rises (friction opposes the sleeve lifting) and −F when it falls.</p>
  <p><b>Hartnell</b> (spring-loaded, bell-crank arms a (ball) and b (sleeve), spring stiffness s, initial force S₀ at the lowest position r₀, neglecting obliquity):</p>
  <div class="eq">2 m ω² r a = (S + Mg ± F) b, &nbsp; S = S₀ + s·x, &nbsp; x = (r − r₀) b/a</div>
  <div class="eq">Sensitiveness = 2(N₂ − N₁)/(N₁ + N₂) over the working lift &nbsp;&nbsp; (smaller = more sensitive)</div>
  <p><b>Choices:</b> in a Porter governor a heavier central load raises the operating speed (h = (g/ω²)(m + M)/m); heavier balls lower it. In a Hartnell governor a stiffer spring raises the speed at full lift and so the range of speed, making it less sensitive (more stable). A dry, sticky sleeve has more friction, so the rising and falling curves separate: the governor is insensitive over a wider speed band (the "dead zone").</p>`,
  procedure: ["Select a governor. Raise the speed slowly from zero and note the speed at which the sleeve starts to lift.", "Record the sleeve lift at intervals up to full lift. Then lower the speed and record again (friction gives a hysteresis loop).", "Plot lift against speed (and r against N) for rising and falling speed.", "Find the speed range and sensitiveness. Estimate the friction from the gap between the two curves."],
  hidden: r => ({ F: r.range(4, 9), s: r.range(9, 12) }),
  params: [{ id: "type", label: "Governor", type: "seg", options: [["watt", "Watt"], ["porter", "Porter"], ["hart", "Hartnell"]], value: "porter", reset: true },
    { id: "N", label: "Spindle speed", unit: "rpm", min: 0, max: 600, step: 2, value: 200 },
    { id: "bm", label: "Each ball (fly-weight) mass", type: "seg", options: [["1", "1.0 kg"], ["1.5", "1.5 kg"], ["2", "2.0 kg"]], value: "1.5", reset: true },
    { id: "sl", label: "Porter: central sleeve load", type: "seg", options: [["8", "8 kg"], ["12", "12 kg"], ["18", "18 kg"]], value: "12", reset: true },
    { id: "sk", label: "Hartnell: spring", type: "seg", options: [["0.6", "Soft"], ["1", "Standard"], ["1.6", "Stiff"]], value: "1", reset: true },
    { id: "fr", label: "Sleeve", type: "seg", options: [["l", "Lubricated"], ["d", "Dry / sticky"]], value: "l", reset: true }],
  init(S) { S.dirUp = true; S.lastN = 0; },
  geo0: { l: 0.2, m: 1.5, M: 12, h0: 0.15, hmin: 0.09, a: 0.12, b: 0.08, r0: 0.1, rmax: 0.15, Mh: 5, S0: 250 },
  geo: { l: 0.2, m: 1.5, M: 12, h0: 0.15, hmin: 0.09, a: 0.12, b: 0.08, r0: 0.1, rmax: 0.15, Mh: 5, S0: 250 },
  setG(S) { this.geo = Object.assign({}, this.geo0, { m: +S.p.bm, M: +S.p.sl }); },
  lift(S, N, up) { const G = this.geo, w = 2 * Math.PI * N / 60, g = 9.81, F = (S.p.type === "watt" ? 1.5 : S.h.F) * (S.p.fr === "d" ? 3 : 1), sgn = up ? 1 : -1;
    if (S.p.type !== "hart") { const M = S.p.type === "watt" ? 0 : G.M, h = w > 0 ? (g / (w * w)) * (G.m + M + sgn * F / g) / G.m : 1e9, hc = Math.max(G.hmin, Math.min(G.h0, h)); return { x: 2 * (G.h0 - hc), r: Math.sqrt(G.l ** 2 - hc ** 2), h: hc }; }
    const s = S.h.s * 1000 * +S.p.sk, f = r => 2 * G.m * w * w * r * G.a - G.b * (G.S0 + s * (G.b / G.a) * (r - G.r0) + G.Mh * g + sgn * F); let r;
    if (f(G.r0) <= 0) r = G.r0; else if (f(G.rmax) >= 0) r = G.rmax; else { const f0 = f(G.r0), f1 = f(G.rmax); r = G.r0 + (G.rmax - G.r0) * f0 / (f0 - f1); } return { x: (r - G.r0) * G.b / G.a, r }; },
  speedAt(S, x, up) { let lo = 1, hi = 2000; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (this.lift(S, mid, up).x < x) lo = mid; else hi = mid; } return (lo + hi) / 2; },
  compute(S) { this.setG(S); if (S.p.N !== S.lastN) { S.dirUp = S.p.N > S.lastN; S.lastN = S.p.N; } const q = this.lift(S, S.p.N, S.dirUp), xm = S.p.type === "hart" ? (this.geo.rmax - this.geo.r0) * this.geo.b / this.geo.a : 2 * (this.geo.h0 - this.geo.hmin);
    const N1 = this.speedAt(S, 1e-5, true), N2 = this.speedAt(S, xm - 1e-5, true); S.res = { ...q, xm, N1, N2, sens: 2 * (N2 - N1) / (N1 + N2) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, G = this.geo, sc = 700 * Math.min(w / 640, h / 320) * 0.9, cx = w * 0.3, top = 24, ang = (S.t || 0) * S.p.N / 60 * 2 * Math.PI * 0.15, vis = 1;
    D.link(ctx, cx, top, cx, h - 10, "#475569", 6);
    if (S.p.type !== "hart") { const hh = q.h * sc, r = q.r * sc, sy = top + 2 * hh; [-1, 1].forEach(sd => { const bx = cx + sd * r * vis; D.link(ctx, cx, top, bx, top + hh, "#334155", 4); D.link(ctx, bx, top + hh, cx, sy, "#334155", 4); ctx.fillStyle = "#b91c1c"; ctx.beginPath(); ctx.arc(bx, top + hh, 12, 0, 7); ctx.fill(); });
      D.box(ctx, cx - 18, sy - 8, 36, 16, "#f59e0b", "#111"); if (S.p.type === "porter") D.box(ctx, cx - 30, sy + 8, 60, 22, "#64748b", "#111"); }
    else { const py = top + 70, r = q.r * sc, sy = py + G.b * sc * 0.6 - q.x * sc; [-1, 1].forEach(sd => { const px = cx + sd * G.r0 * sc * 0.5; D.link(ctx, px, py, cx + sd * (r * 0.9) * vis, py - G.a * sc * 0.5, "#334155", 4); D.link(ctx, px, py, cx + sd * 8, sy, "#334155", 4); ctx.fillStyle = "#b91c1c"; ctx.beginPath(); ctx.arc(cx + sd * r * 0.9 * vis, py - G.a * sc * 0.5, 11, 0, 7); ctx.fill(); D.pin(ctx, px, py); });
      D.box(ctx, cx - 18, sy - 6, 36, 12, "#f59e0b", "#111"); D.spring(ctx, cx, sy + 6, cx, h - 30, 7, 10); }
    const x = w * 0.6; D.text(ctx, "Tachometer " + S.p.N.toFixed(0) + " rpm", x, 30, { size: 14, bold: true }); D.text(ctx, "Sleeve lift scale: " + (q.x * 1000).toFixed(1) + " mm", x, 58, { size: 14, bold: true, color: "#c2410c" }); D.text(ctx, "speed " + (S.dirUp ? "rising ↑" : "falling ↓"), x, 84, { size: 12 });
  },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  readouts: S => [["Speed", S.p.N, "rpm"], ["Sleeve lift", (S.res.x * 1000).toFixed(1), "mm"], ["Ball radius", (S.res.r * 1000).toFixed(1), "mm"], ["Direction", S.dirUp ? "rising" : "falling"]],
  plots: [{ id: "c", title: "Characteristic: sleeve lift vs speed", make(S) { const Ns = VLab.linspace(1, 600, 300); return { xlabel: "N (rpm)", ylabel: "lift (mm)", series: [{ name: "your readings", type: "scatter", pts: S.rows.filter(r => r[0] === S.p.type).map(r => [r[1], r[3]]) }], vlines: [{ x: S.p.N, label: "now" }], xlim: [0, 600], ylim: [0, S.res.xm * 1000 * 1.1] }; } }],
  record: { cols: ["governor", "N (rpm)", "direction", "lift (mm)", "set-up"], dp: [null, 0, null, 1, null], row: S => [S.p.type, S.p.N, S.dirUp ? "up" : "down", VLab.meas(S.res.x * 1000, .2, .2), "m" + S.p.bm + (S.p.type === "porter" ? " M" + S.p.sl : "") + (S.p.type === "hart" ? " spring×" + S.p.sk : "") + (S.p.fr === "d" ? " dry" : "")] },
  checks: [{ label: "Speed at which the sleeve starts to lift (rising)", unit: "rpm", answer: S => S.res.N1, tol: .03 }, { label: "Speed at full lift (rising)", unit: "rpm", answer: S => S.res.N2, tol: .03 }, { label: "Sensitiveness 2(N₂−N₁)/(N₁+N₂)", unit: "", answer: S => S.res.sens, tol: .1 }],
  checkNote: "Use the rising-speed readings for the range and sensitiveness.",
  viva: [["What is the difference between a governor and a flywheel?", "A flywheel limits speed fluctuation within a cycle; a governor controls the mean speed over many cycles by adjusting fuel supply to the load."],
    ["Why does the Porter governor run faster than a Watt governor for the same height?", "The central load M adds to the force the balls must lift, so a higher speed is needed for the same height."],
    ["What is an isochronous governor?", "One with the same equilibrium speed at every radius (zero range): infinitely sensitive but unstable (hunting)."],
    ["What is hunting?", "Continuous fluctuation of engine speed above and below the mean because the governor is too sensitive."]]
});
