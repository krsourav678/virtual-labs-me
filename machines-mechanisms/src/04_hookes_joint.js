VLab.lab({
  id: "hookes-joint", no: "4", title: "Hooke's Joint (Universal Coupling)", unit: "Unit 1 · Linkages and kinematic analysis", std: true,
  blurb: "Two shafts at an angle joined by a cross. The driven shaft speed fluctuates twice per revolution. Measure the ratio and see how a double joint cancels it.",
  aim: "To verify the <b>velocity ratio</b> of a Hooke's joint, determine the maximum and minimum speeds of the driven shaft for a given shaft angle, and study a double Hooke's joint.",
  theory: `<p>Driving shaft angle θ, driven shaft angle φ, angle between the shafts α.</p>
  <div class="eq">tan φ = tan θ / cos α &nbsp;&nbsp; ω₂/ω₁ = cos α/(1 − cos² θ sin² α)</div>
  <div class="eq">Max ratio = 1/cos α (at θ = 0°, 180°) &nbsp; Min ratio = cos α (at θ = 90°, 270°)</div>
  <div class="eq">Fluctuation of speed = (ω<sub>max</sub> − ω<sub>min</sub>)/ω₁ = sin α tan α</div>
  <p>A <b>double Hooke's joint</b> (intermediate shaft with both forks in the same plane, equal angles) gives a uniform output speed.</p>`,
  procedure: ["Set α = 20°. Turn the driving shaft in steps of 15° using the protractor discs.", "Record θ and φ at each step.", "Plot (φ − θ) against θ. Compute ω₂/ω₁ from the slope of φ(θ).", "Repeat with α = 30°, then switch to the double joint."],
  params: [{ id: "al", label: "Shaft angle α", unit: "°", min: 0, max: 45, step: 1, value: 20 }, { id: "th", label: "Driving shaft angle θ", unit: "°", min: 0, max: 360, step: 5, value: 30 }, { id: "dbl", label: "Double Hooke's joint", type: "check", value: false }],
  speeds: [10, 40], speed: 40, timeLabel: false,
  step(S, dt) { S.set("th", Math.round(((S.p.th + dt * 6) % 360) * 10) / 10); },
  phi(al, deg) { const t = deg * Math.PI / 180, a = al * Math.PI / 180; let p = Math.atan2(Math.sin(t), Math.cos(t) * Math.cos(a)); if (p < 0) p += 2 * Math.PI; return p * 180 / Math.PI; },
  out(S, deg) { const p1 = this.phi(S.p.al, deg); if (!S.p.dbl) return p1; const a = S.p.al * Math.PI / 180, t = p1 * Math.PI / 180; let p = Math.atan2(Math.sin(t) * Math.cos(a), Math.cos(t)); if (p < 0) p += 2 * Math.PI; return p * 180 / Math.PI; },
  ratio(S, deg) { const h = 0.01; let d = this.out(S, deg + h) - this.out(S, deg - h); if (d < -180) d += 360; if (d > 180) d -= 360; return d / (2 * h); },
  compute(S) { const a = S.p.al * Math.PI / 180; S.res = { phi: this.out(S, S.p.th), r: this.ratio(S, S.p.th), rmax: 1 / Math.cos(a), rmin: Math.cos(a), fl: Math.sin(a) * Math.tan(a) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cy = h * 0.55, a = S.p.al * Math.PI / 180, jx = w * 0.38;
    D.link(ctx, 30, cy, jx, cy, "#64748b", 14); D.link(ctx, jx, cy, jx + 160 * Math.cos(a), cy - 160 * Math.sin(a), "#2563eb", 14);
    ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.arc(jx, cy, 14, 0, 7); ctx.fill(); ctx.strokeStyle = "#111"; ctx.stroke();
    D.disc(ctx, 70, cy - 70, 30, -S.p.th * Math.PI / 180 - Math.PI / 2); D.text(ctx, "θ = " + S.p.th.toFixed(0) + "°", 70, cy - 112, { align: "center", size: 12, bold: true });
    D.disc(ctx, w - 80, cy - 90, 30, -S.res.phi * Math.PI / 180 - Math.PI / 2, "#bfdbfe"); D.text(ctx, "φ = " + S.res.phi.toFixed(2) + "°", w - 80, cy - 132, { align: "center", size: 12, bold: true });
    D.text(ctx, "α = " + S.p.al + "°" + (S.p.dbl ? " (two joints)" : ""), jx, cy + 34, { align: "center", size: 12 });
    D.text(ctx, "ω₂/ω₁ = " + S.res.r.toFixed(4), w - 12, h - 14, { align: "right", size: 14, bold: true, color: "#c2410c" });
  },
  readouts: S => [["θ", S.p.th, "°"], ["φ", S.res.phi.toFixed(2), "°"], ["φ − θ", (((S.res.phi - S.p.th + 540) % 360) - 180).toFixed(3), "°"], ["ω₂/ω₁", S.res.r.toFixed(4)]],
  plots: [{ id: "r", title: "Speed ratio ω₂/ω₁ vs θ", make(S) { const ts = VLab.linspace(0, 360, 181); return { xlabel: "θ (°)", ylabel: "ω₂/ω₁", xlim: [0, 360], series: [{ name: "ratio", pts: ts.map(t => [t, S.cfg.ratio(S, t)]) }], hlines: [{ y: 1 }], vlines: [{ x: S.p.th, label: "now" }] }; } }],
  record: { cols: ["θ (°)", "φ (°)"], dp: [1, 2], row: S => [S.p.th, VLab.meas(S.res.phi, 0.1, 0.25)] },
  checks: [{ label: "Maximum speed ratio (single joint)", unit: "", answer: S => S.res.rmax, tol: .005 }, { label: "Minimum speed ratio (single joint)", unit: "", answer: S => S.res.rmin, tol: .005 }, { label: "Total fluctuation of speed (fraction of ω₁)", unit: "", answer: S => S.res.fl, tol: .03 }],
  viva: [["Where is the Hooke's joint used?", "Propeller shafts of vehicles, steering columns and machine-tool drives."],
    ["Why must the yokes of a double joint be in the same plane?", "So the speed fluctuation of the second joint exactly cancels that of the first."],
    ["How many times per revolution does the driven speed reach a maximum?", "Twice (at θ = 0° and 180°)."],
    ["What limits the shaft angle?", "The speed fluctuation and the vibration and wear it causes; typically α ≤ 20–30°."]]
});
