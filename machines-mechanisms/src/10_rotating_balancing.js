VLab.lab({
  id: "rotating-mass-balancing", no: "10", title: "Static and Dynamic Balancing of Rotating Masses", unit: "Unit 4 · Balancing", std: true,
  blurb: "A shaft carries four unbalanced masses in different planes. Find the two balancing masses and their angles. The bearings stop shaking when you get it right.",
  aim: "To balance a system of rotating masses in different planes, <b>statically and dynamically</b>, by adding masses in two chosen balancing planes, and to verify the result experimentally.",
  theory: `<p>Masses m<sub>i</sub> at radii r<sub>i</sub>, angles θ<sub>i</sub> and axial positions l<sub>i</sub> rotate with the shaft. Balancing planes L (l = 0) and M (l = ℓ) carry balancing masses.</p>
  <div class="eq">Static balance: Σ m r (cos θ, sin θ) = 0 &nbsp;&nbsp; Dynamic balance: also Σ m r l (cos θ, sin θ) = 0</div>
  <p>Take moments about plane L to eliminate its unknown: the couple polygon gives m<sub>M</sub>r<sub>M</sub> and θ<sub>M</sub>. Then the force polygon gives m<sub>L</sub>r<sub>L</sub> and θ<sub>L</sub>. The bearing forces at speed ω are ω² times the residual mr and mrl sums divided appropriately.</p>`,
  procedure: ["Read the mass table (m r and angle and plane position for each block).", "Draw the couple polygon and the force polygon (or compute the vector sums).", "Enter your balancing m r and angle for planes L and M. Run the shaft and watch the bearing vibration.", "Fine-tune until both bearings are quiet. Compare with your calculation."],
  hidden: r => ({ B: [0, 1, 2, 3].map(i => ({ mr: r.int(6, 20) * 10, th: r.int(0, 35) * 10, l: [60, 140, 220, 300][i] })) }),
  params: [{ id: "mrL", label: "Plane L balancing m·r", unit: "g·cm", min: 0, max: 600, step: 5, value: 0 }, { id: "thL", label: "Plane L angle", unit: "°", min: 0, max: 359, step: 1, value: 0 },
    { id: "mrM", label: "Plane M balancing m·r", unit: "g·cm", min: 0, max: 600, step: 5, value: 0 }, { id: "thM", label: "Plane M angle", unit: "°", min: 0, max: 359, step: 1, value: 0 }, { id: "N", label: "Motor speed", unit: "rpm", min: 0, max: 600, step: 10, value: 300 }],
  speeds: [0.3, 1], speed: 0.3, timeLabel: false,
  init(S) { S.ang = 0; S.ell = 360; },
  reset(S) { const el = document.getElementById("mt"); if (el) el.innerHTML = "<div class='tblwrap'><table class='obs'><tr><th>block</th><th>m·r (g·cm)</th><th>angle (°)</th><th>l (mm)</th></tr>" + S.h.B.map((b, i) => `<tr><td>m${i + 1}</td><td>${b.mr}</td><td>${b.th}</td><td>${b.l}</td></tr>`).join("") + "</table></div>"; },
  compute(S) { const B = S.h.B, ell = S.ell, rad = Math.PI / 180; let Fx = 0, Fy = 0, Cx = 0, Cy = 0; B.forEach(b => { Fx += b.mr * Math.cos(b.th * rad); Fy += b.mr * Math.sin(b.th * rad); Cx += b.mr * b.l * Math.cos(b.th * rad); Cy += b.mr * b.l * Math.sin(b.th * rad); });
    const sM = [-Cx / ell, -Cy / ell], sL = [-Fx - sM[0], -Fy - sM[1]], pol = v => [Math.hypot(...v), ((Math.atan2(v[1], v[0]) / rad) + 360) % 360];
    const L = [S.p.mrL * Math.cos(S.p.thL * rad), S.p.mrL * Math.sin(S.p.thL * rad)], M = [S.p.mrM * Math.cos(S.p.thM * rad), S.p.mrM * Math.sin(S.p.thM * rad)];
    const rF = [Fx + L[0] + M[0], Fy + L[1] + M[1]], rC = [Cx + M[0] * ell, Cy + M[1] * ell], w = 2 * Math.PI * S.p.N / 60, k = 1e-5 * w * w; // g·cm → kg·m ×1e-5
    const RB = [rC[0] / 400, rC[1] / 400], RA = [rF[0] - RB[0], rF[1] - RB[1]];
    S.res = { solL: pol(sL), solM: pol(sM), FA: k * Math.hypot(...RA), FB: k * Math.hypot(...RB), stat: Math.hypot(...rF), dyn: Math.hypot(...rC) / ell }; },
  step(S, dt) { S.ang += 2 * Math.PI * S.p.N / 60 * dt * 0.2; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, B = S.h.B, y = h * 0.5, x0 = 50, sc = (w - 100) / 400, X = l => x0 + (l + 20) * sc, sh = (A) => 6 * Math.min(1, A / 5) * Math.sin(S.ang * 8);
    D.link(ctx, x0 - 20, y, w - 30, y, "#475569", 6);
    [[0, S.res.FA], [380, S.res.FB]].forEach(([l, F]) => { const dy = sh(F); D.box(ctx, X(l) - 12 - 20 * sc, y - 18 + dy, 24, 36, F < 0.5 ? "#bbf7d0" : "#fecaca", "#111"); D.text(ctx, F.toFixed(2) + " N", X(l) - 20 * sc, y + 34, { align: "center", size: 11, bold: true, color: F < 0.5 ? "#15803d" : "#b91c1c" }); });
    const blk = (l, mr, th, col, lab) => { const a = th * Math.PI / 180 + S.ang, r = 10 + mr / 12; D.link(ctx, X(l), y, X(l), y - r * Math.cos(a), "#94a3b8", 3); ctx.fillStyle = col; ctx.fillRect(X(l) - 7, y - r * Math.cos(a) - 6, 14, 12); D.text(ctx, lab, X(l), h - 12, { align: "center", size: 10.5 }); };
    B.forEach((b, i) => blk(b.l, b.mr, b.th, "#64748b", "m" + (i + 1))); blk(0, S.p.mrL, S.p.thL, "#ea580c", "L"); blk(S.ell, S.p.mrM, S.p.thM, "#ea580c", "M");
    D.text(ctx, "bearing forces at " + S.p.N + " rpm", 10, 16, { size: 12, bold: true });
  },
  readouts: S => [["Bearing A force", S.res.FA.toFixed(3), "N"], ["Bearing B force", S.res.FB.toFixed(3), "N"], ["Residual static unbalance", S.res.stat.toFixed(1), "g·cm"]],
  extra: `<h3>Mass table</h3><div id="mt"></div><p class="note">Plane L is at l = 0 mm and plane M at l = 360 mm. Bearings at l = −20 and 380 mm. Angles are measured from the reference mark in the direction of rotation.</p>`,
  record: { cols: ["m r<sub>L</sub>", "θ<sub>L</sub>", "m r<sub>M</sub>", "θ<sub>M</sub>", "F<sub>A</sub> (N)", "F<sub>B</sub> (N)"], dp: [0, 0, 0, 0, 3, 3], row: S => [S.p.mrL, S.p.thL, S.p.mrM, S.p.thM, S.res.FA, S.res.FB] },
  checks: [{ label: "Plane M balancing m·r", unit: "g·cm", answer: S => S.res.solM[0], tol: .03 }, { label: "Plane M angle", unit: "°", answer: S => S.res.solM[1], tol: 3, abs: true }, { label: "Plane L balancing m·r", unit: "g·cm", answer: S => S.res.solL[0], tol: .03 }, { label: "Plane L angle", unit: "°", answer: S => S.res.solL[1], tol: 3, abs: true }],
  viva: [["Can a system be statically balanced but dynamically unbalanced?", "Yes. The force polygon closes but the couple polygon doesn't, so the shaft rocks end to end."],
    ["Why are two balancing planes needed for dynamic balance?", "One mass can cancel the resultant force but not also the resultant couple."],
    ["Why take moments about one balancing plane first?", "It eliminates that plane's unknown mass from the couple equation."],
    ["Why does unbalance matter more at high speed?", "Unbalanced forces grow with ω²."]]
});
