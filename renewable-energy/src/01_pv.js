VLab.lab({
  id: "solar-pv-iv-curve", no: "1", title: "Solar PV Module: I–V and P–V Characteristics", unit: "Unit 1 · Solar energy", std: true,
  blurb: "Sweep a rheostat across a PV module under a halogen lamp. Trace the I–V and P–V curves, find the maximum power point, fill factor and efficiency, and see the effect of irradiance, temperature and partial shading.",
  aim: "To obtain the <b>I–V</b> and <b>P–V</b> characteristics of a solar PV module and determine the <b>maximum power point</b>, <b>fill factor</b> and <b>efficiency</b> at different irradiance and temperature, including <b>partial shading</b>.",
  theory: `<div class="eq">Single-diode model: I = I<sub>L</sub> − I₀[exp((V + IR<sub>s</sub>)/(nN<sub>s</sub>V<sub>T</sub>)) − 1] − (V + IR<sub>s</sub>)/R<sub>sh</sub></div>
  <div class="eq">FF = P<sub>max</sub>/(V<sub>oc</sub>I<sub>sc</sub>), &nbsp; η = P<sub>max</sub>/(G·A)</div>
  <p>I<sub>sc</sub> is roughly proportional to irradiance G. V<sub>oc</sub> falls about 0.35%/°C as the cell temperature rises. The module has 36 cells in series in two substrings, each with a bypass diode; shading cells in one substring lets its bypass diode conduct, creating a second peak on the P–V curve.</p>
  <p>Module area 0.5 m² (75 W rated at STC: 1000 W/m², 25 °C).</p>`,
  procedure: ["Set the irradiance and cell temperature. Vary the load resistance from short circuit to open circuit.", "Record V and I. Plot I–V and P–V.", "Find V<sub>oc</sub>, I<sub>sc</sub>, P<sub>max</sub>, FF and η.", "Repeat at other irradiance and temperatures, then shade some cells."],
  hidden: r => ({ k: r.range(0.95, 1.05) }),
  params: [{ id: "G", label: "Irradiance G", unit: "W/m²", min: 200, max: 1100, step: 50, value: 1000 }, { id: "T", label: "Cell temperature", unit: "°C", min: 10, max: 70, step: 1, value: 25 }, { id: "sh", label: "Shading on substring 2", unit: "%", min: 0, max: 80, step: 5, value: 0 }, { id: "R", label: "Load resistance", unit: "Ω", min: 0, max: 60, step: 0.1, value: 4 }],
  sub(S, I, G) { const T = S.p.T + 273.15, VT = 1.38e-23 * T / 1.6e-19, Ns = 18, n = 1.3, Isc = 4.8 * S.h.k * G / 1000 * (1 + 0.0005 * (S.p.T - 25)), I0 = 1.2e-9 * Math.pow(T / 298.15, 3) * Math.exp(1.12 / (1.38e-23 / 1.6e-19) * (1 / 298.15 - 1 / T)), Rs = 0.15;
    if (I >= Isc) return -0.7 * 1; return n * Ns * VT * Math.log((Isc - I) / I0 + 1) - I * Rs; },
  V(S, I) { const v1 = this.sub(S, I, S.p.G), v2 = this.sub(S, I, S.p.G * (1 - S.p.sh / 100)); return v1 + Math.max(v2, -0.7); },
  curve(S) { const Isc = 4.8 * S.h.k * S.p.G / 1000 * (1 + 0.0005 * (S.p.T - 25)), pts = []; for (let i = 0; i <= 400; i++) { const I = Isc * 1.002 * i / 400, V = this.V(S, I); if (V >= 0) pts.push([V, I]); } return pts.sort((a, b) => a[0] - b[0]); },
  compute(S) { const C = this.curve(S), Voc = Math.max(...C.map(p => p[0])), Isc = C.find(p => p[0] <= 1e9) && C[0][1]; let Pm = 0, Vm = 0, Im = 0; C.forEach(([v, i]) => { if (v * i > Pm) { Pm = v * i; Vm = v; Im = i; } }); let op = C[0]; C.forEach(p => { if (Math.abs(p[0] - p[1] * S.p.R) < Math.abs(op[0] - op[1] * S.p.R)) op = p; }); S.res = { C, Voc, Isc: C[0][1], Pm, Vm, Im, FF: Pm / (Voc * C[0][1]), eta: Pm / (S.p.G * 0.5), op }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, x0 = 20, y0 = 30, cw = (w * 0.45) / 4, ch = (h - 80) / 9; for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) { const shaded = c >= 2 && r < Math.round(9 * S.p.sh / 100) ; ctx.fillStyle = shaded ? "#475569" : "#1e3a8a"; ctx.fillRect(x0 + c * cw + 1, y0 + r * ch + 1, cw - 2, ch - 2); } D.text(ctx, "substring 1 | substring 2", x0, y0 - 10, { size: 10.5 }); ctx.fillStyle = "rgba(253,224,71," + (S.p.G / 1100 * 0.4) + ")"; ctx.fillRect(x0, y0, cw * 4, ch * 9);
    const x = w * 0.58; D.text(ctx, "Voltmeter " + q.op[0].toFixed(2) + " V", x, 34, { size: 15, bold: true, color: "#c2410c" }); D.text(ctx, "Ammeter " + q.op[1].toFixed(3) + " A", x, 60, { size: 15, bold: true, color: "#c2410c" }); D.text(ctx, "Power " + (q.op[0] * q.op[1]).toFixed(2) + " W", x, 86, { size: 13 }); },
  canvasH: 220,
  readouts: S => [["V", S.res.op[0].toFixed(2), "V"], ["I", S.res.op[1].toFixed(3), "A"], ["P", (S.res.op[0] * S.res.op[1]).toFixed(2), "W"]],
  plots: [{ id: "iv", title: "I–V and P–V curves", make: S => ({ xlabel: "V (V)", ylabel: "I (A) · P/10 (W)", series: [{ name: "I–V", pts: S.res.C }, { name: "P–V / 10", pts: S.res.C.map(p => [p[0], p[0] * p[1] / 10]) }, { name: "your readings", type: "scatter", pts: S.rows.map(r => [r[3], r[4]]) }], marks: [{ x: S.res.Vm, y: S.res.Pm / 10, label: "MPP" }] }) }],
  record: { cols: ["G", "T", "shade %", "V (V)", "I (A)"], dp: [0, 0, 0, 2, 3], row: S => [S.p.G, S.p.T, S.p.sh, VLab.meas(S.res.op[0], .01, .01), VLab.meas(S.res.op[1], .002, .002)] },
  checks: [{ label: "Maximum power P<sub>max</sub>", unit: "W", answer: S => S.res.Pm, tol: .03 }, { label: "Fill factor", unit: "", answer: S => S.res.FF, tol: .03 }, { label: "Efficiency", unit: "%", answer: S => 100 * S.res.eta, tol: .04 }],
  viva: [["Why does V<sub>oc</sub> fall with temperature?", "The diode saturation current rises steeply with temperature, lowering the open-circuit voltage."],
    ["Why does partial shading cause two peaks?", "The bypass diode lets current skip the shaded substring; at low voltage both substrings contribute, at high voltage only the unshaded one."],
    ["What does an MPPT controller do?", "It continuously adjusts the load (via a DC–DC converter) to keep the module at its maximum power point."],
    ["What lowers the fill factor?", "High series resistance and low shunt resistance."]]
});
