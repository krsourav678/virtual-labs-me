VLab.lab({
  id: "johnsons-sequencing", no: "5", title: "Sequencing: Johnson's Rule (n Jobs, 2 Machines)", unit: "Unit 3 · Scheduling and project management",
  blurb: "Six jobs go through a lathe and then a milling machine. Build your own job order by tapping, watch the Gantt chart, and beat the given order using Johnson's rule.",
  aim: "To find the job sequence that <b>minimises the total elapsed time</b> (makespan) for n jobs on two machines by <b>Johnson's rule</b>, and to compute machine idle times.",
  theory: `<p>Every job is processed first on machine M1 and then on M2, in the same order. Johnson's rule:</p>
  <ol><li>Find the smallest processing time among all jobs on both machines.</li><li>If it is on M1, place that job as early as possible; if on M2, as late as possible.</li><li>Remove the job and repeat until all are placed. Break ties either way.</li></ol>
  <div class="eq">M2 can start job k only when M1 has finished it and M2 has finished job k − 1.</div>
  <p>Idle time on M2 = makespan − total M2 processing time.</p>
  <p><b>Three machines:</b> when every job goes M1 → M2 → M3 and either min(M1) ≥ max(M2) or min(M3) ≥ max(M2), the problem reduces to two fictitious machines G = M1 + M2 and H = M2 + M3, and Johnson's rule on G and H gives the optimal order. The lab also checks all 720 orders by brute force so you can confirm it.</p>`,
  procedure: ["Copy the processing-time table.", "Tap the jobs in the order you want (or choose Johnson's order). Read the Gantt chart.", "Apply Johnson's rule by hand and find the optimal sequence.", "Compute the makespan and the idle times on both machines."],
  hidden: r => ({ t: [0, 1, 2, 3, 4, 5].map(() => [r.int(2, 12), r.int(2, 12)]), t3: [0, 1, 2, 3, 4, 5].map(() => [r.int(6, 13), r.int(1, 6), r.int(3, 12)]) }),
  params: [{ id: "mc", label: "Machines (each job visits them in order)", type: "seg", options: [["2", "2 machines"], ["3", "3 machines"]], value: "2", reset: true }, { id: "ord", label: "Sequence", type: "seg", options: [["given", "Given (1–6)"], ["mine", "My order (tap jobs)"], ["john", "Johnson's"]], value: "given" }, { id: "clr", label: "Clear my order", type: "check", value: false }],
  init(S) { S.mine = []; },
  reset(S) { S.mine = []; },
  tt(S) { return S.p.mc === "3" ? S.h.t3 : S.h.t; },
  johnson(S) { const T = this.tt(S), jobs = T.map((t, i) => t.length === 3 ? { i, a: t[0] + t[1], b: t[1] + t[2] } : { i, a: t[0], b: t[1] }), front = [], back = []; let rem = jobs.slice(); while (rem.length) { let best = null; rem.forEach(j => { [["a", j.a], ["b", j.b]].forEach(([m, v]) => { if (!best || v < best.v) best = { j, m, v }; }); }); if (best.m === "a") front.push(best.j.i); else back.unshift(best.j.i); rem = rem.filter(j => j !== best.j); } return front.concat(back); },
  sched(S, seq) { const T = S.cfg.tt(S), m = T[0].length, e = new Array(m).fill(0), G = []; seq.forEach(i => { const g = { i, s: [], f: [] }; for (let k = 0; k < m; k++) { const st = Math.max(k ? e[k - 1] : 0, e[k]); e[k] = st + T[i][k]; g.s.push(st); g.f.push(e[k]); } G.push(g); }); const ms = e[m - 1], idle = [...Array(m).keys()].map(k => ms - seq.reduce((s, i) => s + T[i][k], 0)); return { G, ms, idle, idle1: idle[0], idle2: idle[1], idleL: idle[m - 1] }; },
  brute(S) { let best = null; const go = (p, u) => { if (p.length === 6) { const ms = this.sched(S, p).ms; if (!best || ms < best.ms) best = { ms, p: p.slice() }; return; } for (let j = 0; j < 6; j++) if (!u[j]) { u[j] = 1; p.push(j); go(p, u); p.pop(); u[j] = 0; } }; go([], []); return best; },
  compute(S) { if (S.p.clr) { S.mine = []; S.set("clr", false); } const john = this.johnson(S), seq = S.p.ord === "given" ? [0, 1, 2, 3, 4, 5] : S.p.ord === "john" ? john : S.mine; const T = this.tt(S), cond = T[0].length === 3 ? (Math.min(...T.map(t => t[0])) >= Math.max(...T.map(t => t[1])) || Math.min(...T.map(t => t[2])) >= Math.max(...T.map(t => t[1]))) : true; S.res = { seq, sc: this.sched(S, seq), opt: this.sched(S, john), john, brute: this.brute(S), cond }; },
  onPointer(S, x, y, t) { if (t !== "down" || !S.lay || S.p.ord !== "mine") return; const { x0, y0, cw, ch } = S.lay, c = Math.floor((x - x0) / cw) - 1, r = Math.floor((y - y0) / ch); if (r >= 0 && r <= 3 && c >= 0 && c < 6 && !S.mine.includes(c)) S.mine.push(c); },
  draw(ctx, w, h, S) {
    const T = S.cfg.tt(S), mN = T[0].length, D = VLab.draw, cw = Math.min(56, (w - 20) / 8), ch = 28, x0 = 10, y0 = 10, q = S.res; S.lay = { x0, y0, cw, ch };
    D.table(ctx, x0, y0, cw, ch, [["Job", 1, 2, 3, 4, 5, 6], ...[...Array(mN).keys()].map(k => ["M" + (k + 1), ...T.map(t => t[k])])], { hr: 1, hc: 1, fill: (r, c) => c > 0 && q.seq.includes(c - 1) && S.p.ord === "mine" ? "rgba(234,88,12,.2)" : null });
    D.text(ctx, "Sequence: " + (q.seq.length ? q.seq.map(i => i + 1).join(" → ") : (S.p.ord === "mine" ? "tap the job columns in order" : "")), x0, y0 + ch * (mN + 1) + 18, { size: 13, bold: true });
    if (q.seq.length) { const gy = y0 + ch * (mN + 1) + 40, bh = mN === 3 ? 24 : 28, sp = mN === 3 ? 30 : 36, gw = w - 60, ms = Math.max(q.sc.ms, 1), X = t => 40 + gw * t / ms, cols = ["#2563eb", "#dc2626", "#16a34a", "#9333ea", "#ea580c", "#0891b2"];
      [...Array(mN).keys()].forEach(k => { D.text(ctx, "M" + (k + 1), 10, gy + bh / 2 + k * sp, { size: 12, bold: true }); q.sc.G.forEach(g => { const s = g.s[k], f = g.f[k]; ctx.fillStyle = cols[g.i]; ctx.fillRect(X(s), gy + k * sp, X(f) - X(s), bh); ctx.fillStyle = "#fff"; ctx.font = "600 11px system-ui"; ctx.textAlign = "center"; ctx.fillText(String(g.i + 1), (X(s) + X(f)) / 2, gy + bh / 2 + 4 + k * sp); }); });
      for (let t = 0; t <= ms; t += Math.max(1, Math.round(ms / 10))) D.text(ctx, String(t), X(t), gy + mN * sp + 10, { align: "center", size: 9.5, color: "#6b7280" }); D.text(ctx, "Makespan = " + q.sc.ms + (q.seq.length < 6 ? " (incomplete)" : ""), 10, gy + mN * sp + 32, { size: 14, bold: true, color: q.sc.ms === q.opt.ms && q.seq.length === 6 ? "#15803d" : "#7c2d12" }); }
  },
  canvasH: 340,
  readouts: S => [["Makespan", S.res.sc.ms], ...S.res.sc.idle.map((v, k) => ["Idle time on M" + (k + 1), v]), ...(S.p.mc === "3" ? [["Johnson condition (min M1 ≥ max M2 or min M3 ≥ max M2)", S.res.cond ? "satisfied" : "NOT satisfied"]] : [])],
  record: { cols: ["machines", "sequence", "makespan", "last-machine idle"], dp: [null, null, 0, 0], row: S => S.res.seq.length === 6 ? [S.p.mc, S.res.seq.map(i => i + 1).join("-"), S.res.sc.ms, S.res.sc.idleL] : null },
  checks: [{ label: "Minimum makespan (Johnson's rule)", unit: "h", answer: S => S.res.opt.ms, tol: 0.5, abs: true }, { label: "Idle time on the last machine for the optimal sequence", unit: "h", answer: S => S.res.opt.idleL, tol: 0.5, abs: true }, { label: "Makespan for the given order 1–6", unit: "h", answer: S => S.cfg.sched(S, [0, 1, 2, 3, 4, 5]).ms, tol: 0.5, abs: true }],
  viva: [["Why put a job with a short M1 time first?", "It gets M2 started early, cutting M2's initial idle time."],
    ["Why put a job with a short M2 time last?", "Once M1 finishes, only that short job remains on M2."],
    ["Can Johnson's rule be used for three machines?", "Yes, if min M1 ≥ max M2 or min M3 ≥ max M2: combine into two fictitious machines (M1+M2, M2+M3)."],
    ["What assumptions does the model make?", "No passing, one job at a time per machine, fixed processing times, set-up included."]]
});
