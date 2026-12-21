VLab.lab({
  id: "ladder-friction", no: "7", title: "Ladder Friction: Limiting Equilibrium", unit: "Unit 3 · Friction",
  blurb: "A ladder leans on a wall. Lower its angle or let a person climb until it slips. Find the limiting angle and how far up the person can safely go.",
  aim: "To analyse the <b>limiting equilibrium of a ladder</b> resting against a wall, with friction at the floor and wall, and to find the limiting angle and the safe climbing height.",
  theory: `<p>Ladder of length L and weight W at angle θ to the floor, with a person of weight P at distance x up the ladder. Floor friction μ₁, wall friction μ₂. In limiting equilibrium both contacts slip together:</p>
  <div class="eq">F₁ = μ₁N₁, &nbsp; F₂ = μ₂N₂, &nbsp; N₁ + F₂ = W + P, &nbsp; F₁ = N₂</div>
  <div class="eq">Moments about the foot: N₂ L sin θ + F₂ L cos θ = W (L/2) cos θ + P x cos θ</div>
  <p>Without a person, the limiting angle is tan θ = (1 − μ₁μ₂)/(2μ₁).</p>`,
  procedure: ["Set the ladder angle and see whether it holds.", "Lower the angle until it just slips. Record the limiting angle for the empty ladder.", "At a fixed angle, move the climber up until the ladder slips. Record the position.", "Change the floor surface and repeat."],
  hidden: r => ({ m1: { dry: r.range(0.4, 0.5), wet: r.range(0.2, 0.28) }, m2: r.range(0.2, 0.3) }),
  params: [{ id: "f", label: "Floor", type: "seg", options: [["dry", "Dry floor"], ["wet", "Wet floor"]], value: "dry" }, { id: "th", label: "Ladder angle θ", unit: "°", min: 30, max: 85, step: 0.5, value: 60 },
    { id: "x", label: "Climber position x/L", min: 0, max: 1, step: 0.02, value: 0.3 }, { id: "P", label: "Climber weight", unit: "N", min: 0, max: 900, step: 50, value: 700 }],
  init(S) { S.W = 200; },
  // friction needed at foot for equilibrium assuming wall friction at limit
  need(S, th, x) { const m1 = S.h.m1[S.p.f], m2 = S.h.m2, W = S.W, P = S.p.P, c = Math.cos(th), s = Math.sin(th), Mo = (W * 0.5 + P * x) * c; // N2 (s + m2 c) = Mo
    const N2 = Mo / (s + m2 * c), F2 = m2 * N2, N1 = W + P - F2, F1 = N2; return { slip: F1 > m1 * N1 + 1e-9, N1, N2, F1, ratio: F1 / N1 }; },
  compute(S) { const th = S.p.th * Math.PI / 180, q = this.need(S, th, S.p.x), m1 = S.h.m1[S.p.f], m2 = S.h.m2, thL = Math.atan((1 - m1 * m2) / (2 * m1)) * 180 / Math.PI;
    let xs = 1; for (let x = 0; x <= 1; x += 0.001) if (this.need(S, th, x).slip) { xs = x; break; } S.res = { ...q, thL, xs, m1 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, th = S.p.th * Math.PI / 180, L = Math.min(h - 40, w * 0.8), wx = w * 0.7, fy = h - 20, slip = q.slip ? 0.15 : 0, tt = th - slip, bx = wx - L * Math.cos(tt), ty = fy - L * Math.sin(tt);
    D.box(ctx, wx, 6, 14, fy - 6, "#d6d3d1", "#57534e"); ctx.fillStyle = S.p.f === "wet" ? "#93c5fd" : "#e7e5e4"; ctx.fillRect(0, fy, w, 20);
    D.link(ctx, bx, fy, wx, ty, "#a16207", 6); for (let i = 1; i < 10; i++) { const px = bx + (wx - bx) * i / 10, py = fy + (ty - fy) * i / 10; ctx.strokeStyle = "#78350f"; ctx.beginPath(); ctx.moveTo(px - 6, py); ctx.lineTo(px + 6, py); ctx.stroke(); }
    if (S.p.P > 0) { const px = bx + (wx - bx) * S.p.x, py = fy + (ty - fy) * S.p.x; ctx.fillStyle = "#1d4ed8"; ctx.beginPath(); ctx.arc(px - 8, py - 26, 7, 0, 7); ctx.fill(); ctx.fillRect(px - 13, py - 19, 10, 20); }
    D.text(ctx, q.slip ? "LADDER SLIPS!" : "holds", 12, 20, { size: 16, bold: true, color: q.slip ? "#b91c1c" : "#15803d" }); D.text(ctx, "θ = " + S.p.th + "°", bx + 30, fy - 10, { size: 12 });
  },
  readouts: S => [["Status", S.res.slip ? "slips" : "holds"], ["Ladder", "4 m, 200 N"], ["Wall friction μ₂ (given)", S.h.m2.toFixed(3)], ["Floor reaction N₁", S.res.N1.toFixed(1), "N"], ["Wall reaction N₂", S.res.N2.toFixed(1), "N"]],
  record: { cols: ["floor", "θ (°)", "x/L", "P (N)", "status"], dp: [null, 1, 2, 0, null], row: S => [S.p.f, S.p.th, S.p.x, S.p.P, S.res.slip ? "slips" : "holds"] },
  checks: [{ label: "Limiting angle of the empty ladder", unit: "°", answer: S => S.res.thL, tol: 1, abs: true }, { label: "Coefficient of friction at the floor μ₁", unit: "", answer: S => S.res.m1, tol: .08 }, { label: "Highest safe climber position x/L at this angle", unit: "", answer: S => S.res.xs, tol: .03, abs: true }],
  checkNote: "Use the wall friction μ₂ shown in the readouts together with your empty-ladder limiting angle to find μ₁.",
  viva: [["Why is a ladder more likely to slip as you climb higher?", "Your weight's moment about the foot grows, demanding more friction at the floor."],
    ["Why should a ladder be steep?", "A steeper ladder needs less floor friction for equilibrium."],
    ["What changes if the wall is smooth?", "μ₂ = 0, so tan θ<sub>lim</sub> = 1/(2μ₁) and the ladder must be steeper."],
    ["Why is friction at the floor more important than at the wall?", "Floor friction directly resists the sliding-out of the foot; wall friction only slightly reduces the floor's normal load."]]
});
