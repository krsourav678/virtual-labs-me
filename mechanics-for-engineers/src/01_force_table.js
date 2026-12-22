VLab.lab({
  id: "force-table", no: "1", title: "Force Table: Parallelogram and Polygon Laws of Forces", unit: "Unit 1 · Statics of particles", std: true,
  blurb: "Strings over pulleys pull a ring in different directions. Find the force that brings the ring to the centre and check it against the parallelogram law.",
  aim: "To verify the <b>parallelogram law</b> and the <b>polygon law</b> of forces using a force table, by finding the equilibrant of two or three concurrent forces.",
  theory: `<p>Forces F<sub>i</sub> act at angles θ<sub>i</sub> (from the 0° mark, anticlockwise) on a small ring. Their resultant is</p>
  <div class="eq">R<sub>x</sub> = Σ F<sub>i</sub> cos θ<sub>i</sub>, &nbsp; R<sub>y</sub> = Σ F<sub>i</sub> sin θ<sub>i</sub>, &nbsp; R = √(R<sub>x</sub>² + R<sub>y</sub>²), &nbsp; α = tan⁻¹(R<sub>y</sub>/R<sub>x</sub>)</div>
  <p>For two forces this is the parallelogram law: R² = F₁² + F₂² + 2F₁F₂ cos(θ₂ − θ₁). The <b>equilibrant</b> E has the same magnitude as R and acts opposite to it (α + 180°). When the equilibrant is applied, the ring sits centred on the pin.</p>
  <p class="note">Pulley friction means the ring stays centred over a small band of E (about ±0.5% of the load). Tap the table to find the middle of that band.</p>
  <p><b>Pulley friction:</b> with sticky pulleys the ring stays centred over a much wider range of equilibrant mass and angle (a "dead band"), so a wrong answer can look right. Find the range over which it stays centred and take the middle; with free-running pulleys the range is narrow.</p>`,
  procedure: ["Hang the given masses on strings 1 and 2 (and 3 if used) at the chosen angles.", "Adjust the mass and angle of the equilibrant string until the ring is centred on the pin.", "Record the equilibrant. Compute the resultant analytically and graphically (triangle or polygon of forces).", "Repeat with three forces."],
  params: [{ id: "F1", label: "Force 1 (hanger + masses)", unit: "g", min: 50, max: 500, step: 10, value: 200 }, { id: "a1", label: "Angle 1", unit: "°", min: 0, max: 359, step: 1, value: 20 },
    { id: "F2", label: "Force 2", unit: "g", min: 50, max: 500, step: 10, value: 150 }, { id: "a2", label: "Angle 2", unit: "°", min: 0, max: 359, step: 1, value: 110 },
    { id: "use3", label: "Use a third force", type: "check", value: false }, { id: "F3", label: "Force 3", unit: "g", min: 50, max: 500, step: 10, value: 120 }, { id: "a3", label: "Angle 3", unit: "°", min: 0, max: 359, step: 1, value: 200 },
    { id: "FE", label: "Equilibrant mass", unit: "g", min: 0, max: 800, step: 1, value: 250 }, { id: "aE", label: "Equilibrant angle", unit: "°", min: 0, max: 359, step: 1, value: 240 },
    { id: "pl", label: "Pulleys", type: "seg", options: [["g", "Free-running (ball bearing)"], ["s", "Sticky (dry bush)"]], value: "g" }],
  forces(S) { const f = [[S.p.F1, S.p.a1], [S.p.F2, S.p.a2]]; if (S.p.use3) f.push([S.p.F3, S.p.a3]); return f; },
  compute(S) { const f = this.forces(S), r = Math.PI / 180; let Rx = 0, Ry = 0; f.forEach(([F, a]) => { Rx += F * Math.cos(a * r); Ry += F * Math.sin(a * r); }); const R = Math.hypot(Rx, Ry), al = ((Math.atan2(Ry, Rx) / r) + 360) % 360;
    const nx = Rx + S.p.FE * Math.cos(S.p.aE * r), ny = Ry + S.p.FE * Math.sin(S.p.aE * r), net = Math.hypot(nx, ny), tot = f.reduce((s, q) => s + q[0], 0) + S.p.FE, fric = (S.p.pl === "s" ? 0.03 : 0.005) * tot, off = net <= fric ? 0 : Math.min(1, (net - fric) / 40);
    S.res = { R, al, eq: (al + 180) % 360, net, off, dir: Math.atan2(ny, nx), ok: net <= fric }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.38, cy = h / 2, Rt = Math.min(w * 0.33, h * 0.44), r = Math.PI / 180, q = S.res;
    ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#334155"; ctx.beginPath(); ctx.arc(cx, cy, Rt, 0, 7); ctx.fill(); ctx.stroke();
    for (let d = 0; d < 360; d += 10) { const L = d % 30 ? 5 : 10; ctx.beginPath(); ctx.moveTo(cx + Rt * Math.cos(d * r), cy - Rt * Math.sin(d * r)); ctx.lineTo(cx + (Rt - L) * Math.cos(d * r), cy - (Rt - L) * Math.sin(d * r)); ctx.stroke(); if (d % 30 === 0) D.text(ctx, d + "°", cx + (Rt - 20) * Math.cos(d * r), cy - (Rt - 20) * Math.sin(d * r), { align: "center", size: 9.5, color: "#6b7280" }); }
    const rx = cx + q.off * 12 * Math.cos(q.dir), ry = cy - q.off * 12 * Math.sin(q.dir);
    const strings = this.forces(S).map((f, i) => [f[0], f[1], "#2563eb", "F" + (i + 1)]).concat([[S.p.FE, S.p.aE, "#dc2626", "E"]]);
    strings.forEach(([F, a, c, l]) => { if (F <= 0) return; const px = cx + Rt * Math.cos(a * r), py = cy - Rt * Math.sin(a * r); ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(px, py); ctx.stroke(); ctx.lineWidth = 1; D.pin(ctx, px, py, 6); D.text(ctx, l + " " + F + " g", cx + (Rt + 22) * Math.cos(a * r), cy - (Rt + 22) * Math.sin(a * r), { align: "center", size: 11, bold: true, color: c }); });
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill(); ctx.strokeStyle = q.ok ? "#15803d" : "#b91c1c"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(rx, ry, 10, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
    D.text(ctx, q.ok ? "Ring centred: equilibrium ✓" : "Ring pulled off centre", w - 10, 20, { align: "right", size: 13, bold: true, color: q.ok ? "#15803d" : "#b91c1c" });
  },
  readouts: S => [["Ring status", S.res.ok ? "centred" : "off centre"], ["Equilibrant", S.p.FE + " g at " + S.p.aE + "°"]],
  record: { cols: ["forces", "E (g)", "θ<sub>E</sub> (°)", "centred?", "pulleys"], dp: [null, 0, 0, null, null], row: S => [S.cfg.forces(S).map(f => f[0] + "@" + f[1]).join(", "), S.p.FE, S.p.aE, S.res.ok ? "yes" : "no", S.p.pl === "s" ? "sticky" : "free"] },
  checks: [{ label: "Magnitude of the resultant of the applied forces", unit: "g", answer: S => S.res.R, tol: .01 }, { label: "Direction of the resultant", unit: "°", answer: S => S.res.al, tol: 1, abs: true }, { label: "Direction of the equilibrant", unit: "°", answer: S => S.res.eq, tol: 1, abs: true }],
  viva: [["What is the difference between a resultant and an equilibrant?", "Equal magnitude, opposite direction: the equilibrant cancels the resultant."],
    ["Why are masses used instead of forces in grams?", "The string tension equals the hanging weight mg; working in grams-force keeps numbers simple, since g cancels."],
    ["Why must the ring be centred when readings are taken?", "Only then do all strings pass through the same point, making the forces truly concurrent at the measured angles."],
    ["What causes small errors?", "Pulley friction, string mass and angle-reading errors."]]
});
