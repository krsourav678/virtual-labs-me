VLab.lab({
  id: "bell-crank-lever", no: "9", title: "Bell Crank Lever: Principle of Moments", unit: "Unit 2 · Rigid-body equilibrium", std: true,
  blurb: "An L-shaped lever with a load on one arm and a spring balance on the other. Verify the principle of moments and find the reaction at the fulcrum.",
  aim: "To verify the <b>principle of moments</b> using a bell crank lever and to determine the <b>reaction at the fulcrum</b>.",
  theory: `<p>The horizontal arm carries a load W at distance a from the fulcrum. The vertical arm is pulled horizontally by a spring balance (reading P) at distance b. With the horizontal arm level:</p>
  <div class="eq">W·a = P·b &nbsp;&nbsp; Fulcrum reaction R = √(W² + P²), at tan⁻¹(W/P) to the horizontal</div>
  <p>The lever's self weight is balanced by a counterweight. Fulcrum friction makes the observed P slightly different when approached from above or below.</p>
  <p><b>Pin friction:</b> friction at the fulcrum pin opposes motion, so the effort needed is higher than the moment balance predicts; a rusty pin multiplies the error several times over.</p>`,
  procedure: ["Hang a load W on the horizontal arm at distance a.", "Adjust the spring balance (horizontal) until the horizontal arm is level. Record P.", "Compute P from the principle of moments and the percentage error.", "Repeat for different loads and positions. Find the fulcrum reaction."],
  hidden: r => ({ f: r.range(0.02, 0.05) }),
  params: [{ id: "W", label: "Load W", unit: "N", min: 5, max: 50, step: 1, value: 20 }, { id: "a", label: "Load arm a", unit: "mm", min: 50, max: 300, step: 10, value: 200 }, { id: "b", label: "Effort arm b", unit: "mm", min: 100, max: 300, step: 10, value: 150 },
    { id: "pv", label: "Fulcrum pin", type: "seg", options: [["o", "Oiled"], ["r", "Rusty"]], value: "o" }],
  compute(S) { const Pth = S.p.W * S.p.a / S.p.b; S.res = { Pth, Pobs: Pth * (1 + S.h.f * (S.p.pv === "r" ? 4 : 1)), R: Math.hypot(S.p.W, Pth), ang: Math.atan2(S.p.W, Pth) * 180 / Math.PI }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, fx = w * 0.4, fy = h * 0.42, sc = Math.min(w * 0.45, h * 0.5) / 300;
    D.link(ctx, fx, fy, fx + S.p.a * sc + 20, fy, "#475569", 8); D.link(ctx, fx, fy, fx, fy + S.p.b * sc + 20, "#475569", 8); D.ground(ctx, fx, fy);
    const lx = fx + S.p.a * sc; ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(lx, fy); ctx.lineTo(lx, fy + 40); ctx.stroke(); D.box(ctx, lx - 14, fy + 40, 28, 14 + S.p.W * 0.6, "#334155"); D.text(ctx, S.p.W + " N", lx, fy + 64 + S.p.W * 0.6, { align: "center", size: 11, bold: true });
    const py = fy + S.p.b * sc; ctx.beginPath(); ctx.moveTo(fx, py); ctx.lineTo(fx - 70, py); ctx.stroke(); D.box(ctx, fx - 140, py - 10, 70, 20, "#fde68a", "#a16207"); D.text(ctx, S.res.Pobs.toFixed(2) + " N", fx - 105, py, { align: "center", size: 11, bold: true }); D.box(ctx, fx - 150, py - 20, 10, 40, "#334155");
    D.text(ctx, "a = " + S.p.a + " mm", fx + S.p.a * sc / 2, fy - 16, { align: "center", size: 11 }); D.text(ctx, "b = " + S.p.b + " mm", fx + 14, fy + S.p.b * sc / 2, { size: 11 }); D.text(ctx, "horizontal arm level ✓", w - 10, 20, { align: "right", size: 12, color: "#15803d", bold: true });
  },
  readouts: S => [["Spring balance P", S.res.Pobs.toFixed(2), "N"], ["Load W", S.p.W, "N"]],
  record: { cols: ["W (N)", "a (mm)", "b (mm)", "P obs (N)", "pin"], dp: [0, 0, 0, 2, null], row: S => [S.p.W, S.p.a, S.p.b, VLab.meas(S.res.Pobs, .05, .1), S.p.pv === "r" ? "rusty" : "oiled"] },
  checks: [{ label: "Theoretical P", unit: "N", answer: S => S.res.Pth, tol: .01 }, { label: "Percentage error of the observed P", unit: "%", answer: S => 100 * S.h.f * (S.p.pv === "r" ? 4 : 1), tol: 0.6, abs: true }, { label: "Reaction at the fulcrum", unit: "N", answer: S => S.res.R, tol: .02 }],
  viva: [["State the principle of moments.", "For a body in equilibrium, the sum of clockwise moments about any point equals the sum of anticlockwise moments."],
    ["Where are bell crank levers used?", "Railway signals, bicycle brakes, governors and pedal linkages: to change the direction of a force."],
    ["Why is the observed effort larger than the theoretical one?", "Friction at the fulcrum pin."],
    ["How is the lever's self weight dealt with?", "It is balanced with a counterweight before the experiment."]]
});
