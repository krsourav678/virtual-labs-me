VLab.lab({
  id: "sampling-adc-aliasing", no: "10", title: "Data Acquisition: Sampling, ADC Resolution and Aliasing", unit: "Unit 4 · Actuators and sensors",
  blurb: "Sample a vibration signal with a microcontroller ADC. Change the sampling rate and bit depth; see quantisation steps, and aliasing when you sample too slowly.",
  aim: "To study the effect of <b>sampling frequency</b> and <b>ADC resolution</b> on a digitised signal, and to observe <b>aliasing</b> and the <b>Nyquist criterion</b>.",
  theory: `<div class="eq">Nyquist: f<sub>s</sub> &gt; 2f<sub>max</sub>; an input at f appears at the alias f<sub>a</sub> = |f − k f<sub>s</sub>| (nearest k)</div>
  <div class="eq">ADC resolution: LSB = V<sub>FS</sub>/2ⁿ; &nbsp; quantisation error ±LSB/2; &nbsp; ideal SNR = 6.02n + 1.76 dB</div>
  <p>Input: a sine of frequency f and amplitude 2 V on a 2.5 V offset, digitised over 0–5 V. An anti-aliasing low-pass filter before the ADC removes frequencies above f<sub>s</sub>/2.</p>`,
  procedure: ["Set f = 50 Hz and f<sub>s</sub> = 1 kHz, 10 bits. Compare the samples with the signal.", "Lower f<sub>s</sub> towards and below 100 Hz. Note the apparent frequency.", "Reduce the bits to 3–4 and look at the staircase.", "Switch on the anti-aliasing filter and repeat."],
  params: [{ id: "f", label: "Signal frequency f", unit: "Hz", min: 1, max: 500, step: 1, value: 50 }, { id: "fs", label: "Sampling rate fₛ", unit: "Hz", min: 10, max: 2000, step: 5, value: 1000 }, { id: "n", label: "ADC bits", min: 2, max: 12, step: 1, value: 10 }, { id: "aa", label: "Anti-aliasing filter (cut-off fₛ/2.5)", type: "check", value: false }],
  compute(S) { const f = S.p.f, fs = S.p.fs, k = Math.round(f / fs), fa = Math.abs(f - k * fs), gain = S.p.aa ? 1 / Math.sqrt(1 + (f / (fs / 2.5)) ** 8) : 1, lsb = 5 / 2 ** S.p.n; S.res = { fa, gain, lsb, snr: 6.02 * S.p.n + 1.76, ok: fs > 2 * f }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, T = 4 / Math.min(S.p.f, q.fa || S.p.f) || 0.1, Tw = Math.min(T, 0.2), x0 = 40, gw = w - 60, top = 20, gh = h - 50, X = t => x0 + gw * t / Tw, Y = v => top + gh * (1 - v / 5), sig = t => 2.5 + 2 * q.gain * Math.sin(2 * Math.PI * S.p.f * t);
    ctx.strokeStyle = "#e5e7eb"; for (let v = 0; v <= 5; v++) { ctx.beginPath(); ctx.moveTo(x0, Y(v)); ctx.lineTo(x0 + gw, Y(v)); ctx.stroke(); D.text(ctx, v + " V", x0 - 4, Y(v), { align: "right", size: 9.5 }); }
    ctx.strokeStyle = "#93c5fd"; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i <= 1500; i++) { const t = Tw * i / 1500; i ? ctx.lineTo(X(t), Y(sig(t))) : ctx.moveTo(X(t), Y(sig(t))); } ctx.stroke();
    const dt = 1 / S.p.fs, Q = v => Math.min(2 ** S.p.n - 1, Math.max(0, Math.floor(v / q.lsb))) * q.lsb; ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2; ctx.beginPath(); let first = true; for (let t = 0; t <= Tw; t += dt) { const v = Q(sig(t)); if (first) { ctx.moveTo(X(t), Y(v)); first = false; } else { ctx.lineTo(X(t), ctx.__ly ?? Y(v)); ctx.lineTo(X(t), Y(v)); } ctx.lineTo(X(Math.min(t + dt, Tw)), Y(v)); } ctx.stroke(); ctx.lineWidth = 1;
    for (let t = 0; t <= Tw; t += dt) { ctx.fillStyle = "#b91c1c"; ctx.beginPath(); ctx.arc(X(t), Y(Q(sig(t))), 2.5, 0, 7); ctx.fill(); }
    D.text(ctx, "blue: analog signal  red: sampled & held, quantised", x0, h - 10, { size: 10.5, color: "#6b7280" }); D.text(ctx, q.ok ? "Nyquist satisfied" : "ALIASING: appears at " + q.fa.toFixed(1) + " Hz", x0 + gw, 14, { align: "right", size: 13, bold: true, color: q.ok ? "#15803d" : "#b91c1c" }); },
  canvasH: 260,
  readouts: S => [["Nyquist frequency", (S.p.fs / 2).toFixed(1), "Hz"], ["Apparent (alias) frequency", S.res.fa.toFixed(1), "Hz"], ["LSB", (S.res.lsb * 1000).toFixed(2), "mV"], ["Ideal SNR", S.res.snr.toFixed(1), "dB"]],
  record: { cols: ["f (Hz)", "fₛ (Hz)", "bits", "apparent f (Hz)"], dp: [0, 0, 0, 1], row: S => [S.p.f, S.p.fs, S.p.n, S.res.fa] },
  checks: [{ label: "Apparent frequency of the sampled signal", unit: "Hz", answer: S => S.res.fa, tol: .5, abs: true }, { label: "ADC resolution (LSB)", unit: "mV", answer: S => S.res.lsb * 1000, tol: .01 }, { label: "Minimum sampling rate to avoid aliasing", unit: "Hz", answer: S => 2 * S.p.f, tol: .01 }],
  viva: [["Why can't aliasing be removed after sampling?", "Once sampled, the alias is indistinguishable from a genuine signal at that frequency."],
    ["Why sample at 5–10× the highest frequency in practice?", "Real anti-aliasing filters roll off gradually, and more samples per cycle give a better waveform reconstruction."],
    ["How many bits are needed for 1 mV resolution on 0–10 V?", "10 V/1 mV = 10 000 levels → 14 bits."],
    ["Where does aliasing show up in everyday life?", "Wagon wheels appearing to turn backwards in films, and stroboscopes."]]
});
