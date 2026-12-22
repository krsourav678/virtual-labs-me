VLab.lab({
  id: "coefficient-of-restitution", no: "13", title: "Coefficient of Restitution: Bouncing Ball", unit: "Unit 6 · Impulse, momentum and impact", std: true,
  blurb: "Drop balls of different materials onto a hard floor. Measure successive bounce heights (or the time between bounces) and find the coefficient of restitution.",
  aim: "To determine the <b>coefficient of restitution</b> e between balls of different materials and a fixed surface, from bounce heights and from bounce times.",
  theory: `<div class="eq">e = v<sub>after</sub>/v<sub>before</sub> = √(h₁/h₀) = √(h₂/h₁) = …</div>
  <div class="eq">Height after n bounces: h<sub>n</sub> = e<sup>2n</sup>h₀ &nbsp;&nbsp; Time between bounces n and n+1: t<sub>n</sub> = 2e<sup>n</sup>√(2h₀/g)</div>
  <p>e = 1 is perfectly elastic and e = 0 perfectly plastic. Real balls have 0 &lt; e &lt; 1, and e falls slightly at high impact speed.</p>
  <p><b>Choices:</b> e belongs to the <i>pair</i> of bodies, not to the ball alone — the same ball bounces differently on concrete, a steel plate, wood or a rubber mat. Rubber and tennis balls lose elasticity when cold (try a ball from the refrigerator, at 5 °C), which is why squash players warm the ball up before a game.</p>`,
  procedure: ["Choose a ball and drop it from h₀ = 1 m.", "Pause at each peak and read the height on the scale. Record successive peak heights.", "Compute e from each pair of heights and average.", "Plot ln h<sub>n</sub> against n. The slope is 2 ln e."],
  hidden: r => ({ e: { steel: r.range(0.88, 0.93), rubber: r.range(0.76, 0.84), tennis: r.range(0.68, 0.75), clay: r.range(0.2, 0.3) } }),
  params: [{ id: "b", label: "Ball", type: "seg", options: [["steel", "Steel"], ["rubber", "Rubber"], ["tennis", "Tennis"], ["clay", "Putty"]], value: "rubber", reset: true }, { id: "h0", label: "Drop height h₀", unit: "m", min: 0.5, max: 2, step: 0.1, value: 1, reset: true },
    { id: "fl", label: "Floor", type: "seg", options: [["c", "Concrete"], ["s", "Steel plate"], ["w", "Wooden floor"], ["m", "Rubber mat"]], value: "c", reset: true },
    { id: "Tb", label: "Ball temperature", unit: "°C", min: 0, max: 45, step: 1, value: 25, reset: true }],
  speeds: [0.1, 0.25, 1], speed: 0.25,
  reset(S) { S.t = 0; S.y = S.p.h0; S.v = 0; S.n = 0; S.peaks = []; S.lastv = 0; S.bt = []; },
  ee(S) { const b = S.p.b, fl = { c: 1, s: b === "steel" ? 1.03 : 1.01, w: 0.92, m: b === "steel" ? 0.55 : 0.75 }[S.p.fl], tf = (b === "rubber" || b === "tennis") ? 1 - 0.006 * (25 - S.p.Tb) : 1; return Math.min(0.97, S.h.e[b] * fl * tf); },
  compute(S) { if (S.y === undefined) this.reset(S); S.res = { e: this.ee(S) }; },
  step(S, dt) { const n = Math.ceil(dt / 0.0005), hh = dt / n; for (let i = 0; i < n; i++) { const ov = S.v; S.v -= 9.81 * hh; S.y += S.v * hh; S.t += hh; if (S.y <= 0 && S.v < 0) { S.y = 0; S.v = -S.v * S.res.e; S.n++; S.bt.push(S.t); if (S.v < 0.05) S.v = 0; } if (ov > 0 && S.v <= 0) S.peaks.push(S.y); } },
  draw(ctx, w, h, S) {
    const D = VLab.draw, top = 20, bot = h - 20, sc = (bot - top) / 2.1, X = w * 0.3, Y = y => bot - y * sc;
    ctx.fillStyle = "#57534e"; ctx.fillRect(0, bot, w, 20); D.box(ctx, X + 40, Y(2), 30, 2 * sc, "#fef3c7", "#a16207");
    for (let i = 0; i <= 20; i++) { const yy = Y(i / 10); ctx.strokeStyle = "#92400e"; ctx.beginPath(); ctx.moveTo(X + 40, yy); ctx.lineTo(X + (i % 5 ? 48 : 56), yy); ctx.stroke(); if (i % 5 === 0) D.text(ctx, (i / 10).toFixed(1), X + 58, yy, { size: 10 }); }
    S.peaks.forEach(p => { ctx.strokeStyle = "rgba(220,38,38,.5)"; ctx.beginPath(); ctx.moveTo(X - 30, Y(p)); ctx.lineTo(X + 40, Y(p)); ctx.stroke(); });
    ctx.fillStyle = { steel: "#94a3b8", rubber: "#dc2626", tennis: "#bef264", clay: "#a16207" }[S.p.b]; ctx.beginPath(); ctx.arc(X, Y(S.y) - 10, 10, 0, 7); ctx.fill(); ctx.strokeStyle = "#111"; ctx.stroke();
    const x = w * 0.6; D.text(ctx, "bounces: " + S.n, x, 30, { size: 14, bold: true }); D.text(ctx, "peaks (m): " + S.peaks.slice(0, 6).map(p => p.toFixed(3)).join(", "), x, 56, { size: 11.5 }); D.text(ctx, "t = " + S.t.toFixed(3) + " s", x, 80, { size: 12 });
  },
  readouts: S => [["Ball height", S.y.toFixed(3), "m"], ["Bounces", S.n], ["Last peak", S.peaks.length ? S.peaks.at(-1).toFixed(3) : "–", "m"]],
  record: { cols: ["ball", "peak #", "height (m)", "floor, T"], dp: [null, 0, 3, null], button: "Record latest peak", row: S => S.peaks.length ? [S.p.b, S.peaks.length, VLab.meas(S.peaks.at(-1), .002, .002), S.p.fl + ", " + S.p.Tb + " °C"] : null },
  plots: [{ id: "l", title: "ln(h_n) vs n (your readings)", make: S => ({ xlabel: "n", ylabel: "ln h", series: [{ name: "readings", type: "scatter", pts: S.rows.filter(r => r[0] === S.p.b).map(r => [r[1], Math.log(r[2])]) }] }) }],
  checks: [{ label: "Coefficient of restitution e (this ball on this floor)", unit: "", answer: S => S.res.e, tol: .02 }, { label: "Height after the 3rd bounce (from h₀)", unit: "m", answer: S => S.p.h0 * S.res.e ** 6, tol: .03 }, { label: "Total time until it (ideally) stops bouncing", unit: "s", answer: S => Math.sqrt(2 * S.p.h0 / 9.81) * (1 + S.res.e) / (1 - S.res.e), tol: .03 }],
  viva: [["What does e depend on?", "Both materials, impact speed, temperature and the ball's internal structure (e.g. tennis-ball pressure)."],
    ["Is momentum conserved in a bounce on the floor?", "Not for the ball alone; the Earth takes up the impulse. KE is lost unless e = 1."],
    ["Why is e = √(h₁/h₀)?", "Speeds before and after the bounce are √(2gh₀) and √(2gh₁)."],
    ["Why does an infinite number of bounces take finite time?", "The bounce times form a geometric series with ratio e &lt; 1."]]
});
