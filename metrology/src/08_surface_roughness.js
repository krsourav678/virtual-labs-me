VLab.lab({
  id: "surface-roughness", no: "8", title: "Surface Roughness: Ra, Rq and Rz from a Stylus Trace", unit: "Unit 4 · Surface finish",
  blurb: "Trace turned, milled, ground and lapped surfaces with a stylus profilometer. Compute Ra, Rq and Rz from the profile, and see how feed and nose radius set the finish in turning.",
  aim: "To measure <b>surface roughness</b> parameters Ra, Rq and Rz from a stylus profile, and to relate the roughness of a turned surface to <b>feed</b> and <b>tool nose radius</b>.",
  theory: `<div class="eq">Ra = (1/L)∫|y| dx &nbsp;&nbsp; Rq = √[(1/L)∫y² dx] &nbsp;&nbsp; Rz = average of (highest peak − lowest valley) over 5 sampling lengths</div>
  <p>y is measured from the <b>mean line</b> of the profile over the evaluation length. For turning with a round-nosed tool, the theoretical peak-to-valley height and Ra are:</p>
  <div class="eq">R<sub>t</sub> = f²/(8r), &nbsp; Ra ≈ f²/(32√3 r) ≈ 0.0321 f²/r</div>
  <p>Typical Ra (µm): rough turning 6–25, finish turning 0.8–6, grinding 0.1–1.6, lapping 0.025–0.2.</p>`,
  procedure: ["Choose a process. For turning, set the feed and nose radius.", "Trace the surface and read the profile (5 sampling lengths of 0.8 mm).", "Compute Ra and Rz from the readings (the lab also does this).", "Compare the turned surface with f²/(8r) and with the other processes."],
  hidden: r => ({ s: r.int(1, 1000) }),
  params: [{ id: "pr", label: "Process", type: "seg", options: [["turn", "Turning"], ["mill", "Face milling"], ["grind", "Grinding"], ["lap", "Lapping"]], value: "turn", reset: true }, { id: "f", label: "Turning feed f", unit: "mm/rev", min: 0.05, max: 0.5, step: 0.01, value: 0.2 }, { id: "r", label: "Tool nose radius r", unit: "mm", min: 0.2, max: 1.6, step: 0.2, value: 0.8 }],
  prof(S) { let seed = S.h.s * 7919 + { turn: 1, mill: 2, grind: 3, lap: 4 }[S.p.pr]; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; }; const N = 2000, L = 4, y = [];
    for (let i = 0; i < N; i++) { const x = i / N * L; let v; if (S.p.pr === "turn") { const f = S.p.f, r = S.p.r, u = ((x % f) + f) % f - f / 2; v = (r - Math.sqrt(Math.max(0, r * r - u * u))) * 1000 + rnd() * 0.15 * (1 + f * 4); } else if (S.p.pr === "mill") v = 1.6 * Math.abs(Math.sin(x * Math.PI / 0.35)) + rnd() * 0.6; else if (S.p.pr === "grind") v = rnd() * 1.4 + 0.3 * Math.sin(x * 37) + rnd() * 0.5; else v = rnd() * 0.25 + rnd() * 0.1; y.push(v); }
    for (let k = 0; k < 2; k++) { const sm = y.map((_, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - 3); j <= Math.min(N - 1, i + 3); j++) { s += y[j]; n++; } return s / n; }); if (S.p.pr !== "turn") y.splice(0, N, ...sm); } const m = y.reduce((a, b) => a + b, 0) / N; return y.map(v => v - m); },
  compute(S) { const y = this.prof(S), N = y.length, Ra = y.reduce((s, v) => s + Math.abs(v), 0) / N, Rq = Math.sqrt(y.reduce((s, v) => s + v * v, 0) / N); let Rz = 0; for (let k = 0; k < 5; k++) { const seg = y.slice(k * N / 5, (k + 1) * N / 5); Rz += Math.max(...seg) - Math.min(...seg); } Rz /= 5; S.res = { y, Ra, Rq, Rz, Rt: S.p.f ** 2 / (8 * S.p.r) * 1000, Rath: 0.0321 * S.p.f ** 2 / S.p.r * 1000 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, y = S.res.y, A = Math.max(...y.map(Math.abs)) * 1.2 || 1, cy = h / 2, sc = (h * 0.4) / A; ctx.strokeStyle = "#cbd5e1"; ctx.beginPath(); ctx.moveTo(10, cy); ctx.lineTo(w - 10, cy); ctx.stroke(); for (let k = 1; k < 5; k++) { const x = 10 + (w - 20) * k / 5; ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, h - 20); ctx.stroke(); }
    ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 1.2; ctx.beginPath(); y.forEach((v, i) => { const X = 10 + (w - 20) * i / y.length, Y = cy - v * sc; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); ctx.lineWidth = 1;
    D.text(ctx, "vertical scale ±" + A.toFixed(2) + " µm · horizontal 4 mm (5 × 0.8 mm)", 10, 14, { size: 11, color: "#6b7280" }); D.text(ctx, "mean line", w - 14, cy - 8, { align: "right", size: 10, color: "#6b7280" });
  },
  canvasH: 220,
  readouts: S => [["Ra (instrument)", S.res.Ra.toFixed(3), "µm"], ["Rq", S.res.Rq.toFixed(3), "µm"], ["Rz", S.res.Rz.toFixed(3), "µm"]].concat(S.p.pr === "turn" ? [["Theoretical Rt = f²/8r", S.res.Rt.toFixed(2), "µm"]] : []),
  record: { cols: ["process", "f", "r", "Ra (µm)", "Rz (µm)"], dp: [null, 2, 1, 3, 3], row: S => [S.p.pr, S.p.pr === "turn" ? S.p.f : "–", S.p.pr === "turn" ? S.p.r : "–", S.res.Ra, S.res.Rz] },
  plots: [{ id: "f", title: "Turning: Ra vs feed (your readings)", make: S => ({ xlabel: "feed (mm/rev)", ylabel: "Ra (µm)", series: [{ name: "readings", type: "scatter", pts: S.rows.filter(r => r[0] === "turn").map(r => [r[1], r[3]]) }, { name: "0.0321 f²/r (r = current)", pts: VLab.linspace(0.05, 0.5, 40).map(f => [f, 0.0321 * f * f / S.p.r * 1000]) }] }) }],
  checks: [{ label: "Theoretical peak-to-valley height for turning, f²/(8r)", unit: "µm", answer: S => S.p.pr === "turn" ? S.res.Rt : NaN, tol: .01, unavailable: "select turning" }, { label: "Ratio Rq/Ra for this profile", unit: "", answer: S => S.res.Rq / S.res.Ra, tol: .03 }],
  viva: [["Why is Ra the most widely used parameter?", "It is a stable average, easy to measure, but it doesn't distinguish peaks from valleys."],
    ["How can a turned finish be improved?", "Lower feed, larger nose radius, higher cutting speed, sharper tool and cutting fluid."],
    ["What is the cut-off length?", "The sampling length that separates roughness from waviness (commonly 0.8 mm)."],
    ["Why does Rq exceed Ra?", "Squaring weights large deviations more; for a sine wave Rq/Ra = 1.11."]]
});
