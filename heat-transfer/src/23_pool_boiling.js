VLab.lab({
  id: "pool-boiling", no: "23", title: "Pool Boiling Curve and Critical Heat Flux", unit: "Unit 7 · Boiling and condensation", std: true,
  blurb: "Heat a nichrome wire in water: natural convection, nucleate boiling, CHF, the jump to film boiling and hysteresis.",
  aim: "To trace the <b>pool boiling curve</b> of water on an electrically heated nichrome wire, observe the regimes of boiling, measure the <b>critical heat flux</b>, and observe the hysteresis between nucleate and film boiling.",
  theory: `<p>A wire (diameter you choose, standard 0.4 mm; L = 100 mm) is immersed in saturated water at 1 atm. The wire is both the heater and the thermometer: its resistance R = R₀[1 + α(T − 20)] gives its temperature (α = 4×10⁻⁴ /K for nichrome, 4.5×10⁻³ /K for tungsten; R₀ is shown on the panel). A nichrome wire usually <b>burns out</b> at CHF. A tungsten wire survives, so you can explore film boiling and hysteresis.</p>
  <div class="eq">q″ = VI/(πDL) &nbsp;&nbsp; ΔT<sub>e</sub> = T<sub>wire</sub> − T<sub>sat</sub></div>
  <div class="eq">Nucleate (Rohsenow): q″ = μ<sub>l</sub>h<sub>fg</sub>[g(ρ<sub>l</sub>−ρ<sub>v</sub>)/σ]<sup>1/2</sup>·[c<sub>p,l</sub>ΔT<sub>e</sub>/(C<sub>sf</sub>h<sub>fg</sub>Pr<sub>l</sub>)]³</div>
  <div class="eq">Critical heat flux (Zuber): q″<sub>max</sub> = 0.149 h<sub>fg</sub>ρ<sub>v</sub>[σg(ρ<sub>l</sub>−ρ<sub>v</sub>)/ρ<sub>v</sub>²]<sup>1/4</sup> ≈ 1.26 MW/m² (water, 1 atm)</div>
  <div class="eq">Minimum flux: q″<sub>min</sub> = 0.09 ρ<sub>v</sub>h<sub>fg</sub>[σg(ρ<sub>l</sub>−ρ<sub>v</sub>)/(ρ<sub>l</sub>+ρ<sub>v</sub>)²]<sup>1/4</sup> &nbsp;&nbsp; Film (Bromley): h = 0.62[k<sub>v</sub>³ρ<sub>v</sub>(ρ<sub>l</sub>−ρ<sub>v</sub>)g h′<sub>fg</sub>/(μ<sub>v</sub>DΔT<sub>e</sub>)]<sup>1/4</sup></div>
  <p class="note">The power supply controls <b>heat flux</b>, not temperature. Push past q″<sub>max</sub> and the wire cannot stay in nucleate boiling. It jumps along a horizontal line to film boiling at a temperature hundreds of degrees higher, and may burn out. Reducing power keeps it in film boiling until q″<sub>min</sub>. That's hysteresis.</p>
  <p><b>Wire size and surface:</b> CHF on a thin wire differs from the flat-plate Zuber value. Sun and Lienhard's cylinder correction gives q<sub>max</sub> = q<sub>max,Z</sub>(0.89 + 2.27e<sup>−3.44√R′</sup>)/1.14, valid for R′ &gt; 0.15 (thinner wires are held at R′ = 0.15 here). A roughened surface has more nucleation sites (lower C<sub>sf</sub>, boils at a smaller superheat); a scaled or fouled surface has fewer active sites (higher C<sub>sf</sub>).</p>`,
  procedure: ["Raise the power in small steps from zero. At each step let the wire settle and record V and I.", "Note the regime you see: convection currents, isolated bubbles, columns of vapour.",
    "Keep raising the power. Record the last stable point before the jump: that's CHF.", "After the jump (if the wire survives), reduce the power slowly and find where film boiling collapses.",
    "For each reading compute R = V/I, T<sub>wire</sub>, ΔT<sub>e</sub> and q″. Plot log q″ against log ΔT<sub>e</sub>."],
  hidden: r => ({ Csf: r.range(0.011, 0.015) }),
  sfac: { p: 1, r: 0.75, f: 1.35 },
  params: [{ id: "wire", label: "Wire", type: "seg", options: [["nichrome", "Nichrome (fails ≈ 1350 °C)"], ["tungsten", "Tungsten (survives film boiling)"]], value: "nichrome" },
    { id: "P", label: "Electrical power to wire", unit: "W", min: 0, max: 600, step: 0.5, value: 10 },
    { id: "repl", label: "Replace burnt wire / restart", type: "seg", options: [["ok", "Wire OK"], ["new", "Fit new wire"]], value: "ok" },
    { id: "dw", label: "Wire diameter", type: "seg", options: [["0.2", "0.2 mm"], ["0.4", "0.4 mm"], ["0.8", "0.8 mm"], ["1.2", "1.2 mm"]], value: "0.4" },
    { id: "sf", label: "Wire surface", type: "seg", options: [["p", "Polished"], ["r", "Roughened (emery)"], ["f", "Scaled / fouled"]], value: "p" }],
  speeds: [1, 3], speed: 1, timeLabel: false,
  W: { rl: 957.9, rv: 0.5955, hfg: 2257e3, sig: 0.0589, mul: 2.79e-4, cpl: 4217, Prl: 1.76, kv: 0.0331, muv: 1.73e-5, cpv: 2080, rvf: 0.45 },
  init(S) { S.D = 0.4e-3; S.L = 0.1; S.A = Math.PI * S.D * S.L; S.Tsat = 100; S.reg = "nuc"; S.Tw = 100; S.burnt = false; S.bub = []; this.wire(S); },
  wire(S) { S.D = +(S.p.dw || 0.4) / 1000; S.A = Math.PI * S.D * S.L; const t = S.p.wire === "tungsten"; S.alpha = t ? 4.5e-3 : 4e-4; S.Tlim = t ? 3000 : 1350; S.R0 = (t ? 5.6e-8 : 1.1e-6) * S.L / (Math.PI * S.D * S.D / 4); },
  onParam(S, id) { if (id === "wire" || id === "dw" || id === "sf") { this.wire(S); S.reg = "nuc"; S.burnt = false; S.set("P", 0); S.rows = []; } if (id === "repl" && S.p.repl === "new") { S.reg = "nuc"; S.burnt = false; S.set("P", 0); S.set("repl", "ok"); } },
  qlow(S, dT) { const w = this.W; if (dT <= 0) return 0; const qnc = 1600 * Math.pow(dT, 1.33); const qn = w.mul * w.hfg * Math.sqrt(9.81 * (w.rl - w.rv) / w.sig) * Math.pow(w.cpl * dT / (S.h.Csf * this.sfac[S.p.sf || "p"] * w.hfg * w.Prl), 3); return qnc + qn; },
  qZ() { const w = this.W; return 0.149 * w.hfg * w.rv * Math.pow(w.sig * 9.81 * (w.rl - w.rv) / (w.rv * w.rv), .25); },
  Rp(S) { const w = this.W; return S.D / 2 * Math.sqrt(9.81 * (w.rl - w.rv) / w.sig); },
  qmax(S) { return this.qZ() * (0.89 + 2.27 * Math.exp(-3.44 * Math.sqrt(Math.max(0.15, this.Rp(S))))) / 1.14; },
  qmin() { const w = this.W; return 0.09 * w.rv * w.hfg * Math.pow(w.sig * 9.81 * (w.rl - w.rv) / Math.pow(w.rl + w.rv, 2), .25); },
  qfilm(S, dT) { const w = this.W, hfgp = w.hfg + 0.8 * w.cpv * dT; const hc = 0.62 * Math.pow(w.kv ** 3 * w.rvf * (w.rl - w.rvf) * 9.81 * hfgp / (w.muv * S.D * dT), .25); const Ts = dT + S.Tsat + 273.15, Tsat = S.Tsat + 273.15, hr = 0.8 * 5.67e-8 * (Ts ** 4 - Tsat ** 4) / dT; return (hc + 0.75 * hr) * dT; },
  dTnucCHF(S) { return VLab.bisect(d => this.qlow(S, d) - this.qmax(S), 0.1, 200); },
  compute(S) {
    if (Math.abs(S.D - +S.p.dw / 1000) > 1e-9) this.wire(S);
    const q = S.p.P / S.A, qM = this.qmax(S), qm = this.qmin();
    if (S.burnt) { S.res = { q: 0, dT: 0, I: 0, V: 0, R: Infinity }; S.Tw = 25; return; }
    if (S.reg === "nuc" && q > qM) S.reg = "film";
    if (S.reg === "film" && q < qm) S.reg = "nuc";
    let dT; if (S.reg === "nuc") dT = q <= 0 ? 0 : VLab.bisect(d => this.qlow(S, d) - q, 0, this.dTnucCHF(S)); else dT = VLab.bisect(d => this.qfilm(S, d) - q, 5, 3500);
    S.Tw = S.Tsat + dT; if (S.Tw > S.Tlim) { S.burnt = true; }
    const R = S.R0 * (1 + S.alpha * (S.Tw - 20)), I = Math.sqrt(S.p.P / R);
    S.res = { q, dT, R, I, V: I * R, qM, qm };
  },
  step(S, dt) { S.t += dt; if (S.reg === "nuc" && S.res.q > 2e4 && !S.burnt) { const rate = Math.min(80, S.res.q / 1.6e4); for (let i = 0; i < rate * dt * 20; i++) S.bub.push({ x: Math.random(), y: 0, r: 1.5 + Math.random() * 2 * Math.min(1, S.res.q / 6e5) }); } S.bub.forEach(b => { b.y += dt * 120; }); S.bub = S.bub.filter(b => b.y < 220).slice(-400); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 40, x1 = w - 40, cy = h * 0.68;
    ctx.fillStyle = "rgba(59,130,246,.18)"; ctx.fillRect(10, 20, w - 20, h - 30); ctx.strokeStyle = "#64748b"; ctx.strokeRect(10, 20, w - 20, h - 30);
    D.text(ctx, "saturated water, 100 °C", 18, 32, { size: 11, color: "#1e3a8a" });
    const glow = S.Tw > 550 ? Math.min(1, (S.Tw - 550) / 600) : 0;
    if (S.burnt) { ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(w / 2 - 6, cy + 3); ctx.moveTo(w / 2 + 6, cy - 2); ctx.lineTo(x1, cy); ctx.stroke(); D.text(ctx, "WIRE BURNT OUT at CHF. Choose 'Fit new wire'", w / 2, cy - 40, { align: "center", size: 14, bold: true, color: "#b91c1c" }); return; }
    if (S.reg === "film") { ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillRect(x0, cy - 9, x1 - x0, 18); ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); for (let x = x0; x < x1; x += 30) { const o = Math.sin(S.t * 6 + x) * 4; ctx.moveTo(x, cy - 9); ctx.quadraticCurveTo(x + 15, cy - 30 - o, x + 30, cy - 9); } ctx.stroke(); for (let k = 0; k < 6; k++) { const X = x0 + (x1 - x0) * (k + .5) / 6, Y = cy - 20 - ((S.t * 90 + k * 37) % (cy - 40)); ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.arc(X, Y, 9, 0, 7); ctx.fill(); } }
    ctx.strokeStyle = glow ? `rgb(${200 + 55 * glow},${80 + 120 * glow},${40 + 60 * glow})` : "#6b7280"; ctx.lineWidth = 3 + glow * 2; ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1, cy); ctx.stroke(); ctx.lineWidth = 1;
    if (glow) { ctx.fillStyle = `rgba(255,140,0,${0.25 * glow})`; ctx.fillRect(x0, cy - 14, x1 - x0, 28); }
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.strokeStyle = "rgba(30,64,175,.5)";
    S.bub.forEach(b => { const X = x0 + (x1 - x0) * b.x, Y = cy - 4 - b.y; if (Y > 24) { ctx.beginPath(); ctx.arc(X + Math.sin(b.y / 9) * 2, Y, b.r * (1 + b.y / 150), 0, 7); ctx.fill(); ctx.stroke(); } });
    if (S.reg === "nuc" && S.res.q < 2e4 && S.res.q > 0) for (let k = 0; k < 5; k++) { const X = x0 + (x1 - x0) * (k + .5) / 5; ctx.strokeStyle = "rgba(234,88,12,.35)"; ctx.beginPath(); ctx.moveTo(X, cy - 3); ctx.bezierCurveTo(X - 10, cy - 40, X + 10, cy - 70, X + Math.sin(S.t * 2 + k) * 8, 30); ctx.stroke(); }
    const rg = S.burnt ? "—" : S.reg === "film" ? "FILM BOILING" : S.res.q < 2e4 ? "natural convection" : S.res.q < 0.35 * S.res.qM ? "nucleate: isolated bubbles" : "nucleate: jets and columns";
    D.text(ctx, rg, w - 20, 32, { align: "right", size: 13, bold: true, color: S.reg === "film" ? "#b91c1c" : "#1e3a8a" });
    D.text(ctx, "wire " + S.Tw.toFixed(1) + " °C", w - 20, 52, { align: "right", size: 12 });
  },
  readouts: S => [["Voltmeter", S.res.V.toFixed(4), "V"], ["Ammeter", S.res.I.toFixed(3), "A"], ["R₀ (at 20 °C)", S.R0.toFixed(5), "Ω"], ["α", S.alpha, "1/K"], ["Heat flux q″", VLab.fmt(S.res.q, 3), "W/m²"], ["Regime", S.burnt ? "burnt out" : S.reg === "film" ? "film" : "nucleate/convection"]],
  plots: [{ id: "b", title: "Boiling curve", make(S) { const c = S.cfg, dTc = c.dTnucCHF(S), d1 = VLab.logspace(1, dTc, 80), d2 = VLab.logspace(Math.max(30, VLab.bisect(d => c.qfilm(S, d) - c.qmin(), 5, 2000)), 1200, 80);
    const pts = S.rows.map(r => { const R = r[0] / r[1]; return [20 + (R / S.R0 - 1) / S.alpha - 100, r[0] * r[1] / S.A]; });
    return { xlabel: "ΔT_e = T_wire − T_sat (K)", ylabel: "q″ (W/m²)", logx: true, logy: true, xlim: [1, 1500], ylim: [1e3, 3e6], series: [{ name: "nucleate branch", color: "#9ca3af", pts: d1.map(d => [d, c.qlow(S, d)]) }, { name: "film branch", color: "#9ca3af", dash: true, pts: d2.map(d => [d, c.qfilm(S, d)]) }, { name: "your readings", type: "scatter", pts }], marks: S.burnt ? [] : [{ x: Math.max(1, S.res.dT), y: Math.max(1e3, S.res.q), color: "#c2410c", label: "now" }], hlines: [{ y: c.qmax(S), label: "q″max (Zuber)" }, { y: c.qmin(), label: "q″min" }] }; } }],
  record: { cols: ["V (V)", "I (A)", "observed regime"], dp: [4, 3, null], row: S => S.burnt ? null : [VLab.meas(S.res.V, S.res.V * 2e-5, 0.0001), VLab.meas(S.res.I, S.res.I * 2e-5, 0.001), S.reg === "film" ? "film" : S.res.q < 2e4 ? "convection" : "nucleate"] },
  checks: [{ label: "Critical heat flux from the Zuber equation (flat plate)", unit: "W/m²", answer: S => S.cfg.qZ(), tol: .05 },
    { label: "Dimensionless radius R′ = R√(g(ρ<sub>l</sub>−ρ<sub>v</sub>)/σ) of your wire", unit: "", answer: S => S.cfg.Rp(S), tol: .04 },
    { label: "CHF for your wire (Sun–Lienhard, R′ held at ≥ 0.15)", unit: "W/m²", answer: S => S.cfg.qmax(S), tol: .06 },
    { label: "Wire temperature at your last reading (from R)", unit: "°C", answer: S => { const r = S.rows.at(-1); return r ? 20 + (r[0] / r[1] / S.R0 - 1) / S.alpha : NaN; }, tol: .03 },
    { label: "C<sub>sf</sub> for your wire–water pair and surface (from a nucleate reading, n = 1)", unit: "", answer: S => S.h.Csf * S.cfg.sfac[S.p.sf], tol: .12 }],
  checkNote: "C<sub>sf</sub> is checked against the true value for your wire. Rohsenow is very sensitive to it, since q″ ∝ C<sub>sf</sub>⁻³.",
  viva: [["Why does the wire burn out when heated electrically but not when steam-heated?", "Electrical heating fixes the heat flux. Beyond CHF the only stable state is on the film branch at a very high temperature. A temperature-controlled surface would move into transition boiling instead."],
    ["What limits the heat flux at CHF?", "So much vapour leaves the surface that liquid can no longer reach it. The vapour columns become hydrodynamically unstable (Kelvin–Helmholtz instability)."],
    ["Why is the Leidenfrost point important in quenching?", "Below q″<sub>min</sub> the vapour film collapses and cooling suddenly speeds up. Heat treaters control this to avoid soft spots or cracking."],
    ["How does surface condition affect nucleate boiling?", "Through C<sub>sf</sub>: cavities and wettability set the nucleation-site density. Rough or porous surfaces boil at a lower ΔT<sub>e</sub>."],
    ["Does CHF depend on wire diameter?", "Yes. For thin wires Lienhard's correction raises CHF above the flat-plate Zuber value; for D ≈ 0.4 mm the increase is roughly 30–70%."]]
});
