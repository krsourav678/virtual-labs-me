VLab.lab({
  id: "lmtd-correction-factor", no: "33", title: "Shell-and-Tube Exchangers: LMTD Correction Factor F", unit: "Unit 9 · Heat exchangers",
  blurb: "Enter four temperatures to get P, R and F for 1- and 2-shell-pass exchangers. Temperature cross, F < 0.75 warning, area sizing.",
  aim: "To evaluate the LMTD <b>correction factor F</b> for shell-and-tube exchangers from the terminal temperatures, to understand the <b>temperature cross</b> problem, and to size the exchanger area.",
  theory: `<div class="eq">q = U A F ΔT<sub>lm,cf</sub> &nbsp; (ΔT<sub>lm</sub> computed as if the exchanger were pure counter-flow)</div>
  <div class="eq">P = (t₂ − t₁)/(T₁ − t₁) &nbsp; (tube-side effectiveness) &nbsp;&nbsp; R = (T₁ − T₂)/(t₂ − t₁) &nbsp; (capacity ratio)</div>
  <div class="eq">1 shell pass, 2,4,… tube passes: F = [√(R²+1)/(R−1)]·ln[(1−P)/(1−PR)] / ln{[2 − P(R+1−√(R²+1))]/[2 − P(R+1+√(R²+1))]}</div>
  <p>For N shell passes, compute F with the per-shell P₁ = [1 − X<sup>1/N</sup>]/[R − X<sup>1/N</sup>], X = (1−PR)/(1−P).</p>
  <p class="note">Rule of thumb: F below about 0.75 means the design is on the steep part of the chart, where a small change in conditions makes F collapse, or there is no solution at all (a temperature cross). Add a second shell pass.</p>`,
  procedure: ["Enter the four terminal temperatures (T = shell side, t = tube side).", "Read P, R and F. Locate the point on the chart.", "Push t₂ upward until F falls below 0.75, then switch to 2 shell passes.", "Size the area for the given q and U."],
  params: [{ id: "T1", label: "Shell inlet T₁", unit: "°C", min: 50, max: 300, step: 1, value: 160 },
    { id: "T2", label: "Shell outlet T₂", unit: "°C", min: 20, max: 300, step: 1, value: 90 },
    { id: "t1", label: "Tube inlet t₁", unit: "°C", min: 5, max: 150, step: 1, value: 30 },
    { id: "t2", label: "Tube outlet t₂", unit: "°C", min: 10, max: 250, step: 1, value: 80 },
    { id: "ns", label: "Shell passes", type: "seg", options: [[1, "1 shell"], [2, "2 shells"]], value: 1 },
    { id: "q", label: "Duty q", unit: "kW", min: 10, max: 2000, step: 10, value: 500 },
    { id: "U", label: "U", unit: "W/m²K", min: 50, max: 2000, step: 10, value: 400 }],
  F1(P, R) { if (P <= 0) return 1; const s = Math.sqrt(R * R + 1); if (Math.abs(R - 1) < 1e-4) { const a = 2 - P * (2 - Math.SQRT2), b = 2 - P * (2 + Math.SQRT2); if (b <= 0) return NaN; return (P * Math.SQRT2 / (1 - P)) / Math.log(a / b); } const num = s / (R - 1) * Math.log((1 - P) / (1 - P * R)); const a = 2 - P * (R + 1 - s), b = 2 - P * (R + 1 + s); if (b <= 0 || (1 - P * R) <= 0) return NaN; return num / Math.log(a / b); },
  FN(P, R, N) { if (N === 1) return this.F1(P, R); if (P <= 0) return 1; let P1; if (Math.abs(R - 1) < 1e-4) P1 = P / (N - (N - 1) * P); else { const X = Math.pow((1 - P * R) / (1 - P), 1 / N); P1 = (1 - X) / (R - X); } return this.F1(P1, R); },
  compute(S) { const { T1, T2, t1, t2 } = S.p, P = (t2 - t1) / (T1 - t1), R = (T1 - T2) / (t2 - t1); const d1 = T1 - t2, d2 = T2 - t1; const lm = Math.abs(d1 - d2) < 1e-6 ? d1 : (d1 - d2) / Math.log(d1 / d2); const F = this.FN(P, R, +S.p.ns); S.res = { P, R, F, lm, A: S.p.q * 1000 / (S.p.U * F * lm), cross: t2 > T2, valid: T1 > T2 && t2 > t1 && T1 > t2 && T2 > t1 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 40, x1 = w - 40, y0 = 40, y1 = h - 40, r = S.res;
    D.box(ctx, x0, y0, x1 - x0, y1 - y0, "#f8fafc", "#475569", 2);
    const n = +S.p.ns; if (n === 2) { ctx.strokeStyle = "#475569"; ctx.beginPath(); ctx.moveTo(x0, (y0 + y1) / 2); ctx.lineTo(x1 - 50, (y0 + y1) / 2); ctx.stroke(); }
    for (let k = 0; k < 5; k++) { const y = y0 + 14 + k * (y1 - y0 - 28) / 4; ctx.strokeStyle = "#1d4ed8"; ctx.beginPath(); ctx.moveTo(x0 - 10, y); ctx.lineTo(x1 + 10, y); ctx.stroke(); }
    for (let k = 0; k < 5; k++) { const X = x0 + 40 + k * (x1 - x0 - 80) / 4; ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X, k % 2 ? y0 : y1); ctx.lineTo(X, k % 2 ? y1 - 30 : y0 + 30); ctx.stroke(); ctx.lineWidth = 1; }
    D.text(ctx, "shell in T₁ = " + S.p.T1 + "°C", x0, y0 - 14, { size: 11, color: "#b91c1c", bold: true }); D.text(ctx, "shell out T₂ = " + S.p.T2 + "°C", x1, y1 + 16, { size: 11, color: "#b91c1c", bold: true, align: "right" });
    D.text(ctx, "tube in t₁ = " + S.p.t1 + "°C", x0, y1 + 16, { size: 11, color: "#1d4ed8", bold: true }); D.text(ctx, "tube out t₂ = " + S.p.t2 + "°C", x1, y0 - 14, { size: 11, color: "#1d4ed8", bold: true, align: "right" });
    const msg = !r.valid ? "Impossible temperatures (check the inputs)" : !Number.isFinite(r.F) ? "NO SOLUTION: temperature cross too large. Add shell passes" : r.F < 0.75 ? "F = " + r.F.toFixed(3) + "  ⚠ below 0.75: risky design" : "F = " + r.F.toFixed(3) + "  ✓";
    D.text(ctx, msg, w / 2, (y0 + y1) / 2 - (n === 2 ? 14 : 0), { align: "center", size: 15, bold: true, color: !Number.isFinite(r.F) || r.F < .75 ? "#b91c1c" : "#047857", bg: "rgba(255,255,255,.9)" });
    if (r.cross) D.text(ctx, "temperature cross: t₂ > T₂", w / 2, (y0 + y1) / 2 + 22, { align: "center", size: 12, color: "#b45309", bg: "rgba(255,255,255,.9)" });
  },
  readouts: S => [["P", S.res.P.toFixed(4)], ["R", S.res.R.toFixed(4)], ["F", Number.isFinite(S.res.F) ? S.res.F.toFixed(4) : "no solution"], ["ΔT<sub>lm,cf</sub>", S.res.lm.toFixed(2), "K"], ["Area A = q/(UFΔT<sub>lm</sub>)", Number.isFinite(S.res.A) ? S.res.A.toFixed(2) : "—", "m²"], ["Energy balance: R = C<sub>t</sub>/C<sub>s</sub>", S.res.R.toFixed(3)]],
  plots: [{ id: "f", title: "F chart (" + "1 or 2 shell passes as selected)", make(S) { const Ps = VLab.linspace(0.001, 0.999, 300); const Rs = [0.2, 0.4, 0.6, 0.8, 1, 1.5, 2, 3, 4]; return { xlabel: "P", ylabel: "F", xlim: [0, 1], ylim: [0.5, 1.01], series: Rs.map(R => ({ name: "R=" + R, pts: Ps.map(P => [P, S.cfg.FN(P, R, +S.p.ns)]).filter(p => Number.isFinite(p[1]) && p[1] > 0.45), width: 1.3 })), marks: Number.isFinite(S.res.F) ? [{ x: S.res.P, y: S.res.F, color: "#111", r: 6, label: "you" }] : [], hlines: [{ y: 0.75, label: "0.75", color: "#b91c1c" }], legend: "right" }; }, height: 300 }],
  record: { cols: ["shells", "P", "R", "F", "A (m²)"], dp: [0, 4, 4, 4, 2], row: S => [+S.p.ns, S.res.P, S.res.R, S.res.F, S.res.A] },
  checks: [{ label: "P", unit: "", answer: S => S.res.P, tol: .01 }, { label: "R", unit: "", answer: S => S.res.R, tol: .01 }, { label: "Correction factor F", unit: "", answer: S => S.res.F, tol: .02 }, { label: "Required area", unit: "m²", answer: S => S.res.A, tol: .03 }],
  viva: [["Why is F always ≤ 1?", "Counter-flow gives the largest mean temperature difference for given terminal temperatures. Any other arrangement does worse."],
    ["What is a temperature cross and why is it a problem?", "It's when the cold outlet exceeds the hot outlet. In a 1-2 exchanger part of the area then transfers heat backwards, F drops steeply and soon no solution exists."],
    ["How do multiple shell passes help?", "They make the exchanger behave more like pure counter-flow, which raises F."],
    ["Does F depend on which fluid is on the shell side?", "No. P and R swap roles symmetrically, and F is the same."]]
});
