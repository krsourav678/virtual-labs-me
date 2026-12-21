VLab.lab({
  id: "centripetal-force", no: "16", title: "Centripetal Force Apparatus and Banking of Roads", unit: "Unit 5 · Kinematics and kinetics of particles", std: true,
  blurb: "A bob on a spring spins on a rotating arm. Find the speed at which it reaches the radius marker, then apply the same idea to a car on a banked curve.",
  aim: "To verify the relation <b>F = mω²r</b> for uniform circular motion, and to determine the <b>maximum safe speed</b> of a vehicle on a banked road.",
  theory: `<p><b>Part A:</b> a bob of mass m is held by a spring (stiffness k, unstretched radius r₀). When it reaches the indicator at radius r, the spring force equals the centripetal force:</p>
  <div class="eq">k(r − r₀) = mω²r, &nbsp; ω = 2πN/60</div>
  <p><b>Part B:</b> a car on a curve of radius R banked at θ, with friction μ:</p>
  <div class="eq">v<sub>max</sub> = √[gR (sin θ + μ cos θ)/(cos θ − μ sin θ)] &nbsp;&nbsp; v<sub>min</sub> = √[gR (sin θ − μ cos θ)/(cos θ + μ sin θ)] &nbsp;&nbsp; ideal (no friction needed): v = √(gR tan θ)</div>`,
  procedure: ["Part A: set the indicator radius r and the bob mass. Increase the speed until the bob just touches the indicator. Record N.", "Hang known weights from the bob (apparatus stopped) to check the spring force at that radius.", "Compare mω²r with the spring force for several radii and masses.", "Part B: set R, θ and μ, and find the speed band within which the car neither slides up nor down."],
  hidden: r => ({ k: r.range(140, 180), r0: r.range(0.08, 0.1) }),
  params: [{ id: "part", label: "Part", type: "seg", options: [["A", "A: Centripetal apparatus"], ["B", "B: Banked road"]], value: "A" },
    { id: "m", label: "A: Bob mass", unit: "g", min: 100, max: 500, step: 50, value: 200 }, { id: "r", label: "A: Indicator radius r", unit: "mm", min: 120, max: 200, step: 5, value: 150 }, { id: "N", label: "A: Speed", unit: "rpm", min: 0, max: 400, step: 1, value: 150 },
    { id: "R", label: "B: Curve radius", unit: "m", min: 20, max: 300, step: 10, value: 100 }, { id: "bk", label: "B: Banking angle", unit: "°", min: 0, max: 30, step: 0.5, value: 10 }, { id: "mu", label: "B: Tyre friction μ", min: 0, max: 0.9, step: 0.05, value: 0.4 }, { id: "v", label: "B: Car speed", unit: "km/h", min: 10, max: 200, step: 1, value: 80 }],
  compute(S) { const m = S.p.m / 1000, w = 2 * Math.PI * S.p.N / 60, k = S.h.k, r0 = S.h.r0, den = k - m * w * w, r = den > 0 ? k * r0 / den : Infinity, rr = S.p.r / 1000, Nreach = Math.sqrt(k * (rr - r0) / (m * rr)) * 60 / (2 * Math.PI);
    const th = S.p.bk * Math.PI / 180, mu = S.p.mu, g = 9.81, R = S.p.R, vmax2 = g * R * (Math.sin(th) + mu * Math.cos(th)) / (Math.cos(th) - mu * Math.sin(th)), vmin2 = g * R * (Math.sin(th) - mu * Math.cos(th)) / (Math.cos(th) + mu * Math.sin(th)), vmax = vmax2 > 0 && Math.cos(th) - mu * Math.sin(th) > 0 ? Math.sqrt(vmax2) * 3.6 : Infinity, vmin = vmin2 > 0 ? Math.sqrt(vmin2) * 3.6 : 0;
    S.res = { r, touch: r >= rr, Nreach, F: k * (rr - r0), vmax, vmin, vid: Math.sqrt(g * R * Math.tan(th)) * 3.6, state: S.p.v > vmax ? "slides outward (up the bank)" : S.p.v < vmin ? "slides inward (down the bank)" : "holds the curve" }; },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res;
    if (S.p.part === "A") { const cx = w * 0.32, cy = h / 2, sc = Math.min(w * 0.28, h * 0.42) / 0.22, a = S.t * S.p.N / 60 * 2 * Math.PI * 0.05, rr = Math.min(q.r, 0.22), bx = cx + rr * sc * Math.cos(a), by = cy + rr * sc * Math.sin(a) * 0.4;
      ctx.strokeStyle = "#cbd5e1"; ctx.beginPath(); ctx.ellipse(cx, cy, S.p.r / 1000 * sc, S.p.r / 1000 * sc * 0.4, 0, 0, 7); ctx.stroke(); D.link(ctx, cx - 0.22 * sc * Math.cos(a), cy - 0.22 * sc * Math.sin(a) * 0.4, cx + 0.22 * sc * Math.cos(a), cy + 0.22 * sc * Math.sin(a) * 0.4, "#94a3b8", 4);
      D.spring(ctx, cx, cy, bx, by, 8, 5); ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(bx, by, 9, 0, 7); ctx.fill(); D.pin(ctx, cx, cy, 5); const ix = cx + S.p.r / 1000 * sc * Math.cos(a), iy = cy + S.p.r / 1000 * sc * Math.sin(a) * 0.4; ctx.fillStyle = "#16a34a"; ctx.fillRect(ix - 3, iy - 10, 6, 20);
      D.text(ctx, q.touch ? "Bob touches the indicator ✓" : "Bob inside the indicator", w - 10, 20, { align: "right", size: 13, bold: true, color: q.touch ? "#15803d" : "#6b7280" }); D.text(ctx, S.p.N + " rpm", w - 10, 42, { align: "right", size: 13 }); }
    else { const cx = w * 0.4, cy = h * 0.6, th = S.p.bk * Math.PI / 180, L = w * 0.6; ctx.fillStyle = "#57534e"; ctx.beginPath(); ctx.moveTo(cx - L / 2 * Math.cos(th), cy + L / 2 * Math.sin(th)); ctx.lineTo(cx + L / 2 * Math.cos(th), cy - L / 2 * Math.sin(th)); ctx.lineTo(cx + L / 2 * Math.cos(th), cy + L / 2 * Math.sin(th) + 30); ctx.lineTo(cx - L / 2 * Math.cos(th), cy + L / 2 * Math.sin(th) + 30); ctx.closePath(); ctx.fill();
      const off = S.p.v > q.vmax ? 1 : S.p.v < q.vmin ? -1 : 0, sh = off * ((S.t * 40) % 80); ctx.save(); ctx.translate(cx + sh * Math.cos(th), cy - sh * Math.sin(th)); ctx.rotate(-th); D.box(ctx, -30, -30, 60, 26, "#2563eb", "#111"); ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(-18, -4, 6, 0, 7); ctx.arc(18, -4, 6, 0, 7); ctx.fill(); ctx.restore();
      D.text(ctx, "← centre of curve", cx - L / 2, 20, { size: 11 }); D.text(ctx, "Car " + q.state, w - 10, 20, { align: "right", size: 13, bold: true, color: off ? "#b91c1c" : "#15803d" }); D.text(ctx, "safe band " + q.vmin.toFixed(0) + "–" + (isFinite(q.vmax) ? q.vmax.toFixed(0) : "∞") + " km/h", w - 10, 42, { align: "right", size: 12 }); }
  },
  readouts: S => S.p.part === "A" ? [["Speed", S.p.N, "rpm"], ["Bob radius", isFinite(S.res.r) ? (S.res.r * 1000).toFixed(1) : "∞", "mm"], ["Touches indicator?", S.res.touch ? "yes" : "no"]] : [["Car speed", S.p.v, "km/h"], ["Behaviour", S.res.state]],
  record: { cols: ["part", "m (g)", "r (mm)", "N (rpm)", "touch?"], dp: [null, 0, 0, 0, null], row: S => S.p.part === "A" ? ["A", S.p.m, S.p.r, S.p.N, S.res.touch ? "yes" : "no"] : null },
  checks: [{ label: "A: speed at which the bob just reaches the indicator", unit: "rpm", answer: S => S.res.Nreach, tol: .02 }, { label: "A: spring stiffness k", unit: "N/m", answer: S => S.h.k, tol: .06 }, { label: "B: maximum safe speed on the banked curve", unit: "km/h", answer: S => S.res.vmax, tol: .02 }, { label: "B: ideal speed (no friction needed)", unit: "km/h", answer: S => S.res.vid, tol: .02 }],
  checkNote: "Part A: the static spring test gives k; repeat at two radii to eliminate r₀.",
  viva: [["What provides the centripetal force in each part?", "A: the spring; B: the horizontal components of the road's normal reaction and friction."],
    ["Why are roads banked?", "So part of the normal reaction supplies the centripetal force, reducing reliance on tyre friction."],
    ["What happens above v<sub>max</sub> on a banked curve?", "The car slides outward (up the bank) and leaves the curve."],
    ["Is centrifugal force a real force?", "It is a pseudo-force that appears only in the rotating frame; in an inertial frame only the centripetal (inward) force acts."]]
});
