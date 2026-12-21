VLab.lab({
  id: "grain-size-measurement", no: "7", title: "Metallography: Measuring ASTM Grain Size", unit: "Unit 4 · Microstructure", std: true,
  blurb: "An etched micrograph of your specimen at 100×. Count grains in a known area or count intercepts on test lines, and find the ASTM grain size number. See how it changes with annealing time.",
  aim: "To determine the <b>ASTM grain size number</b> of a polycrystalline metal by the <b>planimetric (counting)</b> and <b>line-intercept</b> methods.",
  theory: `<div class="eq">ASTM: N = 2<sup>G − 1</sup>, where N = grains per square inch at 100× magnification</div>
  <div class="eq">Mean linear intercept ℓ̄ = L<sub>true</sub> / number of intercepts; &nbsp; G ≈ −6.644 log₁₀(ℓ̄ in mm) − 3.288</div>
  <p>A larger G means finer grains. The field shown is 1 inch × 1 inch (645 mm²) at 100× (true size 0.254 mm × 0.254 mm). Count grains cut by the frame edges as half.</p>
  <p>Grain growth during annealing follows d² − d₀² = kt.</p>`,
  procedure: ["Count the grains fully inside the square and those cut by its edges (count as ½).", "Compute N and G.", "Count the grain boundaries crossed by the test lines. Compute ℓ̄ and G.", "Change the annealing time and see the grain size grow."],
  hidden: r => ({ d0: r.range(0.012, 0.02), seed: r.int(1, 9999) }),
  params: [{ id: "t", label: "Annealing time at 700 °C", unit: "min", min: 0, max: 120, step: 10, value: 0 }, { id: "lines", label: "Show test lines", type: "check", value: true }],
  compute(S) { const d = Math.sqrt(S.h.d0 ** 2 + 2.5e-6 * S.p.t), field = 0.254, n = Math.max(4, Math.round((field / d) ** 2 * 1.0)); let seed = S.h.seed + S.p.t; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; const pts = []; for (let i = 0; i < n * 1.7; i++) pts.push([rnd() * 1.3 - 0.15, rnd() * 1.3 - 0.15]); S.res = { d, pts, nIn: n }; },
  cell(x, y, P) { let b = 1e9, b2 = 1e9, k = -1; P.forEach((p, i) => { const dd = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (dd < b) { b2 = b; b = dd; k = i; } else if (dd < b2) b2 = dd; }); return [k, Math.sqrt(b2) - Math.sqrt(b)]; },
  draw(ctx, w, h, S) { const D = VLab.draw, s = Math.min(w, h) - 30, x0 = (w - s) / 2, y0 = 15, img = ctx.createImageData(Math.round(s), Math.round(s)), P = S.res.pts, res = 2;
    for (let j = 0; j < s; j += res) for (let i = 0; i < s; i += res) { const [k, e] = this.cell(i / s, j / s, P), edge = e < 0.006, g = edge ? 40 : 190 + (k * 37) % 50; for (let a = 0; a < res; a++) for (let b = 0; b < res; b++) { const idx = ((j + a) * Math.round(s) + i + b) * 4; if (idx < img.data.length) { img.data[idx] = g; img.data[idx + 1] = g - (edge ? 0 : 6); img.data[idx + 2] = g - (edge ? 0 : 18); img.data[idx + 3] = 255; } } }
    ctx.putImageData(img, x0, y0); ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, s, s); ctx.lineWidth = 1;
    if (S.p.lines) { ctx.strokeStyle = "#2563eb"; [0.25, 0.5, 0.75].forEach(f => { ctx.beginPath(); ctx.moveTo(x0, y0 + s * f); ctx.lineTo(x0 + s, y0 + s * f); ctx.stroke(); }); }
    D.text(ctx, "100×   field = 1 in²", x0 + 4, y0 + s + 11, { size: 10.5 }); },
  canvasH: 340,
  intercepts(S) { const P = S.res.pts; let c = 0; [0.25, 0.5, 0.75].forEach(f => { let last = this.cell(0, f, P)[0]; for (let x = 0; x <= 1; x += 0.0015) { const k = this.cell(x, f, P)[0]; if (k !== last) { c++; last = k; } } }); return c; },
  readouts: S => [["Annealing time", S.p.t, "min"], ["Test-line length (true)", (3 * 0.254).toFixed(3), "mm"]],
  record: { cols: ["t (min)", "intercepts on 3 lines", "ℓ̄ (mm)"], dp: [0, 0, 4], button: "Record intercept count", row: S => { const c = S.cfg.intercepts(S); return [S.p.t, c, 3 * 0.254 / c]; } },
  checks: [{ label: "ASTM grain size number G (line-intercept method)", unit: "", answer: S => { const c = S.cfg.intercepts(S), l = 3 * 0.254 / c; return -6.644 * Math.log10(l) - 3.288; }, tol: 0.4, abs: true }],
  viva: [["Why does fine grain size improve strength?", "Grain boundaries block dislocations (Hall–Petch: σ<sub>y</sub> = σ₀ + kd<sup>−½</sup>)."],
    ["Why do grains grow during annealing?", "Boundaries have energy; reducing total boundary area lowers the free energy."],
    ["How is a specimen prepared for metallography?", "Cut, mount, grind on finer papers, polish with diamond/alumina, then etch (e.g. 2% nital for steel)."],
    ["Why does etching reveal boundaries?", "Boundaries are higher-energy regions and dissolve faster, forming grooves that scatter light."]]
});
