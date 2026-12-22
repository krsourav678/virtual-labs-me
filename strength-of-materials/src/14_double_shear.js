VLab.lab({
  id: "double-shear-test", no: "14", title: "Double Shear Test on a Rod", unit: "Unit 1 · Material testing", std: true,
  blurb: "Shear a round bar across two planes in a double-shear fixture on the UTM. Find the ultimate shear strength and compare it with the tensile strength.",
  aim: "To determine the <b>ultimate shear strength</b> of mild steel, aluminium and brass rods in <b>double shear</b>.",
  theory: `<div class="eq">τ<sub>u</sub> = P<sub>max</sub>/(2 × πd²/4)</div>
  <p>In double shear the specimen is cut on two planes, so the sheared area is twice the cross-section. For ductile metals τ<sub>u</sub> ≈ 0.6–0.8 of the ultimate tensile strength. Rods of diameter you choose (6–12 mm); single-shear tests are also possible.</p>
  <p><b>Fixture condition:</b> a worn fixture with clearance lets the rod bend as well as shear, so it fails at a lower load and the calculated τ<sub>u</sub> is too low. In single shear only one plane carries the load, so the failure load is half that in double shear.</p>`,
  procedure: ["Measure the rod diameter and fit it in the double-shear fixture.", "Load slowly until the specimen shears. Record the maximum load.", "Compute τ<sub>u</sub> and its ratio to the tensile strength (given)."],
  hidden: r => ({ k: r.range(0.94, 1.06) }),
  params: [{ id: "m", label: "Material", type: "seg", options: [["ms", "Mild steel (UTS 420 MPa)"], ["al", "Aluminium (UTS 190)"], ["br", "Brass (UTS 340)"]], value: "ms", reset: true },
    { id: "dd", label: "Rod diameter", type: "seg", options: [["6", "6 mm"], ["8", "8 mm"], ["10", "10 mm"], ["12", "12 mm"]], value: "10", reset: true },
    { id: "mode", label: "Fixture", type: "seg", options: [["d", "Double shear"], ["s", "Single shear"]], value: "d", reset: true },
    { id: "cl", label: "Fixture clearance", type: "seg", options: [["t", "Tight (correct)"], ["l", "Worn / loose (bending)"]], value: "t", reset: true }],
  speeds: [1, 3], speed: 3,
  tu: { ms: 310, al: 120, br: 230 },
  reset(S) { S.t = 0; S.x = 0; S.failed = false; S.Pmax = 0; },
  compute(S) { if (S.x === undefined) this.reset(S); const tu = this.tu[S.p.m] * S.h.k, A = Math.PI * (+S.p.dd) ** 2 / 4, np = S.p.mode === "d" ? 2 : 1, Pm = tu * np * A * (S.p.cl === "l" ? 0.88 : 1) / 1000, x0 = 1.5, P = S.failed ? 0 : S.x < x0 ? Pm * (1 - (1 - S.x / x0) ** 2) * (S.x < 0.3 ? S.x / 0.3 * 0.8 : 1) : Pm * Math.max(0, 1 - (S.x - x0) * 0.8); S.res = { tu, Pm, P, A, np }; },
  step(S, dt) { if (S.failed) return; S.x += 0.03 * dt; S.Pmax = Math.max(S.Pmax, S.res.P); if (S.x > 2.4) { S.failed = true; S.stop && S.stop(); } S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.3, cy = h / 2, off = Math.min(S.x, 2.4) * 8;
    D.box(ctx, cx - 90, cy - 40, 50, 80, "#334155"); D.box(ctx, cx + 40, cy - 40, 50, 80, "#334155"); D.box(ctx, cx - 38, cy - 40 + off, 76, 80, "#475569");
    if (!S.failed) { ctx.fillStyle = "#94a3b8"; ctx.fillRect(cx - 100, cy - 8, 200, 16); } else { ctx.fillStyle = "#94a3b8"; ctx.fillRect(cx - 100, cy - 8, 60, 16); ctx.fillRect(cx + 40, cy - 8, 60, 16); ctx.fillRect(cx - 38, cy - 8 + off, 76, 16); }
    D.arrow(ctx, cx, cy - 90 + off, cx, cy - 44 + off, "#b91c1c", 3);
    const x = w * 0.6; D.text(ctx, "Load " + S.res.P.toFixed(2) + " kN", x, 34, { size: 18, bold: true, color: "#c2410c" }); D.text(ctx, "max pointer " + S.Pmax.toFixed(2) + " kN", x, 62, { size: 12 }); if (S.failed) D.text(ctx, "SHEARED on two planes", x, 92, { size: 13, bold: true, color: "#b91c1c" });
  },
  readouts: S => [["Load", S.res.P.toFixed(2), "kN"], ["Max load", S.Pmax.toFixed(2), "kN"], ["Rod diameter", "10.00", "mm"]],
  record: { cols: ["material", "P<sub>max</sub> (kN)", "d (mm)", "shear", "fixture"], dp: [null, 2, 0, null, null], row: S => S.failed ? [S.p.m, VLab.meas(S.Pmax, .05, .05), +S.p.dd, S.p.mode === "d" ? "double" : "single", S.p.cl === "l" ? "loose" : "tight"] : null },
  checks: [{ label: "Apparent shear strength from your last reading, P<sub>max</sub>/(n·A)", unit: "MPa", answer: S => { const r = S.rows.at(-1); if (!r) return NaN; return r[1] * 1000 / ((r[3] === "double" ? 2 : 1) * Math.PI * r[2] ** 2 / 4); }, tol: .03 }, { label: "True ultimate shear strength", unit: "MPa", answer: S => S.res.tu, tol: .03 }, { label: "Ratio τ<sub>u</sub>/UTS", unit: "", answer: S => S.res.tu / { ms: 420, al: 190, br: 340 }[S.p.m], tol: .04 }],
  viva: [["Why is the area doubled in double shear?", "The rod is cut on two planes, each carrying half the load."],
    ["Where are rivets and pins in double shear?", "In butt joints with two cover plates, and in clevis (fork) pins."],
    ["Why is the measured shear strength approximate?", "Bending and friction in the fixture add to pure shear."],
    ["Why is shear strength lower than tensile strength?", "Ductile metals fail by slip on shear planes, which needs a lower stress."]]
});
