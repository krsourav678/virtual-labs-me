VLab.lab({
  id: "air-standard-cycles", no: "11", title: "Air-Standard Otto, Diesel and Dual Cycles", unit: "Unit 4 · Power cycles and IC engines",
  blurb: "Build Otto, Diesel and dual cycles on p–v and T–s diagrams. Efficiency, net work and MEP against compression ratio and cut-off ratio.",
  aim: "To analyse the <b>air-standard Otto, Diesel and dual cycles</b>, and to compare their thermal efficiency, net work and mean effective pressure.",
  theory: `<p>Air (c<sub>p</sub> = 1.005, c<sub>v</sub> = 0.718 kJ/kg·K, γ = 1.4) starts at p₁, T₁. Compression and expansion are isentropic; heat is added at constant volume (Otto), constant pressure (Diesel) or both (dual); heat is rejected at constant volume.</p>
  <div class="eq">Otto: η = 1 − 1/r<sup>γ−1</sup> &nbsp;&nbsp; Diesel: η = 1 − (ρ<sup>γ</sup> − 1)/[γ r<sup>γ−1</sup>(ρ − 1)]</div>
  <div class="eq">Dual: η = 1 − (α ρ<sup>γ</sup> − 1)/{r<sup>γ−1</sup>[(α − 1) + γα(ρ − 1)]}</div>
  <div class="eq">MEP = w<sub>net</sub>/(v₁ − v₂), &nbsp; r = compression ratio, ρ = cut-off ratio, α = pressure ratio in constant-volume heat addition</div>`,
  procedure: ["Pick a cycle and set r, ρ and α.", "Record η, w<sub>net</sub> and MEP.", "Compare Otto and Diesel at the same compression ratio, then at the same peak pressure.", "Plot η against r for each cycle."],
  params: [{ id: "c", label: "Cycle", type: "seg", options: [["otto", "Otto"], ["diesel", "Diesel"], ["dual", "Dual"]], value: "dual" },
    { id: "r", label: "Compression ratio r", min: 4, max: 22, step: 0.5, value: 16 },
    { id: "rc", label: "Cut-off ratio ρ (Diesel, dual)", min: 1.05, max: 3.5, step: 0.05, value: 1.8 },
    { id: "al", label: "Pressure ratio α (Otto heat via α; dual)", min: 1.05, max: 4, step: 0.05, value: 1.5 },
    { id: "T1", label: "T₁", unit: "°C", min: 0, max: 60, step: 1, value: 27 }, { id: "p1", label: "p₁", unit: "kPa", min: 80, max: 120, step: 1, value: 100 }],
  compute(S) {
    const g = 1.4, cv = 0.718, cp = 1.005, R = 0.287, T1 = S.p.T1 + 273.15, p1 = S.p.p1, v1 = R * T1 / p1, r = S.p.r, v2 = v1 / r, T2 = T1 * Math.pow(r, g - 1), p2 = p1 * Math.pow(r, g);
    let al = S.p.c === "diesel" ? 1 : S.p.al, rc = S.p.c === "otto" ? 1 : S.p.rc;
    const p3 = p2 * al, T3 = T2 * al, v3 = v2, v4 = v2 * rc, T4 = T3 * rc, p4 = p3, v5 = v1, T5 = T4 * Math.pow(v4 / v5, g - 1), p5 = p4 * Math.pow(v4 / v5, g);
    const qin = cv * (T3 - T2) + cp * (T4 - T3), qout = cv * (T5 - T1), w = qin - qout;
    const P = [[v1, p1, T1], [v2, p2, T2], [v3, p3, T3], [v4, p4, T4], [v5, p5, T5]];
    S.res = { P, qin, qout, w, eta: w / qin, mep: w / (v1 - v2), pmax: p3, Tmax: T4 };
  },
  path(S) { const g = 1.4, P = S.res.P, out = []; const seg = (a, b, n) => { for (let i = 0; i <= 30; i++) { const v = a[0] + (b[0] - a[0]) * i / 30; out.push([v, n === "s" ? a[1] * Math.pow(a[0] / v, g) : a[1] + (b[1] - a[1]) * i / 30]); } };
    seg(P[0], P[1], "s"); seg(P[1], P[2], "l"); seg(P[2], P[3], "l"); seg(P[3], P[4], "s"); seg(P[4], P[0], "l"); return out; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, x0 = 30, bw = w - 60;
    D.text(ctx, { otto: "OTTO", diesel: "DIESEL", dual: "DUAL" }[S.p.c] + " cycle", x0, 20, { size: 15, bold: true });
    const items = [["Thermal efficiency η", (100 * r.eta).toFixed(2) + " %"], ["Heat supplied q_in", r.qin.toFixed(1) + " kJ/kg"], ["Net work w_net", r.w.toFixed(1) + " kJ/kg"], ["Mean effective pressure", r.mep.toFixed(1) + " kPa"], ["Peak pressure", (r.pmax / 1000).toFixed(2) + " MPa"], ["Peak temperature", (r.Tmax - 273.15).toFixed(0) + " °C"]];
    items.forEach(([k, v], i) => { D.text(ctx, k, x0, 54 + i * 26, { size: 13, color: "#6b7280" }); D.text(ctx, v, x0 + 220, 54 + i * 26, { size: 14, bold: true }); });
    D.box(ctx, x0, h - 40, bw, 18, "#e5e7eb"); D.box(ctx, x0, h - 40, bw * r.eta, 18, "#ea580c"); D.text(ctx, "work", x0 + 6, h - 31, { size: 11, color: "#fff", bold: true }); D.text(ctx, "rejected heat", x0 + bw - 6, h - 31, { size: 11, align: "right" });
  },
  readouts: S => [["η", (100 * S.res.eta).toFixed(2), "%"], ["w<sub>net</sub>", S.res.w.toFixed(1), "kJ/kg"], ["MEP", S.res.mep.toFixed(1), "kPa"], ["T₂", (S.res.P[1][2] - 273.15).toFixed(1), "°C"], ["p₂", (S.res.P[1][1] / 1000).toFixed(3), "MPa"]],
  plots: [{ id: "pv", title: "p–v diagram", make: S => ({ xlabel: "v (m³/kg)", ylabel: "p (MPa)", series: [{ name: "cycle", pts: S.cfg.path(S).map(p => [p[0], p[1] / 1000]), width: 2.5, fill: true }], marks: S.res.P.map((p, i) => ({ x: p[0], y: p[1] / 1000, label: String(i + 1) })) }) },
    { id: "eta", title: "η vs compression ratio", make(S) { const g = 1.4, rs = VLab.linspace(4, 22, 60), rc = S.p.rc, al = S.p.al; return { xlabel: "r", ylabel: "η", series: [{ name: "Otto", pts: rs.map(r => [r, 1 - 1 / Math.pow(r, g - 1)]) }, { name: "Diesel ρ=" + rc, pts: rs.map(r => [r, 1 - (Math.pow(rc, g) - 1) / (g * Math.pow(r, g - 1) * (rc - 1))]) }, { name: "Dual", pts: rs.map(r => [r, 1 - (al * Math.pow(rc, g) - 1) / (Math.pow(r, g - 1) * ((al - 1) + g * al * (rc - 1)))]) }], vlines: [{ x: S.p.r, label: "now" }] }; } }],
  record: { cols: ["cycle", "r", "ρ", "α", "η (%)", "MEP (kPa)"], dp: [null, 1, 2, 2, 2, 1], row: S => [S.p.c, S.p.r, S.p.c === "otto" ? 1 : S.p.rc, S.p.c === "diesel" ? 1 : S.p.al, 100 * S.res.eta, S.res.mep] },
  checks: [{ label: "Thermal efficiency of the current cycle", unit: "", answer: S => S.res.eta, tol: .01 }, { label: "Mean effective pressure", unit: "kPa", answer: S => S.res.mep, tol: .02 }],
  viva: [["Why is Otto more efficient than Diesel for the same compression ratio?", "Heat is added at the highest temperature (constant volume at TDC), so the average temperature of heat addition is higher."],
    ["Then why are diesel engines more efficient in practice?", "They run at much higher compression ratios (15–22) without knock, and they are unthrottled."],
    ["What limits the compression ratio of a petrol engine?", "Knock (auto-ignition of the end gas) and fuel octane rating."],
    ["What is MEP and why is it useful?", "The constant pressure that would give the same net work over one stroke. It compares engines regardless of size."]]
});
