VLab.lab({
  id: "gear-ratio-selection", no: "2", title: "Gearbox Ratios: Geometric Progression and Shift Pattern", unit: "Unit 2 · Transmission",
  blurb: "Design a 5-speed gearbox. Pick first and top gear ratios, spread the rest geometrically, and see the saw-tooth shift diagram of engine speed against road speed.",
  aim: "To design the <b>gear ratios</b> of a manual gearbox using a <b>geometric progression</b>, and to draw the <b>speed–gear diagram</b> for shifting at a chosen engine speed.",
  theory: `<div class="eq">Geometric progression: i<sub>k</sub> = i₁ k<sup>−(k−1)</sup>, step k = (i₁/i<sub>n</sub>)<sup>1/(n−1)</sup></div>
  <div class="eq">First gear from gradeability: i₁ i<sub>f</sub> = W r<sub>w</sub>(μ<sub>r</sub> + sin θ<sub>max</sub>)/(T<sub>max</sub> η<sub>t</sub>)</div>
  <div class="eq">After a shift at N<sub>up</sub>, engine speed drops to N<sub>up</sub> i<sub>k+1</sub>/i<sub>k</sub> = N<sub>up</sub>/k</div>`,
  procedure: ["Choose the maximum gradient to climb in first gear; the lab computes i₁.", "Set the top gear ratio and the number of gears.", "Compute the step ratio and all ratios.", "Set the shift speed; read the engine speed after each upshift and the road speed at each shift."],
  params: [{ id: "gr", label: "Max gradient in first gear", unit: "%", min: 15, max: 40, step: 1, value: 30 }, { id: "top", label: "Top gear ratio", min: 0.7, max: 1.1, step: 0.01, value: 0.8 }, { id: "n", label: "Number of gears", type: "select", options: [["4", "4"], ["5", "5"], ["6", "6"]], value: "5" }, { id: "Nup", label: "Shift-up engine speed", unit: "rpm", min: 2500, max: 6000, step: 100, value: 4500 }],
  compute(S) { const m = 1200, rw = 0.3, ifd = 4.1, Tm = 140, eta = 0.9, th = Math.atan(S.p.gr / 100), i1 = m * 9.81 * rw * (0.015 + Math.sin(th)) / (Tm * eta * ifd), n = +S.p.n, k = Math.pow(i1 / S.p.top, 1 / (n - 1)), G = Array.from({ length: n }, (_, j) => i1 / k ** j), Vs = G.map(g => S.p.Nup * 2 * Math.PI * rw / (60 * g * ifd) * 3.6); S.res = { i1, k, G, Vs, Ndown: S.p.Nup / k }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res; D.table(ctx, 14, 14, 92, 24, [["gear"].concat(q.G.map((_, i) => String(i + 1)))].concat([["ratio"].concat(q.G.map(g => g.toFixed(3)))], [["shift at km/h"].concat(q.Vs.map(v => v.toFixed(1)))]), { hr: true, size: 11.5 }); D.text(ctx, "step ratio k = " + q.k.toFixed(3) + "; after each upshift the engine drops to " + q.Ndown.toFixed(0) + " rpm", 14, h - 14, { size: 13, bold: true, color: "#c2410c" }); },
  canvasH: 130,
  readouts: S => [["First gear ratio", S.res.i1.toFixed(3)], ["Step ratio", S.res.k.toFixed(4)], ["Engine speed after upshift", S.res.Ndown.toFixed(0), "rpm"]],
  plots: [{ id: "saw", title: "Engine speed vs road speed (shift diagram)", make: S => { const q = S.res, pts = []; let V0 = 0; q.G.forEach((g, i) => { const c = 60 * g * 4.1 / (2 * Math.PI * 0.3 * 3.6), Vstart = i ? V0 : 1000 / c; for (let V = Vstart; V <= q.Vs[i]; V += 0.5) pts.push([V, c * V]); V0 = q.Vs[i]; }); return { xlabel: "V (km/h)", ylabel: "engine rpm", ylim: [0, 6500], series: [{ name: "engine speed", pts }], hlines: [{ y: S.p.Nup, label: "shift" }] }; } }],
  record: { cols: ["grad %", "top", "gears", "i₁", "k"], dp: [0, 2, 0, 3, 3], row: S => [S.p.gr, S.p.top, S.p.n, S.res.i1, S.res.k] },
  checks: [{ label: "First gear ratio", unit: "", answer: S => S.res.i1, tol: .02 }, { label: "Step ratio", unit: "", answer: S => S.res.k, tol: .01 }, { label: "Third gear ratio", unit: "", answer: S => S.res.G[2], tol: .02 }],
  checkNote: "m = 1200 kg, r<sub>w</sub> = 0.3 m, i<sub>f</sub> = 4.1, T<sub>max</sub> = 140 N·m, η<sub>t</sub> = 0.9, μ<sub>r</sub> = 0.015.",
  viva: [["Why use a geometric progression?", "Each upshift drops the engine by the same fraction, keeping it in the same speed band."],
    ["Why are real gearboxes closer-spaced in the upper gears?", "Power demand rises steeply at high speed, so smaller drops keep the engine near peak power (progressive spacing)."],
    ["What is an overdrive?", "A gear ratio below 1, for low engine speed and economy at cruise."],
    ["Why do trucks have 10–18 gears?", "Their power-to-weight ratio is low and the engine's useful speed band is narrow."]]
});
