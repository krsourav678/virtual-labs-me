VLab.lab({
  id: "impact-test", no: "5", title: "Impact Test: Izod and Charpy", unit: "Unit 1 · Material testing", std: true,
  blurb: "Release the pendulum, break a notched specimen and read the energy absorbed from the swing-through angle. Test steel at different temperatures to see the ductile-to-brittle transition.",
  aim: "To determine the <b>impact strength</b> (energy absorbed) of notched specimens by the <b>Izod</b> and <b>Charpy</b> tests, and to observe the <b>ductile–brittle transition</b> of mild steel.",
  theory: `<p>A pendulum of weight W, with its centre of mass at distance R from the pivot, is released from angle α (measured from the bottom) and swings through to angle β after breaking the specimen.</p>
  <div class="eq">Energy absorbed E = WR (cos β − cos α) &nbsp;(friction loss measured by a free swing and subtracted)</div>
  <div class="eq">Impact strength = E / area at the notch (J/mm²)</div>
  <p>Izod: specimen 10 × 10 mm, cantilevered vertically, 2 mm deep V-notch facing the striker, α = 85°. Charpy: specimen 10 × 10 × 55 mm simply supported, notch away from the striker, α = 140°. Pendulum: W·R = 300 J/(1 − cos α) for Charpy and 168 J for Izod.</p>
  <p><b>Choices:</b> the notch geometry controls the stress concentration and triaxiality: a sharp V-notch gives the lowest energy and the highest transition temperature; a blunt U-notch absorbs more; an un-notched bar may not break at all in mild steel. Normalising refines the grain and shifts the ductile–brittle transition about 30 °C lower — the reason ship and pipeline steels are specified by Charpy energy at a low test temperature. Results are only comparable for the same notch.</p>`,
  procedure: ["Do a free swing without a specimen. Note the friction loss angle.", "Fit the specimen with the notch correctly placed. Release the pendulum.", "Read the angle reached (or the energy dial). Compute the energy absorbed.", "For mild steel, repeat at −40, −20, 0, 20 and 60 °C and plot energy against temperature."],
  hidden: r => ({ T50: r.range(-15, 5), Eu: r.range(140, 180), loss: r.range(0.6, 1.2) }),
  params: [{ id: "tst", label: "Test", type: "seg", options: [["C", "Charpy"], ["I", "Izod"]], value: "C", reset: true }, { id: "mat", label: "Material", type: "select", options: [["ms", "Mild steel"], ["al", "Aluminium alloy"], ["ci", "Cast iron"], ["none", "No specimen (free swing)"]], value: "ms", reset: true }, { id: "T", label: "Specimen temperature", unit: "°C", min: -60, max: 100, step: 5, value: 20, reset: true },
    { id: "nt", label: "Notch", type: "seg", options: [["v", "V-notch 2 mm"], ["u", "U-notch (keyhole)"], ["n", "Un-notched"]], value: "v", reset: true },
    { id: "gr", label: "Steel condition", type: "seg", options: [["hr", "Hot-rolled (coarse grain)"], ["nz", "Normalised (fine grain)"]], value: "hr", reset: true }],
  speeds: [0.3, 1], speed: 0.3,
  reset(S) { S.t = 0; S.ph = 0; },
  E(S) { const T = S.p.T; if (S.p.mat === "none") return 0; const T50 = S.h.T50 - (S.p.gr === "nz" ? 30 : 0) - (S.p.nt === "u" ? 15 : S.p.nt === "n" ? 60 : 0), nf = S.p.nt === "u" ? 1.25 : S.p.nt === "n" ? 1.6 : 1; let E = S.p.mat === "ms" ? Math.min(290, (4 + (S.h.Eu - 4) / (1 + Math.exp(-(T - T50) / 9))) * nf) : S.p.mat === "al" ? 28 * nf : 5 * (S.p.nt === "n" ? 2 : 1); return S.p.tst === "I" ? E * 0.62 : E; },
  compute(S) { if (S.ph === undefined) this.reset(S); const al = (S.p.tst === "C" ? 140 : 85) * Math.PI / 180, WR = (S.p.tst === "C" ? 300 : 168) / (1 - Math.cos(al)), loss = S.h.loss, cb = Math.cos(al) + (this.E(S) + loss) / WR, be = Math.acos(Math.max(-1, Math.min(1, cb))); S.res = { al, WR, be, E: this.E(S), loss, A: 80 }; },
  step(S, dt) { S.t += dt; S.ph = Math.min(1, S.ph + dt * 0.7); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, cx = w * 0.32, cy = 30, L = h - 70, ph = S.ph, ang = ph < 0.5 ? q.al * (1 - ph * 2) : -q.be * (ph - 0.5) * 2;
    ctx.strokeStyle = "#e5e7eb"; ctx.beginPath(); ctx.arc(cx, cy, L, 0, Math.PI); ctx.stroke(); D.box(ctx, cx - 40, 8, 80, 12, "#334155");
    const bx = cx + L * Math.sin(ang), by = cy + L * Math.cos(ang); D.link(ctx, cx, cy, bx, by, "#475569", 5); D.box(ctx, bx - 16, by - 12, 32, 24, "#b91c1c", "#111");
    if (S.p.mat !== "none") { if (ph < 0.5) D.box(ctx, cx - 4, cy + L + 4, 8, 20, "#94a3b8", "#111"); else { D.box(ctx, cx - 14, cy + L + 14, 8, 10, "#94a3b8"); D.box(ctx, cx + 8, cy + L + 18, 8, 10, "#94a3b8"); } }
    D.pin(ctx, cx, cy, 5); const x = w * 0.62; D.text(ctx, "Release angle α = " + (q.al * 180 / Math.PI).toFixed(0) + "°", x, 30, { size: 12 }); if (ph >= 1) { D.text(ctx, "Swing-through β = " + (q.be * 180 / Math.PI).toFixed(1) + "°", x, 56, { size: 15, bold: true, color: "#c2410c" }); D.text(ctx, "fracture: " + (S.p.mat === "ms" ? (q.E > 60 ? "ductile (fibrous, bent)" : "brittle (crystalline, shiny)") : S.p.mat === "ci" ? "brittle" : S.p.mat === "none" ? "—" : "mixed"), x, 82, { size: 12 }); }
  },
  readouts: S => [["Release angle α", (S.res.al * 180 / Math.PI).toFixed(0), "°"], ["Swing-through angle β", S.ph >= 1 ? (S.res.be * 180 / Math.PI).toFixed(2) : "—", "°"], ["Pendulum WR", S.res.WR.toFixed(2), "J"]],
  plots: [{ id: "tr", title: "Energy absorbed vs temperature (your readings)", make: S => ({ xlabel: "T (°C)", ylabel: "E (J)", y0zero: true, series: [{ name: "readings", type: "scatter", pts: S.rows.filter(r => r[0] === S.p.tst && r[1] === S.p.mat && r[4] === S.p.nt + "/" + S.p.gr).map(r => { const al = (r[0] === "C" ? 140 : 85) * Math.PI / 180, WR = (r[0] === "C" ? 300 : 168) / (1 - Math.cos(al)); return [r[2], WR * (Math.cos(r[3] * Math.PI / 180) - Math.cos(al)) - S.res.loss]; }) }] }) }],
  record: { cols: ["test", "material", "T (°C)", "β (°)", "notch/steel"], dp: [null, null, 0, 2, null], row: S => S.ph >= 1 ? [S.p.tst, S.p.mat, S.p.T, VLab.meas(S.res.be * 180 / Math.PI, .1, .1), S.p.nt + "/" + S.p.gr] : null, note: "Record after the swing. Do a free swing first to find the friction loss." },
  checks: [{ label: "Friction loss in a free swing", unit: "J", answer: S => S.res.loss, tol: .25 }, { label: "Energy absorbed by the specimen", unit: "J", answer: S => S.res.E, tol: .05, abs: false }, { label: "Impact strength (Charpy area 80 mm²)", unit: "J/mm²", answer: S => S.res.E / 80, tol: .06 }],
  viva: [["Why is a notch used?", "It concentrates stress and creates triaxial stress, so the test reveals notch sensitivity and brittle tendency."],
    ["What is the ductile–brittle transition?", "Below a certain temperature, body-centred cubic steels absorb much less energy and fracture by cleavage."],
    ["Why did the Titanic's hull plates matter here?", "The steel was brittle in near-freezing water; low impact energy contributed to the fractures."],
    ["Why don't aluminium alloys show a sharp transition?", "Face-centred cubic metals stay ductile at low temperature."]]
});
