VLab.lab({
  id: "gear-tooth-vernier", no: "7", title: "Gear Tooth Vernier: Chordal Thickness", unit: "Unit 3 · Screw threads and gears", std: true,
  blurb: "Set the depth slide to the chordal addendum and measure the chordal tooth thickness of a spur gear. Compare with the theoretical value and find the tooth error.",
  aim: "To measure the <b>chordal thickness</b> of a spur-gear tooth at the pitch circle with a <b>gear tooth vernier</b>, and to compare it with the theoretical value.",
  theory: `<p>Module m, number of teeth z, pitch radius r = mz/2. Half-tooth angle at the pitch circle = 90°/z.</p>
  <div class="eq">Chordal thickness w = mz sin(90°/z) &nbsp;&nbsp; Chordal addendum h = m + (mz/2)(1 − cos(90°/z))</div>
  <p>The vertical (depth) slide is set to h so the jaws touch the tooth at the pitch circle; the horizontal slide then reads w. Each slide has a 0.02 mm vernier.</p>`,
  procedure: ["Count the teeth and measure the outside diameter: m = D<sub>o</sub>/(z + 2).", "Compute and set the chordal addendum on the vertical slide.", "Read the chordal thickness on the horizontal slide for three teeth.", "Compare with the theoretical w and find the error."],
  hidden: r => ({ e: [r.range(-0.08, 0.02), r.range(-0.08, 0.02), r.range(-0.08, 0.02)] }),
  params: [{ id: "g", label: "Gear", type: "seg", options: [["a", "m 3, z 24"], ["b", "m 4, z 30"], ["c", "m 2.5, z 40"]], value: "a" }, { id: "tooth", label: "Tooth measured", type: "seg", options: [["0", "1"], ["1", "2"], ["2", "3"]], value: "0" }, { id: "hset", label: "Vertical slide set to", unit: "mm", min: 1, max: 6, step: 0.02, value: 3 }],
  G: { a: [3, 24], b: [4, 30], c: [2.5, 40] },
  compute(S) { const [m, z] = this.G[S.p.g], t = Math.PI / (2 * z), w = m * z * Math.sin(t), hc = m + m * z / 2 * (1 - Math.cos(t)), err = S.h.e[+S.p.tooth];
    // thickness measured at depth hset: tooth thickness at that radius (approx linear flank with pressure angle 20°)
    const dh = S.p.hset - hc, wm = w + err + 2 * dh * Math.tan(20 * Math.PI / 180); S.res = { m, z, w, hc, Do: m * (z + 2), wm }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, sc = Math.min(w / (q.w * 5), h / (q.m * 5)), cx = w * 0.4, top = 40, tw = q.w * sc;
    ctx.fillStyle = "#cbd5e1"; ctx.strokeStyle = "#334155"; ctx.beginPath(); ctx.moveTo(cx - tw * 0.36, top); ctx.lineTo(cx + tw * 0.36, top); ctx.lineTo(cx + tw * 0.8, top + 2.25 * q.m * sc); ctx.lineTo(cx - tw * 0.8, top + 2.25 * q.m * sc); ctx.closePath(); ctx.fill(); ctx.stroke();
    const y = top + S.p.hset * sc, half = q.wm / 2 * sc; ctx.strokeStyle = "#dc2626"; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(cx - tw, top + q.hc * sc); ctx.lineTo(cx + tw, top + q.hc * sc); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, "pitch line", cx + tw + 4, top + q.hc * sc, { size: 10, color: "#dc2626" });
    D.box(ctx, cx - 14, top - 30, 28, 30, "#475569"); D.box(ctx, cx - half - 10, y - 4, 10, 30, "#334155"); D.box(ctx, cx + half, y - 4, 10, 30, "#334155"); D.text(ctx, "depth slide " + S.p.hset.toFixed(2) + " mm", cx + 20, top - 16, { size: 11 });
    D.text(ctx, "Horizontal slide reading: " + q.wm.toFixed(2) + " mm", 10, h - 14, { size: 14, bold: true, color: "#c2410c" });
  },
  canvasH: 240,
  readouts: S => [["Gear", "m = " + S.res.m + ", z = " + S.res.z], ["Outside diameter", S.res.Do.toFixed(2), "mm"], ["Thickness reading", S.res.wm.toFixed(2), "mm"]],
  record: { cols: ["gear", "tooth", "depth set (mm)", "w measured (mm)"], dp: [null, 0, 2, 2], row: S => [S.p.g, +S.p.tooth + 1, S.p.hset, Math.round(S.res.wm / 0.02) * 0.02] },
  checks: [{ label: "Theoretical chordal addendum", unit: "mm", answer: S => S.res.hc, tol: .005, abs: true }, { label: "Theoretical chordal thickness", unit: "mm", answer: S => S.res.w, tol: .005, abs: true }, { label: "Error of the selected tooth (measured − theoretical) at the correct depth", unit: "mm", answer: S => S.h.e[+S.p.tooth], tol: .015, abs: true }],
  viva: [["Why must the depth slide be set to the chordal addendum?", "Thickness varies with height on the involute flank; the jaws must touch at the pitch circle."],
    ["Why is the chordal thickness slightly less than the arc thickness?", "A chord is shorter than the arc it subtends."],
    ["What other methods measure tooth thickness?", "Base tangent (span) measurement over several teeth, and measurement over pins."],
    ["Why is the base tangent method preferred in production?", "It doesn't depend on the outside diameter and is easier to read accurately."]]
});
