VLab.lab({
  id: "involute-gears", no: "6", title: "Involute Gear Meshing: Path of Contact, Contact Ratio and Interference", unit: "Unit 2 · Cams and gears",
  blurb: "Two involute spur gears in mesh. Change the module, tooth numbers and pressure angle; see the line of action, contact ratio and when interference starts.",
  aim: "To study the meshing of <b>involute spur gears</b>, and to determine the <b>length of path of contact</b>, <b>contact ratio</b>, and the minimum number of teeth that avoids <b>interference</b>.",
  theory: `<p>Pitch radii r = mz/2, base radii r<sub>b</sub> = r cos φ, addendum = m (standard full-depth), addendum radii R<sub>a</sub> = r + m. Centre distance C = r₁ + r₂.</p>
  <div class="eq">Path of contact = √(R<sub>a1</sub>² − r<sub>b1</sub>²) + √(R<sub>a2</sub>² − r<sub>b2</sub>²) − C sin φ</div>
  <div class="eq">Contact ratio = path of contact / base pitch, &nbsp; base pitch p<sub>b</sub> = πm cos φ</div>
  <p><b>Interference:</b> the gear's addendum circle must not reach beyond the interference point of the pinion (the tangent point of the line of action with the pinion's base circle):</p>
  <div class="eq">R<sub>a2</sub> ≤ √(r<sub>b2</sub>² + (C sin φ)²)</div>
  <div class="eq">Minimum pinion teeth: z<sub>min</sub> = 2 / [√(1 + (1/G)(1/G + 2) sin² φ) − 1] · G ... with G = z₂/z₁</div>`,
  procedure: ["Set m = 4 mm, z₁ = 20, z₂ = 40, φ = 20°. Run the mesh and watch contact move along the line of action.", "Compute the path of contact and contact ratio and check them.", "Reduce z₁ until interference appears. Note the minimum number of teeth. Repeat for φ = 14.5° and 25°."],
  params: [{ id: "m", label: "Module m", unit: "mm", min: 2, max: 10, step: 0.5, value: 4 }, { id: "z1", label: "Pinion teeth z₁", min: 8, max: 40, step: 1, value: 20 }, { id: "z2", label: "Gear teeth z₂", min: 12, max: 80, step: 1, value: 40 },
    { id: "ph", label: "Pressure angle φ", unit: "°", type: "seg", options: [["14.5", "14.5°"], ["20", "20°"], ["25", "25°"]], value: "20" }],
  speeds: [0.3, 1], speed: 0.3, timeLabel: false,
  init(S) { S.ang = 0; },
  step(S, dt) { S.ang += dt * 0.6; },
  compute(S) { const m = S.p.m, z1 = S.p.z1, z2 = S.p.z2, ph = +S.p.ph * Math.PI / 180, r1 = m * z1 / 2, r2 = m * z2 / 2, b1 = r1 * Math.cos(ph), b2 = r2 * Math.cos(ph), A1 = r1 + m, A2 = r2 + m, C = r1 + r2;
    const p1 = Math.sqrt(A1 * A1 - b1 * b1) - r1 * Math.sin(ph), p2 = Math.sqrt(A2 * A2 - b2 * b2) - r2 * Math.sin(ph), path = p1 + p2, pb = Math.PI * m * Math.cos(ph);
    const lim2 = Math.sqrt(b2 * b2 + (C * Math.sin(ph)) ** 2), lim1 = Math.sqrt(b1 * b1 + (C * Math.sin(ph)) ** 2), G = z2 / z1, s2 = Math.sin(ph) ** 2;
    const zmin = 2 / (G * (Math.sqrt(1 + (1 / G) * (1 / G + 2) * s2) - 1)) ;
    S.res = { r1, r2, b1, b2, A1, A2, C, path, p1, p2, pb, cr: path / pb, intf: A2 > lim2 + 1e-9 || A1 > lim1 + 1e-9, zmin, ph }; },
  gear(z, m, ph) { const r = m * z / 2, rb = r * Math.cos(ph), ra = r + m, rf = r - 1.25 * m, inv = a => Math.tan(a) - a, half = Math.PI / (2 * z) + inv(ph), pts = [];
    for (let k = 0; k < z; k++) { const c = 2 * Math.PI * k / z, flank = [];
      for (let i = 0; i <= 12; i++) { const rr = Math.max(rb, rf) + (ra - Math.max(rb, rf)) * i / 12, al = Math.acos(Math.min(1, rb / rr)); flank.push([rr, half - inv(al)]); }
      const gap = Math.PI / z; pts.push([rf, c - gap + 0.0001]); if (rf < rb) pts.push([rf, c - half]); flank.forEach(([rr, a]) => pts.push([rr, c - a])); flank.slice().reverse().forEach(([rr, a]) => pts.push([rr, c + a])); if (rf < rb) pts.push([rf, c + half]); }
    return pts; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, R = S.res, sc = Math.min((w - 20) / (R.A1 + R.A2 + R.C), (h - 20) / (2 * R.A2)) , x1 = 10 + R.A1 * sc + 4, y = h / 2, x2 = x1 + R.C * sc;
    const th1 = S.ang, th2 = -S.ang * S.p.z1 / S.p.z2 + Math.PI + Math.PI / S.p.z2;
    [[x1, this.gear(S.p.z1, S.p.m, R.ph), th1, "#fde68a"], [x2, this.gear(S.p.z2, S.p.m, R.ph), th2, "#bfdbfe"]].forEach(([cx, P, th, col]) => { ctx.fillStyle = col; ctx.strokeStyle = "#334155"; ctx.beginPath(); P.forEach(([r, a], i) => { const X = cx + r * sc * Math.cos(a + th), Y = y - r * sc * Math.sin(a + th); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); ctx.fill(); ctx.stroke(); D.pin(ctx, cx, y, 4); });
    ctx.setLineDash([3, 3]); ctx.strokeStyle = "#94a3b8"; [[x1, R.r1], [x2, R.r2]].forEach(([cx, r]) => { ctx.beginPath(); ctx.arc(cx, y, r * sc, 0, 7); ctx.stroke(); }); ctx.setLineDash([]);
    const px = x1 + R.r1 * sc, dxl = Math.cos(R.ph), dyl = Math.sin(R.ph); ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px - R.p2 * sc * dxl, y + R.p2 * sc * dyl); ctx.lineTo(px + R.p1 * sc * dxl, y - R.p1 * sc * dyl); ctx.stroke(); ctx.lineWidth = 1;
    D.text(ctx, "line of action (path of contact)", 8, h - 10, { size: 11, color: "#dc2626" }); D.text(ctx, "contact ratio " + R.cr.toFixed(3), w - 8, 16, { align: "right", size: 13, bold: true });
    if (R.intf) D.text(ctx, "⚠ INTERFERENCE: addendum beyond interference point", w - 8, h - 10, { align: "right", size: 12, bold: true, color: "#b91c1c" });
  },
  readouts: S => [["Pitch radii r₁ / r₂", S.res.r1.toFixed(1) + " / " + S.res.r2.toFixed(1), "mm"], ["Centre distance", S.res.C.toFixed(1), "mm"], ["Path of approach / recess", S.res.p2.toFixed(2) + " / " + S.res.p1.toFixed(2), "mm"], ["Base pitch", S.res.pb.toFixed(3), "mm"], ["Interference", S.res.intf ? "YES" : "no"]],
  plots: [{ id: "c", title: "Contact ratio vs pinion teeth (current z₂/z₁ ratio fixed)", make(S) { const G = S.p.z2 / S.p.z1, pts = []; for (let z = 8; z <= 40; z++) { const save = [S.p.z1, S.p.z2]; S.p.z1 = z; S.p.z2 = Math.round(G * z); S.cfg.compute(S); pts.push([z, S.res.cr, S.res.intf]); S.p.z1 = save[0]; S.p.z2 = save[1]; } S.cfg.compute(S); return { xlabel: "z₁", ylabel: "contact ratio", series: [{ name: "no interference", type: "scatter", pts: pts.filter(p => !p[2]).map(p => [p[0], p[1]]) }, { name: "interference", type: "scatter", marker: "square", color: "#b91c1c", pts: pts.filter(p => p[2]).map(p => [p[0], p[1]]) }], vlines: [{ x: S.p.z1, label: "now" }] }; } }],
  record: { cols: ["φ (°)", "z₁", "z₂", "interference"], dp: [null, 0, 0, null], row: S => [S.p.ph, S.p.z1, S.p.z2, S.res.intf ? "yes" : "no"] },
  checks: [{ label: "Length of path of contact", unit: "mm", answer: S => S.res.path, tol: .01 }, { label: "Contact ratio", unit: "", answer: S => S.res.cr, tol: .01 }, { label: "Minimum pinion teeth to avoid interference (for this G and φ)", unit: "", answer: S => Math.ceil(S.res.zmin - 1e-9), tol: 0.5, abs: true }],
  checkNote: "Round the minimum tooth number up to the next whole tooth.",
  viva: [["Why is the involute profile used almost universally?", "The velocity ratio stays constant even if the centre distance changes slightly, and the tooth is easy to generate with a straight-sided rack cutter."],
    ["Why should the contact ratio exceed about 1.2?", "So the next pair of teeth engages before the current pair separates, giving smooth, continuous transmission."],
    ["How can interference be avoided?", "More pinion teeth, a larger pressure angle, stub teeth, or profile shift (undercut-free correction)."],
    ["What is the base pitch?", "The distance between corresponding points on adjacent teeth, measured along the line of action."]]
});
