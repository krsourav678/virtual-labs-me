VLab.lab({
  id: "centre-of-pressure", no: "4", title: "Centre of Pressure on a Submerged Plane Surface", unit: "Unit 2 · Fluid statics", std: true,
  blurb: "Hydrostatic quadrant on a balance arm: add weights, fill water until the arm is level, and compare measured and theoretical centre of pressure.",
  aim: "To determine the <b>hydrostatic thrust</b> on a vertical plane surface and the position of its <b>centre of pressure</b>, partially and fully submerged, and to compare them with theory.",
  theory: `<p>A quadrant (torus segment) is mounted on a balance arm pivoted exactly at the centre of its arcs. The pressure forces on the curved faces pass through the pivot, so only the vertical rectangular end face (B = 75 mm wide, D = 100 mm deep) produces a moment. The pivot is H = 200 mm above the bottom of that face. The weight hanger is L = 275 mm from the pivot.</p>
  <div class="eq">Balance: m g L = F · h″ &nbsp;⇒&nbsp; h″<sub>exp</sub> = m L / (ρ ·(F/ρg))</div>
  <div class="eq">Partly submerged (h &lt; D): F = ½ρgBh², &nbsp; h″<sub>th</sub> = H − h/3</div>
  <div class="eq">Fully submerged (h &gt; D): F = ρgBD(h − D/2), &nbsp; h″<sub>th</sub> = [D²/12 + (h − D/2)²]/(h − D/2) + H − h</div>
  <p>h is the water depth measured from the bottom of the face, and h″ is the depth of the centre of pressure below the pivot.</p>
  <p class="note">The centre of pressure always lies below the centroid of the wetted area. As the surface goes deeper, the gap closes because the pressure becomes more uniform.</p>
  <p><b>Choices:</b> a denser liquid (brine) needs less depth to balance the same mass; a wider face (larger B) increases the thrust in proportion. The depth of the centre of pressure h″ depends only on geometry and depth, not on the liquid or the width — check this with your readings.</p>`,
  procedure: ["Level the empty arm (already done).", "Put a mass on the hanger. The arm tilts.", "Add water (depth slider) until the arm is level again: the balance indicator turns green.", "Record m and h. Repeat for masses from 50 g up to 500 g (both partly and fully submerged).", "Compute F, h″<sub>exp</sub> and h″<sub>th</sub> for each reading."],
  params: [{ id: "m", label: "Mass on hanger", unit: "g", min: 0, max: 500, step: 10, value: 100 },
    { id: "fl", label: "Liquid in the tank", type: "seg", options: [["w", "Water (1000)"], ["b", "Brine (1150)"], ["o", "Oil (870)"]], value: "w" },
    { id: "Bm", label: "End-face width B", type: "seg", options: [["50", "50 mm"], ["75", "75 mm"], ["100", "100 mm"]], value: "75" },
    { id: "h", label: "Water depth (from bottom of face)", unit: "mm", min: 0, max: 190, step: 0.5, value: 40 }],
  init(S) { S.B = 0.075; S.D = 0.1; S.Hq = 0.2; S.L = 0.275; S.rho = 1000; },
  Fm(S, hmm) { const h = hmm / 1000, { B, D, rho } = S, H = S.Hq, g = 9.81; if (h <= 0) return { F: 0, hcp: H, M: 0 }; if (h <= D) { const F = 0.5 * rho * g * B * h * h; return { F, hcp: H - h / 3, M: F * (H - h / 3) }; } const F = rho * g * B * D * (h - D / 2), hcp = (D * D / 12 + (h - D / 2) ** 2) / (h - D / 2) + H - h; return { F, hcp, M: F * hcp }; },
  compute(S) { S.rho = { w: 1000, b: 1150, o: 870 }[S.p.fl]; S.B = +S.p.Bm / 1000; const r = this.Fm(S, S.p.h), Mw = S.p.m / 1000 * 9.81 * S.L; S.res = Object.assign(r, { Mw, imb: Mw - r.M }); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, px = w * 0.42, py = 40, sc = Math.min((h - 70) / 0.23, w / 0.65), ang = VLab.clamp(S.res.imb * 0.6, -0.12, 0.12);
    // tank
    const tx = px - 0.21 * sc, tw = 0.26 * sc, tb = py + 0.205 * sc; ctx.strokeStyle = "#475569"; ctx.lineWidth = 2; ctx.strokeRect(tx, py + 0.02 * sc, tw, tb - py - 0.02 * sc); ctx.lineWidth = 1;
    ctx.fillStyle = "rgba(59,130,246,.35)"; ctx.fillRect(tx + 1, tb - S.p.h / 1000 * sc, tw - 2, S.p.h / 1000 * sc);
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
    ctx.fillStyle = "#e5e7eb"; ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.arc(0, 0, 0.2 * sc, Math.PI / 2, Math.PI); ctx.lineTo(-0.1 * sc, 0); ctx.arc(0, 0, 0.1 * sc, Math.PI, Math.PI / 2, true); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#475569"; ctx.fillRect(0, -4, S.L * sc, 6); ctx.fillRect(-0.03 * sc, -4, 0.03 * sc, 6);
    ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(S.L * sc - 4, 0); ctx.lineTo(S.L * sc - 4, 30); ctx.stroke(); const nm = Math.round(S.p.m / 50); for (let i = 0; i < Math.max(1, nm); i++) D.box(ctx, S.L * sc - 14, 30 + i * 6, 20, 5, S.p.m ? "#a16207" : "#d1d5db", "#111");
    if (S.res.F > 0) D.arrow(ctx, -0.13 * sc, S.res.hcp * sc, -0.002 * sc, S.res.hcp * sc, "#dc2626", 2.5, 8);
    ctx.restore();
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill(); D.text(ctx, "pivot", px + 6, py - 10, { size: 10.5 });
    const ok = Math.abs(S.res.imb) < 0.0015;
    D.text(ctx, ok ? "● BALANCED: arm level" : (S.res.imb > 0 ? "▼ arm tilts toward weights: add water" : "▲ too much water: lower level"), 10, 16, { size: 12, bold: true, color: ok ? "#047857" : "#b91c1c" });
    D.text(ctx, "h = " + S.p.h.toFixed(1) + " mm", tx, tb + 14, { size: 11 });
  },
  readouts: S => [["Mass m", S.p.m, "g"], ["Water depth h", S.p.h.toFixed(1), "mm"], ["Balance", Math.abs(S.res.imb) < 0.0015 ? "level ✓" : (S.res.imb > 0 ? "weight side down" : "water side down")]],
  plots: [{ id: "c", title: "Centre of pressure below the pivot", make(S) { const hs = VLab.linspace(2, 190, 120); const rows = S.rows.map(r => { const t = S.cfg.Fm(S, r[1]); return [r[1], t.F > 0 ? r[0] / 1000 * 9.81 * S.L / t.F * 1000 : NaN]; }); return { xlabel: "water depth h (mm)", ylabel: "h″ (mm)", series: [{ name: "theory", pts: hs.map(h => [h, S.cfg.Fm(S, h).hcp * 1000]) }, { name: "experiment", type: "scatter", pts: rows }], vlines: [{ x: 100, label: "fully submerged →" }] }; } },
    { id: "m", title: "Mass vs depth", make: S => ({ xlabel: "h (mm)", ylabel: "m (g)", series: [{ name: "theory", pts: VLab.linspace(2, 190, 120).map(h => [h, S.cfg.Fm(S, h).M / (9.81 * S.L) * 1000]) }, { name: "readings", type: "scatter", pts: S.rows.map(r => [r[1], r[0]]) }] }) }],
  record: { cols: ["m (g)", "h (mm)", "liquid/width"], dp: [0, 1, null], note: "Record only when the arm is level.", row: S => [S.p.m, VLab.meas(S.p.h, 0.2, 0.5), S.p.fl + " B" + S.p.Bm] },
  checks: [{ label: "Hydrostatic thrust F for your last reading", unit: "N", answer: S => S.rows.length ? S.cfg.Fm(S, S.rows.at(-1)[1]).F : NaN, tol: .02 },
    { label: "Experimental h″ = mgL/F", unit: "mm", answer: S => { const r = S.rows.at(-1); if (!r) return NaN; return r[0] / 1000 * 9.81 * S.L / S.cfg.Fm(S, r[1]).F * 1000; }, tol: .02 },
    { label: "Theoretical h″", unit: "mm", answer: S => S.rows.length ? S.cfg.Fm(S, S.rows.at(-1)[1]).hcp * 1000 : NaN, tol: .01 }],
  viva: [["Why do the curved surfaces not affect the balance?", "Pressure acts normal to them, so every force passes through the pivot (the centre of the arcs) and exerts no moment."],
    ["Why is the centre of pressure below the centroid?", "Pressure increases with depth, so more force acts on the lower part of the surface."],
    ["What happens to (h<sub>cp</sub> − h̄) as the depth increases?", "It shrinks as I<sub>G</sub>/(A h̄), approaching zero for very deep surfaces."],
    ["Where is this used in design?", "Dam gates, sluice gates, tank walls and lock gates: hinge positions and gate reactions depend on where the thrust acts."]]
});
