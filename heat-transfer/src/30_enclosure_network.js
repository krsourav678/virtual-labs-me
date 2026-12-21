VLab.lab({
  id: "radiation-network", no: "30", title: "Radiation in a Three-Surface Enclosure (Furnace)", unit: "Unit 8 · Radiation",
  blurb: "Cylindrical furnace: heater, load and side wall. Radiosity network with a re-radiating wall, solved live.",
  aim: "To analyse radiation exchange in a <b>three-surface enclosure</b> using the radiosity network, including the effect of a <b>re-radiating (refractory) wall</b>.",
  theory: `<p>A cylindrical furnace has a heater on the roof (surface 1), a load on the floor (surface 2) and a side wall (surface 3). Each surface has a surface resistance (1−ε)/(εA) between E<sub>b</sub> and J. Each pair of surfaces has a space resistance 1/(A<sub>i</sub>F<sub>ij</sub>) between their radiosities.</p>
  <div class="eq">Surface with known T: (E<sub>b,i</sub> − J<sub>i</sub>)·ε<sub>i</sub>A<sub>i</sub>/(1−ε<sub>i</sub>) = Σ<sub>j</sub> A<sub>i</sub>F<sub>ij</sub>(J<sub>i</sub> − J<sub>j</sub>) = q<sub>i</sub></div>
  <div class="eq">Re-radiating wall (adiabatic, q₃ = 0): Σ<sub>j</sub> F<sub>3j</sub>(J₃ − J<sub>j</sub>) = 0 &nbsp;⇒&nbsp; J₃ = E<sub>b3</sub>, T₃ floats</div>
  <div class="eq">Coaxial disks: F₁₂ from Exp 28 &nbsp; F₁₃ = 1 − F₁₂ &nbsp; F₃₁ = A₁F₁₃/A₃</div>
  <p class="note">A refractory wall absorbs nothing net. It gives back everything it receives, so it raises the heater-to-load exchange well above what a direct view alone would give.</p>`,
  procedure: ["Choose the furnace size and the temperatures and emissivities.", "Compare a re-radiating wall with a cold (water-cooled) wall.", "Record q₁, q₂ and q₃, and check that q₁ + q₂ + q₃ = 0.", "Note how the wall's floating temperature changes with geometry."],
  params: [{ id: "r", label: "Furnace radius r", unit: "m", min: 0.2, max: 2, step: 0.05, value: 0.5 },
    { id: "H", label: "Furnace height H", unit: "m", min: 0.1, max: 3, step: 0.05, value: 0.8 },
    { id: "T1", label: "Heater T₁", unit: "K", min: 500, max: 1800, step: 10, value: 1400 },
    { id: "T2", label: "Load T₂", unit: "K", min: 300, max: 1200, step: 10, value: 600 },
    { id: "e1", label: "ε₁", min: 0.1, max: 1, step: 0.01, value: 0.85 },
    { id: "e2", label: "ε₂", min: 0.1, max: 1, step: 0.01, value: 0.6 },
    { id: "wall", label: "Side wall", type: "seg", options: [["rr", "Re-radiating"], ["fix", "Fixed T₃"]], value: "rr" },
    { id: "T3", label: "Wall T₃ (if fixed)", unit: "K", min: 300, max: 1500, step: 10, value: 400 },
    { id: "e3", label: "ε₃ (if fixed)", min: 0.1, max: 1, step: 0.01, value: 0.7 }],
  solve(A, b) { const n = b.length; A = A.map(r => r.slice()); b = b.slice(); for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; for (let k = i + 1; k < n; k++) { const f = A[k][i] / A[i][i]; for (let j = i; j < n; j++) A[k][j] -= f * A[i][j]; b[k] -= f * b[i]; } } const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; } return x; },
  compute(S) {
    const p = S.p, sg = 5.67e-8, R = p.r / p.H, Sx = 1 + (1 + R * R) / (R * R), F12 = 0.5 * (Sx - Math.sqrt(Sx * Sx - 4));
    const A = [Math.PI * p.r ** 2, Math.PI * p.r ** 2, 2 * Math.PI * p.r * p.H], F = [[0, F12, 1 - F12], [F12, 0, 1 - F12], [0, 0, 0]];
    F[2][0] = A[0] * F[0][2] / A[2]; F[2][1] = F[2][0]; F[2][2] = 1 - 2 * F[2][0];
    const eps = [Math.min(p.e1, .9999), Math.min(p.e2, .9999), Math.min(p.e3, .9999)], T = [p.T1, p.T2, p.T3], Eb = T.map(t => sg * t ** 4);
    const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const fixed = i < 2 || p.wall === "fix";
      for (let j = 0; j < 3; j++) if (j !== i) { M[i][i] += A[i] * F[i][j]; M[i][j] -= A[i] * F[i][j]; }
      if (fixed) { const g = eps[i] * A[i] / (1 - eps[i]); M[i][i] += g; b[i] = g * Eb[i]; }
    }
    const J = this.solve(M, b), q = J.map((Ji, i) => { let s = 0; for (let j = 0; j < 3; j++) s += A[i] * F[i][j] * (Ji - J[j]); return s; });
    const T3 = p.wall === "rr" ? Math.pow(J[2] / sg, .25) : p.T3;
    const qDirect = sg * (p.T1 ** 4 - p.T2 ** 4) / ((1 - eps[0]) / (eps[0] * A[0]) + 1 / (A[0] * F12) + (1 - eps[1]) / (eps[1] * A[1]));
    S.res = { F12, F13: 1 - F12, F31: F[2][0], A, J, q, T3, qDirect };
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, p = S.p, fw = Math.min(w * 0.35, 200), sc = Math.min(fw / (2 * p.r), (h - 60) / p.H), cx = fw / 2 + 30, top = 30, H = p.H * sc, Rr = p.r * sc;
    ctx.fillStyle = VLab.heatT(S.res.T3, 300, 1800); ctx.fillRect(cx - Rr - 10, top, 10, H); ctx.fillRect(cx + Rr, top, 10, H);
    ctx.fillStyle = VLab.heatT(p.T1, 300, 1800); ctx.fillRect(cx - Rr, top - 8, 2 * Rr, 8); ctx.fillStyle = VLab.heatT(p.T2, 300, 1800); ctx.fillRect(cx - Rr, top + H, 2 * Rr, 8);
    for (let i = 0; i < 5; i++) D.arrow(ctx, cx - Rr * .8 + i * Rr * .4, top + 4, cx - Rr * .8 + i * Rr * .4 + (i - 2) * 8, top + H - 6, "rgba(234,88,12,.5)", 1.5, 6);
    D.text(ctx, "1 heater " + p.T1 + " K", cx, top - 16, { align: "center", size: 11 }); D.text(ctx, "2 load " + p.T2 + " K", cx, top + H + 20, { align: "center", size: 11 }); D.text(ctx, "3 wall " + S.res.T3.toFixed(0) + " K", cx + Rr + 14, top + H / 2, { size: 11 });
    // network
    const nx = fw + 90, nw = w - nx - 20, ny = h / 2, P = { Eb1: [nx, ny - 70], J1: [nx + nw * .3, ny - 70], Eb2: [nx, ny + 70], J2: [nx + nw * .3, ny + 70], J3: [nx + nw * .75, ny], Eb3: [nx + nw, ny] };
    const line = (a, b, lab) => { ctx.strokeStyle = "#374151"; ctx.beginPath(); ctx.moveTo(...P[a]); ctx.lineTo(...P[b]); ctx.stroke(); const m = [(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2]; ctx.fillStyle = "#fde68a"; ctx.fillRect(m[0] - 12, m[1] - 5, 24, 10); ctx.strokeRect(m[0] - 12, m[1] - 5, 24, 10); if (lab) D.text(ctx, lab, m[0], m[1] - 12, { align: "center", size: 10 }); };
    line("Eb1", "J1", "(1−ε₁)/ε₁A₁"); line("Eb2", "J2", "(1−ε₂)/ε₂A₂"); line("J1", "J2", "1/A₁F₁₂"); line("J1", "J3", "1/A₁F₁₃"); line("J2", "J3", "1/A₂F₂₃"); if (S.p.wall === "fix") line("J3", "Eb3", "(1−ε₃)/ε₃A₃");
    Object.entries(P).forEach(([k, q]) => { if (k === "Eb3" && S.p.wall !== "fix") return; ctx.fillStyle = k.startsWith("Eb") ? "#111827" : "#c2410c"; ctx.beginPath(); ctx.arc(q[0], q[1], 5, 0, 7); ctx.fill(); D.text(ctx, k.replace("Eb", "E_b").replace("J", "J"), q[0], q[1] + 16, { align: "center", size: 11, bold: true }); });
    D.text(ctx, "q₁ = " + (S.res.q[0] / 1000).toFixed(2) + " kW", nx, 20, { size: 12, bold: true });
  },
  readouts: S => [["F₁₂", S.res.F12.toFixed(4)], ["F₁₃", S.res.F13.toFixed(4)], ["F₃₁", S.res.F31.toFixed(4)], ["q₁ (heater)", (S.res.q[0] / 1000).toFixed(3), "kW"], ["q₂ (load)", (S.res.q[1] / 1000).toFixed(3), "kW"], ["q₃ (wall)", (S.res.q[2] / 1000).toFixed(3), "kW"], ["Wall T₃", S.res.T3.toFixed(1), "K"], ["Direct exchange only", (S.res.qDirect / 1000).toFixed(3), "kW"]],
  plots: [{ id: "h", title: "Heat delivered to load vs furnace height", make(S) { const Hs = VLab.linspace(0.1, 3, 60), save = S.p.H, out = [[], []], wsave = S.p.wall; ["rr", "fix"].forEach((m, k) => { S.p.wall = m; Hs.forEach(H => { S.p.H = H; S.cfg.compute(S); out[k].push([H, -S.res.q[1] / 1000]); }); }); S.p.H = save; S.p.wall = wsave; S.cfg.compute(S); return { xlabel: "H (m)", ylabel: "heat to load (kW)", series: [{ name: "re-radiating wall", pts: out[0] }, { name: "fixed-T wall", pts: out[1], dash: true }], vlines: [{ x: S.p.H, label: "now" }] }; } }],
  record: { cols: ["wall", "H (m)", "q₁ (kW)", "q₂ (kW)", "q₃ (kW)", "T₃ (K)"], dp: [null, 2, 3, 3, 3, 1], row: S => [S.p.wall, S.p.H, S.res.q[0] / 1000, S.res.q[1] / 1000, S.res.q[2] / 1000, S.res.T3] },
  checks: [{ label: "Heat supplied by the heater q₁", unit: "kW", answer: S => S.res.q[0] / 1000, tol: .03 }, { label: "Temperature of the wall T₃", unit: "K", answer: S => S.res.T3, tol: .01 }],
  viva: [["Why does a re-radiating wall increase heat transfer to the load?", "It adds a parallel path: radiation from the heater that misses the load hits the wall and is re-emitted, partly toward the load."],
    ["Does the re-radiating wall's temperature depend on its emissivity?", "No. With q₃ = 0 its surface resistance carries no current, so J₃ = E<sub>b3</sub> whatever ε₃ is."],
    ["How many view factors are needed for an N-surface enclosure?", "N², of which N(N−1)/2 must be found directly. The rest follow from reciprocity and summation."],
    ["Name practical re-radiating surfaces.", "Refractory linings of furnaces and kilns, and the insulated side walls of heat-treatment chambers."]]
});
