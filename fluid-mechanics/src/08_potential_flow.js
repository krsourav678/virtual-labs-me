VLab.lab({
  id: "potential-flow", no: "8", title: "Potential Flow: Superposition of Elementary Flows", unit: "Unit 3 · Fluid kinematics and dynamics",
  blurb: "Combine uniform flow, sources, sinks, doublets and vortices: Rankine bodies, flow past a cylinder, and lift on a spinning cylinder.",
  aim: "To build flow patterns by <b>superposing elementary potential flows</b>, locate stagnation points, and relate circulation to <b>lift</b> (Kutta–Joukowski).",
  theory: `<p>For ideal, irrotational 2D flow the stream functions of simple flows can be added:</p>
  <div class="eq">Uniform: ψ = U y &nbsp;&nbsp; Source (m): ψ = (m/2π)θ &nbsp;&nbsp; Vortex (Γ): ψ = −(Γ/2π) ln r &nbsp;&nbsp; Doublet: ψ = −(κ/2π) sin θ / r</div>
  <div class="eq">Rankine half-body: uniform + source, &nbsp; stagnation at x = −m/(2πU), &nbsp; far width = m/U</div>
  <div class="eq">Cylinder: uniform + doublet, R² = κ/(2πU), &nbsp; surface speed V = 2U sin θ, &nbsp; C<sub>p</sub> = 1 − 4 sin²θ</div>
  <div class="eq">Spinning cylinder: add a vortex Γ. Stagnation points at sin θ = Γ/(4πUR). &nbsp; Lift L′ = ρUΓ (Kutta–Joukowski), drag = 0 (d'Alembert's paradox)</div>`,
  procedure: ["Choose a flow and adjust the strengths.", "Tap the field to read the local velocity and C<sub>p</sub>.", "For the spinning cylinder, raise Γ until the two stagnation points merge at the bottom (Γ = 4πUR).", "Record the stagnation angle for several Γ and compare with theory."],
  params: [{ id: "pre", label: "Flow", type: "select", options: [["half", "Rankine half-body (uniform + source)"], ["oval", "Rankine oval (uniform + source + sink)"], ["cyl", "Cylinder (uniform + doublet)"], ["spin", "Spinning cylinder (+ vortex): lift"], ["tornado", "Source + vortex (spiral)"]], value: "spin" },
    { id: "U", label: "Free-stream speed U", unit: "m/s", min: 0.5, max: 5, step: 0.1, value: 2 },
    { id: "m", label: "Source strength m", unit: "m²/s", min: 0.2, max: 6, step: 0.1, value: 2 },
    { id: "a", label: "Source/sink half-spacing a", unit: "m", min: 0.1, max: 1, step: 0.05, value: 0.4 },
    { id: "R", label: "Cylinder radius R", unit: "m", min: 0.2, max: 0.8, step: 0.05, value: 0.5 },
    { id: "G", label: "Circulation Γ (clockwise +)", unit: "m²/s", min: 0, max: 20, step: 0.1, value: 6 }],
  els(S) { const p = S.p, E = []; const U = p.pre === "tornado" ? 0 : p.U;
    if (p.pre === "half") E.push({ t: "src", x: 0, y: 0, s: p.m }); if (p.pre === "oval") E.push({ t: "src", x: -p.a, y: 0, s: p.m }, { t: "src", x: p.a, y: 0, s: -p.m });
    if (p.pre === "cyl" || p.pre === "spin") E.push({ t: "dbl", x: 0, y: 0, s: 2 * Math.PI * U * p.R * p.R }); if (p.pre === "spin") E.push({ t: "vor", x: 0, y: 0, s: p.G });
    if (p.pre === "tornado") E.push({ t: "src", x: 0, y: 0, s: -p.m }, { t: "vor", x: 0, y: 0, s: -p.G }); return { U, E }; },
  vel(S, x, y) { const { U, E } = S._el; let u = U, v = 0; for (const e of E) { const dx = x - e.x, dy = y - e.y, r2 = dx * dx + dy * dy + 1e-9;
      if (e.t === "src") { u += e.s / (2 * Math.PI) * dx / r2; v += e.s / (2 * Math.PI) * dy / r2; }
      if (e.t === "vor") { u += e.s / (2 * Math.PI) * dy / r2; v -= e.s / (2 * Math.PI) * dx / r2; }
      if (e.t === "dbl") { u -= e.s / (2 * Math.PI) * (dx * dx - dy * dy) / (r2 * r2); v -= e.s / (2 * Math.PI) * 2 * dx * dy / (r2 * r2); } } return [u, v]; },
  compute(S) {
    S._el = this.els(S); const p = S.p, U = p.U, res = {};
    if (p.pre === "half") { res.xs = -p.m / (2 * Math.PI * U); res.width = p.m / U; }
    if (p.pre === "oval") { res.xs = Math.sqrt(p.a * p.a + p.m * p.a / (Math.PI * U)); }
    if (p.pre === "spin" || p.pre === "cyl") { const G = p.pre === "spin" ? p.G : 0, s = G / (4 * Math.PI * U * p.R); res.sin = s; res.th = s <= 1 ? Math.asin(s) * 180 / Math.PI : NaN; res.L = 1.2 * U * G; res.Gc = 4 * Math.PI * U * p.R; }
    S.res = res;
  },
  inside(S, x, y) { const p = S.p; if (p.pre === "cyl" || p.pre === "spin") return x * x + y * y < p.R * p.R; return false; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, sc = Math.min(w, h * 1.6) / 4, cx = w / 2, cy = h / 2, X = x => cx + x * sc, Y = y => cy - y * sc, ix = px => (px - cx) / sc, iy = py => (cy - py) / sc, p = S.p, Uref = Math.max(p.U, 0.5);
    // Cp background
    const step = 8; for (let px = 0; px < w; px += step) for (let py = 0; py < h; py += step) { const x = ix(px + step / 2), y = iy(py + step / 2); if (this.inside(S, x, y)) continue; const [u, v] = this.vel(S, x, y), cp = 1 - (u * u + v * v) / (Uref * Uref); ctx.fillStyle = VLab.heat(VLab.clamp((cp + 3) / 4, 0, 1)); ctx.globalAlpha = 0.22; ctx.fillRect(px, py, step, step); } ctx.globalAlpha = 1;
    // streamlines by integration from seeds
    ctx.strokeStyle = "#1e3a8a"; ctx.lineWidth = 1.2;
    const seeds = []; if (p.pre === "tornado") { for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; seeds.push([1.9 * Math.cos(a), 1.9 * Math.sin(a)]); } } else for (let k = -12; k <= 12; k++) seeds.push([ix(0) + 0.01, k * (h / sc) / 26]);
    seeds.forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(X(x), Y(y)); for (let i = 0; i < 900; i++) { const [u, v] = this.vel(S, x, y), sp = Math.hypot(u, v); if (sp < 1e-4) break; const ds = 0.012; const [u2, v2] = this.vel(S, x + u / sp * ds / 2, y + v / sp * ds / 2), s2 = Math.hypot(u2, v2); x += u2 / s2 * ds; y += v2 / s2 * ds; if (this.inside(S, x, y) || Math.hypot(x, y) < 0.03) break; if (X(x) < -5 || X(x) > w + 5 || Y(y) < -5 || Y(y) > h + 5) break; ctx.lineTo(X(x), Y(y)); } ctx.stroke(); });
    ctx.lineWidth = 1;
    if (p.pre === "cyl" || p.pre === "spin") { ctx.fillStyle = "#475569"; ctx.beginPath(); ctx.arc(cx, cy, p.R * sc, 0, 7); ctx.fill(); if (p.pre === "spin" && p.G > 0) { D.arrow(ctx, cx + p.R * sc * 0.5, cy - p.R * sc * 0.3, cx + p.R * sc * 0.3, cy + p.R * sc * 0.45, "#fff", 2, 7); }
      const t = S.res.th; if (Number.isFinite(t)) { const a = t * Math.PI / 180; [-1, 1].forEach(sg => { ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(cx + sg * p.R * sc * Math.cos(a), cy + p.R * sc * Math.sin(a), 5, 0, 7); ctx.fill(); }); } }
    (S._el.E || []).forEach(e => { if (e.t === "src") { ctx.fillStyle = e.s > 0 ? "#dc2626" : "#1d4ed8"; ctx.beginPath(); ctx.arc(X(e.x), Y(e.y), 5, 0, 7); ctx.fill(); } });
    if (S.res.xs !== undefined) { ctx.fillStyle = "#dc2626"; [S.res.xs, p.pre === "oval" ? -S.res.xs : null].forEach(x => { if (x === null) return; ctx.beginPath(); ctx.arc(X(x), Y(0), 5, 0, 7); ctx.fill(); }); }
    if (S.probe) { const [x, y] = S.probe, [u, v] = this.vel(S, x, y), sp = Math.hypot(u, v); D.text(ctx, "V = " + sp.toFixed(2) + " m/s, Cp = " + (1 - sp * sp / Uref ** 2).toFixed(2), X(x) + 8, Y(y) - 10, { size: 11, bold: true, bg: "#fff" }); ctx.strokeStyle = "#000"; ctx.beginPath(); ctx.arc(X(x), Y(y), 4, 0, 7); ctx.stroke(); }
    D.text(ctx, "background: pressure coefficient Cp (red high, blue low) · red dots: stagnation points / sources", 8, h - 8, { size: 10.5, color: "#374151", bg: "rgba(255,255,255,.8)" });
  },
  onPointer(S, x, y) { const sc = Math.min(S.W, S.H * 1.6) / 4; S.probe = [(x - S.W / 2) / sc, (S.H / 2 - y) / sc]; },
  readouts(S) { const p = S.p, r = S.res; if (p.pre === "half") return [["Stagnation point x", r.xs.toFixed(3), "m"], ["Far-downstream width", r.width.toFixed(3), "m"]]; if (p.pre === "oval") return [["Stagnation points x", "±" + r.xs.toFixed(3), "m"]]; if (p.pre === "tornado") return [["Flow", "spiral sink (no free stream)"]]; return [["Γ / (4πUR)", r.sin.toFixed(3)], ["Stagnation angle below horizontal", Number.isFinite(r.th) ? r.th.toFixed(2) + "°" : "single point off the body"], ["Lift per metre (air, ρ = 1.2)", r.L.toFixed(2), "N/m"], ["Γ for merged stagnation points", r.Gc.toFixed(2), "m²/s"]]; },
  plots: [{ id: "cp", title: "Surface Cp on the cylinder", make(S) { if (!(S.p.pre === "cyl" || S.p.pre === "spin")) return null; const th = VLab.linspace(0, 2 * Math.PI, 181), G = S.p.pre === "spin" ? S.p.G : 0, U = S.p.U, R = S.p.R; return { xlabel: "θ from front stagnation (°)", ylabel: "Cp", series: [{ name: "Cp", pts: th.map(t => { const V = 2 * U * Math.sin(t) + G / (2 * Math.PI * R); return [t * 180 / Math.PI, 1 - (V / U) ** 2]; }) }] }; } }],
  record: { cols: ["flow", "U (m/s)", "Γ (m²/s)", "R (m)", "θ<sub>stag</sub> (°)"], dp: [null, 2, 2, 2, 2], row: S => [S.p.pre, S.p.U, S.p.G, S.p.R, Number.isFinite(S.res.th) ? S.res.th : NaN] },
  checks: [{ label: "Stagnation angle for the current spinning cylinder", unit: "°", answer: S => S.res.th, tol: .02, unavailable: "choose the spinning cylinder" },
    { label: "Lift per metre span in air (ρ = 1.2 kg/m³)", unit: "N/m", answer: S => S.res.L, tol: .02, unavailable: "choose a cylinder" },
    { label: "Half-body far width m/U (half-body flow)", unit: "m", answer: S => S.p.pre === "half" ? S.res.width : NaN, tol: .02, unavailable: "choose the half-body" }],
  viva: [["Why does potential flow predict zero drag on a cylinder?", "The pressure distribution is symmetric fore and aft (d'Alembert's paradox). Real viscous flow separates, and the rear pressure stays low."],
    ["What creates lift on a spinning cylinder (Magnus effect)?", "Circulation speeds up the flow on one side and slows it on the other. By Bernoulli the pressure difference gives a lift ρUΓ."],
    ["Why can stream functions be added?", "Laplace's equation is linear, so superposition of solutions is also a solution."],
    ["Name an application of the Rankine half-body shape.", "The nose of a bridge pier, a strut, or a Pitot-static probe tip."]]
});
