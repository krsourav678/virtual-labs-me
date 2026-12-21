VLab.lab({
  id: "orthogonal-cutting-merchant", no: "1", title: "Orthogonal Cutting: Merchant's Circle", unit: "Unit 1 · Metal cutting", std: true,
  blurb: "Cut a tube end-on with a lathe tool dynamometer. Measure chip thickness and the cutting and thrust forces, then find the shear angle, friction angle and shear stress with Merchant's circle.",
  aim: "To study <b>orthogonal cutting</b>: measure the <b>chip thickness ratio</b> and the cutting forces, and use <b>Merchant's circle</b> to find the shear angle, coefficient of friction and shear stress.",
  theory: `<div class="eq">Chip thickness ratio r = t₁/t₂; &nbsp; tan φ = r cos α/(1 − r sin α)</div>
  <div class="eq">Friction: F = F<sub>c</sub> sin α + F<sub>t</sub> cos α, N = F<sub>c</sub> cos α − F<sub>t</sub> sin α, μ = F/N = tan β</div>
  <div class="eq">Shear force F<sub>s</sub> = F<sub>c</sub> cos φ − F<sub>t</sub> sin φ; &nbsp; shear stress τ = F<sub>s</sub> sin φ/(b t₁)</div>
  <div class="eq">Merchant's theory: 2φ + β − α = 90°</div>
  <p>A tube of wall thickness b = 3 mm is turned end-on so the feed equals the uncut chip thickness t₁. The two-component dynamometer reads F<sub>c</sub> (cutting) and F<sub>t</sub> (thrust).</p>`,
  procedure: ["Set the rake angle, feed and cutting speed. Cut and collect a chip.", "Measure the chip thickness t₂ and read F<sub>c</sub> and F<sub>t</sub>.", "Compute r, φ, β, μ, F<sub>s</sub> and τ. Draw Merchant's circle to check.", "Repeat for other rake angles and see how φ and the forces change."],
  hidden: r => ({ tau: r.range(380, 440), C: r.range(75, 85) }),
  params: [{ id: "al", label: "Rake angle α", unit: "°", min: -10, max: 25, step: 1, value: 10 }, { id: "f", label: "Feed (uncut chip thickness t₁)", unit: "mm", min: 0.05, max: 0.4, step: 0.01, value: 0.2 }, { id: "V", label: "Cutting speed", unit: "m/min", min: 20, max: 200, step: 5, value: 80 }],
  compute(S) { const a = S.p.al * Math.PI / 180, beta = (S.h.C - S.p.al * 0.25 - 0.03 * (S.p.V - 80) - 90 + 90) * Math.PI / 180 * 0.4 + 0.25, phi = (Math.PI / 2 + a - beta) / 2, b = 3, t1 = S.p.f, tau = S.h.tau * (1 - 0.0005 * (S.p.V - 80)), Fs = tau * b * t1 / Math.sin(phi), R = Fs / Math.cos(phi + beta - a), Fc = R * Math.cos(beta - a), Ft = R * Math.sin(beta - a), r = Math.sin(phi) / Math.cos(phi - a), t2 = t1 / r;
    S.res = { a, beta, phi, Fs, R, Fc, Ft, r, t2, mu: Math.tan(beta), tau }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, cx = w * 0.32, cy = h * 0.6, sc = 220; ctx.fillStyle = "#cbd5e1"; ctx.fillRect(10, cy, cx + 20, h - cy - 10); ctx.fillStyle = "#94a3b8"; ctx.fillRect(10, cy - S.p.f * sc, cx - 10, S.p.f * sc);
    const ph = q.phi, t2 = q.t2 * sc; ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - S.p.f * sc / Math.tan(ph), cy - S.p.f * sc); ctx.lineTo(cx - S.p.f * sc / Math.tan(ph) + 20 * Math.sin(q.a) - t2 * Math.cos(q.a) + 0, cy - S.p.f * sc - 80); ctx.lineTo(cx + 80 * Math.sin(q.a) - t2 * Math.cos(q.a), cy - 80 * Math.cos(q.a)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#334155"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 100 * Math.sin(q.a), cy - 100 * Math.cos(q.a)); ctx.lineTo(cx + 120, cy - 100); ctx.lineTo(cx + 40, cy + 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#dc2626"; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 80 * Math.cos(ph), cy - 80 * Math.sin(ph)); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, "shear plane φ", cx - 100, cy - 70, { size: 10.5, color: "#dc2626" });
    const mx = w * 0.75, my = h * 0.5, Rr = Math.min(w * 0.2, h * 0.35), s2 = Rr / q.R; ctx.strokeStyle = "#94a3b8"; ctx.beginPath(); ctx.arc(mx, my, Rr / 2, 0, 7); ctx.stroke();
    const bx = mx - Rr / 2 * Math.cos(q.beta - q.a), by = my - Rr / 2 * Math.sin(q.beta - q.a), ex = mx + Rr / 2 * Math.cos(q.beta - q.a), ey = my + Rr / 2 * Math.sin(q.beta - q.a); D.arrow(ctx, bx, by, ex, ey, "#111", 2, 7); D.arrow(ctx, bx, by, bx + q.Fc * s2, by, "#2563eb", 2, 7); D.arrow(ctx, bx + q.Fc * s2, by, ex, ey, "#16a34a", 2, 7); D.text(ctx, "R", (bx + ex) / 2 - 12, (by + ey) / 2, { size: 11, bold: true }); D.text(ctx, "Fc", bx + q.Fc * s2 / 2, by - 8, { size: 11, color: "#2563eb", bold: true }); D.text(ctx, "Ft", bx + q.Fc * s2 + 4, (by + ey) / 2, { size: 11, color: "#16a34a", bold: true }); D.text(ctx, "Merchant's circle", mx, 16, { align: "center", size: 11 }); },
  canvasH: 260,
  readouts: S => [["Dynamometer F<sub>c</sub>", S.res.Fc.toFixed(0), "N"], ["Dynamometer F<sub>t</sub>", S.res.Ft.toFixed(0), "N"], ["Chip thickness t₂ (micrometer)", S.res.t2.toFixed(3), "mm"], ["Width of cut b", "3.0", "mm"]],
  record: { cols: ["α (°)", "t₁ (mm)", "V (m/min)", "t₂ (mm)", "F<sub>c</sub> (N)", "F<sub>t</sub> (N)"], dp: [0, 2, 0, 3, 0, 0], row: S => [S.p.al, S.p.f, S.p.V, VLab.meas(S.res.t2, .003, .005), VLab.meas(S.res.Fc, 3, 5), VLab.meas(S.res.Ft, 3, 5)] },
  checks: [{ label: "Shear angle φ", unit: "°", answer: S => S.res.phi * 180 / Math.PI, tol: 1, abs: true }, { label: "Coefficient of friction μ", unit: "", answer: S => S.res.mu, tol: .04 }, { label: "Shear stress on the shear plane", unit: "MPa", answer: S => S.res.tau, tol: .04 }],
  viva: [["Why is the chip thicker than the uncut layer?", "Metal is compressed and sheared in the shear zone; for φ &lt; 45° the chip thickens (r &lt; 1)."],
    ["How does a larger rake angle help?", "It raises the shear angle, shortening the shear plane and lowering cutting forces."],
    ["Why are negative-rake tools used with carbide?", "The edge is stronger and loaded in compression, which suits brittle tool materials."],
    ["What is a built-up edge?", "Work material welding to the tool face at low speeds; it changes the geometry and spoils surface finish."]]
});
