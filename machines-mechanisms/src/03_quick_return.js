VLab.lab({
  id: "quick-return-mechanism", no: "3", title: "Crank and Slotted-Lever Quick-Return Mechanism", unit: "Unit 1 · Linkages and kinematic analysis",
  blurb: "The shaper mechanism. The ram moves slowly on the cutting stroke and quickly on the return. Time ratio, stroke length and ram velocity.",
  aim: "To study the <b>crank and slotted-lever quick-return mechanism</b> of a shaping machine and determine its <b>time ratio</b>, <b>stroke length</b> and ram velocity profile.",
  theory: `<p>The crank (radius r) rotates uniformly about A. The slotted lever pivots at O, a distance c below A. The ram is driven by the top of the lever at height H above O. The extreme lever positions occur when the crank is perpendicular to the lever.</p>
  <div class="eq">cos(α/2) = r/c, where α = crank angle for the return stroke</div>
  <div class="eq">Time ratio = cutting time / return time = (360° − α)/α</div>
  <div class="eq">Stroke ≈ 2H tan φ<sub>max</sub>, &nbsp; sin φ<sub>max</sub> = r/c</div>`,
  procedure: ["Set r = 50 mm, c = 120 mm, H = 300 mm.", "Run the mechanism. Record the crank angles at the two extreme ram positions.", "Find α, the time ratio and the stroke. Compare with the formulas.", "Change r/c and plot the time ratio against r/c."],
  params: [{ id: "r", label: "Crank radius r", unit: "mm", min: 20, max: 100, step: 1, value: 50 }, { id: "c", label: "Centre distance c (A to O)", unit: "mm", min: 60, max: 250, step: 1, value: 120 },
    { id: "H", label: "Ram height H above O", unit: "mm", min: 150, max: 400, step: 5, value: 300 }, { id: "N", label: "Crank speed", unit: "rpm", min: 10, max: 120, step: 1, value: 40 }, { id: "th", label: "Crank angle θ (from top)", unit: "°", min: 0, max: 360, step: 1, value: 0 }],
  speeds: [10, 40, 120], speed: 40, timeLabel: false,
  step(S, dt) { S.set("th", Math.round((S.p.th + dt * 6) % 360)); },
  ram(S, deg) { const t = deg * Math.PI / 180, r = S.p.r, c = Math.max(S.p.c, r + 1), px = r * Math.sin(t), py = c + r * Math.cos(t), ph = Math.atan2(px, py); return { px, py, ph, x: S.p.H * Math.tan(ph) }; },
  compute(S) { const r = S.p.r, c = Math.max(S.p.c, r + 1), al = 2 * Math.acos(r / c) * 180 / Math.PI, w = 2 * Math.PI * S.p.N / 60, q = this.ram(S, S.p.th), h = 0.05, v = (this.ram(S, S.p.th + h).x - this.ram(S, S.p.th - h).x) / (2 * h * Math.PI / 180) * w / 1000;
    S.res = { ...q, al, tr: (360 - al) / al, stroke: 2 * S.p.H * Math.tan(Math.asin(r / c)), v, ok: S.p.c > S.p.r }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, sc = Math.min((h - 40) / (S.p.H + 30), (w - 40) / (q.stroke + 260)), ox = w / 2, oy = h - 16, X = x => ox + x * sc, Y = y => oy - y * sc;
    D.box(ctx, X(-q.stroke / 2 - 80), Y(S.p.H) - 12, (q.stroke + 160) * sc, 24, "#e5e7eb", "#94a3b8"); D.box(ctx, X(q.x) - 40, Y(S.p.H) - 10, 80, 20, "#64748b", "#111"); D.text(ctx, "ram", X(q.x), Y(S.p.H) - 22, { align: "center", size: 11 });
    const L = S.p.H / Math.cos(q.ph); D.link(ctx, X(0), Y(0), X(L * Math.sin(q.ph)), Y(L * Math.cos(q.ph)), "#2563eb", 10);
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "#94a3b8"; ctx.beginPath(); ctx.arc(X(0), Y(S.p.c), S.p.r * sc, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    D.link(ctx, X(0), Y(S.p.c), X(q.px), Y(q.py), "#dc2626", 6); D.box(ctx, X(q.px) - 7, Y(q.py) - 7, 14, 14, "#fbbf24", "#111"); D.ground(ctx, X(0), Y(0)); D.pin(ctx, X(0), Y(S.p.c), 5);
    D.text(ctx, "O", X(0) + 12, Y(0) - 4, { size: 11 }); D.text(ctx, "A", X(0) + 10, Y(S.p.c) + 10, { size: 11 });
    const cut = q.v > 0; D.text(ctx, cut ? "CUTTING stroke (slow)" : "RETURN stroke (quick)", 12, 18, { size: 13, bold: true, color: cut ? "#15803d" : "#b91c1c" });
  },
  readouts: S => [["Crank θ", S.p.th, "°"], ["Ram position x", S.res.x.toFixed(1), "mm"], ["Ram velocity", S.res.v.toFixed(3), "m/s"], ["Lever angle φ", (S.res.ph * 180 / Math.PI).toFixed(2), "°"]],
  plots: [{ id: "v", title: "Ram velocity vs crank angle", make(S) { const w = 2 * Math.PI * S.p.N / 60, ts = VLab.linspace(0, 360, 361), pts = ts.map(t => [t, (S.cfg.ram(S, t + 0.05).x - S.cfg.ram(S, t - 0.05).x) / (0.1 * Math.PI / 180) * w / 1000]); return { xlabel: "θ (°)", ylabel: "ram velocity (m/s)", xlim: [0, 360], series: [{ name: "v", pts }], hlines: [{ y: 0 }], vlines: [{ x: S.p.th, label: "now" }] }; } },
    { id: "t", title: "Time ratio vs r/c", make: S => ({ xlabel: "r/c", ylabel: "time ratio", series: [{ name: "(360−α)/α", pts: VLab.linspace(0.1, 0.9, 80).map(k => { const a = 2 * Math.acos(k) * 180 / Math.PI; return [k, (360 - a) / a]; }) }], vlines: [{ x: S.p.r / S.p.c, label: "now" }] }) }],
  record: { cols: ["θ (°)", "ram x (mm)", "v (m/s)"], dp: [0, 1, 3], row: S => [S.p.th, S.res.x, S.res.v] },
  checks: [{ label: "Return-stroke crank angle α", unit: "°", answer: S => S.res.al, tol: 1, abs: true }, { label: "Time ratio (cutting : return)", unit: "", answer: S => S.res.tr, tol: .02 }, { label: "Stroke length", unit: "mm", answer: S => S.res.stroke, tol: .02 }],
  viva: [["Why is a quick-return mechanism used in a shaper?", "Only the forward stroke cuts. A fast return saves idle time."],
    ["How can you increase the time ratio?", "Increase r/c, i.e. a longer crank or a shorter centre distance."],
    ["Name another quick-return mechanism.", "The Whitworth mechanism, an inversion of the slider-crank where the crank's ground link is shorter than the crank."],
    ["Is the cutting velocity constant?", "No. It varies over the stroke, peaking at mid-stroke."]]
});
