VLab.lab({
  id: "johnsons-sequencing", no: "5", title: "Sequencing: Johnson's Rule (n Jobs, 2 Machines)", unit: "Unit 3 · Scheduling and project management",
  blurb: "Six jobs go through a lathe and then a milling machine. Build your own job order by tapping, watch the Gantt chart, and beat the given order using Johnson's rule.",
  aim: "To find the job sequence that <b>minimises the total elapsed time</b> (makespan) for n jobs on two machines by <b>Johnson's rule</b>, and to compute machine idle times.",
  theory: `<p>Every job is processed first on machine M1 and then on M2, in the same order. Johnson's rule:</p>
  <ol><li>Find the smallest processing time among all jobs on both machines.</li><li>If it is on M1, place that job as early as possible; if on M2, as late as possible.</li><li>Remove the job and repeat until all are placed. Break ties either way.</li></ol>
  <div class="eq">M2 can start job k only when M1 has finished it and M2 has finished job k − 1.</div>
  <p>Idle time on M2 = makespan − total M2 processing time.</p>`,
  procedure: ["Copy the processing-time table.", "Tap the jobs in the order you want (or choose Johnson's order). Read the Gantt chart.", "Apply Johnson's rule by hand and find the optimal sequence.", "Compute the makespan and the idle times on both machines."],
  hidden: r => ({ t: [0, 1, 2, 3, 4, 5].map(() => [r.int(2, 12), r.int(2, 12)]) }),
  params: [{ id: "ord", label: "Sequence", type: "seg", options: [["given", "Given (1–6)"], ["mine", "My order (tap jobs)"], ["john", "Johnson's"]], value: "given" }, { id: "clr", label: "Clear my order", type: "check", value: false }],
  init(S) { S.mine = []; },
  reset(S) { S.mine = []; },
  johnson(S) { const jobs = S.h.t.map((t, i) => ({ i, a: t[0], b: t[1] })), front = [], back = []; let rem = jobs.slice(); while (rem.length) { let best = null; rem.forEach(j => { [["a", j.a], ["b", j.b]].forEach(([m, v]) => { if (!best || v < best.v) best = { j, m, v }; }); }); if (best.m === "a") front.push(best.j.i); else back.unshift(best.j.i); rem = rem.filter(j => j !== best.j); } return front.concat(back); },
  sched(S, seq) { let e1 = 0, e2 = 0; const G = []; seq.forEach(i => { const [a, b] = S.h.t[i], s1 = e1; e1 += a; const s2 = Math.max(e1, e2); e2 = s2 + b; G.push({ i, s1, f1: e1, s2, f2: e2 }); }); return { G, ms: e2, idle2: e2 - seq.reduce((s, i) => s + S.h.t[i][1], 0), idle1: e2 - seq.reduce((s, i) => s + S.h.t[i][0], 0) }; },
  compute(S) { if (S.p.clr) { S.mine = []; S.set("clr", false); } const john = this.johnson(S), seq = S.p.ord === "given" ? [0, 1, 2, 3, 4, 5] : S.p.ord === "john" ? john : S.mine; S.res = { seq, sc: this.sched(S, seq), opt: this.sched(S, john), john }; },
  onPointer(S, x, y, t) { if (t !== "down" || !S.lay || S.p.ord !== "mine") return; const { x0, y0, cw, ch } = S.lay, c = Math.floor((x - x0) / cw) - 1, r = Math.floor((y - y0) / ch); if (r >= 0 && r <= 2 && c >= 0 && c < 6 && !S.mine.includes(c)) S.mine.push(c); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cw = Math.min(56, (w - 20) / 8), ch = 28, x0 = 10, y0 = 10, q = S.res; S.lay = { x0, y0, cw, ch };
    D.table(ctx, x0, y0, cw, ch, [["Job", 1, 2, 3, 4, 5, 6], ["M1", ...S.h.t.map(t => t[0])], ["M2", ...S.h.t.map(t => t[1])]], { hr: 1, hc: 1, fill: (r, c) => c > 0 && q.seq.includes(c - 1) && S.p.ord === "mine" ? "rgba(234,88,12,.2)" : null });
    D.text(ctx, "Sequence: " + (q.seq.length ? q.seq.map(i => i + 1).join(" → ") : (S.p.ord === "mine" ? "tap the job columns in order" : "")), x0, y0 + ch * 3 + 18, { size: 13, bold: true });
    if (q.seq.length) { const gy = y0 + ch * 3 + 40, gw = w - 60, ms = Math.max(q.sc.ms, 1), X = t => 40 + gw * t / ms, cols = ["#2563eb", "#dc2626", "#16a34a", "#9333ea", "#ea580c", "#0891b2"];
      ["M1", "M2"].forEach((m, k) => { D.text(ctx, m, 10, gy + 14 + k * 36, { size: 12, bold: true }); q.sc.G.forEach(g => { const s = k ? g.s2 : g.s1, f = k ? g.f2 : g.f1; ctx.fillStyle = cols[g.i]; ctx.fillRect(X(s), gy + k * 36, X(f) - X(s), 28); ctx.fillStyle = "#fff"; ctx.font = "600 11px system-ui"; ctx.textAlign = "center"; ctx.fillText(String(g.i + 1), (X(s) + X(f)) / 2, gy + 14 + k * 36); }); });
      for (let t = 0; t <= ms; t += Math.max(1, Math.round(ms / 10))) D.text(ctx, String(t), X(t), gy + 82, { align: "center", size: 9.5, color: "#6b7280" }); D.text(ctx, "Makespan = " + q.sc.ms + (q.seq.length < 6 ? " (incomplete)" : ""), 10, gy + 104, { size: 14, bold: true, color: q.sc.ms === q.opt.ms && q.seq.length === 6 ? "#15803d" : "#7c2d12" }); }
  },
  canvasH: 300,
  readouts: S => [["Makespan", S.res.sc.ms], ["Idle time on M1", S.res.sc.idle1], ["Idle time on M2", S.res.sc.idle2]],
  record: { cols: ["sequence", "makespan", "M2 idle"], dp: [null, 0, 0], row: S => S.res.seq.length === 6 ? [S.res.seq.map(i => i + 1).join("-"), S.res.sc.ms, S.res.sc.idle2] : null },
  checks: [{ label: "Minimum makespan (Johnson's rule)", unit: "h", answer: S => S.res.opt.ms, tol: 0.5, abs: true }, { label: "Idle time on M2 for the optimal sequence", unit: "h", answer: S => S.res.opt.idle2, tol: 0.5, abs: true }, { label: "Makespan for the given order 1–6", unit: "h", answer: S => S.cfg.sched(S, [0, 1, 2, 3, 4, 5]).ms, tol: 0.5, abs: true }],
  viva: [["Why put a job with a short M1 time first?", "It gets M2 started early, cutting M2's initial idle time."],
    ["Why put a job with a short M2 time last?", "Once M1 finishes, only that short job remains on M2."],
    ["Can Johnson's rule be used for three machines?", "Yes, if min M1 ≥ max M2 or min M3 ≥ max M2: combine into two fictitious machines (M1+M2, M2+M3)."],
    ["What assumptions does the model make?", "No passing, one job at a time per machine, fixed processing times, set-up included."]]
});
