VLab.lab({
  id: "valve-timing-diagram", no: "14", title: "Valve Timing Diagram of a Four-Stroke Engine", unit: "Unit 4 · Power cycles and IC engines", std: true,
  blurb: "Turn the flywheel by hand on a cut-section engine, note when each valve starts and stops moving, and draw the valve timing diagram.",
  aim: "To find the opening and closing points of the inlet and exhaust valves of a four-stroke engine by rotating the crankshaft, and to draw its <b>valve timing diagram</b>.",
  theory: `<p>On a cut-section engine, the flywheel is marked in degrees from TDC. Turn it slowly in the running direction. Note the crank angle at which each valve just starts to open (the tappet feeler gauge becomes tight) and just closes. The cycle spans 720° of crank rotation.</p>
  <div class="eq">IVO before TDC · IVC after BDC · EVO before BDC · EVC after TDC</div>
  <div class="eq">Valve overlap = IVO (bTDC) + EVC (aTDC) &nbsp;&nbsp; Inlet open period = IVO + 180 + IVC</div>
  <p class="note">Opening early and closing late uses the inertia of the moving gases: the inlet keeps filling after BDC, and the exhaust blows down before BDC. Overlap helps scavenge the cylinder.</p>`,
  procedure: ["Rotate the crank slowly (or press Start). Watch the two valve-lift indicators.", "Each time a valve starts or stops moving, press <b>Record event</b> and note which event it was.", "Convert each recorded angle into degrees before/after TDC or BDC.", "Draw the timing diagram on the polar plot. Compute the overlap and the open periods."],
  hidden: r => ({ ivo: r.int(5, 18), ivc: r.int(28, 45), evo: r.int(35, 50), evc: r.int(5, 20) }),
  params: [{ id: "th", label: "Crank angle (0 = TDC, start of suction)", unit: "°", min: 0, max: 720, step: 1, value: 0 }],
  speeds: [10, 40, 120], speed: 40, timeLabel: false,
  init(S) { S.ang = 0; },
  events(S) { const h = S.h; return { IVO: 720 - h.ivo, IVC: 180 + h.ivc, EVO: 540 - h.evo, EVC: h.evc }; },
  lift(S, a) { const e = this.events(S), a720 = ((a % 720) + 720) % 720; const inl = (x) => { const s = e.IVO - 720, en = e.IVC; let y = x > 360 ? x - 720 : x; if (y < s || y > en) return 0; return Math.sin(Math.PI * (y - s) / (en - s)); }; const exh = (x) => { const s = e.EVO, en = e.EVC + 720; let y = x < 360 ? x + 720 : x; if (y < s || y > en) return 0; return Math.sin(Math.PI * (y - s) / (en - s)); }; return { i: inl(a720), e: exh(a720) }; },
  step(S, dt) { S.set("th", Math.round((S.p.th + dt * 12) % 720)); },
  compute(S) { S.res = this.lift(S, S.p.th); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, a = S.p.th * Math.PI / 180, cx = w * 0.25, cy = h * 0.66, cr = 26, rod = 80, px = cx + 0, py = cy - cr * Math.cos(a) - Math.sqrt(rod * rod - (cr * Math.sin(a)) ** 2);
    D.box(ctx, cx - 40, 30, 80, cy - 70 + 0, "#f1f5f9", "#475569", 2); D.box(ctx, cx - 36, py - 22, 72, 22, "#64748b", "#111");
    ctx.strokeStyle = "#111"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(cx + cr * Math.sin(a), cy - cr * Math.cos(a)); ctx.stroke(); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, cr + 22, 0, 7); ctx.stroke();
    for (let d = 0; d < 360; d += 30) { const t = d * Math.PI / 180; ctx.beginPath(); ctx.moveTo(cx + (cr + 22) * Math.sin(t), cy - (cr + 22) * Math.cos(t)); ctx.lineTo(cx + (cr + 28) * Math.sin(t), cy - (cr + 28) * Math.cos(t)); ctx.stroke(); }
    [[cx - 20, S.res.i, "inlet"], [cx + 20, S.res.e, "exhaust"]].forEach(([x, l, n]) => { const y = 30 + l * 14; ctx.strokeStyle = "#111"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, y); ctx.stroke(); ctx.lineWidth = 1; ctx.fillStyle = "#111"; ctx.fillRect(x - 9, y, 18, 4); });
    const stroke = ["suction", "compression", "power", "exhaust"][Math.floor((S.p.th % 720) / 180)];
    const x = w * 0.52; D.text(ctx, "Crank angle " + S.p.th + "°", x, 30, { size: 16, bold: true }); D.text(ctx, "stroke: " + stroke, x, 56, { size: 13 });
    [["Inlet valve lift", S.res.i], ["Exhaust valve lift", S.res.e]].forEach(([l, v], i) => { D.text(ctx, l, x, 90 + i * 40, { size: 12, color: "#6b7280" }); D.box(ctx, x, 100 + i * 40, 160, 12, "#e5e7eb"); D.box(ctx, x, 100 + i * 40, 160 * v, 12, v > 0 ? "#ea580c" : "#e5e7eb"); D.text(ctx, v > 0.001 ? "OPEN" : "closed", x + 170, 106 + i * 40, { size: 11, bold: true, color: v > 0.001 ? "#c2410c" : "#6b7280" }); });
  },
  readouts: S => [["Crank angle", S.p.th, "°"], ["Inlet valve", S.res.i > 0.001 ? "open" : "closed"], ["Exhaust valve", S.res.e > 0.001 ? "open" : "closed"]],
  plots: [{ id: "l", title: "Valve lift vs crank angle", make(S) { const as = VLab.linspace(0, 720, 361); return { xlabel: "crank angle (°)", ylabel: "lift (relative)", xlim: [0, 720], series: [{ name: "inlet", pts: as.map(a => [a, S.cfg.lift(S, a).i]) }, { name: "exhaust", pts: as.map(a => [a, S.cfg.lift(S, a).e]) }], vlines: [180, 360, 540].map(x => ({ x })).concat([{ x: S.p.th, label: "now", color: "#c2410c" }]) }; } }],
  record: { cols: ["crank angle (°)", "inlet", "exhaust"], dp: [0, null, null], button: "Record event", row: S => [S.p.th, S.res.i > 0.001 ? "open" : "closed", S.res.e > 0.001 ? "open" : "closed"] },
  checks: [{ label: "IVO (degrees before TDC)", unit: "°", answer: S => S.h.ivo, tol: 2, abs: true }, { label: "EVO (degrees before BDC)", unit: "°", answer: S => S.h.evo, tol: 2, abs: true }, { label: "Valve overlap", unit: "°", answer: S => S.h.ivo + S.h.evc, tol: 3, abs: true }, { label: "Inlet valve open period", unit: "°", answer: S => S.h.ivo + 180 + S.h.ivc, tol: 3, abs: true }],
  viva: [["Why does the inlet valve close after BDC?", "The incoming charge's inertia keeps filling the cylinder even as the piston starts to rise, improving volumetric efficiency."],
    ["What is valve overlap and why is it used?", "Both valves are open near TDC. The outgoing exhaust helps draw in fresh charge (scavenging)."],
    ["Why does the exhaust valve open before BDC?", "Early release (blowdown) lets the pressure fall before the exhaust stroke, reducing pumping work."],
    ["How does a high-speed engine's timing differ?", "It needs earlier opening and later closing (more overlap), because gas inertia matters more at high speed."]]
});
