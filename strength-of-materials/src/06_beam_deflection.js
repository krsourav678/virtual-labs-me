VLab.lab({
  id: "beam-deflection", no: "6", title: "Deflection of Beams and Maxwell's Reciprocal Theorem", unit: "Unit 2 · Beams", std: true,
  blurb: "Load a simply supported or cantilever beam, read the dial gauge anywhere along it, and find Young's modulus. Swap the load and gauge positions to check Maxwell's theorem.",
  aim: "To determine the <b>deflection</b> of simply supported and cantilever beams under a point load, to find <b>Young's modulus</b> of the beam material, and to verify <b>Maxwell's reciprocal theorem</b>.",
  theory: `<p>Simply supported beam of span L with load W at distance a from the left support (b = L − a). Deflection at x ≤ a:</p>
  <div class="eq">y(x) = W b x (L² − b² − x²)/(6EIL), &nbsp; (and the mirror expression for x &gt; a)</div>
  <div class="eq">Central load: y<sub>max</sub> = WL³/(48EI) &nbsp;&nbsp; Cantilever, end load: y<sub>max</sub> = WL³/(3EI)</div>
  <div class="eq">Cantilever, load at a, deflection at x ≥ a: y = Wa²(3x − a)/(6EI); at x ≤ a: y = Wx²(3a − x)/(6EI)</div>
  <p>Maxwell: the deflection at point 1 due to a load at point 2 equals the deflection at 2 due to the same load at 1. Beam: rectangular b × d (I = bd³/12), span 1 m.</p>
  <p><b>Choices:</b> the same bar is far stiffer on edge than flat, because I = bd³/12 depends on the cube of the depth in the plane of bending (a 25 × 6 strip is about 17 times stiffer on edge). Making the beam 1.5 times thicker cuts the deflection to 1/3.4. Use the b and d of the beam as you placed it.</p>`,
  procedure: ["Measure the beam's width and depth. Set the dial gauge to zero.", "Hang loads in steps at position a. Record the dial reading at x for each load.", "Plot load against deflection. Find E from the slope.", "Swap the load and dial positions and repeat to verify Maxwell's theorem."],
  hidden: r => ({ E: { st: r.range(195e3, 210e3), al: r.range(67e3, 72e3), wd: r.range(9e3, 12e3) } }),
  params: [{ id: "sup", label: "Support", type: "seg", options: [["ss", "Simply supported"], ["cn", "Cantilever"]], value: "ss" }, { id: "m", label: "Material", type: "seg", options: [["st", "Steel"], ["al", "Aluminium"], ["wd", "Timber"]], value: "st" },
    { id: "W", label: "Load W", unit: "N", min: 0, max: 100, step: 5, value: 40 }, { id: "a", label: "Load position a", unit: "mm", min: 100, max: 1000, step: 50, value: 500 }, { id: "x", label: "Dial gauge position x", unit: "mm", min: 100, max: 1000, step: 50, value: 500 },
    { id: "or", label: "Beam orientation", type: "seg", options: [["f", "Flat (wide face horizontal)"], ["e", "On edge"]], value: "f" },
    { id: "dp", label: "Beam thickness", type: "seg", options: [["0.75", "Thin (×0.75)"], ["1", "Standard"], ["1.5", "Thick (×1.5)"]], value: "1" }],
  sec: { st: [25, 6], al: [25, 8], wd: [40, 25] },
  sc(S) { const [b, d] = this.sec[S.p.m], f = +(S.p.dp || 1), dd = d * f; return S.p.or === "e" ? [dd, b] : [b, dd]; },
  y(S, a, x) { const [b, d] = this.sc(S), I = b * d ** 3 / 12, E = S.h.E[S.p.m], W = S.p.W, L = 1000; if (S.p.sup === "cn") { return x >= a ? W * a * a * (3 * x - a) / (6 * E * I) : W * x * x * (3 * a - x) / (6 * E * I); }
    a = Math.min(a, L - 1); const bb = L - a; if (x <= a) return W * bb * x * (L * L - bb * bb - x * x) / (6 * E * I * L); const xp = L - x; return W * a * xp * (L * L - a * a - xp * xp) / (6 * E * I * L); },
  compute(S) { const [b, d] = this.sc(S); S.res = { y: this.y(S, S.p.a, S.p.x), yr: this.y(S, S.p.x, S.p.a), I: b * d ** 3 / 12 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 40, x1 = w - 40, yb = h * 0.38, X = x => x0 + (x1 - x0) * x / 1000, ymax = Math.max(1e-6, ...VLab.linspace(0, 1000, 51).map(x => this.y(S, S.p.a, x))), sc = Math.min(60 / ymax, 8);
    ctx.strokeStyle = "#57534e"; ctx.lineWidth = 8; ctx.beginPath(); for (let i = 0; i <= 50; i++) { const x = i * 20; ctx.lineTo(X(x), yb + this.y(S, S.p.a, x) * sc); } ctx.stroke(); ctx.lineWidth = 1;
    if (S.p.sup === "ss") { D.ground(ctx, X(0), yb + 4); D.ground(ctx, X(1000), yb + 4); } else D.box(ctx, x0 - 24, yb - 40, 20, 80, "#334155");
    const ax = X(S.p.a), ay = yb + this.y(S, S.p.a, S.p.a) * sc; ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax, ay + 40); ctx.stroke(); D.box(ctx, ax - 14, ay + 40, 28, 12 + S.p.W / 5, "#334155"); D.text(ctx, S.p.W + " N", ax, ay + 62 + S.p.W / 5, { align: "center", size: 11 });
    const gx = X(S.p.x), gy = yb + this.y(S, S.p.a, S.p.x) * sc; ctx.fillStyle = "#fff"; ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.arc(gx, yb - 50, 16, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(gx, yb - 34); ctx.lineTo(gx, gy - 4); ctx.stroke();
    D.text(ctx, "dial " + S.res.y.toFixed(3) + " mm", gx, yb - 76, { align: "center", size: 12, bold: true, color: "#c2410c" }); D.text(ctx, "(deflection exaggerated ×" + sc.toFixed(1) + ")", w - 10, h - 10, { align: "right", size: 10, color: "#6b7280" });
  },
  readouts: S => [["Beam section b × d", S.cfg.sc(S).join(" × "), "mm"], ["Dial reading at x", S.res.y.toFixed(3), "mm"], ["Span", "1000", "mm"]],
  plots: [{ id: "w", title: "Load vs deflection (your readings at this a, x)", make(S) { const pts = S.rows.filter(r => r[0] === S.p.sup && r[1] === S.p.m && r[3] == S.p.a && r[4] == S.p.x).map(r => [r[5], r[2]]); return { xlabel: "deflection (mm)", ylabel: "W (N)", y0zero: true, series: [{ name: "readings", type: "scatter", pts }] }; } }],
  record: { cols: ["support", "material", "W (N)", "a (mm)", "x (mm)", "dial (mm)", "b × d (mm)"], dp: [null, null, 0, 0, 0, 3, null], row: S => [S.p.sup, S.p.m, S.p.W, S.p.a, S.p.x, VLab.meas(S.res.y, .003, .005), S.cfg.sc(S).join(" × ")] },
  checks: [{ label: "Young's modulus E of the beam", unit: "GPa", answer: S => S.h.E[S.p.m] / 1000, tol: .04 }, { label: "Second moment of area I of the beam as placed", unit: "mm⁴", answer: S => S.res.I, tol: .01 }, { label: "Deflection at x for the current load", unit: "mm", answer: S => S.res.y, tol: .03 }, { label: "Deflection at a with the load moved to x (Maxwell)", unit: "mm", answer: S => S.res.yr, tol: .03 }],
  viva: [["State Maxwell's reciprocal theorem.", "For a linear elastic structure, the deflection at point 1 due to a load at 2 equals the deflection at 2 due to the same load at 1."],
    ["Why does the timber beam need a much deeper section?", "Its E is about 1/20 that of steel; stiffness grows with d³, so a deeper beam compensates."],
    ["Where is the maximum deflection of a simply supported beam with an off-centre load?", "Between the load and mid-span, at x = √[(L² − b²)/3] from the far support."],
    ["Why is EI called flexural rigidity?", "Deflection is inversely proportional to it: it measures the beam's resistance to bending."]]
});
