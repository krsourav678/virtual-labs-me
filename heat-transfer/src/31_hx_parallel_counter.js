VLab.lab({
  id: "hx-parallel-counter", no: "31", title: "Double-Pipe Heat Exchanger: Parallel and Counter Flow", unit: "Unit 9 · Heat exchangers", std: true,
  blurb: "Hot water in the tube, cold water in the annulus. Switch valves between parallel and counter flow; LMTD, U and effectiveness.",
  aim: "To determine the <b>overall heat transfer coefficient</b>, <b>LMTD</b> and <b>effectiveness</b> of a concentric-tube heat exchanger in parallel and counter flow, and to compare the two arrangements.",
  theory: `<p>Hot water flows through a copper inner tube (ID 12.5 mm, OD 15.5 mm). Cold water flows through the annulus around it (ID 28 mm). The heat exchange length (standard 1.6 m) and the inner-tube material can be changed, and rotameters measure both flows. Changing the valves reverses the cold-water direction.</p>
  <div class="eq">Q<sub>h</sub> = ṁ<sub>h</sub>c<sub>p</sub>(T<sub>h,i</sub> − T<sub>h,o</sub>) &nbsp;&nbsp; Q<sub>c</sub> = ṁ<sub>c</sub>c<sub>p</sub>(T<sub>c,o</sub> − T<sub>c,i</sub>) &nbsp;&nbsp; Q = (Q<sub>h</sub> + Q<sub>c</sub>)/2</div>
  <div class="eq">LMTD = (ΔT₁ − ΔT₂)/ln(ΔT₁/ΔT₂), &nbsp; parallel: ΔT₁ = T<sub>h,i</sub> − T<sub>c,i</sub>, ΔT₂ = T<sub>h,o</sub> − T<sub>c,o</sub>; &nbsp; counter: ΔT₁ = T<sub>h,i</sub> − T<sub>c,o</sub>, ΔT₂ = T<sub>h,o</sub> − T<sub>c,i</sub></div>
  <div class="eq">U<sub>o</sub> = Q / (A<sub>o</sub>·LMTD), &nbsp; A<sub>o</sub> = πD<sub>o</sub>L &nbsp;&nbsp; ε = Q / [C<sub>min</sub>(T<sub>h,i</sub> − T<sub>c,i</sub>)]</div>
  <p class="note">For the same flows and inlet temperatures, counter flow always gives a larger Q. In counter flow the cold outlet can even become hotter than the hot outlet; that's impossible in parallel flow.</p>
  <p><b>Things to try:</b> a longer exchanger raises NTU and the counter-flow advantage grows; a stainless inner tube adds wall resistance (k ≈ 16 vs 386 W/m·K); hard-water scale inside the tube adds a fouling resistance R<sub>f</sub> and lowers U; a bare outer pipe exchanges heat with the room, so Q<sub>h</sub> and Q<sub>c</sub> no longer agree — use their mean.</p>`,
  procedure: ["Set the geyser temperature and both flow rates. Choose parallel flow and press Start.", "At steady state record both flows and the four temperatures.", "Switch to counter flow, wait for steady state, then record again.", "For each reading compute Q<sub>h</sub>, Q<sub>c</sub>, LMTD, U<sub>o</sub> and ε. Compare the two arrangements."],
  hidden: r => ({ f: r.range(0.95, 1.08), loss: r.range(0.03, 0.08), lossB: r.range(0.12, 0.2), Rf: r.range(0.0003, 0.0006) }),
  params: [{ id: "arr", label: "Flow arrangement", type: "seg", options: [["par", "Parallel flow"], ["cnt", "Counter flow"]], value: "par" },
    { id: "Thi", label: "Hot water inlet (geyser)", unit: "°C", min: 40, max: 80, step: 1, value: 60 },
    { id: "mh", label: "Hot water flow", unit: "LPH", min: 30, max: 300, step: 5, value: 150 },
    { id: "mc", label: "Cold water flow", unit: "LPH", min: 30, max: 300, step: 5, value: 150 },
    { id: "Lx", label: "Exchanger length", unit: "m", min: 0.8, max: 3, step: 0.1, value: 1.6, reset: true },
    { id: "tm", label: "Inner tube", type: "seg", options: [["cu", "Copper"], ["ss", "Stainless steel"]], value: "cu", reset: true },
    { id: "sc", label: "Tube inside", type: "seg", options: [["c", "Clean"], ["s", "Scaled (hard water)"]], value: "c", reset: true },
    { id: "lg", label: "Outer pipe", type: "seg", options: [["l", "Lagged"], ["b", "Bare (heat gain/loss to room)"]], value: "l", reset: true },
    { id: "Tci", label: "Cold water inlet", unit: "°C", min: 15, max: 35, step: 1, value: 27, reset: true }],
  speeds: [5, 30, 120], speed: 30,
  init(S) { S.Di = 0.0125; S.Do = 0.0155; S.Da = 0.028; S.L = 1.6; S.Tci = 27; S.N = 41; },
  geo(S) { S.L = S.p.Lx; S.Tci = S.p.Tci; },
  reset(S) { this.geo(S); S.t = 0; S.Th = Array(S.N).fill(S.Tci); S.Tc = Array(S.N).fill(S.Tci); S.hist = []; },
  U(S) { const Tm = (S.p.Thi + S.Tci) / 2, wh = VLab.water(VLab.K((S.p.Thi + Tm) / 2)), wc = VLab.water(VLab.K((S.Tci + Tm) / 2));
    const vh = S.p.mh / 3.6e6 / (Math.PI * S.Di ** 2 / 4), Reh = vh * S.Di / wh.nu, hi = (Reh > 2300 ? 0.023 * Reh ** .8 * wh.Pr ** .3 : 3.66) * wh.k / S.Di;
    const Dh = S.Da - S.Do, vc = S.p.mc / 3.6e6 / (Math.PI * (S.Da ** 2 - S.Do ** 2) / 4), Rec = vc * Dh / wc.nu, ho = (Rec > 2300 ? 0.023 * Rec ** .8 * wc.Pr ** .4 : 5.0 + 0.1 * Rec / 100) * wc.k / Dh;
    const Uo = 1 / (S.Do / (S.Di * hi) + S.Do * Math.log(S.Do / S.Di) / (2 * (S.p.tm === "ss" ? 16 : 386)) + (S.p.sc === "s" ? S.h.Rf * S.Do / S.Di : 0) + 1 / ho); return { Uo: Uo * S.h.f, Reh, Rec, hi, ho }; },
  compute(S) {
    this.geo(S); const u = this.U(S), Ch = S.p.mh / 3.6e6 * 990 * 4180, Cc = S.p.mc / 3.6e6 * 997 * 4180, Cmin = Math.min(Ch, Cc), Cr = Cmin / Math.max(Ch, Cc), NTU = u.Uo * Math.PI * S.Do * S.L / Cmin;
    const eps = S.p.arr === "par" ? (1 - Math.exp(-NTU * (1 + Cr))) / (1 + Cr) : (Cr > .999 ? NTU / (1 + NTU) : (1 - Math.exp(-NTU * (1 - Cr))) / (1 - Cr * Math.exp(-NTU * (1 - Cr))));
    const Q = eps * Cmin * (S.p.Thi - S.Tci), Tho = S.p.Thi - Q / Ch, Tco = S.Tci + Q * (1 - (S.p.lg === "b" ? S.h.lossB : S.h.loss)) / Cc;
    // axial profiles (exact for each arrangement)
    const xs = VLab.linspace(0, 1, S.N), UA = u.Uo * Math.PI * S.Do * S.L; let Th, Tc;
    if (S.p.arr === "par") { const k = UA * (1 / Ch + 1 / Cc), d0 = S.p.Thi - S.Tci; const dT = xs.map(x => d0 * Math.exp(-k * x)); Th = dT.map(d => S.p.Thi - (d0 - d) * Cc / (Ch + Cc)); Tc = Th.map((t, i) => t - dT[i]); }
    else { const k = UA * (1 / Ch - 1 / Cc), d1 = S.p.Thi - (S.Tci + Q / Cc); const dT = xs.map(x => Math.abs(k) < 1e-9 ? d1 : d1 * Math.exp(-k * x)); Th = xs.map((x, i) => { let s = 0; for (let j = 1; j <= i; j++) s += 0.5 * (dT[j] + dT[j - 1]) * (xs[j] - xs[j - 1]); return S.p.Thi - UA / Ch * s; }); Tc = Th.map((t, i) => t - dT[i]); }
    S.res = Object.assign(u, { Ch, Cc, Cmin, Cr, NTU, eps, Q, Tho, Tco, ThS: Th, TcS: Tc });
    if (!S.Th) this.reset(S);
  },
  step(S, dt) { const f = 1 - Math.exp(-dt / 60); S.Th = S.Th.map((T, i) => T + (S.res.ThS[i] - T) * f); S.Tc = S.Tc.map((T, i) => T + (S.res.TcS[i] - T) * f); S.t += dt; if (!S.hist.length || S.t - S.hist.at(-1)[0] > 5) S.hist.push([S.t, this.reads(S)]); },
  reads(S) { const N = S.N - 1, cnt = S.p.arr === "cnt"; return { Thi: S.p.Thi, Tho: S.Th[N], Tci: S.Tci, Tco: cnt ? S.Tc[0] : S.Tc[N] }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 60, x1 = w - 60, cy = h / 2, ro = 46, ri = 18, n = S.N - 1, lo = S.Tci, hi = S.p.Thi;
    for (let i = 0; i < n; i++) { const X = x0 + (x1 - x0) * i / n, Wd = (x1 - x0) / n + 1; ctx.fillStyle = VLab.heatT(S.Tc[i], lo, hi); ctx.fillRect(X, cy - ro, Wd, ro - ri); ctx.fillRect(X, cy + ri, Wd, ro - ri); ctx.fillStyle = VLab.heatT(S.Th[i], lo, hi); ctx.fillRect(X, cy - ri, Wd, 2 * ri); }
    ctx.strokeStyle = "#374151"; ctx.lineWidth = 2; ctx.strokeRect(x0, cy - ro, x1 - x0, 2 * ro); ctx.strokeStyle = "#b45309"; ctx.strokeRect(x0, cy - ri, x1 - x0, 2 * ri); ctx.lineWidth = 1;
    const sh = (S.t * 40) % 60; for (let k = 0; k < (x1 - x0) / 60; k++) { const X = x0 + k * 60 + sh; if (X < x1 - 20) D.arrow(ctx, X, cy, X + 18, cy, "rgba(255,255,255,.8)", 2, 6); const Xc = S.p.arr === "par" ? X : x1 - (X - x0); if (Xc > x0 + 20 && Xc < x1 - 20) { const d = S.p.arr === "par" ? 18 : -18; D.arrow(ctx, Xc, cy - (ro + ri) / 2, Xc + d, cy - (ro + ri) / 2, "rgba(30,64,175,.7)", 2, 6); D.arrow(ctx, Xc, cy + (ro + ri) / 2, Xc + d, cy + (ro + ri) / 2, "rgba(30,64,175,.7)", 2, 6); } }
    const r = this.reads(S);
    D.text(ctx, "Th,i " + r.Thi.toFixed(1), x0 - 4, cy, { align: "right", size: 11, bold: true, color: "#b91c1c" }); D.text(ctx, "Th,o " + r.Tho.toFixed(1), x1 + 4, cy, { size: 11, bold: true, color: "#b91c1c" });
    if (S.p.arr === "par") { D.text(ctx, "Tc,i " + r.Tci.toFixed(1), x0 - 4, cy - ro + 8, { align: "right", size: 11, color: "#1d4ed8" }); D.text(ctx, "Tc,o " + r.Tco.toFixed(1), x1 + 4, cy - ro + 8, { size: 11, color: "#1d4ed8" }); }
    else { D.text(ctx, "Tc,o " + r.Tco.toFixed(1), x0 - 4, cy - ro + 8, { align: "right", size: 11, color: "#1d4ed8" }); D.text(ctx, "Tc,i " + r.Tci.toFixed(1), x1 + 4, cy - ro + 8, { size: 11, color: "#1d4ed8" }); }
    D.text(ctx, (S.p.arr === "par" ? "PARALLEL" : "COUNTER") + " FLOW", w / 2, 16, { align: "center", size: 13, bold: true });
    D.text(ctx, "hot water (tube) " + S.p.mh + " LPH   ·   cold water (annulus) " + S.p.mc + " LPH", w / 2, h - 12, { align: "center", size: 11, color: "#374151" });
  },
  readouts(S) { const r = this.reads(S); return [["T<sub>h,i</sub>", r.Thi.toFixed(1), "°C"], ["T<sub>h,o</sub>", r.Tho.toFixed(1), "°C"], ["T<sub>c,i</sub>", r.Tci.toFixed(1), "°C"], ["T<sub>c,o</sub>", r.Tco.toFixed(1), "°C"], ["Hot rotameter", S.p.mh, "LPH"], ["Cold rotameter", S.p.mc, "LPH"]]; },
  plots: [{ id: "x", title: "Temperature distribution along the exchanger", make: S => ({ xlabel: "x / L", ylabel: "T (°C)", series: [{ name: "hot", color: "#dc2626", pts: S.Th.map((T, i) => [i / (S.N - 1), T]) }, { name: "cold", color: "#1d4ed8", pts: S.Tc.map((T, i) => [i / (S.N - 1), T]) }] }) },
    { id: "e", title: "Effectiveness vs NTU (current C_r)", make(S) { const Cr = S.res.Cr, N = VLab.linspace(0.01, 3, 80); return { xlabel: "NTU", ylabel: "ε", ylim: [0, 1], series: [{ name: "counter", pts: N.map(n => [n, Cr > .999 ? n / (1 + n) : (1 - Math.exp(-n * (1 - Cr))) / (1 - Cr * Math.exp(-n * (1 - Cr)))]) }, { name: "parallel", dash: true, pts: N.map(n => [n, (1 - Math.exp(-n * (1 + Cr))) / (1 + Cr)]) }], marks: [{ x: S.res.NTU, y: S.res.eps, color: "#c2410c", label: "now" }] }; } }],
  record: { cols: ["arr.", "ṁ<sub>h</sub> (LPH)", "ṁ<sub>c</sub> (LPH)", "T<sub>h,i</sub>", "T<sub>h,o</sub>", "T<sub>c,i</sub>", "T<sub>c,o</sub>", "set-up"], dp: [null, 0, 0, 1, 1, 1, 1, null], row(S) { const r = S.cfg.reads(S); return [S.p.arr, S.p.mh, S.p.mc, VLab.meas(r.Thi, .1, .1), VLab.meas(r.Tho, .1, .1), r.Tci, VLab.meas(r.Tco, .1, .1), S.p.Lx + " m " + S.p.tm + (S.p.sc === "s" ? " scaled" : "") + (S.p.lg === "b" ? " bare" : "")]; } },
  red(S, r) { const Ch = r[1] / 3.6e6 * 990 * 4180, Cc = r[2] / 3.6e6 * 997 * 4180, Qh = Ch * (r[3] - r[4]), Qc = Cc * (r[6] - r[5]), Q = (Qh + Qc) / 2; const [d1, d2] = r[0] === "par" ? [r[3] - r[5], r[4] - r[6]] : [r[3] - r[6], r[4] - r[5]]; const L = Math.abs(d1 - d2) < 1e-6 ? d1 : (d1 - d2) / Math.log(d1 / d2); return { Qh, Qc, Q, LMTD: L, U: Q / (Math.PI * S.Do * S.L * L), eps: Q / (Math.min(Ch, Cc) * (r[3] - r[5])) }; },
  checks: [{ label: "Heat given by hot water Q<sub>h</sub> (last reading)", unit: "W", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).Qh : NaN, tol: .05 },
    { label: "LMTD", unit: "K", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).LMTD : NaN, tol: .04 },
    { label: "U<sub>o</sub> based on outer area (mean Q)", unit: "W/m²K", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).U : NaN, tol: .07 },
    { label: "Effectiveness ε", unit: "", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).eps : NaN, tol: .07 }],
  viva: [["Why is counter flow more effective?", "The temperature difference stays more uniform along the length, so the exchange area is used more evenly and the cold outlet can approach the hot inlet."],
    ["Why are Q<sub>h</sub> and Q<sub>c</sub> not equal?", "The outer pipe loses some heat to the room (or gains it), and the thermometers have small errors. The mean of the two is used."],
    ["When are parallel and counter flow equally effective?", "When C<sub>r</sub> = 0 (a condensing or boiling fluid), or when NTU is very small."],
    ["What controls U here?", "The smaller of the two convection coefficients. Here that's usually the laminar annulus, so raising the cold flow raises U the most."],
    ["Why is the LMTD used and not the arithmetic mean ΔT?", "ΔT varies exponentially along the exchanger. The log mean is the exact average for constant U and c<sub>p</sub>."]]
});
