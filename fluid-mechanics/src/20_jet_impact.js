VLab.lab({
  id: "impact-of-jet", no: "20", title: "Impact of a Jet on Vanes", unit: "Unit 6 · External flow", std: true,
  blurb: "A vertical water jet strikes flat, conical and hemispherical vanes. Balance the lever with a jockey weight and compare the force with momentum theory.",
  aim: "To measure the force exerted by a water jet on flat, conical (120°) and hemispherical vanes, and to compare it with the <b>momentum equation</b>.",
  theory: `<p>A jet from a 10 mm nozzle strikes a vane s = 35 mm above the nozzle. The vane hangs from a lever; a jockey weight W = 0.6 kg slides along the lever to restore balance. The force on the vane is F = W g y/L<sub>v</sub>, with L<sub>v</sub> = 150 mm and y the jockey shift from the zero-load position.</p>
  <div class="eq">Velocity at the vane: V₁² = V₀² − 2gs, &nbsp; V₀ = Q/A<sub>n</sub></div>
  <div class="eq">F = ρQV₁(1 − cos β), &nbsp; β = outlet angle: flat plate 90° → F = ρQV₁; 120° cone → 1.5ρQV₁; hemisphere 180° → 2ρQV₁</div>
  <p>Q is found by timing the collection of 5 L.</p>
  <p class="note">The measured force is slightly lower than theory because friction slows the water across the vane, and the deflection is never exactly β.</p>
  <p><b>Choices:</b> a smaller nozzle gives a faster jet for the same flow, so a larger force (F ∝ Q²/A). The jet slows as it rises, V₁² = V₀² − 2gz, so a higher vane receives a smaller force — use your own nozzle area and vane height in the calculation.</p>`,
  procedure: ["Fit a vane and set the flow.", "Slide the jockey until the lever is level (green), then record y and the time to collect 5 L.", "Repeat for 5 flows, then change the vane.", "Plot F against ρQV₁ for each vane. The slope should be about (1 − cos β)."],
  hidden: r => ({ e: { flat: r.range(0.9, 0.97), cone: r.range(0.88, 0.95), hemi: r.range(0.85, 0.94) } }),
  params: [{ id: "v", label: "Vane", type: "seg", options: [["flat", "Flat plate"], ["cone", "120° cone"], ["hemi", "Hemisphere"]], value: "flat" },
    { id: "Q", label: "Flow rate", unit: "L/s", min: 0.1, max: 0.6, step: 0.01, value: 0.35 },
    { id: "y", label: "Jockey position y", unit: "mm", min: 0, max: 150, step: 0.5, value: 20 },
    { id: "dn", label: "Nozzle diameter", type: "seg", options: [["8", "8 mm"], ["10", "10 mm"], ["12", "12 mm"]], value: "10" },
    { id: "zv", label: "Vane height above nozzle", type: "seg", options: [["20", "20 mm"], ["35", "35 mm"], ["60", "60 mm"]], value: "35" }],
  init(S) { S.An = Math.PI * 0.01 ** 2 / 4; S.Wj = 0.6 * 9.81; S.Lv = 0.15; },
  compute(S) { S.An = Math.PI * (+S.p.dn / 1000) ** 2 / 4; const z = +S.p.zv / 1000, Q = S.p.Q / 1000, V0 = Q / S.An, V1 = Math.sqrt(Math.max(0, V0 * V0 - 2 * 9.81 * z)), b = { flat: 1, cone: 1.5, hemi: 2 }[S.p.v], Fth = 1000 * Q * V1 * b, F = Fth * S.h.e[S.p.v], Fj = S.Wj * S.p.y / 1000 / S.Lv; S.res = { V0, V1, Fth, F, imb: F - Fj, t5: 5e-3 / Q }; },
  step(S, dt) { S.t += dt; }, speeds: [1], timeLabel: false,
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.35, ny = h - 40, vy = h * 0.42, r = S.res, ang = VLab.clamp(-r.imb * 0.05, -0.08, 0.08);
    D.box(ctx, cx - 10, ny, 20, 30, "#475569"); ctx.fillStyle = "rgba(37,99,235,.7)"; ctx.fillRect(cx - 5, vy + 12, 10, ny - vy - 12);
    ctx.strokeStyle = "rgba(37,99,235,.8)"; ctx.lineWidth = 3; const v = S.p.v;
    if (v === "flat") { ctx.beginPath(); ctx.moveTo(cx - 6, vy + 6); ctx.lineTo(cx - 50, vy + 8); ctx.moveTo(cx + 6, vy + 6); ctx.lineTo(cx + 50, vy + 8); ctx.stroke(); }
    if (v === "cone") { ctx.beginPath(); ctx.moveTo(cx - 6, vy + 6); ctx.lineTo(cx - 40, vy + 30); ctx.moveTo(cx + 6, vy + 6); ctx.lineTo(cx + 40, vy + 30); ctx.stroke(); }
    if (v === "hemi") { ctx.beginPath(); ctx.moveTo(cx - 26, vy - 2); ctx.lineTo(cx - 28, vy + 60); ctx.moveTo(cx + 26, vy - 2); ctx.lineTo(cx + 28, vy + 60); ctx.stroke(); }
    ctx.lineWidth = 1; ctx.fillStyle = "#334155"; ctx.beginPath();
    if (v === "flat") ctx.rect(cx - 30, vy - 4, 60, 8); if (v === "cone") { ctx.moveTo(cx - 30, vy + 14); ctx.lineTo(cx, vy - 4); ctx.lineTo(cx + 30, vy + 14); ctx.lineTo(cx + 30, vy + 8); ctx.lineTo(cx, vy - 10); ctx.lineTo(cx - 30, vy + 8); } if (v === "hemi") { ctx.arc(cx, vy + 4, 28, Math.PI, 0); ctx.arc(cx, vy + 4, 22, 0, Math.PI, true); } ctx.fill();
    ctx.fillStyle = "#64748b"; ctx.fillRect(cx - 2, 40, 4, vy - 44);
    ctx.save(); ctx.translate(cx - 80, 40); ctx.rotate(ang); ctx.fillStyle = "#475569"; ctx.fillRect(0, -4, w * 0.5, 8); const jx = 80 + S.p.y * 1.6; D.box(ctx, jx - 14, -14, 28, 20, "#a16207", "#111"); ctx.restore();
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(cx - 80, 40, 5, 0, 7); ctx.fill();
    const ok = Math.abs(r.imb) < 0.03; D.text(ctx, ok ? "● LEVEL" : r.imb > 0 ? "▲ jet pushes up: move jockey out" : "▼ jockey too far: move it in", w - 10, 20, { align: "right", size: 13, bold: true, color: ok ? "#047857" : "#b91c1c" });
  },
  readouts: S => [["Jockey y", S.p.y, "mm"], ["Time to collect 5 L", S.res.t5.toFixed(1), "s"], ["Vane", { flat: "flat plate", cone: "120° cone", hemi: "hemisphere" }[S.p.v]]],
  plots: [{ id: "f", title: "Measured F vs ρQV₁ (your readings)", make(S) { const pts = S.rows.filter(r => r[0] === S.p.v).map(r => { const Q = 5e-3 / r[2], V0 = Q / (Math.PI * (r[3] / 1000) ** 2 / 4), V1 = Math.sqrt(V0 * V0 - 2 * 9.81 * r[4] / 1000); return [1000 * Q * V1, S.Wj * r[1] / 1000 / S.Lv]; }); return { xlabel: "ρQV₁ (N)", ylabel: "F (N)", series: [{ name: "readings", type: "scatter", pts }, { name: "ideal × " + { flat: 1, cone: 1.5, hemi: 2 }[S.p.v], dash: true, pts: [[0, 0], [5, 5 * { flat: 1, cone: 1.5, hemi: 2 }[S.p.v]]] }] }; } }],
  record: { cols: ["vane", "y (mm)", "t<sub>5L</sub> (s)", "nozzle (mm)", "z (mm)"], dp: [null, 1, 1, 0, 0], note: "Record only when the lever is level.", row: S => [S.p.v, S.p.y, VLab.meas(S.res.t5, .12, .1), +S.p.dn, +S.p.zv] },
  checks: [{ label: "Theoretical force for your last reading", unit: "N", answer: S => { const r = S.rows.at(-1); if (!r) return NaN; const Q = 5e-3 / r[2], V0 = Q / (Math.PI * (r[3] / 1000) ** 2 / 4), V1 = Math.sqrt(V0 * V0 - 2 * 9.81 * r[4] / 1000); return 1000 * Q * V1 * { flat: 1, cone: 1.5, hemi: 2 }[r[0]]; }, tol: .03 },
    { label: "Ratio measured/theoretical force for the current vane", unit: "", answer: S => S.h.e[S.p.v], tol: .04 }],
  viva: [["Why does a hemispherical vane receive about twice the force of a flat plate?", "It reverses the jet (β = 180°), so the momentum change is 2ρQV instead of ρQV."],
    ["How is this principle used in a Pelton wheel?", "The buckets reverse the jet (β ≈ 165°) to extract nearly all of its momentum."],
    ["Why is V₁ less than V₀?", "The jet rises 35 mm against gravity before reaching the vane, losing 2gs of V²."],
    ["Would the force change if the vane moved away from the jet?", "Yes. The relative velocity is then V − u, and the force falls to ρQ(V−u)(1 − cos β) for a single vane."]]
});
