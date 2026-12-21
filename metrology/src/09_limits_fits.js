VLab.lab({
  id: "limits-and-fits", no: "9", title: "Limits, Fits and Tolerances (ISO System)", unit: "Unit 5 · Limits, fits and gauges",
  blurb: "Choose a basic size, a hole grade and a shaft letter. See the tolerance zones to scale, the maximum and minimum clearance or interference, and the gauge sizes.",
  aim: "To determine the <b>limits of size</b>, <b>tolerances</b> and the type of <b>fit</b> for hole-basis ISO fits, and to find the sizes of the GO and NO-GO gauges.",
  theory: `<p>Hole basis: the hole has fundamental deviation H (lower deviation EI = 0). The shaft letter sets its fundamental deviation; the grade (IT number) sets its tolerance.</p>
  <div class="eq">Max clearance = Hole<sub>max</sub> − Shaft<sub>min</sub> &nbsp;&nbsp; Min clearance = Hole<sub>min</sub> − Shaft<sub>max</sub> (negative = interference)</div>
  <p>Clearance fit: min clearance ≥ 0. Interference fit: max clearance ≤ 0. Otherwise transition. Gauges (Taylor's principle): GO plug = hole minimum, NO-GO plug = hole maximum; GO ring/snap = shaft maximum, NO-GO = shaft minimum (gauge-maker's tolerance ignored here).</p>
  <p>Data from ISO 286 for sizes 18–30, 30–50 and 50–80 mm.</p>`,
  procedure: ["Choose a basic size and a fit (e.g. 40 H7/g6).", "Look up IT grades and the fundamental deviation; write the limits.", "Compute the maximum and minimum clearance and classify the fit.", "Write the GO and NO-GO gauge sizes for the hole and the shaft."],
  params: [{ id: "D", label: "Basic size", unit: "mm", min: 20, max: 80, step: 1, value: 40 }, { id: "H", label: "Hole grade", type: "seg", options: [["7", "H7"], ["8", "H8"]], value: "7" }, { id: "s", label: "Shaft", type: "select", options: [["f7", "f7 (running)"], ["g6", "g6 (sliding)"], ["h6", "h6 (locational)"], ["k6", "k6 (transition)"], ["m6", "m6 (transition)"], ["n6", "n6 (transition)"], ["p6", "p6 (press)"], ["s6", "s6 (heavy press)"]], value: "g6" }],
  T: { r1: { IT6: 13, IT7: 21, IT8: 33, f: -20, g: -7, h: 0, k: 2, m: 8, n: 15, p: 22, s: 35 }, r2: { IT6: 16, IT7: 25, IT8: 39, f: -25, g: -9, h: 0, k: 2, m: 9, n: 17, p: 26, s: 43 }, r3: { IT6: 19, IT7: 30, IT8: 46, f: -30, g: -10, h: 0, k: 2, m: 11, n: 20, p: 32, s: 53 } },
  compute(S) { const D = S.p.D, t = D <= 30 ? this.T.r1 : D <= 50 ? this.T.r2 : this.T.r3, ITh = t["IT" + S.p.H], L = S.p.s[0], g = +S.p.s[1], ITs = t["IT" + g], fd = t[L], upper = "fgh".includes(L), es = upper ? fd : fd + ITs, ei = upper ? fd - ITs : fd;
    const hmin = D, hmax = D + ITh / 1000, smax = D + es / 1000, smin = D + ei / 1000, cmax = (hmax - smin) * 1000, cmin = (hmin - smax) * 1000; S.res = { ITh, ITs, es, ei, hmin, hmax, smin, smax, cmax, cmin, type: cmin >= 0 ? "Clearance" : cmax <= 0 ? "Interference" : "Transition" }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, zl = h * 0.5, sc = (h * 0.35) / Math.max(60, q.ITh, Math.abs(q.es), Math.abs(q.ei)), Y = um => zl - um * sc;
    ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(20, zl); ctx.lineTo(w - 20, zl); ctx.stroke(); D.text(ctx, "zero line (basic size " + S.p.D + " mm)", 24, zl + 12, { size: 11 });
    ctx.fillStyle = "rgba(37,99,235,.35)"; ctx.fillRect(w * 0.25, Y(q.ITh), w * 0.15, q.ITh * sc); D.text(ctx, "H" + S.p.H, w * 0.325, Y(q.ITh) - 10, { align: "center", size: 12, bold: true, color: "#1d4ed8" });
    ctx.fillStyle = "rgba(220,38,38,.35)"; ctx.fillRect(w * 0.55, Y(q.es), w * 0.15, (q.es - q.ei) * sc); D.text(ctx, S.p.s, w * 0.625, Y(Math.max(q.es, 0)) - 10, { align: "center", size: 12, bold: true, color: "#b91c1c" });
    [[w * 0.25, 0, "0"], [w * 0.25, q.ITh, "+" + q.ITh], [w * 0.55, q.es, (q.es > 0 ? "+" : "") + q.es], [w * 0.55, q.ei, (q.ei > 0 ? "+" : "") + q.ei]].forEach(([x, v, l]) => D.text(ctx, l + " µm", x - 6, Y(v), { align: "right", size: 10.5 }));
    D.text(ctx, q.type + " fit", w - 20, 20, { align: "right", size: 16, bold: true, color: q.type === "Clearance" ? "#15803d" : q.type === "Interference" ? "#b91c1c" : "#a16207" });
  },
  canvasH: 260,
  readouts: S => [["Hole limits", S.res.hmin.toFixed(3) + " – " + S.res.hmax.toFixed(3), "mm"], ["Shaft limits", S.res.smin.toFixed(3) + " – " + S.res.smax.toFixed(3), "mm"], ["Max clearance", S.res.cmax.toFixed(0), "µm"], ["Min clearance", S.res.cmin.toFixed(0), "µm"]],
  record: { cols: ["fit", "max clearance (µm)", "min clearance (µm)", "type"], dp: [null, 0, 0, null], row: S => [S.p.D + " H" + S.p.H + "/" + S.p.s, S.res.cmax, S.res.cmin, S.res.type] },
  checks: [{ label: "Maximum clearance (negative = interference)", unit: "µm", answer: S => S.res.cmax, tol: 0.5, abs: true }, { label: "Minimum clearance (negative = maximum interference)", unit: "µm", answer: S => S.res.cmin, tol: 0.5, abs: true }, { label: "NO-GO plug gauge size for the hole", unit: "mm", answer: S => S.res.hmax, tol: .0005, abs: true }, { label: "GO ring gauge size for the shaft", unit: "mm", answer: S => S.res.smax, tol: .0005, abs: true }],
  viva: [["Why is the hole-basis system preferred?", "Holes are made with fixed-size tools (drills, reamers); varying the shaft is easier and cheaper."],
    ["State Taylor's principle of gauging.", "The GO gauge checks the maximum-material condition over the full form; the NO-GO gauge checks one dimension at a time at the least-material condition."],
    ["What is a transition fit used for?", "Accurate location where parts must be assembled with light pressure, e.g. gears and pulleys on shafts with keys."],
    ["Why does the tolerance grow with size?", "Manufacturing difficulty rises with size: the tolerance unit i ∝ ∛D."]]
});
