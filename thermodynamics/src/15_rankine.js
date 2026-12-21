VLab.lab({
  id: "rankine-cycle", no: "15", title: "Rankine Cycle: Superheat, Reheat and Regeneration", unit: "Unit 4 · Power cycles and IC engines",
  blurb: "Design a steam power plant cycle on a T–s diagram. Efficiency, dryness at turbine exit, back-work ratio and specific steam consumption.",
  aim: "To analyse the <b>Rankine cycle</b> and its improvements (higher boiler pressure, superheat, reheat, regenerative feed heating), using the lab steam table.",
  theory: `<p>States: 1 pump inlet (saturated liquid at p<sub>cond</sub>), 2 pump exit, 3 turbine inlet, 4 turbine exit. Pump work ≈ v₁(p₂ − p₁)/η<sub>p</sub>.</p>
  <div class="eq">η = (w<sub>T</sub> − w<sub>P</sub>)/q<sub>in</sub> &nbsp;&nbsp; w<sub>T</sub> = η<sub>T</sub>(h₃ − h₄<sub>s</sub>), h₄<sub>s</sub> from s₄ = s₃</div>
  <div class="eq">Specific steam consumption SSC = 3600/w<sub>net</sub> (kg/kWh) &nbsp;&nbsp; back-work ratio = w<sub>P</sub>/w<sub>T</sub></div>
  <p><b>Reheat:</b> expand to p<sub>rh</sub>, reheat to T₃, then expand to the condenser. <b>Regeneration</b> (one open feedwater heater at p<sub>fwh</sub>): a fraction y is bled from the turbine to heat the feedwater to saturation at p<sub>fwh</sub>: y = (h<sub>6</sub> − h<sub>5</sub>)/(h<sub>bleed</sub> − h<sub>5</sub>).</p>`,
  procedure: ["Start with the simple cycle at 3 MPa, 400 °C, 10 kPa. Record η and the exit dryness.", "Raise the boiler pressure, then the superheat, then lower the condenser pressure.", "Turn on reheat and see the exit dryness improve.", "Turn on regeneration and find the best bleed pressure."],
  params: [{ id: "pb", label: "Boiler pressure", unit: "MPa", min: 1, max: 18, step: 0.5, value: 3 },
    { id: "T3", label: "Turbine inlet temperature", unit: "°C", min: 250, max: 620, step: 5, value: 400 },
    { id: "pc", label: "Condenser pressure", unit: "kPa", min: 5, max: 100, step: 1, value: 10 },
    { id: "rh", label: "Reheat (to the same T₃)", type: "check", value: false }, { id: "prh", label: "Reheat pressure", unit: "MPa", min: 0.2, max: 6, step: 0.1, value: 0.8 },
    { id: "reg", label: "Regeneration (open FWH)", type: "check", value: false }, { id: "pf", label: "Feedwater heater pressure", unit: "MPa", min: 0.05, max: 3, step: 0.05, value: 0.5 },
    { id: "et", label: "Turbine isentropic efficiency", min: 0.6, max: 1, step: 0.01, value: 0.85 }, { id: "ep", label: "Pump isentropic efficiency", min: 0.6, max: 1, step: 0.01, value: 0.8 }],
  compute(S) {
    const st = VLab.steam, pb = S.p.pb * 1000, pc = S.p.pc, T3 = Math.max(S.p.T3, st.Tsat(pb) + 1), et = S.p.et, ep = S.p.ep, pts = [];
    const exp = (s0, p) => { const is = st.ps(p, s0.s), h = s0.h - et * (s0.h - is.h); return st.ph(p, h); };
    const pump = (p1, p2) => { const l = st.satP(p1), w = l.vf * (p2 - p1) / ep; return { h1: l.hf, s1: l.sf, T1: l.T, w, h2: l.hf + w }; };
    const s3 = st.pt(pb, T3); let wt = 0, qin = 0, wp = 0, x4, y = 0, ts = [];
    if (S.p.reg) { const pf = Math.min(S.p.pf * 1000, pb * 0.9), p1 = pump(pc, pf), f = st.satP(pf), p2 = pump(pf, pb); let bleed, ex;
      if (S.p.rh) { const prh = Math.min(S.p.prh * 1000, pb * 0.9), a = exp(s3, prh), b = st.pt(prh, T3);
        if (prh > pf) { bleed = exp(b, pf); ex = exp(b, pc); y = (f.hf - p1.h2) / (bleed.h - p1.h2); wt = (s3.h - a.h) + (b.h - bleed.h) + (1 - y) * (bleed.h - ex.h); qin = (s3.h - p2.h2) + (b.h - a.h); }
        else { bleed = exp(s3, pf); y = (f.hf - p1.h2) / (bleed.h - p1.h2); const a2 = exp(bleed, prh); ex = exp(b, pc); wt = (s3.h - bleed.h) + (1 - y) * ((bleed.h - a2.h) + (b.h - ex.h)); qin = (s3.h - p2.h2) + (1 - y) * (b.h - a2.h); } }
      else { bleed = exp(s3, pf); ex = exp(s3, pc); y = (f.hf - p1.h2) / (bleed.h - p1.h2); qin = s3.h - p2.h2; wt = (s3.h - bleed.h) + (1 - y) * (bleed.h - ex.h); }
      wp = (1 - y) * p1.w + p2.w; x4 = ex.x; ts = [[p1.s1, p1.T1], [f.sf, f.T], [st.satP(pb).sf, st.Tsat(pb)], [st.satP(pb).sg, st.Tsat(pb)], [s3.s, s3.T], [ex.s, ex.T], [p1.s1, p1.T1]];
    } else { const p = pump(pc, pb); let ex; if (S.p.rh) { const prh = Math.min(S.p.prh * 1000, pb * 0.9), a = exp(s3, prh), b = st.pt(prh, T3); ex = exp(b, pc); wt = (s3.h - a.h) + (b.h - ex.h); qin = (s3.h - p.h2) + (b.h - a.h); ts = [[p.s1, p.T1], [p.s1, p.T1 + 1], [st.satP(pb).sf, st.Tsat(pb)], [st.satP(pb).sg, st.Tsat(pb)], [s3.s, s3.T], [a.s, a.T], [b.s, b.T], [ex.s, ex.T], [p.s1, p.T1]]; }
      else { ex = exp(s3, pc); wt = s3.h - ex.h; qin = s3.h - p.h2; ts = [[p.s1, p.T1], [p.s1, p.T1 + 1], [st.satP(pb).sf, st.Tsat(pb)], [st.satP(pb).sg, st.Tsat(pb)], [s3.s, s3.T], [ex.s, ex.T], [p.s1, p.T1]]; } wp = p.w; x4 = ex.x; }
    const wn = wt - wp; S.res = { wt, wp, wn, qin, eta: wn / qin, x4, ssc: 3600 / wn, bwr: wp / wt, y, ts, T3, s3 };
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, x0 = 20;
    const rows = [["Thermal efficiency", (100 * r.eta).toFixed(2) + " %"], ["Net work", r.wn.toFixed(1) + " kJ/kg"], ["Turbine exit dryness", Number.isFinite(r.x4) ? r.x4.toFixed(3) : "superheated"], ["Specific steam consumption", r.ssc.toFixed(2) + " kg/kWh"], ["Back-work ratio", (100 * r.bwr).toFixed(2) + " %"], S.p.reg ? ["Bleed fraction y", r.y.toFixed(4)] : null].filter(Boolean);
    rows.forEach(([k, v], i) => { D.text(ctx, k, x0, 28 + i * 28, { size: 13, color: "#6b7280" }); D.text(ctx, v, x0 + 230, 28 + i * 28, { size: 15, bold: true, color: k.startsWith("Turbine") && r.x4 < 0.88 ? "#b91c1c" : "#111" }); });
    if (r.x4 < 0.88) D.text(ctx, "⚠ exit dryness below 0.88: blade erosion risk", x0, h - 14, { size: 12, bold: true, color: "#b91c1c" });
  },
  readouts: S => [["q<sub>in</sub>", S.res.qin.toFixed(1), "kJ/kg"], ["w<sub>T</sub>", S.res.wt.toFixed(1), "kJ/kg"], ["w<sub>P</sub>", S.res.wp.toFixed(2), "kJ/kg"], ["h at turbine inlet", S.res.s3.h.toFixed(1), "kJ/kg"], ["s at turbine inlet", S.res.s3.s.toFixed(4), "kJ/kg·K"]],
  plots: [{ id: "ts", title: "T–s diagram", make(S) { const t = VLab.steam.table; return { xlabel: "s (kJ/kg·K)", ylabel: "T (°C)", series: [{ name: "saturation dome", color: "#94a3b8", pts: t.map(r => [r[6], r[0]]).concat(t.slice().reverse().map(r => [r[6] + r[7], r[0]])) }, { name: "cycle", color: "#c2410c", width: 2.5, pts: S.res.ts }] }; } },
    { id: "e", title: "Efficiency vs boiler pressure (current other settings)", make(S) { const save = S.p.pb, pts = []; for (let p = 1; p <= 18; p += 0.5) { S.p.pb = p; S.cfg.compute(S); pts.push([p, 100 * S.res.eta]); } S.p.pb = save; S.cfg.compute(S); return { xlabel: "boiler pressure (MPa)", ylabel: "η (%)", series: [{ name: "η", pts }], vlines: [{ x: save, label: "now" }] }; } }],
  record: { cols: ["p<sub>b</sub> (MPa)", "T₃ (°C)", "p<sub>c</sub> (kPa)", "reheat", "regen", "η (%)", "x₄"], dp: [1, 0, 0, null, null, 2, 3], row: S => [S.p.pb, S.p.T3, S.p.pc, S.p.rh ? "yes" : "no", S.p.reg ? "yes" : "no", 100 * S.res.eta, S.res.x4] },
  checks: [{ label: "Thermal efficiency of the current cycle", unit: "", answer: S => S.res.eta, tol: .03 }, { label: "Specific steam consumption", unit: "kg/kWh", answer: S => S.res.ssc, tol: .03 }, { label: "Dryness fraction at turbine exit", unit: "", answer: S => S.res.x4, tol: .02 }],
  checkNote: "Use the lab steam table (Exp 3). Values from printed tables agree within about 1%.",
  viva: [["Why does lowering the condenser pressure raise efficiency?", "It lowers the average temperature of heat rejection."],
    ["What's the drawback of very high boiler pressure without reheat?", "The turbine exit steam becomes too wet, which erodes the last-stage blades."],
    ["How does regeneration improve efficiency?", "Feedwater enters the boiler hotter, raising the average temperature of heat addition."],
    ["Why is the pump work so small compared with turbine work?", "Liquid water has a tiny specific volume, so ∫v dp is small."]]
});
