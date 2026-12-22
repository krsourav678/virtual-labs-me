VLab.lab({
  id: "hydraulic-jump", no: "21", title: "Hydraulic Jump in a Rectangular Channel", unit: "Unit 7 · Open-channel flow", std: true,
  blurb: "Supercritical flow under a sluice gate jumps to subcritical depth. Measure y₁ and y₂; check the conjugate depth equation and the energy loss.",
  aim: "To study the <b>hydraulic jump</b> downstream of a sluice gate, and to verify the conjugate (sequent) depth relation and the energy loss across the jump.",
  theory: `<p>A flume 300 mm wide carries water under a sluice gate. The fast, shallow (supercritical) stream leaving the gate jumps abruptly to a deep, slow (subcritical) flow. Point gauges read the depths y₁ (before) and y₂ (after).</p>
  <div class="eq">q = Q/b, &nbsp; V₁ = q/y₁, &nbsp; Fr₁ = V₁/√(g y₁)</div>
  <div class="eq">Conjugate depths (momentum): y₂/y₁ = ½[√(1 + 8 Fr₁²) − 1]</div>
  <div class="eq">Energy loss: ΔE = (y₂ − y₁)³/(4 y₁ y₂) &nbsp;&nbsp; Gate: y₁ = C<sub>c</sub> × gate opening</div>
  <p class="note">The jump is an excellent energy dissipator, which is why it is created deliberately in stilling basins below dam spillways. With Fr₁ around 4.5–9 you get a steady, well-formed jump.</p>
  <p><b>Choices:</b> a narrower channel carries more flow per metre width (q = Q/b), raising Fr₁ and the energy lost in the jump. A rounded gate lip contracts the jet less (C<sub>c</sub> ≈ 0.8 instead of 0.61), so y₁ is deeper and the jump weaker for the same opening.</p>`,
  procedure: ["Set the flow and the gate opening. The tailgate is adjusted so the jump sits mid-flume.", "Read y₁ (just downstream of the vena contracta) and y₂ (after the roller).", "Compute Fr₁, the theoretical y₂ and the energy loss.", "Repeat for 5 gate openings."],
  hidden: r => ({ Cc: r.range(0.59, 0.63), CcR: r.range(0.78, 0.84) }),
  cc(S) { return S.p.gt === "r" ? S.h.CcR : S.h.Cc; },
  params: [{ id: "Q", label: "Flow rate Q", unit: "L/s", min: 3, max: 12, step: 0.5, value: 8 },
    { id: "a", label: "Sluice gate opening", unit: "mm", min: 15, max: 60, step: 1, value: 25 },
    { id: "bw", label: "Channel width", type: "seg", options: [["0.2", "200 mm"], ["0.3", "300 mm"], ["0.4", "400 mm"]], value: "0.3" },
    { id: "gt", label: "Sluice gate lip", type: "seg", options: [["s", "Sharp-edged"], ["r", "Rounded"]], value: "s" }],
  init(S) { S.b = 0.3; },
  compute(S) { S.b = +S.p.bw; const q = S.p.Q / 1000 / S.b, y1 = this.cc(S) * S.p.a / 1000, V1 = q / y1, Fr = V1 / Math.sqrt(9.81 * y1), y2 = y1 / 2 * (Math.sqrt(1 + 8 * Fr * Fr) - 1), dE = (y2 - y1) ** 3 / (4 * y1 * y2), E1 = y1 + V1 * V1 / 19.62, y0 = VLab.bisect(y => y + q * q / (19.62 * y * y) - E1, Math.pow(q * q / 9.81, 1 / 3), 3); S.res = { q, y1, V1, Fr, y2, dE, E1, y0, yc: Math.pow(q * q / 9.81, 1 / 3) }; },
  step(S, dt) { S.t += dt; }, speeds: [1], timeLabel: false,
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, bed = h - 30, sc = Math.min(4000, (h - 70) / Math.max(r.y0, r.y2, 0.05)), gx = w * 0.2, jx = w * 0.55, Y = y => bed - y * sc;
    ctx.fillStyle = "rgba(59,130,246,.45)"; ctx.beginPath(); ctx.moveTo(10, bed); ctx.lineTo(10, Y(r.y0)); ctx.lineTo(gx, Y(r.y0)); ctx.lineTo(gx, Y(S.p.a / 1000)); ctx.quadraticCurveTo(gx + 25, Y(r.y1), gx + 50, Y(r.y1)); ctx.lineTo(jx - 20, Y(r.y1 * 1.05));
    for (let i = 0; i <= 20; i++) { const x = jx - 20 + i * 4, f = i / 20; ctx.lineTo(x, Y(r.y1 + (r.y2 - r.y1) * (0.5 - 0.5 * Math.cos(Math.PI * f))) + Math.sin(S.t * 10 + i) * 3); }
    ctx.lineTo(w - 10, Y(r.y2)); ctx.lineTo(w - 10, bed); ctx.fill();
    for (let k = 0; k < 10; k++) { ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.arc(jx + Math.sin(S.t * 6 + k) * 20 + k * 3, Y(r.y2 * 0.85) + Math.cos(S.t * 5 + k * 2) * 6, 3, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#334155"; ctx.fillRect(gx - 4, 10, 8, Y(S.p.a / 1000) - 10); ctx.fillRect(0, bed, w, 6);
    [[gx + 60, r.y1, "y₁"], [w - 60, r.y2, "y₂"]].forEach(([x, y, l]) => { ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x, Y(y)); ctx.stroke(); D.text(ctx, l + " = " + (y * 1000).toFixed(1) + " mm", x + 4, 20, { size: 12, bold: true }); });
    D.text(ctx, "Fr₁ = " + r.Fr.toFixed(2), jx - 20, Y(r.y2) - 20, { size: 13, bold: true, color: "#c2410c", bg: "rgba(255,255,255,.85)" });
    D.text(ctx, "vertical scale exaggerated", w - 10, bed + 18, { align: "right", size: 10, color: "#6b7280" });
  },
  readouts: S => [["Flow Q", S.p.Q, "L/s"], ["Gate opening", S.p.a, "mm"], ["Point gauge y₁", (S.res.y1 * 1000).toFixed(1), "mm"], ["Point gauge y₂", (S.res.y2 * 1000).toFixed(1), "mm"], ["Upstream depth", (S.res.y0 * 1000).toFixed(1), "mm"]],
  plots: [{ id: "c", title: "y₂/y₁ vs Fr₁ (your readings vs theory)", make(S) { const F = VLab.linspace(1, 10, 60); return { xlabel: "Fr₁", ylabel: "y₂/y₁", series: [{ name: "theory", pts: F.map(f => [f, 0.5 * (Math.sqrt(1 + 8 * f * f) - 1)]) }, { name: "readings", type: "scatter", pts: S.rows.map(r => { const q = r[0] / 1000 / r[4], y1 = r[2] / 1000; return [q / y1 / Math.sqrt(9.81 * y1), r[3] / r[2]]; }) }] }; } }],
  record: { cols: ["Q (L/s)", "gate (mm)", "y₁ (mm)", "y₂ (mm)", "b (m)"], dp: [1, 0, 1, 1, 1], row: S => [S.p.Q, S.p.a, VLab.meas(S.res.y1 * 1000, .2, .1), VLab.meas(S.res.y2 * 1000 * (1 + 0.015 * VLab.gauss()), .5, .1), S.b] },
  checks: [{ label: "Fr₁ for your last reading", unit: "", answer: S => { const r = S.rows.at(-1); if (!r) return NaN; const y1 = r[2] / 1000; return r[0] / 1000 / r[4] / y1 / Math.sqrt(9.81 * y1); }, tol: .03 },
    { label: "Theoretical y₂ from your y₁", unit: "mm", answer: S => { const r = S.rows.at(-1); if (!r) return NaN; const y1 = r[2] / 1000, F = r[0] / 1000 / r[4] / y1 / Math.sqrt(9.81 * y1); return y1 / 2 * (Math.sqrt(1 + 8 * F * F) - 1) * 1000; }, tol: .03 },
    { label: "Energy loss ΔE using measured depths", unit: "mm", answer: S => { const r = S.rows.at(-1); if (!r) return NaN; const a = r[2] / 1000, b = r[3] / 1000; return (b - a) ** 3 / (4 * a * b) * 1000; }, tol: .04 },
    { label: "Contraction coefficient C<sub>c</sub> of the gate (current lip)", unit: "", answer: S => S.cfg.cc(S), tol: .03 }],
  viva: [["Why is momentum, not energy, used to derive the conjugate depths?", "Energy is lost in the turbulent roller and its amount is unknown. Momentum is conserved because the bed friction over the short jump is negligible."],
    ["What is the Froude number's role?", "Fr compares flow speed with the speed of surface waves. A jump needs Fr₁ &gt; 1, and its strength grows with Fr₁."],
    ["Name practical uses of the hydraulic jump.", "Energy dissipation below spillways, mixing chemicals in treatment plants, and raising the water level for irrigation offtakes."],
    ["What happens if the tailwater is lower than y₂?", "The jump is swept downstream until the depths match; if it is higher, the jump is drowned against the gate."]]
});
