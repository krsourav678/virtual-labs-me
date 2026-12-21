VLab.lab({
  id: "cam-follower", no: "5", title: "Cam and Follower: Motion Profiles and Jump Speed", unit: "Unit 2 · Cams and gears", std: true,
  blurb: "Choose a follower motion (uniform velocity, SHM, constant acceleration, cycloidal), see the cam profile it needs, and find the speed at which the follower jumps off.",
  aim: "To draw the <b>displacement, velocity and acceleration diagrams</b> of a cam follower for standard motions, generate the cam profile, and determine the <b>jump speed</b> of a spring-loaded follower.",
  theory: `<p>Radial roller follower, lift h during the rise angle β, then a dwell, a return over the same angle β, and a dwell. With θ the cam angle from the start of rise (u = θ/β):</p>
  <div class="eq">SHM: s = (h/2)(1 − cos πu) &nbsp;&nbsp; Cycloidal: s = h(u − sin 2πu/2π)</div>
  <div class="eq">Uniform accel./retard.: s = 2hu² (u ≤ ½), h[1 − 2(1 − u)²] (u &gt; ½) &nbsp;&nbsp; Uniform velocity: s = hu</div>
  <div class="eq">v = ω ds/dθ, &nbsp; a = ω² d²s/dθ²</div>
  <p><b>Jump:</b> the spring (stiffness k, preload F₀) must hold the follower (mass m) on the cam. Where a &lt; 0, contact is lost if m|a| &gt; F₀ + k s. The jump speed is the lowest cam speed at which this happens anywhere in the cycle:</p>
  <div class="eq">ω<sub>jump</sub> = min over θ of √[(F₀ + k s)/(m |d²s/dθ²|)]</div>`,
  procedure: ["Pick SHM with h = 30 mm, β = 120°. Watch the cam turn and the follower rise and fall.", "Compare the acceleration diagrams of the four motions. Note where uniform velocity gives infinite acceleration.", "Raise the speed until the follower jumps. Record the jump speed and compare with your calculation.", "Increase the preload and spring stiffness and repeat."],
  params: [{ id: "m", label: "Motion", type: "select", options: [["uv", "Uniform velocity"], ["shm", "Simple harmonic"], ["ua", "Uniform accel./retard."], ["cyc", "Cycloidal"]], value: "shm" },
    { id: "h", label: "Lift h", unit: "mm", min: 10, max: 50, step: 1, value: 30 }, { id: "be", label: "Rise (= return) angle β", unit: "°", min: 60, max: 150, step: 5, value: 120 },
    { id: "rb", label: "Base circle radius", unit: "mm", min: 25, max: 70, step: 1, value: 40 }, { id: "rr", label: "Roller radius", unit: "mm", min: 5, max: 20, step: 1, value: 10 },
    { id: "N", label: "Cam speed", unit: "rpm", min: 50, max: 3000, step: 10, value: 600 }, { id: "mf", label: "Follower mass", unit: "kg", min: 0.2, max: 3, step: 0.1, value: 1 },
    { id: "k", label: "Spring stiffness", unit: "N/mm", min: 1, max: 30, step: 0.5, value: 5 }, { id: "F0", label: "Spring preload", unit: "N", min: 0, max: 200, step: 5, value: 50 }],
  speeds: [0.25, 1], speed: 0.25, timeLabel: false,
  init(S) { S.ang = 0; },
  f(m, u) { if (m === "uv") return [u, 1, 0]; if (m === "shm") return [(1 - Math.cos(Math.PI * u)) / 2, Math.PI / 2 * Math.sin(Math.PI * u), Math.PI ** 2 / 2 * Math.cos(Math.PI * u)];
    if (m === "ua") return u <= 0.5 ? [2 * u * u, 4 * u, 4] : [1 - 2 * (1 - u) ** 2, 4 * (1 - u), -4]; return [u - Math.sin(2 * Math.PI * u) / (2 * Math.PI), 1 - Math.cos(2 * Math.PI * u), 2 * Math.PI * Math.sin(2 * Math.PI * u)]; },
  sva(S, deg) { const b = S.p.be, h = S.p.h / 1000, B = b * Math.PI / 180, d2 = (360 - 2 * b) / 2; deg = ((deg % 360) + 360) % 360; let s = 0, ds = 0, dds = 0;
    if (deg < b) { const q = this.f(S.p.m, deg / b); s = h * q[0]; ds = h * q[1] / B; dds = h * q[2] / (B * B); } else if (deg < b + d2) { s = h; } else if (deg < 2 * b + d2) { const q = this.f(S.p.m, (deg - b - d2) / b); s = h * (1 - q[0]); ds = -h * q[1] / B; dds = -h * q[2] / (B * B); }
    return { s, ds, dds }; },
  compute(S) { const w = 2 * Math.PI * S.p.N / 60, q = this.sva(S, S.ang * 180 / Math.PI); let wj = Infinity, tj = 0;
    for (let t = 0; t < 360; t += 0.25) { const z = this.sva(S, t); if (z.dds < -1e-9) { const ww = Math.sqrt((S.p.F0 + S.p.k * 1000 * z.s) / (S.p.mf * -z.dds)); if (ww < wj) { wj = ww; tj = t; } } }
    const vmax = Math.max(...VLab.linspace(0, 359, 720).map(t => Math.abs(this.sva(S, t).ds))) * w, amax = Math.max(...VLab.linspace(0, 359, 720).map(t => Math.abs(this.sva(S, t).dds))) * w * w;
    S.res = { ...q, w, v: q.ds * w, a: q.dds * w * w, Nj: wj * 60 / (2 * Math.PI), tj, vmax, amax, jump: S.p.N > wj * 60 / (2 * Math.PI) && S.p.m !== "uv" }; },
  step(S, dt) { S.ang = (S.ang + 2 * Math.PI * Math.min(S.p.N, 60) / 60 * dt) % (2 * Math.PI); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, sc = Math.min(h / (2 * (S.p.rb + S.p.h + S.p.rr) + 120), w / 300) * 1.6, cx = w * 0.35, cy = h * 0.68, R0 = S.p.rb + S.p.rr, pts = [];
    for (let t = 0; t < 360; t += 1) { const z = this.sva(S, t), R = R0 + z.s * 1000, th = t * Math.PI / 180, dR = z.ds * 1000, nx0 = R * Math.sin(th), ny0 = R * Math.cos(th);
      // pitch point at angle th measured from follower line (vertical), cam rotates clockwise → profile point at -th
      const tx = dR * Math.sin(th) + R * Math.cos(th), ty = dR * Math.cos(th) - R * Math.sin(th), L = Math.hypot(tx, ty), nx = ty / L, ny = -tx / L; pts.push([nx0 - S.p.rr * nx * Math.sign(nx * nx0 + ny * ny0 || 1), ny0 - S.p.rr * ny * Math.sign(nx * nx0 + ny * ny0 || 1)]); }
    const c = Math.cos(S.ang), s = Math.sin(S.ang); ctx.fillStyle = "#cbd5e1"; ctx.strokeStyle = "#334155"; ctx.lineWidth = 1.5; ctx.beginPath();
    pts.forEach((p, i) => { const x = p[0] * c - p[1] * s, y = p[0] * s + p[1] * c; i ? ctx.lineTo(cx + x * sc, cy - y * sc) : ctx.moveTo(cx + x * sc, cy - y * sc); }); ctx.closePath(); ctx.fill(); ctx.stroke(); D.pin(ctx, cx, cy, 5);
    const yR = cy - (R0 + S.res.s * 1000) * sc, jumpLift = S.res.jump ? 6 * (1 + Math.sin(S.t * 30)) : 0;
    D.box(ctx, cx - 6, yR - jumpLift - 120, 12, 120, "#64748b", "#111"); ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.arc(cx, yR - jumpLift, S.p.rr * sc, 0, 7); ctx.fill(); ctx.stroke();
    D.spring(ctx, cx + 30, yR - jumpLift - 110, cx + 30, 10, 8, 6); D.box(ctx, cx + 14, yR - jumpLift - 112, 32, 4, "#111");
    const x = w * 0.62; D.text(ctx, "cam angle " + (S.ang * 180 / Math.PI).toFixed(0) + "°", x, 26, { size: 13, bold: true });
    D.text(ctx, "jump speed ≈ " + S.res.Nj.toFixed(0) + " rpm", x, 52, { size: 12 }); if (S.res.jump) D.text(ctx, "⚠ FOLLOWER JUMPS (N > jump speed)", x, 78, { size: 13, bold: true, color: "#b91c1c" });
    if (S.p.m === "uv") D.text(ctx, "Uniform velocity: infinite acceleration at the ends (shock)", x, 104, { size: 11, color: "#b91c1c" });
  },
  readouts: S => [["Cam angle", (S.ang * 180 / Math.PI).toFixed(1), "°"], ["Lift s", (S.res.s * 1000).toFixed(2), "mm"], ["Velocity v", S.res.v.toFixed(3), "m/s"], ["Acceleration a", S.res.a.toFixed(1), "m/s²"], ["Max velocity", S.res.vmax.toFixed(3), "m/s"]],
  plots: [{ id: "s", title: "Displacement, velocity and acceleration diagrams", make(S) { const ts = VLab.linspace(0, 360, 721), Z = ts.map(t => S.cfg.sva(S, t)), m = k => Math.max(1e-12, ...Z.map(z => Math.abs(z[k]))); const ms = m("s"), mv = m("ds"), ma = m("dds"); return { xlabel: "cam angle (°)", ylabel: "normalised", xlim: [0, 360], ylim: [-1.1, 1.1], series: [{ name: "s", pts: ts.map((t, i) => [t, Z[i].s / ms]) }, { name: "v", pts: ts.map((t, i) => [t, Z[i].ds / mv]) }, { name: "a", pts: ts.map((t, i) => [t, Z[i].dds / ma]) }], vlines: [{ x: S.ang * 180 / Math.PI, label: "now" }] }; } }],
  record: { cols: ["motion", "N (rpm)", "jump?"], dp: [null, 0, null], button: "Record speed", row: S => [S.p.m, S.p.N, S.res.jump ? "yes" : "no"] },
  checks: [{ label: "Maximum follower velocity", unit: "m/s", answer: S => S.res.vmax, tol: .02 }, { label: "Maximum follower acceleration", unit: "m/s²", answer: S => S.p.m === "uv" ? NaN : S.res.amax, tol: .02, unavailable: "infinite for uniform velocity" }, { label: "Jump speed", unit: "rpm", answer: S => S.p.m === "uv" ? NaN : S.res.Nj, tol: .03, unavailable: "not defined for uniform velocity" }],
  viva: [["Why is uniform-velocity motion not used at high speed?", "Velocity changes abruptly at the ends, giving infinite acceleration and shock."],
    ["Why is cycloidal motion preferred for high-speed cams?", "Acceleration is zero at both ends, so there is no jerk discontinuity at the dwells."],
    ["What is the pressure angle of a cam?", "The angle between the follower's direction of motion and the normal to the cam profile at the contact point."],
    ["How can you prevent follower jump?", "A stiffer spring, more preload, a lighter follower, or a positive-drive (grooved) cam."]]
});
