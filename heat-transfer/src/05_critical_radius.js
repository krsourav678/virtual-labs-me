VLab.lab({
  id: "critical-radius", no: "5", title: "Critical Radius of Insulation", unit: "Unit 1 · Steady conduction",
  blurb: "Add insulation to a thin wire or pipe and watch heat loss rise before it falls. Locate r_c = k/h.",
  aim: "To show that insulating a <b>small-diameter</b> pipe or wire can <b>increase</b> its heat loss, and to locate the critical radius r<sub>c</sub> = k/h experimentally.",
  theory: `<p>Adding insulation does two competing things: it adds conduction resistance, which reduces Q, and it enlarges the outer surface, which reduces convection resistance and raises Q.</p>
  <div class="eq">R<sub>total</sub> = ln(r<sub>o</sub>/r<sub>i</sub>)/(2πkL) + 1/(2πr<sub>o</sub>Lh)</div>
  <div class="eq">dR/dr<sub>o</sub> = 0 &nbsp;⇒&nbsp; r<sub>c</sub> = k/h &nbsp;(cylinder), &nbsp;&nbsp; r<sub>c</sub> = 2k/h &nbsp;(sphere)</div>
  <p>If r<sub>i</sub> &lt; r<sub>c</sub>, Q rises as insulation is added, peaks at r<sub>o</sub> = r<sub>c</sub>, then falls. Electrical cables use this on purpose: the PVC sheath actually <b>cools</b> the conductor. Steam pipes are well above r<sub>c</sub>, so lagging helps them.</p>`,
  procedure: ["Choose the mode. <b>Pipe</b>: fixed surface temperature, measure Q. <b>Cable</b>: fixed current, measure conductor temperature.",
    "Start with bare wire (r<sub>o</sub> = r<sub>i</sub>) and record.", "Increase the insulation outer radius in steps of 1–2 mm, recording each time.",
    "Locate the radius of maximum Q (or minimum conductor temperature) from your table. That is r<sub>c</sub> for your apparatus, which has an unknown h.",
    "Find the outer radius needed before the insulation gives <b>less</b> loss than the bare wire."],
  hidden: r => ({ h: r.range(6, 12) }),
  params: [
    { id: "mode", label: "Mode", type: "seg", options: [["pipe", "Hot pipe (T fixed)"], ["cable", "Electric cable (I fixed)"]], value: "pipe" },
    { id: "ins", label: "Insulation material", type: "select", options: [["0.19", "PVC (k=0.19)"], ["0.12", "Rubber (k=0.12)"], ["0.06", "Mineral wool (k=0.06)"], ["0.04", "Glass wool (k=0.04)"]], value: "0.19" },
    { id: "ri", label: "Wire/pipe radius r<sub>i</sub>", unit: "mm", min: 1, max: 30, step: 0.5, value: 5 },
    { id: "ro", label: "Insulation outer radius r<sub>o</sub>", unit: "mm", min: 1, max: 80, step: 0.5, value: 5 },
    { id: "Ts", label: "Pipe surface temperature (pipe mode)", unit: "°C", min: 50, max: 200, step: 1, value: 100 },
    { id: "I", label: "Cable current (cable mode)", unit: "A", min: 5, max: 60, step: 1, value: 30 }],
  init(S) { S.Ta = 30; S.L = 1; },
  onParam(S, id) { if (id === "ri" && S.p.ro < S.p.ri) S.set("ro", S.p.ri); if (id === "ro" && S.p.ro < S.p.ri) S.set("ro", S.p.ri); },
  R(S, ro) { const k = +S.p.ins, ri = S.p.ri / 1000; ro = Math.max(ro, ri); return Math.log(ro / ri) / (2 * Math.PI * k) + 1 / (2 * Math.PI * ro * S.h.h); },
  compute(S) {
    const ri = S.p.ri / 1000, ro = Math.max(S.p.ro, S.p.ri) / 1000, k = +S.p.ins;
    const Rp = 1.72e-8 * 1.2 / (Math.PI * ri * ri); // copper, ohm per m (warm)
    S.res = { rc: k / S.h.h * 1000, R: this.R(S, ro), Rbare: this.R(S, ri), Rp };
    if (S.p.mode === "pipe") { S.res.Q = (S.p.Ts - S.Ta) / S.res.R; S.res.Qbare = (S.p.Ts - S.Ta) / S.res.Rbare; }
    else { S.res.Q = S.p.I * S.p.I * Rp; S.res.Tw = S.Ta + S.res.Q * S.res.R; S.res.Twbare = S.Ta + S.res.Q * S.res.Rbare; S.res.Tins = S.Ta + S.res.Q / (2 * Math.PI * ro * S.h.h); }
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.3, cy = h / 2, sc = Math.min(cx - 20, h / 2 - 20) / 80;
    const ri = S.p.ri * sc, ro = Math.max(S.p.ro, S.p.ri) * sc, rc = S.res.rc * sc;
    ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(cx, cy, ro, 0, 7); ctx.fill(); ctx.strokeStyle = "#92400e"; ctx.stroke();
    ctx.fillStyle = S.p.mode === "pipe" ? "#9ca3af" : "#c2410c"; ctx.beginPath(); ctx.arc(cx, cy, ri, 0, 7); ctx.fill();
    ctx.setLineDash([5, 4]); ctx.strokeStyle = "#1d4ed8"; ctx.beginPath(); ctx.arc(cx, cy, rc, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    D.text(ctx, "r_c (hidden h)", cx + rc * .72, cy - rc * .72 - 8, { size: 10.5, color: "#1d4ed8", bg: "rgba(255,255,255,.8)" });
    const n = 12; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, L = 10 + 26 * Math.min(1.4, S.res.Q / (S.p.mode === "pipe" ? S.res.Qbare : S.res.Q)); D.arrow(ctx, cx + (ro + 4) * Math.cos(a), cy + (ro + 4) * Math.sin(a), cx + (ro + 4 + L) * Math.cos(a), cy + (ro + 4 + L) * Math.sin(a), "#ea580c", 1.5, 6); }
    const x = w * 0.6;
    if (S.p.mode === "pipe") {
      D.text(ctx, "Heat loss per metre", x, 40, { size: 13, bold: true });
      D.text(ctx, "Q = " + S.res.Q.toFixed(2) + " W/m", x, 66, { size: 20, bold: true, color: "#c2410c" });
      D.text(ctx, "bare pipe: " + S.res.Qbare.toFixed(2) + " W/m", x, 94, { size: 12, color: "#6b7280" });
      const ch = (S.res.Q / S.res.Qbare - 1) * 100;
      D.text(ctx, (ch >= 0 ? "▲ " : "▼ ") + Math.abs(ch).toFixed(1) + "% vs bare", x, 118, { size: 14, bold: true, color: ch >= 0 ? "#b91c1c" : "#047857" });
    } else {
      D.text(ctx, "Conductor temperature", x, 40, { size: 13, bold: true });
      D.text(ctx, S.res.Tw.toFixed(1) + " °C", x, 66, { size: 20, bold: true, color: "#c2410c" });
      D.text(ctx, "bare wire: " + S.res.Twbare.toFixed(1) + " °C", x, 94, { size: 12, color: "#6b7280" });
      D.text(ctx, "I²R heat: " + S.res.Q.toFixed(2) + " W/m", x, 118, { size: 12, color: "#6b7280" });
    }
  },
  readouts: S => S.p.mode === "pipe" ? [["r<sub>o</sub>", Math.max(S.p.ro, S.p.ri), "mm"], ["Heat loss Q", S.res.Q.toFixed(2), "W/m"], ["Bare pipe Q", S.res.Qbare.toFixed(2), "W/m"]]
    : [["r<sub>o</sub>", Math.max(S.p.ro, S.p.ri), "mm"], ["Conductor T", S.res.Tw.toFixed(1), "°C"], ["Sheath surface T", S.res.Tins.toFixed(1), "°C"]],
  plots: [{ id: "q", title: "Effect of insulation thickness", make(S) {
    const ri = S.p.ri, rs = VLab.linspace(ri, Math.max(80, ri * 3), 120);
    const y = r => S.p.mode === "pipe" ? (S.p.Ts - S.Ta) / S.cfg.R(S, r / 1000) : S.Ta + S.res.Q * S.cfg.R(S, r / 1000);
    const rec = S.rows.filter(r => r[0] === S.p.mode).map(r => [r[2], r[3]]);
    return { xlabel: "outer radius r_o (mm)", ylabel: S.p.mode === "pipe" ? "Q (W/m)" : "conductor T (°C)", series: [{ name: "theory", pts: rs.map(r => [r, y(r)]), color: "#9ca3af" }, { name: "your readings", type: "scatter", pts: rec }], vlines: [{ x: ri, label: "r_i" }], marks: [{ x: Math.max(S.p.ro, ri), y: y(Math.max(S.p.ro, ri)), color: "#c2410c" }] };
  } }],
  record: { cols: ["mode", "r<sub>i</sub> (mm)", "r<sub>o</sub> (mm)", "Q (W/m) or T<sub>wire</sub> (°C)"], dp: [null, 1, 1, 2],
    row: S => [S.p.mode, S.p.ri, Math.max(S.p.ro, S.p.ri), S.p.mode === "pipe" ? VLab.meas(S.res.Q, S.res.Q * .004, .01) : VLab.meas(S.res.Tw, .1, .1)] },
  checks: [{ label: "Critical radius r<sub>c</sub> for the selected insulation", unit: "mm", answer: S => S.res.rc, tol: .1 },
    { label: "Heat transfer coefficient of your set-up, h = k/r<sub>c</sub>", unit: "W/m²K", answer: S => S.h.h, tol: .12 }],
  checkNote: "Find r<sub>c</sub> from the peak in your recorded readings. The engine knows your hidden h.",
  viva: [["Why don't we worry about critical radius for steam pipes?", "Their radius (≥ 25 mm) is already far above k/h (a few mm), so any lagging reduces loss."],
    ["Why is the critical radius larger for natural convection than forced?", "r<sub>c</sub> = k/h, and h is smaller in natural convection."],
    ["Derive r<sub>c</sub> for a sphere.", "R = (1/r<sub>i</sub> − 1/r<sub>o</sub>)/(4πk) + 1/(4πr<sub>o</sub>²h). Setting dR/dr<sub>o</sub> = 0 gives r<sub>c</sub> = 2k/h."],
    ["Can insulation make an electrical cable run cooler?", "Yes, when r<sub>wire</sub> &lt; r<sub>c</sub>. The larger outer surface dissipates I²R heat more easily, so cable sheaths are often sized near r<sub>c</sub>."]]
});
