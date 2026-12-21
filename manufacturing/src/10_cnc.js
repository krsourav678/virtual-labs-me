VLab.lab({
  id: "cnc-part-programming", no: "10", title: "CNC Part Programming: G-Code Simulator (Milling)", unit: "Unit 5 · CNC and automation",
  blurb: "Write a milling program in G-code and watch the tool path: rapid moves, straight cuts, clockwise and anticlockwise arcs, absolute and incremental modes. Find the cutting length and machining time.",
  aim: "To write and verify <b>CNC part programs</b> using <b>G and M codes</b> for a vertical milling machine, and to estimate the <b>machining time</b> from the tool path.",
  theory: `<p>Codes supported: <b>G00</b> rapid, <b>G01</b> linear feed, <b>G02</b>/<b>G03</b> clockwise / anticlockwise arc with centre offsets I, J (from the start point), <b>G90</b> absolute, <b>G91</b> incremental, <b>G21</b> mm, <b>F</b> feed (mm/min), <b>S</b> spindle speed, <b>M03</b> spindle on, <b>M05</b> off, <b>M30</b> end. One block per line; N numbers and comments in parentheses are ignored.</p>
  <div class="eq">Cutting time = Σ (length of G01/G02/G03 moves)/F &nbsp;&nbsp; Rapid time = Σ G00 length / rapid rate (5000 mm/min)</div>`,
  procedure: ["Edit the program in the box below the screen. Press ‘Run program’.", "Check the tool path: red dashed = rapid, blue = feed.", "Find the total cutting length and machining time.", "Write your own program for the profile given by your teacher."],
  params: [{ id: "show", label: "Show tool position at end", type: "check", value: true }],
  extra: `<h3>Program</h3><textarea id="gcode" rows="14" style="width:100%;font-family:monospace;font-size:13px">N10 G21 G90 (mm, absolute)
N20 G00 X0 Y0
N30 M03 S1200
N40 G01 X60 Y0 F200
N50 G01 X60 Y20
N60 G03 X40 Y40 I-20 J0
N70 G01 X0 Y40
N80 G03 X-10 Y30 I0 J-10
N90 G01 X-10 Y10
N100 G01 X0 Y0
N110 G00 X0 Y60
N120 M05
N130 M30</textarea><button id="grun" class="btn">Run program</button> <span id="gerr" style="color:#b91c1c;font-weight:600"></span>`,
  init(S) { S.prog = null; },
  reset(S) { const ta = document.getElementById("gcode"), b = document.getElementById("grun"); if (b && !b.dataset.bound) { b.dataset.bound = 1; b.addEventListener("click", () => { S.prog = ta.value; S.update(); }); } if (ta && S.prog === null) S.prog = ta.value; },
  parse(src) { const segs = []; let x = 0, y = 0, abs = true, mode = 0, F = 0, err = ""; (src || "").split(/\n/).forEach((line, li) => { const l = line.replace(/\(.*?\)/g, "").toUpperCase().trim(); if (!l) return; const W = {}; (l.match(/[A-Z][-+]?\d*\.?\d+/g) || []).forEach(t => { const k = t[0], v = parseFloat(t.slice(1)); if (k === "G") { if ([0, 1, 2, 3].includes(v)) mode = v; if (v === 90) abs = true; if (v === 91) abs = false; } else W[k] = v; }); if (W.F) F = W.F;
      if ("X" in W || "Y" in W) { const nx = "X" in W ? (abs ? W.X : x + W.X) : x, ny = "Y" in W ? (abs ? W.Y : y + W.Y) : y; if (mode >= 1 && !F) err = err || "line " + (li + 1) + ": feed F not set"; if (mode === 2 || mode === 3) { const cx = x + (W.I || 0), cy = y + (W.J || 0), r1 = Math.hypot(x - cx, y - cy), r2 = Math.hypot(nx - cx, ny - cy); if (Math.abs(r1 - r2) > 0.01) err = err || "line " + (li + 1) + ": arc end point not on the circle (r " + r1.toFixed(3) + " vs " + r2.toFixed(3) + ")"; let a1 = Math.atan2(y - cy, x - cx), a2 = Math.atan2(ny - cy, nx - cx), da = a2 - a1; if (mode === 2) { while (da >= 0) da -= 2 * Math.PI; } else { while (da <= 0) da += 2 * Math.PI; } segs.push({ type: mode, x0: x, y0: y, x1: nx, y1: ny, cx, cy, r: r1, a1, da, L: Math.abs(da) * r1, F }); }
        else segs.push({ type: mode, x0: x, y0: y, x1: nx, y1: ny, L: Math.hypot(nx - x, ny - y), F }); x = nx; y = ny; } }); return { segs, err, x, y }; },
  compute(S) { const p = this.parse(S.prog), cut = p.segs.filter(s => s.type > 0), Lc = cut.reduce((a, s) => a + s.L, 0), Lr = p.segs.filter(s => s.type === 0).reduce((a, s) => a + s.L, 0), tc = cut.reduce((a, s) => a + (s.F ? s.L / s.F : 0), 0); S.res = { ...p, Lc, Lr, tc, tr: Lr / 5000 }; const e = document.getElementById("gerr"); if (e) e.textContent = p.err; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, pts = []; q.segs.forEach(s => { pts.push([s.x0, s.y0], [s.x1, s.y1]); if (s.type >= 2) for (let k = 0; k <= 8; k++) { const a = s.a1 + s.da * k / 8; pts.push([s.cx + s.r * Math.cos(a), s.cy + s.r * Math.sin(a)]); } }); if (!pts.length) { D.text(ctx, "Press ‘Run program’", 20, 30, { size: 14 }); return; }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs) - 10, x1 = Math.max(...xs) + 10, y0 = Math.min(...ys) - 10, y1 = Math.max(...ys) + 10, sc = Math.min((w - 40) / (x1 - x0), (h - 40) / (y1 - y0)), X = x => 20 + (x - x0) * sc, Y = y => h - 20 - (y - y0) * sc;
    ctx.strokeStyle = "#e5e7eb"; for (let gx = Math.ceil(x0 / 10) * 10; gx <= x1; gx += 10) { ctx.beginPath(); ctx.moveTo(X(gx), Y(y0)); ctx.lineTo(X(gx), Y(y1)); ctx.stroke(); } for (let gy = Math.ceil(y0 / 10) * 10; gy <= y1; gy += 10) { ctx.beginPath(); ctx.moveTo(X(x0), Y(gy)); ctx.lineTo(X(x1), Y(gy)); ctx.stroke(); }
    ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(X(0), Y(y0)); ctx.lineTo(X(0), Y(y1)); ctx.moveTo(X(x0), Y(0)); ctx.lineTo(X(x1), Y(0)); ctx.stroke(); D.text(ctx, "X", X(x1) - 10, Y(0) - 8, { size: 11 }); D.text(ctx, "Y", X(0) + 6, Y(y1) + 10, { size: 11 });
    q.segs.forEach(s => { ctx.strokeStyle = s.type === 0 ? "#dc2626" : "#2563eb"; ctx.lineWidth = s.type === 0 ? 1.2 : 2.5; ctx.setLineDash(s.type === 0 ? [5, 4] : []); ctx.beginPath(); if (s.type >= 2) { for (let k = 0; k <= 40; k++) { const a = s.a1 + s.da * k / 40; const px = X(s.cx + s.r * Math.cos(a)), py = Y(s.cy + s.r * Math.sin(a)); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } } else { ctx.moveTo(X(s.x0), Y(s.y0)); ctx.lineTo(X(s.x1), Y(s.y1)); } ctx.stroke(); }); ctx.setLineDash([]); ctx.lineWidth = 1;
    if (S.p.show) { ctx.fillStyle = "#16a34a"; ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), 6, 0, 7); ctx.fill(); } },
  canvasH: 320,
  readouts: S => [["Cutting length", S.res.Lc.toFixed(2), "mm"], ["Rapid traverse length", S.res.Lr.toFixed(2), "mm"], ["Cutting time", S.res.tc.toFixed(3), "min"], ["Program errors", S.res.err || "none"]],
  record: { cols: ["cutting length (mm)", "cutting time (min)"], dp: [2, 3], row: S => [S.res.Lc, S.res.tc] },
  checks: [{ label: "Total cutting length of the current program", unit: "mm", answer: S => S.res.Lc, tol: .005 }, { label: "Total machining time (cutting + rapid)", unit: "min", answer: S => S.res.tc + S.res.tr, tol: .01 }],
  viva: [["Difference between G90 and G91?", "G90: coordinates are absolute from the work zero. G91: each coordinate is an increment from the current point."],
    ["How does the controller know an arc's centre?", "From I and J, the X and Y offsets of the centre from the arc's start point (or from R)."],
    ["What is cutter radius compensation?", "G41/G42 offset the tool path left or right of the programmed contour by the cutter radius, so you program the part profile directly."],
    ["Why use G00 only away from the work?", "Rapid moves are at maximum speed with no cutting control; they would crash the tool into the work."]]
});
