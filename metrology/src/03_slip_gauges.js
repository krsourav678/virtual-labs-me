VLab.lab({
  id: "slip-gauges", no: "3", title: "Slip Gauges: Building Up a Dimension", unit: "Unit 1 · Linear measurement", std: true,
  blurb: "Wring together gauges from an M112 set to make your target height with the fewest blocks. Learn the 'clear the last decimal first' method.",
  aim: "To build up a required dimension using the <b>minimum number of slip gauges</b> from an <b>M112</b> set, and to understand wringing.",
  theory: `<p>M112 set (mm): 1.0005 (1); 1.001–1.009 in 0.001 (9); 1.01–1.49 in 0.01 (49); 0.5–24.5 in 0.5 (49); 25, 50, 75, 100 (4).</p>
  <p><b>Method:</b> remove the last decimal place first with the smallest suitable gauge, then the next, and so on. Example 48.6385 = 1.0005 + 1.008 + 1.13 + 20.5 + 25. Each step reduces the remainder to a value another series can take.</p>
  <p>Gauges are <b>wrung</b> together (slid on with a twisting motion) so that molecular adhesion holds them with a negligible film.</p>`,
  procedure: ["Note your target dimension.", "Choose a gauge to clear the 4th decimal, then the 3rd, then the 2nd, then the 1st and the whole mm.", "Select the gauges in the stack. The total is shown.", "Check that you used the minimum number of gauges."],
  hidden: r => { const d4 = r.pick([0, 5]) / 10000, d3 = r.int(1, 9) / 1000, d2 = r.int(1, 48) / 100, h = r.int(1, 48) * 0.5, big = r.pick([0, 25, 50, 75]); return { T: Math.round((d4 > 0 ? 1.0005 : 0) * 10000 + (d3 ? (1 + d3) : 0) * 10000 + (1 + d2) * 10000 + h * 10000 + big * 10000) / 10000 }; },
  params: [1, 2, 3, 4, 5, 6].map(k => ({ id: "g" + k, label: "Gauge " + k, type: "select", options: [["0", "—"], ["1.0005", "1.0005"], ...Array.from({ length: 9 }, (_, i) => { const v = (1 + (i + 1) / 1000).toFixed(3); return [v, v]; }), ...Array.from({ length: 49 }, (_, i) => { const v = (1 + (i + 1) / 100).toFixed(2); return [v, v]; }), ...Array.from({ length: 49 }, (_, i) => { const v = ((i + 1) * 0.5).toFixed(1); return [v, v]; }), ["25", "25"], ["50", "50"], ["75", "75"], ["100", "100"]], value: "0" })),
  minimal(T) { let n = 0, rem = Math.round(T * 10000); const take = u => { rem -= u; n++; }; if (rem % 10 === 5) take(10005); const d3 = Math.floor(rem / 10) % 10; if (d3) take(10000 + d3 * 10); const d2 = Math.floor(rem / 100) % 100, v = d2 % 50; if (v) take(10000 + v * 100);
    let mm = rem / 10000; if (mm <= 0) return n; if (mm <= 24.5 || [25, 50, 75, 100].includes(mm)) return n + 1; while (mm > 124.5) { mm -= 100; n++; } const b = Math.min(100, Math.floor((mm - 0.5) / 25) * 25); return n + (b > 0 ? 1 : 0) + (mm - b > 0 ? (mm - b <= 24.5 || mm - b === 25 ? 1 : 2) : 0); },
  compute(S) { const used = [1, 2, 3, 4, 5, 6].map(k => +S.p["g" + k]).filter(v => v > 0), sum = used.reduce((a, b) => a + b, 0), dup = new Set(used.map(String)).size !== used.length; S.res = { used, sum, dup, ok: Math.abs(sum - S.h.T) < 5e-5, min: this.minimal(S.h.T) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res; D.text(ctx, "Target: " + S.h.T.toFixed(4) + " mm", 10, 22, { size: 18, bold: true, color: "#7c2d12" });
    let y = h - 20; const cx = w * 0.3, sc = Math.min(2.2, (h - 70) / Math.max(30, q.sum)); q.used.slice().reverse().forEach(v => { const hh = Math.max(8, v * sc); D.box(ctx, cx - 70, y - hh, 140, hh, "#e2e8f0", "#475569"); D.text(ctx, v.toFixed(v < 2 ? 4 : 1), cx, y - hh / 2, { align: "center", size: 11, bold: true }); y -= hh + 1; });
    D.text(ctx, "Stack total: " + q.sum.toFixed(4) + " mm", w * 0.58, 60, { size: 15, bold: true, color: q.ok ? "#15803d" : "#111" }); D.text(ctx, "Gauges used: " + q.used.length, w * 0.58, 86, { size: 13 }); if (q.dup) D.text(ctx, "⚠ the set has only one of each size", w * 0.58, 110, { size: 12, color: "#b91c1c", bold: true }); if (q.ok) D.text(ctx, q.used.length <= q.min ? "✓ exact, with the minimum number of gauges" : "✓ exact, but fewer gauges are possible", w * 0.58, 134, { size: 12.5, bold: true, color: "#15803d" });
  },
  canvasH: 260,
  readouts: S => [["Remainder", (S.h.T - S.res.sum).toFixed(4), "mm"]],
  record: { cols: ["stack", "total (mm)"], dp: [null, 4], row: S => [S.res.used.join(" + "), S.res.sum] },
  checks: [{ label: "Minimum number of gauges for your target", unit: "", answer: S => S.res.min, tol: 0.5, abs: true }],
  viva: [["What is wringing?", "Sliding lapped gauges together so they adhere by molecular attraction and air exclusion, with a film under 0.025 µm."],
    ["Why clear the last decimal first?", "Only a few gauges can produce the fine decimals; choosing them first leaves a remainder the coarser series can build."],
    ["What are calibration grades of slip gauges?", "Grade 00 (reference), 0 (inspection), 1 (tool room), 2 (workshop)."],
    ["Why use the fewest gauges?", "Each wringing joint and each gauge adds a small error."]]
});
