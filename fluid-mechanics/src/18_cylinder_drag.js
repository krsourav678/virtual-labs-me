VLab.lab({
  id: "cylinder-pressure-drag", no: "18", title: "Pressure Distribution and Drag on a Circular Cylinder", unit: "Unit 6 · External flow",
  blurb: "A cylinder with 13 pressure tappings in a wind tunnel. Measure Cp(θ), integrate for drag, and catch the drag crisis.",
  aim: "To measure the <b>pressure distribution</b> around a circular cylinder in cross-flow, compare it with potential-flow theory, and determine the <b>pressure drag coefficient</b> by integration, including the drag crisis.",
  theory: `<p>A 100 mm cylinder spans the test section. It has a tapping that can be rotated to any angle θ from the front stagnation point; readings are taken every 15° from 0° to 180°. A transducer reads p − p<sub>∞</sub>, and a Pitot-static tube gives q = ½ρV².</p>
  <div class="eq">C<sub>p</sub> = (p − p<sub>∞</sub>)/q &nbsp;&nbsp; Potential flow: C<sub>p</sub> = 1 − 4 sin²θ</div>
  <div class="eq">C<sub>D,p</sub> = −∫₀<sup>π</sup> C<sub>p</sub> cos θ dθ &nbsp;(both halves, per unit span, based on D)</div>
  <p>At subcritical Re (&lt; 2×10⁵) the laminar boundary layer separates near 80° and the base pressure is strongly negative (C<sub>D</sub> ≈ 1.2). Above about 3.5×10⁵ the boundary layer turns turbulent before separating, separation moves back to about 120°, the wake narrows and C<sub>D</sub> falls to about 0.3: this is the <b>drag crisis</b>.</p>
  <p><b>Choices:</b> a larger cylinder reaches the drag crisis at a lower tunnel speed (Re = VD/ν). Roughening the surface or fitting trip wires makes the boundary layer turbulent earlier, so the crisis (the sudden drop in C<sub>D</sub> as separation moves aft) happens at a much lower Re — the same reason golf balls have dimples.</p>`,
  procedure: ["Set the tunnel speed. Record q.", "Rotate the cylinder from 0° to 180° in 15° steps, recording p − p<sub>∞</sub> at each angle.", "Compute C<sub>p</sub>, plot it against the potential-flow curve, and integrate by Simpson's rule to get C<sub>D</sub>.", "Repeat at a speed above the drag crisis."],
  hidden: r => ({ k: r.range(0.97, 1.03), Rc: r.range(2.6e5, 3.4e5) }),
  params: [{ id: "V", label: "Tunnel speed", unit: "m/s", min: 5, max: 70, step: 0.5, value: 25 },
    { id: "th", label: "Tapping angle θ", type: "select", options: Array.from({ length: 13 }, (_, i) => [i * 15, i * 15 + "°"]), value: 0 },
    { id: "Dm", label: "Cylinder diameter", type: "seg", options: [["75", "75 mm"], ["100", "100 mm"], ["150", "150 mm"]], value: "100" },
    { id: "sf", label: "Cylinder surface", type: "seg", options: [["s", "Smooth"], ["r", "Sand-roughened"], ["t", "Trip wires at ±50°"]], value: "s" }],
  init(S) { S.D = 0.1; S.rho = 1.18; S.nu = 1.55e-5; },
  Rcrit(S) { return S.h.Rc * ({ s: 1, r: 0.4, t: 0.55 })[S.p.sf]; },
  cp(S, deg) { S.D = +S.p.Dm / 1000; const Rc = this.Rcrit(S), Re = S.p.V * S.h.k * S.D / S.nu, s = VLab.clamp((Re - (Rc - 0.2 * Rc)) / (0.4 * Rc), 0, 1); const P = { m: 70 + 20 * s, cmin: -1.2 - 1.2 * s, sep: 82 + 38 * s, cb: -1.1 + 0.85 * s }; const sn = x => Math.sin(x * Math.PI / 180) ** 2; if (deg <= P.m) return 1 - (1 - P.cmin) * sn(deg) / sn(P.m); if (deg <= P.sep) return P.cmin + (P.cb - P.cmin) * (deg - P.m) / (P.sep - P.m); return P.cb; },
  cd(S) { let s = 0; const n = 360; for (let i = 0; i <= n; i++) { const t = Math.PI * i / n, w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2; s += w * this.cp(S, t * 180 / Math.PI) * Math.cos(t); } return s * Math.PI / n / 3; },
  compute(S) { S.D = +S.p.Dm / 1000; const V = S.p.V * S.h.k, q = 0.5 * S.rho * V * V; S.res = { Vt: V, q, Re: V * S.D / S.nu, cpNow: this.cp(S, +S.p.th), dp: this.cp(S, +S.p.th) * q, Cd: this.cd(S) }; },
  step(S, dt) { S.t += dt; }, speeds: [1], timeLabel: false,
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.35, cy = h / 2, R = Math.min(h / 2 - 40, w * 0.15), r = S.res;
    for (let k = -5; k <= 5; k++) { const y = cy + k * R * 0.38; ctx.strokeStyle = "rgba(37,99,235,.3)"; ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(cx - R * 1.4, y); ctx.stroke(); }
    const sepDeg = 82 + 38 * VLab.clamp((r.Re - (S.h.Rc - 6e4)) / 1.2e5, 0, 1), sa = sepDeg * Math.PI / 180, wake = R * Math.sin(sa);
    ctx.fillStyle = "rgba(148,163,184,.3)"; ctx.beginPath(); ctx.moveTo(cx - R * Math.cos(sa) * -1 * -1 + 0, cy - wake); ctx.lineTo(w - 10, cy - wake * 1.3); ctx.lineTo(w - 10, cy + wake * 1.3); ctx.lineTo(cx, cy + wake); ctx.fill();
    for (let i = 0; i < 6; i++) { const s = ((S.t * r.Vt * 0.4 + i / 3) % 2) / 2, X = cx + R + s * (w - cx - R), sg = i % 2 ? 1 : -1; ctx.strokeStyle = "rgba(71,85,105,.6)"; ctx.beginPath(); ctx.arc(X, cy + sg * wake * 0.6, wake * 0.4 * (0.6 + s), 0, 6); ctx.stroke(); }
    for (let i = 0; i < 24; i++) { const t = i * Math.PI / 12, deg = Math.min(t, 2 * Math.PI - t) * 180 / Math.PI, cp = this.cp(S, deg), L = 26 * cp, x = cx - R * Math.cos(t), y = cy - R * Math.sin(t); D.arrow(ctx, x - (L > 0 ? -Math.cos(t) * L : 0) * 1, y + (L > 0 ? Math.sin(t) * L * -1 * -1 : 0) * 0, x, y, "rgba(0,0,0,0)", 0, 0); ctx.strokeStyle = cp > 0 ? "#dc2626" : "#1d4ed8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(t) * L * -1, y - Math.sin(t) * L * -1); ctx.stroke(); ctx.lineWidth = 1; }
    ctx.fillStyle = "#475569"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    const ta = +S.p.th * Math.PI / 180; ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(cx - R * Math.cos(ta), cy - R * Math.sin(ta), 5, 0, 7); ctx.fill();
    D.text(ctx, "red: pressure above p∞ · blue: suction", 10, 14, { size: 11 });
    const x = w * 0.66; D.text(ctx, "Re = " + VLab.fmt(r.Re, 3), x, 40, { size: 13, bold: true }); D.text(ctx, "p − p∞ at " + S.p.th + "° = " + r.dp.toFixed(1) + " Pa", x, 66, { size: 13, color: "#c2410c", bold: true }); D.text(ctx, "q = " + r.q.toFixed(1) + " Pa", x, 90, { size: 13 });
  },
  readouts: S => [["Tunnel speed setting", S.p.V, "m/s"], ["Dynamic pressure q", S.res.q.toFixed(1), "Pa"], ["Tapping angle", S.p.th, "°"], ["p − p∞", S.res.dp.toFixed(1), "Pa"]],
  plots: [{ id: "c", title: "Cp around the cylinder", make(S) { const th = VLab.linspace(0, 180, 91); return { xlabel: "θ (°)", ylabel: "Cp", series: [{ name: "potential flow", dash: true, pts: th.map(t => [t, 1 - 4 * Math.sin(t * Math.PI / 180) ** 2]) }, { name: "your readings (this speed)", type: "scatter", pts: S.rows.filter(r => r[0] === S.p.V && r[4] === S.p.Dm + " " + S.p.sf).map(r => [r[1], r[2] / r[3]]) }] }; } },
    { id: "d", title: "Drag coefficient vs Re", make(S) { const save = S.p.V, pts = []; for (let V = 5; V <= 70; V += 1) { S.p.V = V; pts.push([V * S.h.k * S.D / S.nu, S.cfg.cd(S)]); } S.p.V = save; return { xlabel: "Re", ylabel: "C_D,p", logx: true, series: [{ name: "pressure drag", pts }], vlines: [{ x: S.res.Re, label: "now" }] }; } }],
  record: { cols: ["V set (m/s)", "θ (°)", "p − p∞ (Pa)", "q (Pa)", "cylinder"], dp: [1, 0, 1, 1, null], row: S => [S.p.V, +S.p.th, VLab.meas(S.res.dp, Math.abs(S.res.dp) * 0.01 + 0.3, 0.1), VLab.meas(S.res.q, S.res.q * 0.005, 0.1), S.p.Dm + " " + S.p.sf] },
  checks: [{ label: "Reynolds number (ν = 1.55×10⁻⁵ m²/s, your D)", unit: "", answer: S => S.res.Re, tol: .04 }, { label: "Pressure drag coefficient C<sub>D</sub> at the current speed", unit: "", answer: S => S.res.Cd, tol: .1 }],
  viva: [["Why does drag suddenly fall at the drag crisis?", "The boundary layer becomes turbulent before separating. Turbulent layers resist the adverse pressure gradient longer, so the wake narrows and the base pressure recovers."],
    ["Why are golf balls dimpled?", "Dimples trip the boundary layer to turbulence at lower Re, triggering the drag crisis at golf-ball speeds."],
    ["Why does the measured Cp never reach −3 at 90°?", "Real flow separates before 90° in the subcritical regime, so the full potential-flow suction never develops."],
    ["How does skin friction compare with pressure drag here?", "For a bluff cylinder it is only a few per cent of the total; drag is almost entirely pressure drag."]]
});
