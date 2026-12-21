VLab.lab({
  id: "measurement-statistics", no: "13", title: "Statistical Analysis of Repeated Measurements", unit: "Unit 7 · Errors and uncertainty",
  blurb: "Measure the same shaft many times. Mean, standard deviation, standard error, 95% confidence interval, histogram against the normal curve, and Chauvenet's criterion to reject a suspect reading.",
  aim: "To analyse repeated measurements statistically, estimate the <b>uncertainty</b> of the mean, and apply <b>Chauvenet's criterion</b> to reject outliers.",
  theory: `<div class="eq">Mean x̄ = Σx/n, &nbsp; sample SD s = √[Σ(x − x̄)²/(n − 1)], &nbsp; standard error s<sub>x̄</sub> = s/√n</div>
  <div class="eq">95% confidence interval ≈ x̄ ± t·s/√n (t ≈ 2.09 for n = 20, 1.98 for n = 100)</div>
  <div class="eq">Chauvenet: reject a reading if n·P(|z| ≥ |x − x̄|/s) &lt; 0.5</div>
  <p>Random errors scatter readings about the mean and are reduced by averaging; systematic errors (e.g. a zero error) shift them all and are not.</p>`,
  procedure: ["Take n readings of the shaft diameter (press Record repeatedly, or use the batch button).", "Compute the mean, SD and standard error.", "Plot a histogram and compare it with a normal curve.", "Test the most distant reading with Chauvenet's criterion. Recompute without it if rejected."],
  hidden: r => ({ mu: r.range(24.95, 25.05), s: r.range(0.004, 0.009), out: r.range(4, 6) * (r.int(0, 1) ? 1 : -1), seed: r.int(1, 99999) }),
  params: [{ id: "n", label: "Number of readings to take in one batch", min: 5, max: 200, step: 5, value: 20 }, { id: "take", label: "Take batch now", type: "check", value: false }],
  init(S) { S.data = []; },
  reset(S) { S.data = []; },
  compute(S) { if (S.p.take) { let seed = S.h.seed; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; S.data = []; for (let i = 0; i < S.p.n; i++) { const g = Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd()); S.data.push(Math.round((S.h.mu + S.h.s * g) * 1000) / 1000); } S.data[Math.floor(S.p.n / 2)] = Math.round((S.h.mu + S.h.out * S.h.s) * 1000) / 1000; S.set("take", false); }
    const d = S.data, n = d.length; if (n < 2) { S.res = { n }; return; } const m = d.reduce((a, b) => a + b, 0) / n, s = Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)), far = d.reduce((a, b) => Math.abs(b - m) > Math.abs(a - m) ? b : a), z = Math.abs(far - m) / s;
    const erfc = x => { const t = 1 / (1 + 0.5 * x), y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return y; }, Pz = erfc(z / Math.SQRT2), rej = n * Pz < 0.5;
    const d2 = rej ? d.filter((v, i) => i !== d.indexOf(far)) : d, m2 = d2.reduce((a, b) => a + b, 0) / d2.length, s2 = Math.sqrt(d2.reduce((a, b) => a + (b - m2) ** 2, 0) / (d2.length - 1));
    S.res = { n, m, s, se: s / Math.sqrt(n), far, z, nP: n * Pz, rej, m2, s2 }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res; if (q.n < 2) { D.text(ctx, "Tick ‘Take batch now’ to collect readings.", 14, 30, { size: 14, bold: true }); return; } D.text(ctx, "Readings (mm):", 10, 16, { size: 12, bold: true }); const cols = Math.floor((w - 20) / 60); S.data.slice(0, cols * Math.floor((h - 60) / 16)).forEach((v, i) => D.text(ctx, v.toFixed(3), 10 + (i % cols) * 60, 36 + Math.floor(i / cols) * 16, { size: 11, color: v === q.far ? "#b91c1c" : "#111", bold: v === q.far }));
    D.text(ctx, "Most distant reading " + q.far.toFixed(3) + " (z = " + q.z.toFixed(2) + ", n·P = " + q.nP.toFixed(3) + ") → " + (q.rej ? "REJECT" : "keep"), 10, h - 12, { size: 12.5, bold: true, color: q.rej ? "#b91c1c" : "#15803d" }); },
  canvasH: 240,
  readouts: S => S.res.n < 2 ? [["Readings", S.res.n]] : [["n", S.res.n], ["Mean", S.res.m.toFixed(4), "mm"], ["SD", S.res.s.toFixed(4), "mm"], ["Standard error", S.res.se.toFixed(5), "mm"]],
  plots: [{ id: "h", title: "Histogram and normal curve", make(S) { const q = S.res; if (q.n < 2) return { series: [] }; const lo = q.m - 4 * q.s, bw = q.s / 2, bins = new Array(16).fill(0); S.data.forEach(v => { const k = Math.floor((v - lo) / bw); if (k >= 0 && k < 16) bins[k]++; }); return { xlabel: "diameter (mm)", ylabel: "count", series: [{ name: "readings", fill: true, pts: bins.flatMap((c, k) => [[lo + k * bw, c], [lo + (k + 1) * bw, c]]) }, { name: "normal", pts: VLab.linspace(lo, lo + 8 * q.s, 100).map(x => [x, q.n * bw / (q.s * Math.sqrt(2 * Math.PI)) * Math.exp(-((x - q.m) ** 2) / (2 * q.s * q.s))]) }] }; } }],
  record: { cols: ["n", "mean (mm)", "SD (mm)"], dp: [0, 4, 4], row: S => S.res.n >= 2 ? [S.res.n, S.res.m, S.res.s] : null },
  checks: [{ label: "Mean of all readings", unit: "mm", answer: S => S.res.n >= 2 ? S.res.m : NaN, tol: .0002, abs: true, unavailable: "take readings" }, { label: "Sample standard deviation", unit: "mm", answer: S => S.res.n >= 2 ? S.res.s : NaN, tol: .02, unavailable: "take readings" }, { label: "Mean after applying Chauvenet's criterion", unit: "mm", answer: S => S.res.n >= 2 ? S.res.m2 : NaN, tol: .0002, abs: true, unavailable: "take readings" }],
  viva: [["Why divide by n − 1 for the sample SD?", "One degree of freedom is used up in estimating the mean; n − 1 gives an unbiased variance."],
    ["How does taking more readings help?", "The standard error of the mean falls as 1/√n; the SD of individual readings doesn't."],
    ["Can averaging remove systematic errors?", "No. Only calibration or correction removes them."],
    ["Why apply Chauvenet's criterion only once?", "Repeated application keeps rejecting valid readings and artificially shrinks the spread."]]
});
