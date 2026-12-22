VLab.lab({
  id: "lamis-theorem", no: "2", title: "Lami's Theorem (Gravesande's Apparatus)", unit: "Unit 1 · Statics of particles", std: true,
  blurb: "A weight hangs from a knot pulled up by two strings over pulleys. Measure the angles and verify P/sin α = Q/sin β = W/sin γ.",
  aim: "To verify <b>Lami's theorem</b> for three concurrent forces in equilibrium, using a vertical board with two pulleys.",
  theory: `<p>A knot carries a weight W and is held by strings over two pulleys carrying weights P and Q. In equilibrium, each force is proportional to the sine of the angle between the other two:</p>
  <div class="eq">P / sin α = Q / sin β = W / sin γ</div>
  <p>α is the angle between Q and W, β between P and W, and γ between P and Q. The equilibrium position is set by the weights: cos θ<sub>P</sub> = (W² + P² − Q²)/(2WP), where θ<sub>P</sub> is P's angle from the upward vertical.</p>
  <p><b>Pulley friction:</b> a sticky pulley transmits a string tension a few percent above or below the hanging weight, so the measured angles differ from the frictionless theory. Tap the board gently before reading, and compare your measured γ with the calculated one.</p>`,
  procedure: ["Hang weights P, Q and W. Let the system settle, then displace the knot slightly and let it settle again.", "Mark the three strings on the drawing sheet and measure the angles between them with a protractor.", "Compute P/sin α, Q/sin β and W/sin γ and compare.", "Repeat with three different sets of weights."],
  hidden: r => ({ err: r.range(-0.6, 0.6), sp: r.pick([-1, 1]), sq: r.pick([-1, 1]) }),
  params: [{ id: "P", label: "P (left pulley)", unit: "N", min: 5, max: 40, step: 1, value: 20 }, { id: "Q", label: "Q (right pulley)", unit: "N", min: 5, max: 40, step: 1, value: 25 }, { id: "W", label: "W (hanging)", unit: "N", min: 5, max: 50, step: 1, value: 30 },
    { id: "pl", label: "Pulleys", type: "seg", options: [["g", "Free-running"], ["s", "Sticky"]], value: "g" }],
  compute(S) { const f = S.p.pl === "s" ? 0.06 : 0, P = S.p.P * (1 + f * S.h.sp), Q = S.p.Q * (1 + f * S.h.sq), W = S.p.W, ok = P + Q > W && P + W > Q && Q + W > P; if (!ok) { S.res = { ok }; return; }
    const tP = Math.acos((W * W + P * P - Q * Q) / (2 * W * P)), tQ = Math.acos((W * W + Q * Q - P * P) / (2 * W * Q)), d = 180 / Math.PI, gam = (tP + tQ) * d, al = 180 - tQ * d, be = 180 - tP * d;
    S.res = { ok, tP, tQ, al, be, gam }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res; D.box(ctx, 10, 10, w - 20, h - 20, "#fffbeb", "#a16207"); if (!q.ok) { D.text(ctx, "No equilibrium: the knot is pulled to a pulley (each weight must be less than the sum of the other two).", 24, h / 2, { size: 12.5, bold: true, color: "#b91c1c" }); return; }
    const L = 30, Rx = w - 40, kx0 = w / 2, ty = 34, ky = ty + (kx0 - L) / Math.tan(q.tP) * 0; // place knot so both strings reach pulleys
    // solve knot position: from knot, P-string goes up-left at tP from vertical, Q-string up-right at tQ
    const span = Rx - L, kx = L + span * Math.tan(q.tP) / (Math.tan(q.tP) + Math.tan(q.tQ)), kyy = ty + (kx - L) / Math.tan(q.tP);
    const kyc = Math.min(kyy, h - 70); ctx.strokeStyle = "#111"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(kx, kyc); ctx.lineTo(L, ty); ctx.moveTo(kx, kyc); ctx.lineTo(Rx, ty); ctx.moveTo(kx, kyc); ctx.lineTo(kx, kyc + 40); ctx.moveTo(L - 12, ty); ctx.lineTo(L - 12, ty + 70); ctx.moveTo(Rx + 12, ty); ctx.lineTo(Rx + 12, ty + 70); ctx.stroke(); ctx.lineWidth = 1;
    D.disc(ctx, L, ty, 12, 0, "#e5e7eb"); D.disc(ctx, Rx, ty, 12, 0, "#e5e7eb");
    D.box(ctx, kx - 14, kyc + 40, 28, 24, "#334155"); D.text(ctx, "W", kx, kyc + 52, { align: "center", size: 11, color: "#fff", bold: true }); D.box(ctx, L - 24, ty + 70, 24, 22, "#2563eb"); D.text(ctx, "P", L - 12, ty + 81, { align: "center", size: 11, color: "#fff", bold: true }); D.box(ctx, Rx, ty + 70, 24, 22, "#ea580c"); D.text(ctx, "Q", Rx + 12, ty + 81, { align: "center", size: 11, color: "#fff", bold: true });
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(kx, kyc, 4, 0, 7); ctx.fill();
    if (kyy > h - 70) D.text(ctx, "(drawing compressed vertically)", w - 20, h - 20, { align: "right", size: 10, color: "#6b7280" });
  },
  readouts: S => S.res.ok ? [["Protractor: angle between P and Q (γ)", (S.res.gam + S.h.err).toFixed(1), "°"], ["Angle between Q and W (α)", (S.res.al - S.h.err / 2).toFixed(1), "°"], ["Angle between P and W (β)", (S.res.be - S.h.err / 2).toFixed(1), "°"]] : [["Status", "no equilibrium"]],
  record: { cols: ["P (N)", "Q (N)", "W (N)", "α (°)", "β (°)", "γ (°)", "pulleys"], dp: [0, 0, 0, 1, 1, 1, null], row: S => S.res.ok ? [S.p.P, S.p.Q, S.p.W, VLab.meas(S.res.al, .3, .5), VLab.meas(S.res.be, .3, .5), VLab.meas(S.res.gam, .3, .5), S.p.pl === "s" ? "sticky" : "free"] : null },
  checks: [{ label: "Angle γ between P and Q (theory, frictionless)", unit: "°", answer: S => { const { P, Q, W } = S.p; if (!(P + Q > W && P + W > Q && Q + W > P)) return NaN; return (Math.acos((W * W + P * P - Q * Q) / (2 * W * P)) + Math.acos((W * W + Q * Q - P * P) / (2 * W * Q))) * 180 / Math.PI; }, tol: 1, abs: true }, { label: "Lami ratio W / sin γ", unit: "N", answer: S => S.res.ok ? S.p.W / Math.sin(S.res.gam * Math.PI / 180) : NaN, tol: .02 }],
  viva: [["State Lami's theorem.", "If three concurrent coplanar forces keep a body in equilibrium, each is proportional to the sine of the angle between the other two."],
    ["When does Lami's theorem not apply?", "To more than three forces, or to forces that are not concurrent."],
    ["Why must the weights satisfy a triangle inequality?", "The three forces must form a closed triangle of forces."],
    ["Why displace the knot and let it settle again?", "To overcome pulley friction and make sure it reaches the true equilibrium position."]]
});
