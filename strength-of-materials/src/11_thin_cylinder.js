VLab.lab({
  id: "thin-cylinder", no: "11", title: "Thin Cylinder under Internal Pressure", unit: "Unit 4 · Stress analysis", std: true,
  blurb: "Pressurise a closed thin-walled cylinder fitted with hoop and longitudinal strain gauges. Find E and Poisson's ratio, and check the 2:1 stress ratio.",
  aim: "To determine the <b>hoop</b> and <b>longitudinal stresses</b> in a thin cylinder under internal pressure, and to find <b>Young's modulus</b> and <b>Poisson's ratio</b> from measured strains.",
  theory: `<div class="eq">σ<sub>h</sub> = pD/(2t), &nbsp; σ<sub>l</sub> = pD/(4t)</div>
  <div class="eq">ε<sub>h</sub> = (σ<sub>h</sub> − νσ<sub>l</sub>)/E, &nbsp; ε<sub>l</sub> = (σ<sub>l</sub> − νσ<sub>h</sub>)/E</div>
  <div class="eq">From the two strains: ν = (2ε<sub>l</sub> − ε<sub>h</sub>)/(2ε<sub>h</sub> − ε<sub>l</sub>) … then E from either equation. &nbsp; Volumetric strain = 2ε<sub>h</sub> + ε<sub>l</sub></div>
  <p>Cylinder: aluminium, D = 80 mm, t = 3 mm, closed ends (D/t &gt; 20, so thin-wall theory applies).</p>`,
  procedure: ["Close the outlet and pump oil in slowly. Record pressure and both strain readings at steps up to 6 MPa.", "Plot strains against pressure.", "Compute ν and E from the slopes.", "Find the change in volume per unit pressure."],
  hidden: r => ({ E: r.range(68e3, 72e3), nu: r.range(0.31, 0.35) }),
  params: [{ id: "p", label: "Internal pressure p", unit: "MPa", min: 0, max: 6, step: 0.25, value: 2 }, { id: "ends", label: "Ends", type: "seg", options: [["closed", "Closed (pressure vessel)"], ["open", "Open (free piston, no axial load)"]], value: "closed" }],
  compute(S) { const D = 80, t = 3, sh = S.p.p * D / (2 * t), sl = S.p.ends === "closed" ? S.p.p * D / (4 * t) : 0, E = S.h.E, nu = S.h.nu; S.res = { sh, sl, eh: (sh - nu * sl) / E * 1e6, el: (sl - nu * sh) / E * 1e6 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, cx = w * 0.3, cy = h / 2, R = Math.min(h * 0.32, 60), L = w * 0.36, sw = 1 + q.eh * 3e-4;
    ctx.fillStyle = "#cbd5e1"; ctx.strokeStyle = "#334155"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx + L / 2, cy, R * 0.35, R * sw, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillRect(cx - L / 2, cy - R * sw, L, 2 * R * sw); ctx.strokeRect(cx - L / 2, cy - R * sw, L, 2 * R * sw); ctx.beginPath(); ctx.ellipse(cx - L / 2, cy, R * 0.35, R * sw, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
    D.box(ctx, cx - 6, cy - 20, 12, 30, "#f59e0b"); D.text(ctx, "hoop gauge", cx, cy + 22, { align: "center", size: 10 }); D.box(ctx, cx + 30, cy - 4, 30, 10, "#16a34a"); D.text(ctx, "long. gauge", cx + 45, cy - 14, { align: "center", size: 10 });
    const x = w * 0.62; D.text(ctx, "Pressure gauge " + S.p.p.toFixed(2) + " MPa", x, 30, { size: 13, bold: true }); D.text(ctx, "Hoop strain " + q.eh.toFixed(1) + " µε", x, 60, { size: 14, bold: true, color: "#c2410c" }); D.text(ctx, "Longitudinal strain " + q.el.toFixed(1) + " µε", x, 86, { size: 14, bold: true, color: "#15803d" });
  },
  readouts: S => [["Pressure", S.p.p, "MPa"], ["Hoop strain", S.res.eh.toFixed(1), "µε"], ["Longitudinal strain", S.res.el.toFixed(1), "µε"]],
  plots: [{ id: "e", title: "Strains vs pressure (your readings)", make: S => ({ xlabel: "p (MPa)", ylabel: "strain (µε)", series: [{ name: "hoop", type: "scatter", pts: S.rows.filter(r => r[0] === S.p.ends).map(r => [r[1], r[2]]) }, { name: "longitudinal", type: "scatter", marker: "square", pts: S.rows.filter(r => r[0] === S.p.ends).map(r => [r[1], r[3]]) }] }) }],
  record: { cols: ["ends", "p (MPa)", "ε<sub>h</sub> (µε)", "ε<sub>l</sub> (µε)"], dp: [null, 2, 1, 1], row: S => [S.p.ends, S.p.p, VLab.meas(S.res.eh, .5, 1), VLab.meas(S.res.el, .5, 1)] },
  checks: [{ label: "Hoop stress at the current pressure", unit: "MPa", answer: S => S.res.sh, tol: .01 }, { label: "Poisson's ratio", unit: "", answer: S => S.h.nu, tol: .06 }, { label: "Young's modulus", unit: "GPa", answer: S => S.h.E / 1000, tol: .04 }],
  checkNote: "Use the closed-end readings for ν and E.",
  viva: [["Why do thin cylinders usually split along their length?", "Hoop stress is twice the longitudinal stress."],
    ["When is a cylinder 'thin'?", "When the wall is thin compared with the diameter (t &lt; D/20), so stress is nearly uniform across the wall."],
    ["Why do the hoop and longitudinal strains differ by more than 2:1?", "The Poisson effect: longitudinal strain is reduced by the large hoop stress."],
    ["How is the stress in a thin sphere related?", "σ = pD/(4t) in every direction: half the cylinder's hoop stress."]]
});
