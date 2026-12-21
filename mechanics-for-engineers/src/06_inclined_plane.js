VLab.lab({
  id: "inclined-plane-friction", no: "6", title: "Friction on an Inclined Plane", unit: "Unit 3 · Friction", std: true,
  blurb: "Tilt the plane until the block slides to find the angle of repose, then pull the block up and down the slope with a hanging weight to find static and kinetic friction.",
  aim: "To determine the <b>coefficient of static friction</b> from the <b>angle of repose</b>, and the force required to move a block up and down an inclined plane, for different surface pairs.",
  theory: `<div class="eq">Angle of repose: μ<sub>s</sub> = tan φ</div>
  <p>A block of weight W on a plane at angle θ is pulled by a string parallel to the plane over a pulley, with hanging weight P.</p>
  <div class="eq">Just moving up: P = W(sin θ + μ cos θ) &nbsp;&nbsp; Just moving down (P holding back): P = W(sin θ − μ cos θ)</div>
  <p>Use μ<sub>s</sub> for the load that just starts motion and μ<sub>k</sub> (slightly smaller) for the load that keeps the block sliding at steady speed after a gentle tap.</p>`,
  procedure: ["Part A: with no string, raise the plane slowly until the block just starts to slide. Record the angle. Repeat three times.", "Part B: set the plane at 20°. Attach the string and add weights to the pan until the block just starts up the plane. Record P.", "Find the hanging weight that lets it slide down steadily. Compute μ from each.", "Repeat for the other surface pairs."],
  hidden: r => ({ ms: { wood: r.range(0.36, 0.46), steel: r.range(0.18, 0.25), rubber: r.range(0.62, 0.78) }, kr: r.range(0.78, 0.88) }),
  params: [{ id: "pair", label: "Surfaces", type: "seg", options: [["wood", "Wood–wood"], ["steel", "Steel–wood"], ["rubber", "Rubber–wood"]], value: "wood", reset: true },
    { id: "th", label: "Plane angle θ", unit: "°", min: 0, max: 45, step: 0.5, value: 15, reset: true }, { id: "str", label: "String and pan attached", type: "check", value: false, reset: true },
    { id: "P", label: "Weight on pan (incl. pan)", unit: "N", min: 0, max: 40, step: 0.2, value: 5, reset: true }],
  init(S) { S.W = 20; },
  reset(S) { S.t = 0; S.s = 0; S.v = 0; },
  compute(S) { if (S.s === undefined) this.reset(S); const th = S.p.th * Math.PI / 180, ms = S.h.ms[S.p.pair], mk = ms * S.h.kr, W = S.W, N = W * Math.cos(th), drive = (S.p.str ? S.p.P : 0) - W * Math.sin(th);
    S.res = { ms, mk, phi: Math.atan(ms) * 180 / Math.PI, drive, N, Pup: W * (Math.sin(th) + ms * Math.cos(th)), Pdn: W * (Math.sin(th) - mk * Math.cos(th)), moving: Math.abs(drive) > ms * N || Math.abs(S.v) > 1e-4 }; },
  step(S, dt) { const r = S.res, m = (S.W + (S.p.str ? S.p.P : 0)) / 9.81; if (Math.abs(S.v) < 1e-4 && Math.abs(r.drive) <= r.ms * r.N) { S.v = 0; S.t += dt; return; } const dir = S.v !== 0 ? Math.sign(S.v) : Math.sign(r.drive), a = (r.drive - dir * r.mk * r.N) / m; const nv = S.v + a * dt; S.v = S.v !== 0 && Math.sign(nv) !== Math.sign(S.v) ? 0 : nv; S.s += S.v * dt; S.t += dt; if (Math.abs(S.s) > 0.6) { S.s = Math.sign(S.s) * 0.6; S.v = 0; } },
  draw(ctx, w, h, S) {
    const D = VLab.draw, th = S.p.th * Math.PI / 180, L = w * 0.7, x0 = 30, y0 = h - 30, ex = x0 + L * Math.cos(th), ey = y0 - L * Math.sin(th);
    ctx.fillStyle = "#e7d7bd"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(ex, ey); ctx.lineTo(ex, y0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#78350f"; ctx.stroke();
    const pos = 0.5 + S.s / 1.4, bx = x0 + L * pos * Math.cos(th), by = y0 - L * pos * Math.sin(th); ctx.save(); ctx.translate(bx, by); ctx.rotate(-th); D.box(ctx, -28, -34, 56, 34, { wood: "#a16207", steel: "#94a3b8", rubber: "#1f2937" }[S.p.pair], "#111"); ctx.restore();
    if (S.p.str) { D.disc(ctx, ex + 6, ey - 10, 10, 0, "#e5e7eb"); ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(bx + 28 * Math.cos(th) - 17 * Math.sin(th), by - 28 * Math.sin(th) - 17 * Math.cos(th)); ctx.lineTo(ex + 6 - 10 * Math.sin(th), ey - 10 - 10 * Math.cos(th)); ctx.moveTo(ex + 16, ey - 10); ctx.lineTo(ex + 16, ey + 50 - S.s * 80); ctx.stroke(); D.box(ctx, ex + 4, ey + 50 - S.s * 80, 24, 16, "#334155"); D.text(ctx, S.p.P + " N", ex + 16, ey + 78 - S.s * 80, { align: "center", size: 10.5 }); }
    D.text(ctx, "θ = " + S.p.th.toFixed(1) + "°", x0 + 60, y0 - 12, { size: 12, bold: true }); D.text(ctx, "block W = 20 N", 10, 16, { size: 12 });
    D.text(ctx, S.v > 1e-4 ? "sliding UP" : S.v < -1e-4 ? "sliding DOWN" : "at rest", w - 10, 16, { align: "right", size: 14, bold: true, color: Math.abs(S.v) > 1e-4 ? "#b91c1c" : "#15803d" });
  },
  readouts: S => [["Plane angle", S.p.th, "°"], ["Pan weight", S.p.str ? S.p.P : 0, "N"], ["Block", S.v > 1e-4 ? "moving up" : S.v < -1e-4 ? "moving down" : "at rest"], ["Block speed", Math.abs(S.v).toFixed(3), "m/s"]],
  record: { cols: ["surfaces", "θ (°)", "P (N)", "observation"], dp: [null, 1, 1, null], row: S => [S.p.pair, S.p.th, S.p.str ? S.p.P : 0, S.v > 1e-4 ? "moves up" : S.v < -1e-4 ? "moves down" : "at rest"], note: "Change a control, press Start, and watch for a second before recording." },
  checks: [{ label: "Angle of repose for this pair", unit: "°", answer: S => S.res.phi, tol: 1, abs: true }, { label: "Coefficient of static friction μ<sub>s</sub>", unit: "", answer: S => S.res.ms, tol: .05 }, { label: "Pan weight that just starts the block up the plane at this θ", unit: "N", answer: S => S.res.Pup, tol: .04 }],
  viva: [["Why is the angle of repose equal to the angle of friction?", "At limiting equilibrium the plane's angle is exactly where W sin θ = μ W cos θ, so tan θ = μ."],
    ["Why is kinetic friction lower than static friction?", "Once sliding, surface asperities have less time to interlock and adhere."],
    ["Does friction depend on contact area?", "To first approximation, no: it depends on the normal force and the surfaces."],
    ["Why apply the pull parallel to the plane?", "It keeps the normal reaction equal to W cos θ, so the formula stays simple."]]
});
