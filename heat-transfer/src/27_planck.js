VLab.lab({
  id: "blackbody-spectrum", no: "27", title: "Blackbody Radiation: Planck, Wien and Band Fractions", unit: "Unit 8 · Radiation",
  blurb: "Spectral emissive power curves from 300 K to the Sun. Wien's law, band fractions, lighting efficiency and the greenhouse effect.",
  aim: "To explore the spectral distribution of blackbody radiation, verify <b>Wien's displacement law</b> and the <b>Stefan–Boltzmann law</b>, and calculate the fraction of energy emitted in a wavelength band.",
  theory: `<div class="eq">Planck: E<sub>bλ</sub>(λ,T) = C₁ / {λ⁵[exp(C₂/λT) − 1]}, &nbsp; C₁ = 3.742×10⁸ W·μm⁴/m², &nbsp; C₂ = 1.439×10⁴ μm·K</div>
  <div class="eq">Wien: λ<sub>max</sub>T = 2898 μm·K &nbsp;&nbsp; Stefan–Boltzmann: E<sub>b</sub> = ∫E<sub>bλ</sub>dλ = σT⁴</div>
  <div class="eq">Band fraction: F<sub>λ₁→λ₂</sub> = F(λ₂T) − F(λ₁T), where F(λT) = fraction of σT⁴ emitted below λ</div>
  <p class="note">Visible light is 0.38–0.76 μm. A tungsten filament at 2800 K puts only about 10% of its energy there. That's why incandescent bulbs are inefficient, and why the Sun (≈ 5800 K) looks white. Glass transmits 0.3–2.7 μm, so sunlight gets into a greenhouse but the long-wave (≈ 10 μm) emission from inside cannot get out.</p>`,
  procedure: ["Vary T and note λ<sub>max</sub>. Record (T, λ<sub>max</sub>) for 5 temperatures and show that λ<sub>max</sub>T is constant.", "Set the band to the visible range and find the temperature that maximises the visible fraction.", "Use the presets to compare the Sun, a bulb, a furnace and a human body."],
  params: [
    { id: "lT", label: "Temperature T", min: 2.4, max: 4, step: 0.005, value: 3.45, fmt: v => Math.round(Math.pow(10, v)) + "", unit: "K" },
    { id: "pre", label: "Preset", type: "select", options: [["", "—"], ["310", "Human body 310 K"], ["1000", "Furnace / red-hot steel 1000 K"], ["2800", "Tungsten bulb 2800 K"], ["5800", "Sun 5800 K"]], value: "" },
    { id: "l1", label: "Band from λ₁", unit: "μm", min: 0.1, max: 30, step: 0.01, value: 0.38 },
    { id: "l2", label: "to λ₂", unit: "μm", min: 0.2, max: 100, step: 0.01, value: 0.76 },
    { id: "cmp", label: "Show comparison curves (½T and 2T)", type: "check", value: true },
    { id: "logy", label: "Log scales", type: "check", value: false }],
  onParam(S, id) { if (id === "pre" && S.p.pre) S.set("lT", Math.log10(+S.p.pre)); if (S.p.l2 <= S.p.l1) S.set("l2", +(S.p.l1 + 0.01).toFixed(2)); },
  Eb(l, T) { return 3.742e8 / (l ** 5 * (Math.exp(14388 / (l * T)) - 1)); },
  F(lT) { const x = 14388 / lT; let s = 0; for (let n = 1; n <= 60; n++) s += Math.exp(-n * x) / n * (x ** 3 + 3 * x * x / n + 6 * x / n ** 2 + 6 / n ** 3); return Math.min(1, 15 / Math.PI ** 4 * s); },
  rgb(T) { T /= 100; let r, g, b; if (T <= 66) { r = 255; g = 99.47 * Math.log(T) - 161.1; b = T <= 19 ? 0 : 138.5 * Math.log(T - 10) - 305; } else { r = 329.7 * Math.pow(T - 60, -0.1332); g = 288.1 * Math.pow(T - 60, -0.0755); b = 255; } const c = v => Math.round(VLab.clamp(v, 0, 255)); return `rgb(${c(r)},${c(g)},${c(b)})`; },
  compute(S) { const T = Math.round(Math.pow(10, S.p.lT)); S.res = { T, lmax: 2898 / T, Eb: 5.67e-8 * T ** 4, frac: this.F(S.p.l2 * T) - this.F(S.p.l1 * T), vis: this.F(0.76 * T) - this.F(0.38 * T) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, T = S.res.T, glow = T > 750 ? Math.min(1, (T - 750) / 1200) : 0;
    ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);
    const cx = w * .22, cy = h / 2, R = Math.min(70, h / 2 - 20);
    if (glow > 0) { const g = ctx.createRadialGradient(cx, cy, 5, cx, cy, R * 1.6); g.addColorStop(0, this.rgb(T)); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.globalAlpha = glow; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.6, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.fillStyle = glow > 0 ? this.rgb(T) : "#334155"; ctx.globalAlpha = 0.3 + 0.7 * glow; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    D.text(ctx, glow > 0 ? "visible glow" : "invisible (infrared only)", cx, cy + R + 16, { align: "center", size: 11, color: "#e2e8f0" });
    // spectrum strip
    const x0 = w * .45, x1 = w - 20, y = 40; for (let i = 0; i < 100; i++) { const l = 380 + 380 * i / 100; const hue = 270 - (l - 380) / 380 * 270; ctx.fillStyle = `hsl(${hue},90%,55%)`; ctx.fillRect(x0 + (x1 - x0) * i / 100, y, (x1 - x0) / 100 + 1, 14); }
    D.text(ctx, "0.38 μm", x0, y + 26, { size: 10, color: "#cbd5e1" }); D.text(ctx, "0.76 μm", x1, y + 26, { size: 10, color: "#cbd5e1", align: "right" });
    const t = [["T = " + T + " K", 16, true], ["λmax = " + S.res.lmax.toFixed(3) + " μm", 14], ["E_b = σT⁴ = " + VLab.fmt(S.res.Eb, 4) + " W/m²", 13], ["visible fraction " + (100 * S.res.vis).toFixed(2) + " %", 13], ["band " + S.p.l1 + "–" + S.p.l2 + " μm: " + (100 * S.res.frac).toFixed(2) + " %", 13]];
    t.forEach(([s, z, b], i) => D.text(ctx, s, x0, y + 52 + i * 24, { size: z, bold: !!b, color: "#f8fafc" }));
  },
  readouts: S => [["T", S.res.T, "K"], ["λ<sub>max</sub>", S.res.lmax.toFixed(4), "μm"], ["λ<sub>max</sub>·T", (S.res.lmax * S.res.T).toFixed(0), "μm·K"], ["E<sub>b</sub>", VLab.fmt(S.res.Eb, 4), "W/m²"], ["Band fraction", (100 * S.res.frac).toFixed(3), "%"], ["Visible fraction", (100 * S.res.vis).toFixed(3), "%"]],
  plots: [{ id: "s", title: "Spectral emissive power", make(S) {
    const T = S.res.T, lo = Math.max(0.05, 0.15 * S.res.lmax), hi = Math.min(200, 12 * S.res.lmax), ls = VLab.logspace(lo, hi, 300), curves = [{ name: T + " K", pts: ls.map(l => [l, S.cfg.Eb(l, T)]), width: 3, color: "#c2410c" }];
    if (S.p.cmp) { curves.push({ name: (T / 2).toFixed(0) + " K", pts: ls.map(l => [l, S.cfg.Eb(l, T / 2)]), dash: true }); curves.push({ name: 2 * T + " K", pts: ls.map(l => [l, S.cfg.Eb(l, 2 * T)]), dash: true }); }
    return { xlabel: "λ (μm)", ylabel: "E_bλ (W/m²·μm)", logx: true, logy: S.p.logy, ylim: S.p.logy ? [S.cfg.Eb(S.res.lmax, T) * 1e-4, S.cfg.Eb(S.res.lmax, 2 * T) * 2] : [0, S.cfg.Eb(S.res.lmax, T) * (S.p.cmp ? 1.15 : 1.1)], xlim: [lo, hi], series: curves, bands: [{ x0: 0.38, x1: 0.76, label: "visible", color: "rgba(250,204,21,.18)" }, { x0: S.p.l1, x1: S.p.l2, color: "rgba(234,88,12,.12)" }], vlines: [{ x: S.res.lmax, label: "λmax" }] };
  } }, { id: "f", title: "Fraction F(0→λT)", make: S => ({ xlabel: "λT (μm·K)", ylabel: "F", logx: true, series: [{ name: "F(λT)", pts: VLab.logspace(500, 1e5, 200).map(x => [x, S.cfg.F(x)]) }], vlines: [{ x: 2898, label: "Wien" }, { x: S.p.l1 * S.res.T, label: "λ₁T" }, { x: S.p.l2 * S.res.T, label: "λ₂T" }] }) }],
  record: { cols: ["T (K)", "λ<sub>max</sub> (μm)", "E<sub>b</sub> (W/m²)", "band fraction"], dp: [0, 4, 0, 4], row: S => [S.res.T, S.res.lmax, S.res.Eb, S.res.frac] },
  checks: [{ label: "λ<sub>max</sub> at the current T", unit: "μm", answer: S => S.res.lmax, tol: .01 }, { label: "Fraction emitted in the selected band", unit: "", answer: S => S.res.frac, tol: .03 }, { label: "Temperature that maximises the visible fraction", unit: "K", answer: () => 7000, tol: .08 }],
  viva: [["Why do hot objects change colour from red to white as they heat up?", "λ<sub>max</sub> shifts to shorter wavelengths as T rises (Wien), so more of the visible band fills in."],
    ["What fraction of a 1000 K body's emission is visible?", "Essentially none (about 10⁻⁵). It glows dull red only because our eyes are extremely sensitive."],
    ["Explain the greenhouse effect using band fractions.", "Glass transmits the short-wave solar band (most of the 5800 K emission) but blocks the long-wave band where a 300 K interior emits."],
    ["Why does E<sub>b</sub> rise as T⁴?", "Integrating Planck's law over all wavelengths gives σT⁴. Both the peak height (∝ T⁵) and the width (∝ T⁻¹) change with T."]]
});
