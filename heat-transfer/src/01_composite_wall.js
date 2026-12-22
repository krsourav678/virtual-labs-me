VLab.lab({
  id: "composite-wall", no: "1", title: "Heat Conduction through a Composite Wall", unit: "Unit 1 · Steady conduction", std: true,
  blurb: "Guarded heater between cast iron, bakelite and a third insulating slab. Choose layer thicknesses, the outer material, ambient temperature and whether the interfaces are greased or dry. Find overall resistance, effective k and the effect of contact resistance.",
  aim: "To determine the <b>total thermal resistance</b> and the <b>effective thermal conductivity</b> of a three-layer composite slab, and to find the conductivity of each layer from measured interface temperatures.",
  theory: `<p>A circular heater (Ø 300 mm) is sandwiched between two identical composite slabs, so half the electrical power flows through each side. Each side has cast iron (25 mm), bakelite (thickness you choose) and an outer slab of pressed wood, asbestos-cement board or glass wool (thickness you choose). In steady one-dimensional conduction the same heat rate Q crosses every layer, so the layers act like resistors in series.</p>
  <div class="eq">Q = V·I / 2 &nbsp;&nbsp;&nbsp; A = πd²/4</div>
  <div class="eq">R<sub>i</sub> = L<sub>i</sub> / (k<sub>i</sub>A) &nbsp;&nbsp;&nbsp; R<sub>total</sub> = (T<sub>1</sub> − T<sub>4</sub>)/Q = ΣR<sub>i</sub></div>
  <div class="eq">k<sub>eff</sub> = ΣL<sub>i</sub> / (R<sub>total</sub>·A) &nbsp;&nbsp;&nbsp; k<sub>i</sub> = Q·L<sub>i</sub> / (A·ΔT<sub>i</sub>)</div>
  <p><b>Contact resistance:</b> a dry, rough interface adds R<sub>c</sub> = R″<sub>c</sub>/A in series. The thermocouples T2 and T3 sit on the bakelite and outer-slab faces, so a dry interface drop is hidden inside (T1 − T2) and (T2 − T3) and the k you calculate for each layer comes out too low. Thermal paste makes R″<sub>c</sub> negligible.</p>
  <p class="note">The temperature drops most across the layer with the <b>largest resistance</b>, not the thickest one. Watch the steep slope in the bakelite and wood compared with the almost flat cast iron.</p>`,
  procedure: ["Enter your roll number and press <b>Load my apparatus</b>.", "Choose the layer thicknesses, outer material, interface condition and room temperature. Set the heater voltage (e.g. 80 V) and press <b>Start</b>. Use ×60 speed. Keep T1 below 150 °C (bakelite limit).",
    "Watch the T–t graph. Wait until all thermocouple readings stop changing (steady state, about 60–90 min of apparatus time).",
    "Press <b>Record reading</b>. Repeat for two more voltages, waiting for steady state each time.",
    "Compute Q, R<sub>total</sub>, k<sub>eff</sub> and k of bakelite for your last reading, and check them.", "Repeat with dry interfaces (or a different outer material or thickness) and compare the apparent k of bakelite."],
  hidden: r => ({ kCI: r.range(48, 56), kB: r.range(0.2, 0.3), kW: r.range(0.12, 0.18), kAs: r.range(0.55, 0.7), kGw: r.range(0.036, 0.046), h: r.range(7, 11), Rh: r.range(95, 105), rc: r.range(0.008, 0.016) }),
  params: [{ id: "V", label: "Heater voltage", unit: "V", min: 0, max: 150, step: 1, value: 80 }, { id: "L2", label: "Bakelite thickness", unit: "mm", min: 8, max: 30, step: 1, value: 15, reset: true }, { id: "m3", label: "Outer slab material", type: "seg", options: [["w", "Pressed wood"], ["a", "Asbestos-cement"], ["g", "Glass wool"]], value: "w", reset: true }, { id: "L3", label: "Outer slab thickness", unit: "mm", min: 6, max: 30, step: 1, value: 12, reset: true }, { id: "ct", label: "Interfaces", type: "seg", options: [["p", "Thermal paste"], ["d", "Dry (rough)"]], value: "p", reset: true }, { id: "Ta", label: "Room temperature", unit: "°C", min: 15, max: 40, step: 1, value: 28, reset: true }],
  speeds: [10, 60, 300], speed: 60,
  init(S) { S.d = 0.3; S.A = Math.PI * S.d * S.d / 4; S.L = [0.025, 0.015, 0.012]; S.Ta = 28; },
  geo(S) { S.L = [0.025, S.p.L2 / 1000, S.p.L3 / 1000]; S.Ta = S.p.Ta; },
  reset(S) { this.geo(S); S.t = 0; S.T = [S.Ta, S.Ta, S.Ta, S.Ta]; S.hist = []; },
  ss(S, V) {
    const h = S.h, I = V / h.Rh, Q = V * I / 2, A = S.A;
    const k3 = { w: h.kW, a: h.kAs, g: h.kGw }[S.p.m3], Rct = S.p.ct === "d" ? h.rc / A : 0, R = [S.L[0] / (h.kCI * A), S.L[1] / (h.kB * A), S.L[2] / (k3 * A)], Rc = 1 / (h.h * A);
    const T4 = S.Ta + Q * Rc, T3 = T4 + Q * R[2], T2 = T3 + Q * (R[1] + Rct), T1 = T2 + Q * (R[0] + Rct);
    return { I, Q, R, Rc, Rct, k3, T: [T1, T2, T3, T4], Rt: R[0] + R[1] + R[2] + 2 * Rct };
  },
  compute(S) { this.geo(S); S.r = this.ss(S, S.p.V); },
  step(S, dt) {
    const tau = [900, 1000, 1150, 1300];
    S.T = S.T.map((T, i) => T + (S.r.T[i] - T) * (1 - Math.exp(-dt / tau[i])));
    S.t += dt;
    if (!S.hist.length || S.t - S.hist[S.hist.length - 1][0] > 20) S.hist.push([S.t, ...S.T]);
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w / 2, top = 40, H = h - 105;
    const lo = S.Ta, hi = Math.max(60, S.r.T[0] + 5);
    const av = Math.min(w / 2 - 90, 260), Ls = S.L.map(v => v * 1000), tot = Ls[0] + Ls[1] + Ls[2], px = Ls.map(v => v / tot * av), names = ["Cast iron", "Bakelite", { w: "Pressed wood", a: "Asbestos-cement", g: "Glass wool" }[S.p.m3]];
    D.box(ctx, cx - 8, top, 16, H, "#7f1d1d", "#450a0a"); D.text(ctx, "Heater", cx, top - 10, { align: "center", size: 11, bold: true });
    for (const s of [-1, 1]) {
      let x = cx + s * 8;
      for (let i = 0; i < 3; i++) {
        const Ta = i === 0 ? S.T[0] : S.T[i], Tb = S.T[i + 1];
        const g = ctx.createLinearGradient(x, 0, x + s * px[i], 0);
        g.addColorStop(0, VLab.heatT(Ta, lo, hi)); g.addColorStop(1, VLab.heatT(Tb, lo, hi));
        ctx.fillStyle = g; ctx.fillRect(Math.min(x, x + s * px[i]), top, px[i], H);
        ctx.strokeStyle = "#374151"; ctx.strokeRect(Math.min(x, x + s * px[i]), top, px[i], H);
        if (s > 0) D.text(ctx, names[i], x + px[i] / 2, top + H + 12 + 13 * i, { align: "center", size: 10.5 });
        x += s * px[i];
      }
      if (S.p.V > 0) for (let k = 0; k < 3; k++) D.arrow(ctx, x + s * 6, top + H * (0.25 + 0.25 * k), x + s * 30, top + H * (0.25 + 0.25 * k), "#ea580c", 1.5, 6);
    }
    let x = cx + 8; const xs = [x];
    for (let i = 0; i < 3; i++) { x += px[i]; xs.push(x); }
    xs.forEach((xx, i) => D.tc(ctx, xx, top + 18 + i * 22, "T" + (i + 1), S.T[i]));
    D.text(ctx, "Ambient " + S.Ta + "°C", w - 10, top + H + 20, { align: "right", size: 11, color: "#6b7280" });
    if (S.p.ct === "d") D.text(ctx, "dry interfaces: contact resistance", 10, h - 8, { size: 11, color: "#b45309", bold: true });
    if (S.T[0] > 150) D.text(ctx, "⚠ T1 above 150 °C: bakelite will degrade, reduce voltage", w / 2, top - 24, { align: "center", size: 12, bold: true, color: "#b91c1c" });
    D.text(ctx, "V = " + S.p.V + " V   I = " + S.r.I.toFixed(2) + " A", 10, 14, { size: 12, bold: true });
    D.colorbar(ctx, w - 130, 8, 120, 8, lo, hi);
  },
  readouts: S => [["Voltmeter", S.p.V, "V"], ["Ammeter", S.r.I.toFixed(2), "A"], ["T1 heater face", S.T[0].toFixed(1), "°C"], ["T2", S.T[1].toFixed(1), "°C"], ["T3", S.T[2].toFixed(1), "°C"], ["T4 outer face", S.T[3].toFixed(1), "°C"]],
  plots: [
    { id: "tt", title: "Thermocouple readings vs time", make: S => ({ xlabel: "time (min)", ylabel: "T (°C)", legend: "br", series: [0, 1, 2, 3].map(i => ({ name: "T" + (i + 1), pts: S.hist.map(p => [p[0] / 60, p[i + 1]]) })) }) },
    { id: "tx", title: "Temperature profile across one side", make: S => { let x = 0; const pts = [[0, S.T[0]]]; S.L.forEach((L, i) => { x += L * 1000; pts.push([x, S.T[i + 1]]); }); return { xlabel: "distance from heater (mm)", ylabel: "T (°C)", series: [{ name: "measured now", pts }, { name: "interfaces", type: "scatter", pts }], vlines: [{ x: 25, label: "CI|B" }, { x: 25 + S.L[1] * 1000, label: "B|outer" }] }; } }
  ],
  record: { cols: ["V (V)", "I (A)", "T1 (°C)", "T2 (°C)", "T3 (°C)", "T4 (°C)", "set-up"], dp: [0, 2, 1, 1, 1, 1, null],
    note: "Record only at steady state. The result check uses your <b>last</b> reading.",
    row: S => [VLab.meas(S.p.V, 0.3, 1), VLab.meas(S.r.I, 0.005, 0.01), ...S.T.map(T => VLab.meas(T, 0.15, 0.1)), "B" + S.p.L2 + "/" + S.p.m3 + S.p.L3 + "/" + (S.p.ct === "d" ? "dry" : "paste")] },
  checks: [
    { label: "Heat flow through one side, Q", unit: "W", answer: S => S.rows.length ? (() => { const r = S.rows[S.rows.length - 1]; return r[0] * r[1] / 2; })() : NaN, tol: 0.04 },
    { label: "Total resistance R<sub>total</sub> = (T1−T4)/Q", unit: "K/W", answer: S => { if (!S.rows.length) return NaN; const r = S.rows[S.rows.length - 1]; return (r[2] - r[5]) / (r[0] * r[1] / 2); }, tol: 0.05 },
    { label: "Effective conductivity k<sub>eff</sub>", unit: "W/m·K", answer: S => { if (!S.rows.length) return NaN; const r = S.rows[S.rows.length - 1]; return (S.L[0] + S.L[1] + S.L[2]) / (((r[2] - r[5]) / (r[0] * r[1] / 2)) * S.A); }, tol: 0.06 },
    { label: "Apparent k of bakelite from your reading, Q·L₂/(A·(T2−T3))", unit: "W/m·K", answer: S => { if (!S.rows.length) return NaN; const r = S.rows[S.rows.length - 1]; return (r[0] * r[1] / 2) * S.L[1] / (S.A * (r[3] - r[4])); }, tol: 0.06 },
    { label: "True conductivity of your bakelite k<sub>B</sub>", unit: "W/m·K", answer: S => S.h.kB, tol: 0.08 }
  ],
  checkNote: "The first four are checked against your own last reading (for the current set-up). The true bakelite k only matches your apparent value if you recorded at steady state <b>with thermal paste</b>. With dry interfaces the apparent k is lower: the difference gives you the contact resistance.",
  viva: [
    ["Why is the heater placed between two identical slabs?", "So that the heat splits equally and there's no unknown loss through the back of the heater. Each side carries Q = VI/2, and the arrangement guards against back losses."],
    ["Why is the temperature drop across cast iron so small?", "Its resistance L/(kA) is tiny because k ≈ 50 W/m·K, compared with about 0.2 for bakelite."],
    ["What happens if you record before steady state?", "Part of the heat is still being stored in the slabs, so less than VI/2 crosses the outer layers. The ΔT values are too small and the calculated k comes out too high."],
    ["What is thermal contact resistance? Is it included here?", "It's the extra temperature drop across an imperfect interface caused by surface roughness and air gaps. The ideal model ignores it, but in a real apparatus it adds to the measured R<sub>total</sub>."],
    ["How can you measure the contact resistance with this rig?", "Run once with paste and once dry. The extra ΔT across a layer divided by Q gives R<sub>c</sub>; multiplying by A gives R″<sub>c</sub> in m²K/W."],
    ["Why does glass wool make T1 rise so much?", "Its k is about 0.04 W/m·K, so its resistance dominates; for the same Q the whole stack must run hotter."],
    ["Is k<sub>eff</sub> a property of a material?", "No. It depends on the layer thicknesses and their order of materials. It's an equivalent value for this particular composite."]
  ]
});
