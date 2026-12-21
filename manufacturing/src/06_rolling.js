VLab.lab({
  id: "flat-rolling", no: "6", title: "Flat Rolling: Roll Force, Power and Maximum Draft", unit: "Unit 4 · Metal forming",
  blurb: "Roll aluminium or steel strip in a two-high mill. Change the draft, roll radius and friction; see the contact length, roll force, torque, the neutral point and the biting limit.",
  aim: "To calculate the <b>roll force</b>, <b>torque</b> and <b>power</b> in flat rolling, and to determine the <b>maximum possible draft</b> for given friction and roll radius.",
  theory: `<div class="eq">Draft Δh = h₀ − h<sub>f</sub>, &nbsp; contact length L ≈ √(RΔh), &nbsp; true strain ε = ln(h₀/h<sub>f</sub>)</div>
  <div class="eq">Mean flow stress Ȳ = Kεⁿ/(n + 1); &nbsp; roll force F ≈ L·w·Ȳ·(1 + μL/(2h̄)) (with friction hill)</div>
  <div class="eq">Torque per roll T = F·L/2; &nbsp; power (two rolls) P = 2πN F L / 60</div>
  <div class="eq">Maximum draft: Δh<sub>max</sub> = μ²R (the strip is no longer pulled in by friction beyond this)</div>`,
  procedure: ["Choose the material, roll radius, friction and the draft.", "Compute the contact length, strain and mean flow stress.", "Find the roll force, torque and power and compare with the mill readings.", "Increase the draft until the strip won't bite. Compare with μ²R."],
  hidden: r => ({ k: r.range(0.95, 1.05) }),
  params: [{ id: "m", label: "Material", type: "seg", options: [["al", "Al 1100 (K 180 MPa, n 0.20)"], ["st", "Low-C steel (K 530, n 0.26)"]], value: "al" }, { id: "h0", label: "Initial thickness h₀", unit: "mm", min: 5, max: 30, step: 0.5, value: 20 }, { id: "dh", label: "Draft Δh", unit: "mm", min: 0.5, max: 12, step: 0.1, value: 4 }, { id: "R", label: "Roll radius", unit: "mm", min: 100, max: 400, step: 10, value: 200 }, { id: "mu", label: "Friction μ", min: 0.03, max: 0.3, step: 0.01, value: 0.16 }, { id: "N", label: "Roll speed", unit: "rpm", min: 10, max: 120, step: 5, value: 60 }],
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  compute(S) { const [K, n] = S.p.m === "al" ? [180, 0.2] : [530, 0.26], w = 300, hf = S.p.h0 - S.p.dh, L = Math.sqrt(S.p.R * S.p.dh), e = Math.log(S.p.h0 / hf), Y = K * Math.pow(e, n) / (n + 1) * S.h.k, hb = (S.p.h0 + hf) / 2, F = L * w * Y * (1 + S.p.mu * L / (2 * hb)) / 1000, T = F * L / 2 / 1000, P = 2 * Math.PI * S.p.N * F * L / 2 / 1000 * 2 / 60, dmax = S.p.mu ** 2 * S.p.R;
    S.res = { hf, L, e, Y, F, T, P, dmax, bite: S.p.dh <= dmax }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, sc = Math.min(1, (h * 0.35) / S.p.R) * 0.9, cx = w * 0.45, cy = h / 2, R = S.p.R * sc, g = q.hf * sc * 2, a = (S.t || 0) * S.p.N / 60 * 0.3;
    D.disc(ctx, cx, cy - g / 2 - R, R, -a, "#cbd5e1"); D.disc(ctx, cx, cy + g / 2 + R, R, a, "#cbd5e1"); const h0 = S.p.h0 * sc * 2; ctx.fillStyle = q.bite ? "#f59e0b" : "#fca5a5"; ctx.beginPath(); ctx.moveTo(10, cy - h0 / 2); ctx.lineTo(cx - q.L * sc * 2, cy - h0 / 2); ctx.lineTo(cx, cy - g / 2); ctx.lineTo(q.bite ? w - 10 : cx, cy - g / 2); ctx.lineTo(q.bite ? w - 10 : cx, cy + g / 2); ctx.lineTo(cx, cy + g / 2); ctx.lineTo(cx - q.L * sc * 2, cy + h0 / 2); ctx.lineTo(10, cy + h0 / 2); ctx.closePath(); ctx.fill();
    D.text(ctx, q.bite ? "strip bites and rolls" : "NO BITE: draft > μ²R", 12, 20, { size: 14, bold: true, color: q.bite ? "#15803d" : "#b91c1c" }); D.text(ctx, "Load cell: " + q.F.toFixed(0) + " kN", w - 12, 20, { align: "right", size: 13, bold: true, color: "#c2410c" }); },
  canvasH: 260,
  readouts: S => [["Final thickness", S.res.hf.toFixed(2), "mm"], ["Contact length", S.res.L.toFixed(2), "mm"], ["Mean flow stress", S.res.Y.toFixed(1), "MPa"], ["Roll force (strip width 300 mm)", S.res.F.toFixed(0), "kN"], ["Power (two rolls)", S.res.P.toFixed(1), "kW"]],
  record: { cols: ["material", "h₀", "Δh", "R", "μ", "F (kN)"], dp: [null, 1, 1, 0, 2, 0], row: S => [S.p.m, S.p.h0, S.p.dh, S.p.R, S.p.mu, S.res.bite ? VLab.meas(S.res.F, 2, 5) : "no bite"] },
  checks: [{ label: "Contact length", unit: "mm", answer: S => S.res.L, tol: .01 }, { label: "Roll force", unit: "kN", answer: S => S.res.F, tol: .04 }, { label: "Maximum possible draft", unit: "mm", answer: S => S.res.dmax, tol: .01 }],
  viva: [["What is the neutral point?", "The point in the roll gap where strip and roll surfaces move at the same speed; friction reverses direction there."],
    ["Why do mills use small-diameter work rolls backed by large rolls?", "Small rolls reduce contact length and roll force; back-up rolls prevent them from bending."],
    ["Why is hot rolling done before cold rolling?", "At high temperature the flow stress is low, so large reductions need less force; cold rolling then gives finish and accuracy."],
    ["How can the maximum draft be increased?", "Larger rolls or more friction (e.g. knurled rolls in roughing)."]]
});
