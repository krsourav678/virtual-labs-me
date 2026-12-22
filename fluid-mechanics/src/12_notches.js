VLab.lab({
  id: "notches", no: "12", title: "Flow over Rectangular and V-Notches", unit: "Unit 4 · Flow measurement", std: true,
  blurb: "Hook gauge over a weir notch and a collecting tank. Find C_d and confirm the H^1.5 and H^2.5 laws.",
  aim: "To determine the <b>coefficient of discharge</b> of a rectangular notch and a 90° V-notch, and to verify the head–discharge laws.",
  theory: `<div class="eq">Rectangular (crest width b = 50 mm): Q<sub>th</sub> = (2/3) b √(2g) H<sup>3/2</sup></div>
  <div class="eq">V-notch (θ = 90°): Q<sub>th</sub> = (8/15) tan(θ/2) √(2g) H<sup>5/2</sup></div>
  <div class="eq">C<sub>d</sub> = Q<sub>act</sub>/Q<sub>th</sub>, &nbsp; Q<sub>act</sub> = A<sub>tank</sub>Δz/t (tank 0.5 × 0.5 m, Δz = 100 mm)</div>
  <p>H is measured with a hook gauge well upstream of the notch, as the difference between the water-surface reading and the crest (sill) reading.</p>
  <p class="note">The V-notch is more accurate at small flows because H changes more for a given change in Q (Q ∝ H<sup>2.5</sup>). That's why it's preferred for measuring low discharges.</p>
  <p><b>Choices:</b> for the rectangular notch Q = (2/3)C<sub>d</sub>b√(2g)H<sup>3/2</sup>, so a narrower notch gives a larger head for the same flow; for a V-notch of angle θ, Q = (8/15)C<sub>d</sub>tan(θ/2)√(2g)H<sup>5/2</sup>. A 60° notch is preferred for small flows because H is larger and easier to read. Always take the hook-gauge reading at the crest (zero) first — H is the difference.</p>`,
  procedure: ["Choose the notch. Record the hook-gauge reading at the crest (zero).", "Set a flow, wait for the level to steady, then record the hook-gauge reading and the time for a 100 mm rise in the tank.", "Repeat for 6 flows.", "Compute H, Q<sub>act</sub>, Q<sub>th</sub> and C<sub>d</sub>. Plot log Q against log H and find the exponent."],
  hidden: r => ({ cr: r.range(0.6, 0.65), cvn: r.range(0.57, 0.61), z0: r.range(80, 120) }),
  bb(S) { return +S.p.b / 1000; }, tt(S) { return Math.tan(+S.p.th / 2 * Math.PI / 180); }, cvt(S) { return S.h.cvn + (+S.p.th === 60 ? 0.01 : 0); },
  params: [{ id: "n", label: "Notch", type: "seg", options: [["rect", "Rectangular b = 50 mm"], ["v", "90° V-notch"]], value: "rect" },
    { id: "Q", label: "Supply valve (flow rate)", unit: "L/s", min: 0.2, max: 3, step: 0.02, value: 1.2 },
    { id: "b", label: "Rectangular notch width b", type: "seg", options: [["30", "30 mm"], ["50", "50 mm"], ["80", "80 mm"]], value: "50" },
    { id: "th", label: "V-notch angle", type: "seg", options: [["60", "60°"], ["90", "90°"]], value: "90" }],
  compute(S) { const Q = S.p.Q / 1000, g = 9.81; let H; if (S.p.n === "rect") H = Math.pow(Q / (S.h.cr * 2 / 3 * this.bb(S) * Math.sqrt(2 * g)), 2 / 3); else H = Math.pow(Q / (this.cvt(S) * 8 / 15 * this.tt(S) * Math.sqrt(2 * g)), 0.4); S.res = { H, t: 0.25 * 0.1 / Q, hook: S.h.z0 + H * 1000 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.35, base = h - 40, sc = Math.min(4, (h - 110) / 120), H = S.res.H * 1000;
    D.box(ctx, 20, 30, w * 0.6, base - 30, "#f1f5f9", "#475569", 2);
    const crest = base - 60; ctx.fillStyle = "rgba(59,130,246,.4)";
    ctx.fillRect(22, crest - H * sc, w * 0.6 - 4, base - crest + H * sc);
    ctx.fillStyle = "#cbd5e1"; ctx.beginPath();
    if (S.p.n === "rect") { ctx.rect(22, 30, cx - 25 * sc - 22, crest - 30); ctx.rect(cx + 25 * sc, 30, w * 0.6 + 20 - cx - 25 * sc - 2, crest - 30); }
    else { ctx.moveTo(22, 30); ctx.lineTo(cx - 90 * sc, 30); ctx.lineTo(cx, crest); ctx.lineTo(cx + 90 * sc, 30); ctx.lineTo(w * 0.6 + 18, 30); ctx.lineTo(w * 0.6 + 18, crest); ctx.lineTo(22, crest); }
    ctx.fill(); ctx.fillStyle = "#cbd5e1"; ctx.fillRect(22, crest, w * 0.6 - 4, base - crest);
    ctx.strokeStyle = "#111"; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(22, crest - H * sc); ctx.lineTo(w * 0.6 + 18, crest - H * sc); ctx.stroke(); ctx.setLineDash([]);
    D.text(ctx, "front view of the weir plate", 26, base + 14, { size: 10.5, color: "#6b7280" });
    const hx = w * 0.75; ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, 20); ctx.lineTo(hx, crest - H * sc); ctx.lineTo(hx - 8, crest - H * sc - 6); ctx.stroke(); ctx.lineWidth = 1;
    D.text(ctx, "hook gauge", hx + 8, 30, { size: 11 }); D.text(ctx, S.res.hook.toFixed(1) + " mm", hx + 8, 52, { size: 16, bold: true, color: "#c2410c" });
  },
  readouts: S => [["Hook gauge (surface)", S.res.hook.toFixed(1), "mm"], ["Hook gauge at crest", S.h.z0.toFixed(1), "mm"], ["Time for 100 mm rise", S.res.t.toFixed(1), "s"]],
  plots: [{ id: "l", title: "log Q vs log H (your readings)", make(S) { const pts = S.rows.filter(r => r[0] === S.p.n).map(r => [(r[1] - S.h.z0) / 1000, 0.025 / r[2]]); const f = pts.length > 1 ? VLab.linfit(pts.map(p => Math.log10(p[0])), pts.map(p => Math.log10(p[1]))) : null; return { xlabel: "H (m)", ylabel: "Q (m³/s)", logx: true, logy: true, series: [{ name: "readings", type: "scatter", pts }, f ? { name: "exponent " + f.m.toFixed(3), dash: true, pts: pts.map(p => [p[0], Math.pow(10, f.c + f.m * Math.log10(p[0]))]) } : null] }; } }],
  record: { cols: ["notch", "hook (mm)", "t<sub>100mm</sub> (s)", "size"], dp: [null, 1, 1, null], row: S => [S.p.n, VLab.meas(S.res.hook, .15, .1), VLab.meas(S.res.t, .12, .1), S.p.n === "rect" ? "b " + S.p.b + " mm" : S.p.th + "°"] },
  checks: [{ label: "C<sub>d</sub> of the rectangular notch", unit: "", answer: S => S.h.cr, tol: .03 }, { label: "C<sub>d</sub> of the V-notch (current angle)", unit: "", answer: S => S.cfg.cvt(S), tol: .03 }, { label: "Head H over the crest at the current flow", unit: "mm", answer: S => S.res.H * 1000, tol: .03 }],
  viva: [["Why is a V-notch preferred for small flows?", "For a given flow the head is larger, so it can be read with less relative error."],
    ["Why is the head measured well upstream?", "Near the notch the surface draws down as the water accelerates. Upstream, the head reflects the true approach energy."],
    ["What are end contractions in a rectangular notch?", "Contraction of the nappe at the side edges. Francis' formula reduces the effective width by 0.1nH."],
    ["Why must the nappe be ventilated?", "If air beneath it is trapped and evacuated, the pressure drops and the discharge rises unpredictably."]]
});
