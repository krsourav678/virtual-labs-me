VLab.lab({
  id: "composite-wall", no: "1", title: "Heat Conduction through a Composite Wall", unit: "Unit 1 · Steady conduction", std: true,
  blurb: "Guarded heater between cast iron, bakelite and pressed-wood slabs. Find overall resistance and effective k.",
  aim: "To determine the <b>total thermal resistance</b> and the <b>effective thermal conductivity</b> of a three-layer composite slab, and to find the conductivity of each layer from measured interface temperatures.",
  theory: `<p>A circular heater (Ø 300 mm) is sandwiched between two identical composite slabs, so half the electrical power flows through each side. Each side has cast iron (25 mm), bakelite (15 mm) and pressed wood (12 mm). In steady one-dimensional conduction the same heat rate Q crosses every layer, so the layers act like resistors in series.</p>
  <div class="eq">Q = V·I / 2 &nbsp;&nbsp;&nbsp; A = πd²/4</div>
  <div class="eq">R<sub>i</sub> = L<sub>i</sub> / (k<sub>i</sub>A) &nbsp;&nbsp;&nbsp; R<sub>total</sub> = (T<sub>1</sub> − T<sub>4</sub>)/Q = ΣR<sub>i</sub></div>
  <div class="eq">k<sub>eff</sub> = ΣL<sub>i</sub> / (R<sub>total</sub>·A) &nbsp;&nbsp;&nbsp; k<sub>i</sub> = Q·L<sub>i</sub> / (A·ΔT<sub>i</sub>)</div>
  <p class="note">The temperature drops most across the layer with the <b>largest resistance</b>, not the thickest one. Watch the steep slope in the bakelite and wood compared with the almost flat cast iron.</p>`,
  procedure: ["Enter your roll number and press <b>Load my apparatus</b>.", "Set the heater voltage (e.g. 80 V) and press <b>Start</b>. Use ×60 speed.",
    "Watch the T–t graph. Wait until all thermocouple readings stop changing (steady state, about 60–90 min of apparatus time).",
    "Press <b>Record reading</b>. Repeat for two more voltages, waiting for steady state each time.",
    "Compute Q, R<sub>total</sub>, k<sub>eff</sub> and k of bakelite for your last reading, and check them."],
  hidden: r => ({ kCI: r.range(48, 56), kB: r.range(0.2, 0.3), kW: r.range(0.12, 0.18), h: r.range(7, 11), Rh: r.range(95, 105) }),
  params: [{ id: "V", label: "Heater voltage", unit: "V", min: 0, max: 150, step: 1, value: 80 }],
  speeds: [10, 60, 300], speed: 60,
  init(S) { S.d = 0.3; S.A = Math.PI * S.d * S.d / 4; S.L = [0.025, 0.015, 0.012]; S.Ta = 28; },
  reset(S) { S.t = 0; S.T = [S.Ta, S.Ta, S.Ta, S.Ta]; S.hist = []; },
  ss(S, V) {
    const h = S.h, I = V / h.Rh, Q = V * I / 2, A = S.A;
    const R = [S.L[0] / (h.kCI * A), S.L[1] / (h.kB * A), S.L[2] / (h.kW * A)], Rc = 1 / (h.h * A);
    const T4 = S.Ta + Q * Rc, T3 = T4 + Q * R[2], T2 = T3 + Q * R[1], T1 = T2 + Q * R[0];
    return { I, Q, R, Rc, T: [T1, T2, T3, T4], Rt: R[0] + R[1] + R[2] };
  },
  compute(S) { S.r = this.ss(S, S.p.V); },
  step(S, dt) {
    const tau = [900, 1000, 1150, 1300];
    S.T = S.T.map((T, i) => T + (S.r.T[i] - T) * (1 - Math.exp(-dt / tau[i])));
    S.t += dt;
    if (!S.hist.length || S.t - S.hist[S.hist.length - 1][0] > 20) S.hist.push([S.t, ...S.T]);
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w / 2, top = 40, H = h - 105;
    const lo = S.Ta, hi = Math.max(60, S.r.T[0] + 5);
    const av = Math.min(w / 2 - 90, 260), px = [25, 15, 12].map(v => v / 52 * av), names = ["Cast iron", "Bakelite", "Pressed wood"];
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
    D.text(ctx, "V = " + S.p.V + " V   I = " + S.r.I.toFixed(2) + " A", 10, 14, { size: 12, bold: true });
    D.colorbar(ctx, w - 130, 8, 120, 8, lo, hi);
  },
  readouts: S => [["Voltmeter", S.p.V, "V"], ["Ammeter", S.r.I.toFixed(2), "A"], ["T1 heater face", S.T[0].toFixed(1), "°C"], ["T2", S.T[1].toFixed(1), "°C"], ["T3", S.T[2].toFixed(1), "°C"], ["T4 outer face", S.T[3].toFixed(1), "°C"]],
  plots: [
    { id: "tt", title: "Thermocouple readings vs time", make: S => ({ xlabel: "time (min)", ylabel: "T (°C)", legend: "br", series: [0, 1, 2, 3].map(i => ({ name: "T" + (i + 1), pts: S.hist.map(p => [p[0] / 60, p[i + 1]]) })) }) },
    { id: "tx", title: "Temperature profile across one side", make: S => { let x = 0; const pts = [[0, S.T[0]]]; S.L.forEach((L, i) => { x += L * 1000; pts.push([x, S.T[i + 1]]); }); return { xlabel: "distance from heater (mm)", ylabel: "T (°C)", series: [{ name: "measured now", pts }, { name: "interfaces", type: "scatter", pts }], vlines: [{ x: 25, label: "CI|B" }, { x: 40, label: "B|W" }] }; } }
  ],
  record: { cols: ["V (V)", "I (A)", "T1 (°C)", "T2 (°C)", "T3 (°C)", "T4 (°C)"], dp: [0, 2, 1, 1, 1, 1],
    note: "Record only at steady state. The result check uses your <b>last</b> reading.",
    row: S => [VLab.meas(S.p.V, 0.3, 1), VLab.meas(S.r.I, 0.005, 0.01), ...S.T.map(T => VLab.meas(T, 0.15, 0.1))] },
  checks: [
    { label: "Heat flow through one side, Q", unit: "W", answer: S => S.rows.length ? (() => { const r = S.rows[S.rows.length - 1]; return r[0] * r[1] / 2; })() : NaN, tol: 0.04 },
    { label: "Total resistance R<sub>total</sub> = (T1−T4)/Q", unit: "K/W", answer: S => { if (!S.rows.length) return NaN; const r = S.rows[S.rows.length - 1]; return (r[2] - r[5]) / (r[0] * r[1] / 2); }, tol: 0.05 },
    { label: "Effective conductivity k<sub>eff</sub>", unit: "W/m·K", answer: S => { if (!S.rows.length) return NaN; const r = S.rows[S.rows.length - 1]; return 0.052 / (((r[2] - r[5]) / (r[0] * r[1] / 2)) * S.A); }, tol: 0.06 },
    { label: "Conductivity of bakelite k<sub>B</sub> (true value of your specimen)", unit: "W/m·K", answer: S => S.h.kB, tol: 0.08 }
  ],
  checkNote: "The first three are checked against your own last reading. The bakelite k is checked against the <b>true</b> value, so it only passes if you recorded at steady state.",
  viva: [
    ["Why is the heater placed between two identical slabs?", "So that the heat splits equally and there's no unknown loss through the back of the heater. Each side carries Q = VI/2, and the arrangement guards against back losses."],
    ["Why is the temperature drop across cast iron so small?", "Its resistance L/(kA) is tiny because k ≈ 50 W/m·K, compared with about 0.2 for bakelite."],
    ["What happens if you record before steady state?", "Part of the heat is still being stored in the slabs, so less than VI/2 crosses the outer layers. The ΔT values are too small and the calculated k comes out too high."],
    ["What is thermal contact resistance? Is it included here?", "It's the extra temperature drop across an imperfect interface caused by surface roughness and air gaps. The ideal model ignores it, but in a real apparatus it adds to the measured R<sub>total</sub>."],
    ["Is k<sub>eff</sub> a property of a material?", "No. It depends on the layer thicknesses and their order of materials. It's an equivalent value for this particular composite."]
  ]
});
