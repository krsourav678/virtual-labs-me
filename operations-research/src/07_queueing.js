VLab.lab({
  id: "queueing-mm1-mmc", no: "7", title: "Queueing Theory: M/M/1 and M/M/c Simulation", unit: "Unit 4 · Queueing and inventory",
  blurb: "Customers arrive at random at a service counter. Watch the queue build, compare the simulated averages with the formulas, and see how adding a server changes everything.",
  aim: "To study <b>M/M/1</b> and <b>M/M/c</b> queues by simulation, and to verify the formulas for the average number in the system and queue, the waiting times and the server utilisation.",
  theory: `<p>Poisson arrivals at rate λ, exponential service at rate μ per server, c servers, ρ = λ/(cμ) &lt; 1.</p>
  <div class="eq">M/M/1: L = ρ/(1 − ρ), L<sub>q</sub> = ρ²/(1 − ρ), W = 1/(μ − λ), W<sub>q</sub> = λ/(μ(μ − λ)), P₀ = 1 − ρ</div>
  <div class="eq">M/M/c: P₀ = [Σ<sub>n=0</sub><sup>c−1</sup> (λ/μ)ⁿ/n! + (λ/μ)<sup>c</sup>/(c!(1 − ρ))]⁻¹, &nbsp; L<sub>q</sub> = P₀(λ/μ)<sup>c</sup>ρ/(c!(1 − ρ)²)</div>
  <div class="eq">Little's law: L = λW, L<sub>q</sub> = λW<sub>q</sub>, L = L<sub>q</sub> + λ/μ</div>`,
  procedure: ["Set λ, μ and the number of servers. Run the simulation for a long time (use × 600 or × 3600 speed).", "Compare the simulated L, L<sub>q</sub> and W<sub>q</sub> with the formulas.", "Increase λ towards cμ and watch the queue explode.", "Find how many servers are needed to keep W<sub>q</sub> below 2 minutes."],
  params: [{ id: "lam", label: "Arrival rate λ", unit: "per hour", min: 2, max: 40, step: 1, value: 12, reset: true }, { id: "mu", label: "Service rate μ (per server)", unit: "per hour", min: 4, max: 30, step: 1, value: 15, reset: true }, { id: "c", label: "Servers c", min: 1, max: 5, step: 1, value: 1, reset: true }],
  speeds: [60, 600, 3600], speed: 600,
  reset(S) { S.t = 0; S.q = []; S.busy = new Array(S.p.c).fill(null); S.na = 0; S.areaL = 0; S.areaQ = 0; S.wq = 0; S.served = 0; S.next = -Math.log(1 - S.rand()) / S.p.lam * 3600; },
  init(S) { let seed = 12345; S.rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }; },
  theory(S) { const l = S.p.lam, m = S.p.mu, c = S.p.c, r = l / (c * m), a = l / m; if (r >= 1) return { r, stable: false }; let s = 0, f = 1; for (let n = 0; n < c; n++) { if (n > 0) f *= n; s += a ** n / f; } const fc = f * (c > 0 ? c : 1) / (c > 1 ? 1 : 1); let fact = 1; for (let k = 2; k <= c; k++) fact *= k; const P0 = 1 / (s + a ** c / (fact * (1 - r))), Lq = P0 * a ** c * r / (fact * (1 - r) ** 2), L = Lq + a; return { r, stable: true, P0, Lq, L, Wq: Lq / l * 60, W: L / l * 60 }; },
  compute(S) { if (!S.busy) this.reset(S); S.res = this.theory(S); },
  step(S, dt) { const end = S.t + dt; while (true) { const nd = Math.min(...S.busy.map(b => b === null ? Infinity : b.done)), tn = Math.min(S.next, nd); if (tn > end) break; const d = tn - S.t, inSys = S.q.length + S.busy.filter(b => b).length; S.areaL += inSys * d; S.areaQ += S.q.length * d; S.t = tn;
      if (tn === S.next) { S.na++; const k = S.busy.indexOf(null); if (k >= 0) S.busy[k] = { done: S.t - Math.log(1 - S.rand()) / S.p.mu * 3600, arr: S.t }; else S.q.push(S.t); S.next = S.t - Math.log(1 - S.rand()) / S.p.lam * 3600; }
      else { const k = S.busy.findIndex(b => b && b.done === tn); S.served++; if (S.q.length) { const a = S.q.shift(); S.wq += S.t - a; S.busy[k] = { done: S.t - Math.log(1 - S.rand()) / S.p.mu * 3600, arr: a }; } else S.busy[k] = null; } if (S.q.length > 500) break; }
    const d = end - S.t; if (d > 0) { S.areaL += (S.q.length + S.busy.filter(b => b).length) * d; S.areaQ += S.q.length * d; S.t = end; } },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, y = h * 0.4; D.text(ctx, "simulated time " + (S.t / 3600).toFixed(2) + " h", 10, 16, { size: 12, bold: true });
    S.busy.forEach((b, k) => { const sx = w * 0.72, sy = 40 + k * Math.min(50, (h - 120) / S.p.c); D.box(ctx, sx, sy, 60, 34, b ? "#fecaca" : "#dcfce7", "#334155"); D.text(ctx, "server " + (k + 1), sx + 30, sy + 10, { align: "center", size: 10 }); if (b) { ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.arc(sx + 30, sy + 24, 6, 0, 7); ctx.fill(); } });
    const n = Math.min(S.q.length, 30); for (let i = 0; i < n; i++) { ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.arc(w * 0.66 - i * 14, y, 6, 0, 7); ctx.fill(); } if (S.q.length > 30) D.text(ctx, "+" + (S.q.length - 30) + " more", 10, y + 20, { size: 11, color: "#b91c1c", bold: true });
    D.text(ctx, "queue: " + S.q.length, w * 0.66, y + 24, { align: "right", size: 12, bold: true });
    const T = Math.max(S.t, 1), sim = [["L", S.areaL / T, q.L], ["Lq", S.areaQ / T, q.Lq], ["Wq (min)", S.served ? S.wq / Math.max(S.served, 1) / 60 : 0, q.Wq]];
    sim.forEach(([k, v, th], i) => D.text(ctx, k + ": sim " + v.toFixed(3) + (q.stable ? " · theory " + th.toFixed(3) : ""), 10, h - 60 + i * 18, { size: 12.5, bold: i === 0 }));
    if (!q.stable) D.text(ctx, "ρ ≥ 1: the queue grows without limit", 10, h - 80, { size: 13, bold: true, color: "#b91c1c" });
  },
  readouts: S => S.res.stable ? [["Utilisation ρ", S.res.r.toFixed(3)], ["P₀ (system empty)", S.res.P0.toFixed(4)], ["L (theory)", S.res.L.toFixed(3)], ["W (theory)", S.res.W.toFixed(2), "min"]] : [["Utilisation ρ", S.res.r.toFixed(3)], ["Status", "unstable"]],
  record: { cols: ["λ", "μ", "c", "sim L", "sim Wq (min)", "hours simulated"], dp: [0, 0, 0, 3, 3, 1], row: S => [S.p.lam, S.p.mu, S.p.c, S.areaL / Math.max(S.t, 1), S.served ? S.wq / S.served / 60 : 0, S.t / 3600] },
  checks: [{ label: "Average number in the system L", unit: "", answer: S => S.res.stable ? S.res.L : NaN, tol: .02, unavailable: "unstable" }, { label: "Average waiting time in queue W<sub>q</sub>", unit: "min", answer: S => S.res.stable ? S.res.Wq : NaN, tol: .02, unavailable: "unstable" }, { label: "Probability the system is empty P₀", unit: "", answer: S => S.res.stable ? S.res.P0 : NaN, tol: .02, unavailable: "unstable" }],
  viva: [["Why does the queue grow so fast as ρ → 1?", "L ∝ 1/(1 − ρ): with no spare capacity, random bursts can't be cleared."],
    ["What does Little's law say?", "The average number in a system equals arrival rate × average time spent: L = λW. It holds for almost any queue."],
    ["Is one fast server better than two slow ones of the same total rate?", "One fast server gives a shorter total time in the system; two servers give less waiting in the queue if a server is often busy."],
    ["What does M/M/c mean?", "Markovian (Poisson) arrivals, Markovian (exponential) service, c servers."]]
});
