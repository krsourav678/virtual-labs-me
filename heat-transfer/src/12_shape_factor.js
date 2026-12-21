VLab.lab({
  id: "shape-factor", no: "12", title: "Conduction Shape Factors: Buried Pipes and Eccentric Insulation", unit: "Unit 3 · Multi-dimensional conduction",
  blurb: "Exact isotherms and heat-flow lines for buried pipes, eccentric insulation and pipe pairs, plus wall edges and corners.",
  aim: "To use <b>conduction shape factors</b>, Q = S·k·ΔT, for common 2D/3D geometries, and to visualise the exact isotherms and heat-flow lines in a buried pipe and eccentric insulation.",
  theory: `<p>For two isothermal surfaces at T₁ and T₂ separated by a medium of conductivity k, Q = S k (T₁ − T₂). S (in metres) depends only on geometry.</p>
  <div class="eq">Buried cylinder (depth z to centre, dia D, length L): S = 2πL / cosh⁻¹(2z/D)</div>
  <div class="eq">Eccentric cylinders (D outer, d inner, offset e): S = 2πL / cosh⁻¹[(D² + d² − 4e²)/(2Dd)]</div>
  <div class="eq">Two parallel cylinders (centres w apart): S = 2πL / cosh⁻¹[(4w² − D₁² − D₂²)/(2D₁D₂)]</div>
  <div class="eq">Buried sphere: S = 2πD/(1 − D/4z) &nbsp;&nbsp; Wall edge: S = 0.54 L &nbsp;&nbsp; Wall corner: S = 0.15 t</div>
  <p class="note">Each cylinder case is solved exactly in <b>bipolar coordinates</b>: the isotherms are non-concentric circles (drawn in black) and the heat-flow lines are circles through two foci (drawn in orange).</p>`,
  procedure: ["Choose a configuration and drag the sliders.", "Notice how heat crowds into the thin side of eccentric insulation, or onto the ground side of a buried pipe.",
    "Record S and Q for several depths/offsets.", "Use the plot to see how strongly S depends on depth or offset."],
  params: [
    { id: "cfg", label: "Configuration", type: "select", options: [["buried", "Pipe buried in the ground"], ["ecc", "Eccentric pipe insulation"], ["two", "Two parallel pipes in soil"], ["sphere", "Sphere buried in the ground"], ["edge", "Furnace wall edge & corner"]], value: "buried" },
    { id: "D", label: "Pipe diameter D (inner d for eccentric)", unit: "mm", min: 20, max: 600, step: 5, value: 200 },
    { id: "z", label: "Depth z / offset e / spacing w", unit: "mm", min: 0, max: 3000, step: 5, value: 800 },
    { id: "D2", label: "Outer D (eccentric) / 2nd pipe D", unit: "mm", min: 50, max: 1200, step: 5, value: 400 },
    { id: "k", label: "Medium k", unit: "W/m·K", min: 0.03, max: 3, step: 0.01, value: 1.0 },
    { id: "dT", label: "Temperature difference ΔT", unit: "K", min: 1, max: 200, step: 1, value: 60 },
    { id: "L", label: "Length L (wall: edge length; corner t = wall thickness)", unit: "m", min: 0.1, max: 100, step: 0.1, value: 10 }],
  onParam(S) { const p = S.p; if (p.cfg === "buried" && p.z < p.D / 2 + 5) S.set("z", p.D / 2 + 5); if (p.cfg === "ecc") { if (p.D2 < p.D + 10) S.set("D2", p.D + 10); if (p.z > (p.D2 - p.D) / 2 - 2) S.set("z", Math.max(0, (p.D2 - p.D) / 2 - 2)); } if (p.cfg === "two" && p.z < (p.D + p.D2) / 2 + 5) S.set("z", (p.D + p.D2) / 2 + 5); if (p.cfg === "sphere" && p.z < p.D / 2 + 5) S.set("z", p.D / 2 + 5); },
  Sf(S, z) {
    const p = S.p, D = p.D / 1000, D2 = p.D2 / 1000, L = p.L; z = (z ?? p.z) / 1000;
    switch (p.cfg) {
      case "buried": return 2 * Math.PI * L / Math.acosh(Math.max(1, 2 * z / D));
      case "ecc": return 2 * Math.PI * L / Math.acosh(Math.max(1, (D2 * D2 + D * D - 4 * z * z) / (2 * D2 * D)));
      case "two": return 2 * Math.PI * L / Math.acosh(Math.max(1, (4 * z * z - D * D - D2 * D2) / (2 * D * D2)));
      case "sphere": return 2 * Math.PI * D / (1 - D / (4 * z));
      case "edge": return 0.54 * L;
    }
  },
  compute(S) { this.onParam(S); S.res = { S: this.Sf(S), Q: this.Sf(S) * S.p.k * S.p.dT }; if (S.p.cfg === "edge") { S.res.Sc = 0.15 * S.p.L / 10; S.res.Qc = S.res.Sc * S.p.k * S.p.dT; } },
  draw(ctx, w, h, S) {
    const D = VLab.draw, p = S.p, cx = w / 2;
    if (p.cfg === "edge") {
      const x0 = cx - 110, y0 = 40, s = 160, t = 40;
      ctx.fillStyle = "#fecaca"; ctx.fillRect(x0, y0, s, s); ctx.fillStyle = "#fde68a"; ctx.fillRect(x0 - t, y0 - t, s + t, t); ctx.fillRect(x0 - t, y0, t, s);
      ctx.strokeStyle = "#374151"; ctx.strokeRect(x0 - t, y0 - t, s + t, s + t); ctx.strokeRect(x0, y0, s, s);
      D.text(ctx, "furnace interior (hot)", x0 + s / 2, y0 + s / 2, { align: "center", size: 12 });
      D.text(ctx, "edge: S = 0.54 L", x0 - t - 8, y0 - t - 10, { size: 12, bold: true });
      for (let i = 0; i < 5; i++) { const a = Math.PI + i * Math.PI / 8; D.arrow(ctx, x0 + 8 * Math.cos(a), y0 + 8 * Math.sin(a), x0 + 50 * Math.cos(a), y0 + 50 * Math.sin(a), "#ea580c", 1.5, 6); }
      D.text(ctx, "Corner of three walls: S = 0.15 t", cx + 80, h - 60, { size: 12 }); D.text(ctx, "(t = wall thickness, here L/10 = " + (p.L / 10).toFixed(2) + " m)", cx + 80, h - 40, { size: 11, color: "#6b7280" });
      return;
    }
    const sc = Math.min(w, h) / ({ buried: Math.max(p.z * 2.2, 400), ecc: p.D2 * 1.2, two: (p.z + p.D2) * 1.4, sphere: Math.max(p.z * 2.2, 400) })[p.cfg] * 0.9;
    // bipolar helpers: circle tau -> centre a*coth(tau), radius a/|sinh(tau)|
    const circ = (a, tau, ox, oy, col, dash) => { const cxx = a / Math.tanh(tau), r = a / Math.abs(Math.sinh(tau)); ctx.strokeStyle = col; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.arc(ox + cxx * sc, oy, r * sc, 0, 7); ctx.stroke(); ctx.setLineDash([]); };
    if (p.cfg === "buried" || p.cfg === "sphere") {
      const gy = 30, R = p.D / 2, z = p.z, a = Math.sqrt(z * z - R * R), t0 = Math.acosh(z / R);
      ctx.fillStyle = "#e7dcc5"; ctx.fillRect(0, gy, w, h - gy); ctx.fillStyle = "#e0f2fe"; ctx.fillRect(0, 0, w, gy);
      D.text(ctx, "ground surface (T₂)", 8, gy - 10, { size: 11 });
      ctx.save(); ctx.beginPath(); ctx.rect(0, gy, w, h - gy); ctx.clip(); ctx.translate(cx, gy); ctx.rotate(Math.PI / 2);
      for (let i = 1; i < 7; i++) { const s = (i / 7); ctx.globalAlpha = .7; ctx.strokeStyle = "#ea580c"; const yc = a / Math.tan(s * Math.PI), r = a / Math.sin(s * Math.PI); ctx.beginPath(); ctx.arc(0, yc * sc, r * sc, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -yc * sc, r * sc, 0, 7); ctx.stroke(); }
      ctx.globalAlpha = 1;
      for (let i = 1; i < 8; i++) circ(a, t0 * i / 8, 0, 0, "rgba(0,0,0,.6)");
      ctx.restore();
      ctx.fillStyle = "#b91c1c"; ctx.beginPath(); ctx.arc(cx, gy + z * sc, R * sc, 0, 7); ctx.fill();
      D.text(ctx, p.cfg === "sphere" ? "sphere (T₁)" : "pipe (T₁)", cx + R * sc + 6, gy + z * sc, { size: 11, bold: true, bg: "rgba(255,255,255,.8)" });
      D.text(ctx, "z = " + p.z + " mm", cx - R * sc - 6, gy + z * sc / 2, { size: 11, align: "right" });
      ctx.strokeStyle = "#374151"; ctx.beginPath(); ctx.moveTo(cx - R * sc - 2, gy); ctx.lineTo(cx - R * sc - 2, gy + z * sc); ctx.stroke();
    } else if (p.cfg === "ecc") {
      const R1 = p.D / 2, R2 = p.D2 / 2, e = p.z, oy = h / 2;
      // solve for a: x1^2 - R1^2 = x2^2 - R2^2 = a^2, x1 - x2 = e (same side)
      let x2c = e > 0.5 ? (R2 * R2 - R1 * R1 - e * e) / (2 * e) : 0, x1c = x2c + e;
      if (e > 0.5) {
        const a = Math.sqrt(Math.max(1e-6, x1c * x1c - R1 * R1)), t1 = Math.acosh(x1c / R1), t2 = Math.acosh(Math.max(1.0000001, x2c / R2)), ox = cx - x2c * sc;
        ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(cx, oy, R2 * sc, 0, 7); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(cx, oy, R2 * sc, 0, 7); ctx.clip();
        for (let i = 1; i < 8; i++) circ(a, t2 + (t1 - t2) * i / 8, ox, oy, "rgba(0,0,0,.6)");
        ctx.strokeStyle = "rgba(234,88,12,.75)"; for (let i = 1; i < 8; i++) { const yc = a / Math.tan(i * Math.PI / 8), r = a / Math.sin(i * Math.PI / 8); ctx.beginPath(); ctx.arc(ox, oy + yc * sc, r * sc, 0, 7); ctx.stroke(); }
        ctx.restore();
        ctx.fillStyle = "#b91c1c"; ctx.beginPath(); ctx.arc(cx + e * sc, oy, R1 * sc, 0, 7); ctx.fill();
      } else {
        ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(cx, oy, R2 * sc, 0, 7); ctx.fill();
        for (let i = 1; i < 8; i++) { ctx.strokeStyle = "rgba(0,0,0,.6)"; ctx.beginPath(); ctx.arc(cx, oy, (R1 * Math.pow(R2 / R1, i / 8)) * sc, 0, 7); ctx.stroke(); }
        ctx.fillStyle = "#b91c1c"; ctx.beginPath(); ctx.arc(cx, oy, R1 * sc, 0, 7); ctx.fill();
      }
      ctx.strokeStyle = "#374151"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, oy, R2 * sc, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
      D.text(ctx, "offset e = " + p.z + " mm", 10, 16, { size: 12, bold: true });
    } else {
      const R1 = p.D / 2, R2 = p.D2 / 2, wd = p.z, oy = h / 2;
      // x1 + x2 = w, x1^2 - R1^2 = x2^2 - R2^2
      const x1c = (wd * wd + R1 * R1 - R2 * R2) / (2 * wd), x2c = wd - x1c, a = Math.sqrt(Math.max(1e-6, x1c * x1c - R1 * R1));
      const t1 = Math.acosh(x1c / R1), t2 = Math.acosh(x2c / R2), ox = cx - (x1c - x2c) / 2 * sc;
      ctx.fillStyle = "#e7dcc5"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(234,88,12,.75)"; for (let i = 1; i < 10; i++) { const yc = a / Math.tan(i * Math.PI / 10), r = a / Math.sin(i * Math.PI / 10); ctx.beginPath(); ctx.arc(ox, oy + yc * sc, r * sc, 0, 7); ctx.stroke(); }
      for (let i = -7; i <= 7; i++) { const tau = i >= 0 ? t1 * i / 7 : t2 * i / 7; if (Math.abs(tau) < 1e-6) { ctx.strokeStyle = "rgba(0,0,0,.6)"; ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke(); } else circ(a, tau, ox, oy, "rgba(0,0,0,.6)"); }
      ctx.fillStyle = "#b91c1c"; ctx.beginPath(); ctx.arc(ox + x1c * sc, oy, R1 * sc, 0, 7); ctx.fill();
      ctx.fillStyle = "#1d4ed8"; ctx.beginPath(); ctx.arc(ox - x2c * sc, oy, R2 * sc, 0, 7); ctx.fill();
      D.text(ctx, "hot pipe", ox + x1c * sc, oy - R1 * sc - 10, { align: "center", size: 11, bold: true, bg: "rgba(255,255,255,.8)" }); D.text(ctx, "cold pipe", ox - x2c * sc, oy - R2 * sc - 10, { align: "center", size: 11, bold: true, bg: "rgba(255,255,255,.8)" });
    }
    D.text(ctx, "black: isotherms · orange: heat-flow lines", w - 8, h - 10, { align: "right", size: 10.5, color: "#374151", bg: "rgba(255,255,255,.8)" });
  },
  readouts: S => [["Shape factor S", S.res.S.toFixed(3), "m"], ["Heat flow Q", S.res.Q.toFixed(1), "W"], S.p.cfg === "edge" ? ["Corner Q", S.res.Qc.toFixed(2), "W"] : ["S per metre", (S.res.S / S.p.L).toFixed(3), "–"]],
  plots: [{ id: "s", title: "Shape factor vs depth / offset / spacing", make(S) { const p = S.p; if (p.cfg === "edge") return null; const lo = p.cfg === "ecc" ? 0 : (p.cfg === "two" ? (p.D + p.D2) / 2 + 5 : p.D / 2 + 5), hi = p.cfg === "ecc" ? (p.D2 - p.D) / 2 - 1 : Math.max(lo * 6, 3000); const zs = VLab.linspace(lo, hi, 120); return { xlabel: p.cfg === "ecc" ? "offset e (mm)" : "z or w (mm)", ylabel: "S per metre length", series: [{ name: "S/L", pts: zs.map(z => [z, S.cfg.Sf(S, z) / (p.cfg === "sphere" ? 1 : p.L)]) }], marks: [{ x: p.z, y: S.res.S / (p.cfg === "sphere" ? 1 : p.L), color: "#c2410c" }] }; } }],
  record: { cols: ["config", "D (mm)", "z/e/w (mm)", "S (m)", "Q (W)"], dp: [null, 0, 0, 3, 1], row: S => [S.p.cfg, S.p.D, S.p.z, S.res.S, S.res.Q] },
  checks: [{ label: "Shape factor S for the current configuration", unit: "m", answer: S => S.res.S, tol: .02 }, { label: "Heat flow Q", unit: "W", answer: S => S.res.Q, tol: .02 }],
  viva: [["Why is heat loss higher when the insulation is eccentric?", "The thin side offers a short, low-resistance path. Q rises even though the insulation volume is unchanged, because ln-type resistances don't average linearly."],
    ["Why does the buried-pipe shape factor change slowly at large depths?", "S ∝ 1/cosh⁻¹(2z/D) ≈ 1/ln(4z/D), so doubling the depth changes S only a little."],
    ["What is the physical meaning of S?", "It is the ratio of an effective area to an effective length for conduction between two isothermal surfaces. It has units of length."],
    ["Why are edge and corner factors needed in furnace design?", "Plane-wall formulas only count the face areas. Extra heat leaks through the 2D edges and 3D corners, and S = 0.54L and 0.15t account for it."]]
});
