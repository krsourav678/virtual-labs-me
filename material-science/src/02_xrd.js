VLab.lab({
  id: "x-ray-diffraction", no: "2", title: "Miller Indices and X-Ray Diffraction (Bragg's Law)", unit: "Unit 1 · Crystal structure",
  blurb: "An X-ray diffractometer scan of an unknown cubic metal. Index the peaks using the selection rules for BCC and FCC, find the lattice parameter, and identify the metal.",
  aim: "To understand <b>Miller indices</b> and <b>Bragg's law</b>, index the peaks of a <b>powder diffraction pattern</b>, and determine the crystal structure and lattice parameter of an unknown cubic metal.",
  theory: `<div class="eq">Bragg: nλ = 2d sin θ, &nbsp; cubic: d<sub>hkl</sub> = a/√(h² + k² + l²)</div>
  <div class="eq">sin²θ ∝ (h² + k² + l²): &nbsp; BCC reflections have h + k + l even (sums 2, 4, 6, 8, 10 …); FCC have h, k, l all odd or all even (3, 4, 8, 11, 12 …)</div>
  <p>Divide every sin²θ by the first one. BCC gives ratios 1 : 2 : 3 : 4 : 5 : 6 …; FCC gives 1 : 1.33 : 2.67 : 3.67 : 4 … Cu Kα radiation, λ = 0.15406 nm.</p>`,
  procedure: ["Read the 2θ position of each peak.", "Compute sin²θ and the ratios to the first peak.", "Decide BCC or FCC and assign (hkl) to each peak.", "Find a from each peak and average. Identify the metal from the table: Al 0.4049, Cu 0.3615, Ni 0.3524, Fe 0.2866, Cr 0.2885, W 0.3165, Mo 0.3147 nm."],
  hidden: r => ({ m: r.pick(["Al", "Cu", "Ni", "Fe", "Cr", "W", "Mo"]) }),
  params: [{ id: "cur", label: "Cursor 2θ", unit: "°", min: 20, max: 120, step: 0.05, value: 40 }],
  M: { Al: ["fcc", 0.4049], Cu: ["fcc", 0.3615], Ni: ["fcc", 0.3524], Fe: ["bcc", 0.2866], Cr: ["bcc", 0.2885], W: ["bcc", 0.3165], Mo: ["bcc", 0.3147] },
  compute(S) { const [st, a] = this.M[S.h.m], lam = 0.15406, sums = st === "bcc" ? [2, 4, 6, 8, 10, 12, 14, 16] : [3, 4, 8, 11, 12, 16, 19, 20], hkl = { 2: "110", 3: "111", 4: st === "bcc" ? "200" : "200", 6: "211", 8: "220", 10: "310", 11: "311", 12: "222", 14: "321", 16: "400", 19: "331", 20: "420" }, P = [];
    sums.forEach(N => { const sn = lam * Math.sqrt(N) / (2 * a); if (sn < 1) { const tt = 2 * Math.asin(sn) * 180 / Math.PI; if (tt < 120) P.push({ tt, N, hkl: hkl[N], I: 100 / (1 + 0.15 * N) * (N === sums[0] ? 1 : 0.6) }); } });
    let near = P.reduce((b, p) => Math.abs(p.tt - S.p.cur) < Math.abs(b.tt - S.p.cur) ? p : b, P[0]); S.res = { st, a, P, near }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, x0 = 40, gw = w - 60, b = h - 30, X = t => x0 + gw * (t - 20) / 100;
    ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(x0, 20); ctx.lineTo(x0, b); ctx.lineTo(x0 + gw, b); ctx.stroke(); for (let t = 20; t <= 120; t += 10) D.text(ctx, String(t), X(t), b + 12, { align: "center", size: 10 }); D.text(ctx, "2θ (°)", x0 + gw - 30, b + 24, { size: 11 });
    ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 1.4; ctx.beginPath(); for (let t = 20; t <= 120; t += 0.05) { let I = 3 + 1.5 * Math.sin(t * 7); q.P.forEach(p => { I += p.I * Math.exp(-(((t - p.tt) / 0.18) ** 2)); }); const y = b - I * (b - 30) / 110; t === 20 ? ctx.moveTo(X(t), y) : ctx.lineTo(X(t), y); } ctx.stroke(); ctx.lineWidth = 1;
    ctx.strokeStyle = "#dc2626"; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(X(S.p.cur), 20); ctx.lineTo(X(S.p.cur), b); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, "cursor 2θ = " + S.p.cur.toFixed(2) + "°", X(S.p.cur) + 4, 28, { size: 11, color: "#dc2626", bold: true }); },
  canvasH: 260,
  readouts: S => [["Cursor", S.p.cur.toFixed(2), "°"], ["Nearest peak (read precisely)", S.res.near.tt.toFixed(2), "°"], ["Radiation", "Cu Kα, 0.15406 nm"]],
  record: { cols: ["peak 2θ (°)", "sin²θ"], dp: [2, 5], button: "Record nearest peak", row: S => [Math.round(S.res.near.tt * 100) / 100, Math.sin(S.res.near.tt / 2 * Math.PI / 180) ** 2] },
  checks: [{ label: "Lattice parameter a", unit: "nm", answer: S => S.res.a, tol: .003 }, { label: "h² + k² + l² of the first peak (BCC → 2, FCC → 3)", unit: "", answer: S => S.res.st === "bcc" ? 2 : 3, tol: 0.5, abs: true }, { label: "d-spacing of the first peak", unit: "nm", answer: S => S.res.a / Math.sqrt(S.res.st === "bcc" ? 2 : 3), tol: .003 }],
  viva: [["Why are some reflections missing in BCC and FCC patterns?", "Atoms at body or face centres scatter exactly out of phase for those planes (structure factor = 0)."],
    ["What are Miller indices?", "Reciprocals of the intercepts of a plane on the crystal axes, cleared of fractions."],
    ["Why use high-angle peaks for precise lattice parameters?", "The error in d from a 2θ error falls as cot θ; near 2θ = 180° it is smallest."],
    ["Why use powder samples?", "Random grain orientations ensure every plane family diffracts at its Bragg angle."]]
});
