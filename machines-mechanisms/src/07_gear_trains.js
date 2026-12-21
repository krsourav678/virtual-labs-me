VLab.lab({
  id: "epicyclic-gear-train", no: "7", title: "Epicyclic Gear Train: Speed Ratios and Holding Torque", unit: "Unit 2 · Cams and gears", std: true,
  blurb: "Sun, planets, ring and arm. Fix any one member, drive another, and measure the third: speeds, ratio and the torque needed to hold the fixed member.",
  aim: "To determine the <b>velocity ratio</b> of an epicyclic gear train for different fixed members by the tabular (or relative-velocity) method, and to find the <b>holding torque</b> on the fixed member.",
  theory: `<p>Sun S (z<sub>S</sub> teeth), planets P (z<sub>P</sub>), annular ring R with z<sub>R</sub> = z<sub>S</sub> + 2z<sub>P</sub>, arm A carrying the planets.</p>
  <div class="eq">Willis equation: (N<sub>S</sub> − N<sub>A</sub>)/(N<sub>R</sub> − N<sub>A</sub>) = −z<sub>R</sub>/z<sub>S</sub></div>
  <div class="eq">Torque balance (no losses): T<sub>S</sub> + T<sub>R</sub> + T<sub>A</sub> = 0 and power balance ΣT·N = 0</div>
  <p>The tabular method gives the same result: give the arm +y revolutions, then the sun x relative to the arm, and find each member's total revolutions.</p>`,
  procedure: ["Fix the ring and drive the sun. Count the arm revolutions for a few input turns.", "Measure the speeds with the tachometer readouts and find the ratio.", "Repeat with the sun fixed and with the arm fixed.", "Apply an input torque and find the output torque and the holding torque."],
  params: [{ id: "zs", label: "Sun teeth z<sub>S</sub>", min: 12, max: 60, step: 1, value: 24 }, { id: "zp", label: "Planet teeth z<sub>P</sub>", min: 12, max: 50, step: 1, value: 18 },
    { id: "fix", label: "Fixed member", type: "seg", options: [["R", "Ring"], ["S", "Sun"], ["A", "Arm"]], value: "R" },
    { id: "inp", label: "Input member", type: "seg", options: [["S", "Sun"], ["R", "Ring"], ["A", "Arm"]], value: "S" },
    { id: "Nin", label: "Input speed", unit: "rpm", min: 50, max: 1500, step: 10, value: 600 }, { id: "Tin", label: "Input torque", unit: "N·m", min: 1, max: 100, step: 1, value: 20 }],
  speeds: [0.1, 0.3, 1], speed: 0.3, timeLabel: false,
  init(S) { S.a = { S: 0, R: 0, A: 0, P: 0 }; },
  compute(S) { const zs = S.p.zs, zp = S.p.zp, zr = zs + 2 * zp, fix = S.p.fix; let inp = S.p.inp; S.res = { zr, bad: inp === fix }; if (inp === fix) return;
    const out = ["S", "R", "A"].find(k => k !== fix && k !== inp), N = { S: 0, R: 0, A: 0 }; N[inp] = S.p.Nin;
    // solve Willis: NS - NA = -zr/zs (NR - NA)
    const k = -zr / zs; if (out === "A") { const NS = N.S, NR = N.R; N.A = (NS - k * NR) / (1 - k); } else if (out === "S") { N.S = N.A + k * (N.R - N.A); } else { N.R = N.A + (N.S - N.A) / k; }
    const NP = N.A - (N.S - N.A) * zs / zp, Tout = -S.p.Tin * N[inp] / N[out], Tfix = -(S.p.Tin + Tout);
    S.res = { zr, N, NP, out, ratio: N[inp] / N[out], Tout, Tfix }; },
  step(S, dt) { if (S.res.bad) return; const N = S.res.N; ["S", "R", "A"].forEach(k => S.a[k] += N[k] / 60 * 2 * Math.PI * dt); S.a.P += S.res.NP / 60 * 2 * Math.PI * dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw; if (S.res.bad) { D.text(ctx, "Input and fixed member must be different.", 12, 24, { size: 14, bold: true, color: "#b91c1c" }); return; }
    const zs = S.p.zs, zp = S.p.zp, zr = S.res.zr, sc = (Math.min(w * 0.55, h) / 2 - 12) / (zr / 2 + 2), cx = w * 0.3, cy = h / 2, rs = zs / 2 * sc, rp = zp / 2 * sc, rr = zr / 2 * sc;
    ctx.fillStyle = "#e2e8f0"; ctx.beginPath(); ctx.arc(cx, cy, rr + 10, 0, 7); ctx.arc(cx, cy, rr, 0, 7, true); ctx.fill("evenodd"); ctx.strokeStyle = "#334155"; ctx.stroke();
    const mark = (x, y, r, a, c) => { ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + r * Math.cos(-a), y + r * Math.sin(-a)); ctx.stroke(); ctx.lineWidth = 1; };
    mark(cx, cy, rr + 10, S.a.R, "#475569"); D.disc(ctx, cx, cy, rs, -S.a.S, "#fde68a");
    for (let i = 0; i < 3; i++) { const a = S.a.A + i * 2 * Math.PI / 3, px = cx + (rs + rp) * Math.cos(-a), py = cy + (rs + rp) * Math.sin(-a); D.link(ctx, cx, cy, px, py, "rgba(22,163,74,.6)", 6); D.disc(ctx, px, py, rp, -(S.a.P + 0) , "#bfdbfe"); }
    D.pin(ctx, cx, cy, 5);
    const x = w * 0.64, N = S.res.N, nm = { S: "Sun", R: "Ring", A: "Arm" }; D.text(ctx, "Tachometers", x, 20, { size: 12, bold: true });
    ["S", "R", "A"].forEach((k, i) => D.text(ctx, nm[k] + ": " + N[k].toFixed(1) + " rpm" + (k === S.p.fix ? " (fixed)" : k === S.p.inp ? " (input)" : " (output)"), x, 46 + i * 24, { size: 12.5, color: k === S.res.out ? "#c2410c" : "#111", bold: k === S.res.out }));
    D.text(ctx, "z_R = " + zr, x, 130, { size: 12 });
  },
  readouts: S => S.res.bad ? [["Status", "choose a different input"]] : [["Ring teeth z<sub>R</sub>", S.res.zr], ["Output (" + S.res.out + ") speed", S.res.N[S.res.out].toFixed(2), "rpm"], ["Planet speed (absolute)", S.res.NP.toFixed(1), "rpm"], ["Output torque", S.res.Tout.toFixed(2), "N·m"]],
  record: { cols: ["fixed", "input", "N<sub>in</sub> (rpm)", "output", "N<sub>out</sub> (rpm)"], dp: [null, null, 0, null, 2], row: S => S.res.bad ? null : [S.p.fix, S.p.inp, S.p.Nin, S.res.out, VLab.meas(S.res.N[S.res.out], .3, .2)] },
  checks: [{ label: "Speed ratio N<sub>in</sub>/N<sub>out</sub> (signed)", unit: "", answer: S => S.res.bad ? NaN : S.res.ratio, tol: .01 }, { label: "Output torque (signed, no losses)", unit: "N·m", answer: S => S.res.bad ? NaN : S.res.Tout, tol: .01 }, { label: "Holding torque on the fixed member (signed)", unit: "N·m", answer: S => S.res.bad ? NaN : S.res.Tfix, tol: .01 }],
  checkNote: "Take speeds and torques in the same rotational sense as positive.",
  viva: [["Why is z<sub>R</sub> = z<sub>S</sub> + 2z<sub>P</sub>?", "The planets must fit between sun and ring, so the ring's pitch radius equals the sun's plus one planet diameter (same module)."],
    ["Give two applications of epicyclic trains.", "Automatic gearboxes, differentials, hoists and wind-turbine gearboxes."],
    ["What is the advantage over a simple train?", "Large ratios in compact, coaxial form with load shared among several planets."],
    ["Why is a holding torque needed?", "The fixed member must react the difference between input and output torques."]]
});
