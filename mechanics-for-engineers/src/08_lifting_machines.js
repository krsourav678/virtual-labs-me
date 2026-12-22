VLab.lab({
  id: "simple-lifting-machines", no: "8", title: "Simple Lifting Machines: Law of Machine and Efficiency", unit: "Unit 3 · Friction", std: true,
  blurb: "Screw jack, differential wheel and axle, worm and worm wheel, and Weston differential pulley. Find the effort for each load, the law of the machine and the maximum efficiency.",
  aim: "To determine the <b>velocity ratio</b>, <b>mechanical advantage</b>, <b>efficiency</b> and <b>law of the machine</b> (P = mW + C) for common lifting machines, and to find whether each is self-locking.",
  theory: `<div class="eq">MA = W/P, &nbsp; η = MA/VR, &nbsp; law of machine: P = mW + C</div>
  <div class="eq">Maximum MA = 1/m, &nbsp; maximum efficiency η<sub>max</sub> = 1/(m·VR)</div>
  <p>Velocity ratios: <b>screw jack</b> VR = 2πR/p (effort radius R, lead p); <b>differential wheel and axle</b> VR = 2D/(d₁ − d₂); <b>worm and worm wheel</b> VR = (D/d)·T (effort wheel D, load drum d, T teeth on worm wheel, single-start worm); <b>Weston differential pulley</b> VR = 2D/(D − d).</p>
  <p>A machine is <b>self-locking</b> (non-reversible) if η &lt; 50%.</p>
  <p><b>Lubrication:</b> a dry or rusty machine needs more effort for the same load: both the slope m and the intercept C of the law of the machine increase, so the efficiency falls. A machine whose efficiency is below 50% is <b>self-locking</b> — the load will not run back down when the effort is removed (a useful property of screw jacks and worm gears).</p>`,
  procedure: ["Choose a machine and note its dimensions. Compute VR.", "Hang a load W. Increase the effort P until the load just rises steadily. Record P.", "Repeat for 5–6 loads. Plot P against W and find m and C.", "Plot η against W. Find η<sub>max</sub> and decide whether the machine is self-locking."],
  hidden: r => ({ m: { sj: r.range(1.1, 1.4), dwa: r.range(1.25, 1.5), ww: r.range(2.2, 2.8), wp: r.range(1.5, 1.8) }, C: { sj: r.range(2, 4), dwa: r.range(3, 6), ww: r.range(2, 4), wp: r.range(4, 8) } }),
  params: [{ id: "mc", label: "Machine", type: "select", options: [["sj", "Simple screw jack (R = 150 mm, p = 6 mm)"], ["dwa", "Differential wheel and axle (D = 200, d₁ = 60, d₂ = 40 mm)"], ["ww", "Worm and worm wheel (D = 150, d = 60 mm, T = 30)"], ["wp", "Weston differential pulley (D = 120, d = 100 mm)"]], value: "dwa", reset: true },
    { id: "lu", label: "Lubrication", type: "seg", options: [["o", "Oiled"], ["d", "Dry / rusty"]], value: "o", reset: true },
    { id: "W", label: "Load W", unit: "N", min: 20, max: 300, step: 10, value: 100 }, { id: "P", label: "Effort applied P", unit: "N", min: 0, max: 60, step: 0.1, value: 10 }],
  VR: { sj: 2 * Math.PI * 150 / 6, dwa: 2 * 200 / (60 - 40), ww: 150 / 60 * 30, wp: 2 * 120 / 20 },
  reset(S) { S.t = 0; S.lift = 0; },
  compute(S) { if (S.lift === undefined) this.reset(S); const dry = S.p.lu === "d", vr = this.VR[S.p.mc], m = S.h.m[S.p.mc] * (dry ? 1.3 : 1) / vr, C = S.h.C[S.p.mc] * (dry ? 1.6 : 1), Preq = m * S.p.W + C; S.res = { vr, m, C, Preq, up: S.p.P >= Preq, eta: S.p.W / (Preq * vr), emax: 1 / (m * vr) }; },
  step(S, dt) { S.t += dt; if (S.res.up) S.lift = Math.min(1, S.lift + dt * 0.1); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, cx = w * 0.32, cy = 70, ang = S.lift * 20;
    D.disc(ctx, cx, cy, 50, ang, "#e5e7eb"); D.disc(ctx, cx, cy, 18, -ang, "#cbd5e1"); D.pin(ctx, cx, cy, 5); D.box(ctx, cx - 60, 6, 120, 8, "#334155");
    ctx.strokeStyle = "#111"; const ly = h - 70 - S.lift * 60; ctx.beginPath(); ctx.moveTo(cx - 18, cy); ctx.lineTo(cx - 18, ly); ctx.moveTo(cx + 50, cy); ctx.lineTo(cx + 50, h - 70 + S.lift * 60 * 0.5); ctx.stroke();
    D.box(ctx, cx - 40, ly, 44, 34, "#334155"); D.text(ctx, "W " + S.p.W + " N", cx - 18, ly + 17, { align: "center", size: 10.5, color: "#fff" }); D.box(ctx, cx + 38, h - 70 + S.lift * 30, 26, 18, "#2563eb"); D.text(ctx, "P", cx + 51, h - 61 + S.lift * 30, { align: "center", size: 11, color: "#fff", bold: true });
    D.text(ctx, "schematic", cx, h - 8, { align: "center", size: 10, color: "#6b7280" });
    const x = w * 0.6; D.text(ctx, q.up ? "Load rising steadily ↑" : "Load not moving", x, 30, { size: 15, bold: true, color: q.up ? "#15803d" : "#6b7280" }); D.text(ctx, "Effort P = " + S.p.P.toFixed(1) + " N", x, 58, { size: 13 }); D.text(ctx, "Load W = " + S.p.W + " N", x, 80, { size: 13 });
  },
  readouts: S => [["Load", S.p.W, "N"], ["Effort", S.p.P.toFixed(1), "N"], ["Load", S.res.up ? "rising" : "stationary"]],
  plots: [{ id: "l", title: "Effort vs load (your readings)", make(S) { const pts = S.rows.filter(r => r[0] === S.p.mc).map(r => [r[1], r[2]]); const f = pts.length > 1 ? VLab.linfit(pts.map(p => p[0]), pts.map(p => p[1])) : null; return { xlabel: "W (N)", ylabel: "P (N)", xlim: [0, 320], y0zero: true, series: [{ name: "readings", type: "scatter", pts }, f ? { name: "P = " + f.m.toFixed(4) + "W + " + f.c.toFixed(2), dash: true, pts: [[0, f.c], [320, f.c + 320 * f.m]] } : null] }; } }],
  record: { cols: ["machine", "W (N)", "P (N)", "lubrication"], dp: [null, 0, 1, null], row: S => S.res.up ? [S.p.mc, S.p.W, S.p.P, S.p.lu === "d" ? "dry" : "oiled"] : null, note: "Record only when the load is rising: find the smallest effort that lifts it." },
  checks: [{ label: "Velocity ratio", unit: "", answer: S => S.res.vr, tol: .01 }, { label: "Law of machine: m", unit: "", answer: S => S.res.m, tol: .05 }, { label: "Law of machine: C", unit: "N", answer: S => S.res.C, tol: .15 }, { label: "Maximum efficiency", unit: "%", answer: S => 100 * S.res.emax, tol: 3, abs: true }],
  viva: [["What is the law of a machine?", "The linear relation P = mW + C between effort and load; C is the effort needed to overcome friction with no load."],
    ["Why does efficiency increase with load?", "The constant friction term C becomes a smaller fraction of the total effort."],
    ["What is a self-locking machine?", "One that holds the load when the effort is removed; this happens when η &lt; 50%."],
    ["Why is a screw jack self-locking?", "Its small helix angle and high friction keep η below 50%, so the load can't drive the screw backward."]]
});
