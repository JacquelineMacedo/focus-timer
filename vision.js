// Focus Timer — Vision module
// Wraps webcam + TensorFlow.js (COCO-SSD) phone detection
// Loaded as a regular script — exposes window.FocusVision + window.focusChime

(function () {
  // ---- Small audio chime (no external file) ----
  let audioCtx = null;
  function ensureCtx() {
    if (!audioCtx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) audioCtx = new Ctor();
    }
    return audioCtx;
  }
  function chime() {
    const ctx = ensureCtx();
    if (!ctx) return;
    // Two-note soft bell, fast attack + exponential decay.
    const notes = [{ f: 988, t: 0 }, { f: 1318, t: 0.12 }];
    notes.forEach(({ f, t }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.value = f;
      const start = ctx.currentTime + t;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.6);
      osc.start(start);
      osc.stop(start + 0.65);
    });
  }

  // Triple-beep alarm — urgent but musical (E6 → G6 → B6 minor triad rising).
  // Used as a one-shot for the manual "Simular alerta" button.
  function alarm() {
    const ctx = ensureCtx();
    if (!ctx) return;
    const beeps = [
      { f: 1318, t: 0.00 }, // E6
      { f: 1568, t: 0.13 }, // G6
      { f: 1975, t: 0.26 }, // B6
    ];
    beeps.forEach(({ f, t }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = f;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const start = ctx.currentTime + t;
      const dur = 0.18;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.22, start + 0.01);
      gain.gain.setValueAtTime(0.22, start + dur - 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.start(start);
      osc.stop(start + dur + 0.05);
    });
  }

  // Continuous two-tone siren alarm. Returns a stop() function.
  // Plays an alternating E6/G6 pattern with tremolo so it FEELS unbroken
  // but still pulses urgently. Stays musical, doesn't get harsh.
  function startSiren() {
    const ctx = ensureCtx();
    if (!ctx) return () => {};

    // Carrier oscillator
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = 1318; // E6

    // Tremolo via amplitude LFO so the tone "pulses" at ~5Hz without going silent
    const tremGain = ctx.createGain();
    tremGain.gain.value = 1.0;

    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 5;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.35; // modulation depth (0 = flat, 1 = full)
    lfo.connect(lfoDepth);
    lfoDepth.connect(tremGain.gain);

    // Master gain (controls overall loudness + fade out on stop)
    const master = ctx.createGain();
    master.gain.value = 0.0;

    osc.connect(tremGain);
    tremGain.connect(master);
    master.connect(ctx.destination);

    const now = ctx.currentTime;
    // Fade in
    master.gain.linearRampToValueAtTime(0.16, now + 0.04);

    osc.start(now);
    lfo.start(now);

    // Alternate pitch every 0.28s for siren feel
    let stopped = false;
    let toggle = false;
    function next() {
      if (stopped) return;
      const t = ctx.currentTime;
      osc.frequency.setValueAtTime(toggle ? 1318 : 1568, t); // E6 ↔ G6
      toggle = !toggle;
      setTimeout(next, 280);
    }
    setTimeout(next, 280);

    return function stop() {
      stopped = true;
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      try { osc.stop(t + 0.12); } catch (e) {}
      try { lfo.stop(t + 0.12); } catch (e) {}
    };
  }

  // ---- FocusVision: webcam + COCO-SSD detection loop ----
  class FocusVision {
    constructor({ video, onStatusChange, onPhoneDetected, onFrame } = {}) {
      this.video = video;
      this.onStatusChange = onStatusChange || (() => {});
      this.onPhoneDetected = onPhoneDetected || (() => {});
      this.onFrame = onFrame || (() => {});
      this.model = null;
      this.stream = null;
      this.running = false;
      this.consecHits = 0;
      this.absentFrames = 0;
      this.lastFireAt = 0;
      // tuning
      this.minScore = 0.20;
      this.hitsToFire = 1;
      this.tickMs = 400;
      this.cooldownMs = 8000;
    }

    setMonitoring(enabled) {
      this.monitoring = !!enabled;
    }

    async start() {
      try {
        this.onStatusChange("requesting");
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
          audio: false,
        });
        this.video.srcObject = this.stream;
        this.video.muted = true;
        this.video.playsInline = true;
        await this.video.play();

        this.onStatusChange("loading-model");
        if (!window.cocoSsd) {
          throw new Error("COCO-SSD não carregado");
        }
        this.model = await window.cocoSsd.load({ base: "lite_mobilenet_v2" });

        this.onStatusChange("active");
        this.running = true;
        this._tick();
      } catch (err) {
        console.warn("FocusVision start failed:", err);
        const code =
          err && err.name === "NotAllowedError" ? "denied" :
          err && err.name === "NotFoundError" ? "no-camera" :
          "error";
        this.onStatusChange(code, err && err.message);
        this.stop();
      }
    }

    async _tick() {
      if (!this.running) return;
      try {
        if (this.video.readyState >= 2 && this.model) {
          // Get all predictions with low threshold so we can show them in debug
          const preds = await this.model.detect(this.video, 10, 0.15);
          const phones = preds.filter(p => p.class === "cell phone" && p.score >= this.minScore);
          const persons = preds.filter(p => p.class === "person" && p.score >= 0.5);
          const phone = phones[0];

          // Pass full frame info (predictions + intrinsic video dims) for debug overlay
          this.onFrame({
            phones, persons, all: preds,
            videoW: this.video.videoWidth,
            videoH: this.video.videoHeight,
          });

          if (phone) {
            this.absentFrames = 0;
            this.consecHits++;
            const now = Date.now();
            if (
              this.monitoring &&
              this.consecHits >= this.hitsToFire &&
              now - this.lastFireAt > this.cooldownMs
            ) {
              this.lastFireAt = now;
              this.consecHits = 0;
              this.onPhoneDetected(phone);
            }
          } else {
            this.consecHits = Math.max(0, this.consecHits - 1);
            this.absentFrames = (this.absentFrames || 0) + 1;
            // Once the phone has left the frame for ~1.2s, reset the cooldown
            // so the very next time it comes back the alert fires immediately.
            if (this.absentFrames >= 3) {
              this.lastFireAt = 0;
            }
          }
        }
      } catch (e) {
        console.warn("detect tick error:", e);
      }
      if (this.running) setTimeout(() => this._tick(), this.tickMs);
    }

    stop() {
      this.running = false;
      if (this.stream) {
        this.stream.getTracks().forEach(t => t.stop());
        this.stream = null;
      }
      if (this.video) {
        try { this.video.srcObject = null; } catch (e) { /* ignore */ }
      }
    }
  }

  window.FocusVision = FocusVision;
  window.focusChime = chime;
  window.focusAlarm = alarm;
  window.focusStartSiren = startSiren;
})();
