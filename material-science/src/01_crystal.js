VLab.lab({
  id: "crystal-structures", no: "1", title: "Crystal Structures: SC, BCC, FCC and HCP", unit: "Unit 1 · Crystal structure",
  blurb: "Rotate 3D unit cells, count atoms per cell, see where atoms touch, and work out the coordination number, packing factor and theoretical density of real metals.",
  aim: "To study the <b>unit cells</b> of simple cubic, body-centred cubic, face-centred cubic and hexagonal close-packed structures, and to calculate the <b>atomic packing factor</b> and <b>theoretical density</b>.",
  theory: `<div class="eq">SC: n = 1, a = 2R, CN 6 &nbsp;&nbsp; BCC: n = 2, a = 4R/√3, CN 8 &nbsp;&nbsp; FCC: n = 4, a = 4R/√2 = 2√2R, CN 12 &nbsp;&nbsp; HCP: n = 6, c/a = 1.633, CN 12</div>
  <div class="eq">APF = n·(4/3)πR³ / V<sub>cell</sub> &nbsp;&nbsp; Density ρ = nA/(V<sub>cell</sub>N<sub>A</sub>)</div>
  <p>Atoms touch along the cube edge (SC), the body diagonal (BCC) and the face diagonal (FCC). FCC and HCP both reach the maximum packing of 0.74; they differ only in the stacking of close-packed layers (ABCABC vs ABAB).</p>`,
  procedure: ["Select a structure and rotate it. Count corner, face, body and edge atoms and their shares.", "Find the close-packed direction and relate a to R.", "Compute the APF.", "Select a metal and compute its theoretical density; compare with the handbook value."],
  params: [{ id: "s", label: "Structure", type: "seg", options: [["sc", "SC"], ["bcc", "BCC"], ["fcc", "FCC"], ["hcp", "HCP"]], value: "fcc" }, { id: "m", label: "Metal (for density)", type: "select", options: [["Fe", "α-Iron (BCC), R = 0.124 nm, A = 55.85"], ["Cu", "Copper (FCC), R = 0.128 nm, A = 63.55"], ["Al", "Aluminium (FCC), R = 0.143 nm, A = 26.98"], ["Cr", "Chromium (BCC), R = 0.125 nm, A = 52.00"], ["Mg", "Magnesium (HCP), R = 0.160 nm, A = 24.31"], ["Po", "Polonium (SC), R = 0.168 nm, A = 209"]], value: "Cu" }, { id: "rs", label: "Atom size shown", type: "seg", options: [["full", "Hard spheres"], ["small", "Reduced (see positions)"]], value: "small" }],
  speeds: [0.3, 1], speed: 0.3,
  M: { Fe: ["bcc", 0.124, 55.85, 7.87], Cu: ["fcc", 0.128, 63.55, 8.96], Al: ["fcc", 0.143, 26.98, 2.70], Cr: ["bcc", 0.125, 52.0, 7.19], Mg: ["hcp", 0.160, 24.31, 1.74], Po: ["sc", 0.168, 209, 9.2] },
  info(s, R) { if (s === "sc") return { n: 1, a: 2 * R, V: (2 * R) ** 3, CN: 6 }; if (s === "bcc") { const a = 4 * R / Math.sqrt(3); return { n: 2, a, V: a ** 3, CN: 8 }; } if (s === "fcc") { const a = 2 * Math.SQRT2 * R; return { n: 4, a, V: a ** 3, CN: 12 }; } const a = 2 * R, c = 1.633 * a; return { n: 6, a, c, V: 3 * Math.sqrt(3) / 2 * a * a * c, CN: 12 }; },
  compute(S) { const i = this.info(S.p.s, 1), [st, R, A, rho] = this.M[S.p.m], im = this.info(st, R * 1e-7); S.res = { ...i, apf: i.n * 4 / 3 * Math.PI / i.V, rho: im.n * A / (im.V * 6.022e23), rhoH: rho, st }; },
  step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, s = S.p.s, ang = (S.t || 0) * 0.6, tilt = 0.45, sc = Math.min(w, h) * 0.32, cx = w / 2, cy = h / 2, P = [], E = [];
    const proj = (x, y, z) => { const x1 = x * Math.cos(ang) - z * Math.sin(ang), z1 = x * Math.sin(ang) + z * Math.cos(ang), y1 = y * Math.cos(tilt) - z1 * Math.sin(tilt), z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt); return [cx + x1 * sc, cy - y1 * sc, z2]; };
    if (s !== "hcp") { const c = [-0.5, 0.5]; c.forEach(x => c.forEach(y => c.forEach(z => P.push([x, y, z, "#2563eb"])))); for (const [a, b] of [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]]) E.push([P[a], P[b]]);
      if (s === "bcc") P.push([0, 0, 0, "#dc2626"]); if (s === "fcc") [[0.5, 0, 0], [-0.5, 0, 0], [0, 0.5, 0], [0, -0.5, 0], [0, 0, 0.5], [0, 0, -0.5]].forEach(p => P.push([...p, "#16a34a"])); }
    else { const a = 0.55, c = a * 1.633, hex = k => [a * Math.cos(k * Math.PI / 3), a * Math.sin(k * Math.PI / 3)]; [-c / 2, c / 2].forEach(y => { for (let k = 0; k < 6; k++) { const [x, z] = hex(k); P.push([x, y, z, "#2563eb"]); } P.push([0, y, 0, "#16a34a"]); }); for (let k = 0; k < 3; k++) { const an = Math.PI / 6 + k * 2 * Math.PI / 3, r = a / Math.sqrt(3); P.push([r * Math.cos(an), 0, r * Math.sin(an), "#dc2626"]); } for (let k = 0; k < 6; k++) { E.push([P[k], P[(k + 1) % 6]]); E.push([P[7 + k], P[7 + (k + 1) % 6]]); E.push([P[k], P[7 + k]]); } }
    ctx.strokeStyle = "#94a3b8"; E.forEach(([p, q]) => { const a = proj(p[0], p[1], p[2]), b = proj(q[0], q[1], q[2]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); });
    const Rr = S.p.rs === "full" ? sc * ({ sc: 0.5, bcc: Math.sqrt(3) / 4, fcc: Math.SQRT2 / 4, hcp: 0.275 }[s]) : sc * 0.09;
    P.map(p => [...proj(p[0], p[1], p[2]), p[3]]).sort((a, b) => a[2] - b[2]).forEach(([x, y, z, c]) => { const g = ctx.createRadialGradient(x - Rr * 0.3, y - Rr * 0.3, Rr * 0.1, x, y, Rr); g.addColorStop(0, "#fff"); g.addColorStop(1, c); ctx.globalAlpha = S.p.rs === "full" ? 0.85 : 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, Rr, 0, 7); ctx.fill(); ctx.globalAlpha = 1; });
    D.text(ctx, { sc: "blue: corners (×1/8)", bcc: "blue: corners (×1/8), red: body centre (×1)", fcc: "blue: corners (×1/8), green: face centres (×1/2)", hcp: "blue: corners (×1/6), green: face centres (×1/2), red: interior (×1)" }[s], 10, h - 10, { size: 11 });
  },
  canvasH: 300,
  readouts: S => [["Atoms per cell n", S.res.n], ["Coordination number", S.res.CN], ["a in terms of R", { sc: "2R", bcc: "4R/√3", fcc: "2√2 R", hcp: "2R (c = 1.633a)" }[S.p.s]]],
  record: { cols: ["structure", "n", "CN"], dp: [null, 0, 0], row: S => [S.p.s, S.res.n, S.res.CN] },
  checks: [{ label: "Atomic packing factor of the selected structure", unit: "", answer: S => S.res.apf, tol: .01 }, { label: "Theoretical density of the selected metal", unit: "g/cm³", answer: S => S.res.rho, tol: .02 }],
  checkNote: "N<sub>A</sub> = 6.022 × 10²³ mol⁻¹. 1 nm = 10⁻⁷ cm.",
  viva: [["Why is FCC more ductile than BCC?", "It has 12 close-packed slip systems with close-packed planes, so dislocations move easily at all temperatures."],
    ["Why is the measured density slightly lower than theoretical?", "Vacancies, impurities and porosity."],
    ["What is polymorphism? Give an example.", "One element with different crystal structures at different temperatures: iron is BCC below 912 °C and FCC from 912 to 1394 °C."],
    ["What do FCC and HCP have in common?", "Both are close-packed with APF 0.74 and CN 12; they differ in layer stacking."]]
});
