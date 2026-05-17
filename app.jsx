// Focus Timer — App composition

const { useState, useEffect, useRef, useCallback } = React;

const PRESETS = [15, 25, 45, 60];

function App() {
  const [focusMin, setFocusMin] = useState(25);
  const [breakMin, setBreakMin] = useState(5);
  const [intensity, setIntensity] = useState(3);
  const [theme, setTheme] = useState("lilac");

  const [remaining, setRemaining] = useState(focusMin * 60);
  const [running, setRunning] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertSrc, setAlertSrc] = useState("manual"); // 'manual' | 'detected'

  // Vision state
  const [cameraStatus, setCameraStatus] = useState("off");
  const [monitoring, setMonitoring] = useState(false);
  const [debug, setDebug] = useState(false);
  const [frame, setFrame] = useState(null);
  const videoRef = useRef(null);
  const visionRef = useRef(null);

  // Session metrics
  const [focusedSec, setFocusedSec] = useState(0);
  const [distractions, setDistractions] = useState(0);
  const [score, setScore] = useState(100);
  const cleanSecRef = useRef(0); // seconds of focus since last distraction (for score recovery)
  const phoneAbsentRef = useRef(0); // consecutive frames without phone (for auto-close)
  const showAlertRef = useRef(false);
  const alertSrcRef = useRef("manual");

  // Background interruption flash
  const [flashing, setFlashing] = useState(false);
  const [buzzing, setBuzzing] = useState(false);

  // Keep refs in sync with state so callbacks see latest values without re-binding
  useEffect(() => { showAlertRef.current = showAlert; }, [showAlert]);
  useEffect(() => { alertSrcRef.current = alertSrc; }, [alertSrc]);

  // Apply theme to <html> so body background picks up the override too
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const timerRef = useRef(null);

  // Reset remaining when focus duration changes (only when not running)
  useEffect(() => {
    if (!running) setRemaining(focusMin * 60);
  }, [focusMin]);

  // Main tick (1Hz) — runs while focus is running
  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) { setRunning(false); return 0; }
        return r - 1;
      });
      setFocusedSec(s => s + 1);
      // Score recovery: +1 per minute of clean focus
      cleanSecRef.current += 1;
      if (cleanSecRef.current >= 60) {
        cleanSecRef.current = 0;
        setScore(s => Math.min(100, s + 1));
      }
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [running]);

  // Keep vision module's monitoring flag in sync — independent of timer state
  // so detection works even if the user hasn't pressed "Iniciar foco" yet.
  useEffect(() => {
    if (visionRef.current) visionRef.current.setMonitoring(monitoring);
  }, [monitoring]);

  // ----- Vision lifecycle -----
  const startCamera = useCallback(async () => {
    if (!window.FocusVision) {
      console.warn("FocusVision module missing");
      setCameraStatus("error");
      return;
    }
    if (visionRef.current) visionRef.current.stop();
    const v = new window.FocusVision({
      video: videoRef.current,
      onStatusChange: (s) => setCameraStatus(s),
      onPhoneDetected: () => handleDetected(),
      onFrame: (f) => {
        setFrame(f);
        // Auto-close detection-sourced alert when phone leaves the frame
        // (debounce: must be absent for 3 consecutive ticks ≈ 1.2s)
        const hasPhone = f.phones && f.phones.length > 0;
        if (hasPhone) {
          phoneAbsentRef.current = 0;
        } else {
          phoneAbsentRef.current += 1;
          if (
            phoneAbsentRef.current >= 3 &&
            showAlertRef.current &&
            alertSrcRef.current === "detected"
          ) {
            setShowAlert(false);
          }
        }
      },
    });
    v.setMonitoring(monitoring);
    visionRef.current = v;
    await v.start();
  }, [monitoring]);

  const stopCamera = useCallback(() => {
    if (visionRef.current) {
      visionRef.current.stop();
      visionRef.current = null;
    }
    setCameraStatus("off");
  }, []);

  useEffect(() => {
    return () => { if (visionRef.current) visionRef.current.stop(); };
  }, []);

  // When the alert opens: buzz the whole app + start the continuous siren.
  // Siren stops as soon as the alert closes (phone leaves the frame or user dismisses).
  useEffect(() => {
    if (!showAlert) return;
    setBuzzing(true);
    const buzzTimer = setTimeout(() => setBuzzing(false), 750);
    let stopSiren = null;
    try {
      stopSiren = window.focusStartSiren && window.focusStartSiren();
    } catch (e) { /* ignore */ }
    return () => {
      clearTimeout(buzzTimer);
      if (typeof stopSiren === "function") stopSiren();
    };
  }, [showAlert]);

  // ----- Distraction handler -----
  const handleDetected = useCallback(() => {
    setDistractions(d => d + 1);
    setScore(s => Math.max(0, s - 8));
    cleanSecRef.current = 0;
    // Visual flash
    setFlashing(true);
    setTimeout(() => setFlashing(false), 900);
    // Auto-dismiss alert
    setAlertSrc("detected");
    setShowAlert(true);
  }, []);

  // ----- Tweak/setting handlers -----
  const set = (key, v) => {
    if (key === "focusMin") setFocusMin(v);
    if (key === "breakMin") setBreakMin(v);
    if (key === "intensity") setIntensity(v);
    if (key === "theme") setTheme(v);
  };

  const handleToggle = () => setRunning(r => !r);
  const handleReset = () => {
    setRunning(false);
    setRemaining(focusMin * 60);
    setFocusedSec(0);
    setDistractions(0);
    setScore(100);
    cleanSecRef.current = 0;
  };
  const handlePreset = (m) => { setFocusMin(m); setRunning(false); setRemaining(m * 60); };

  const onToggleMonitoring = () => setMonitoring(m => !m);
  const onRequestCamera = () => {
    startCamera();
    setMonitoring(true);
  };

  return (
    <div className={`app ${flashing ? "is-flashing" : ""} ${buzzing ? "is-buzzing" : ""}`} data-theme={theme}>
      {flashing && <div className="screen-flash" aria-hidden="true"></div>}

      <TopBar onSettings={() => document.getElementById("settings-anchor")?.scrollIntoView({ behavior: "smooth" })} />
      <Hero />

      <div className="timer-card">
        <div className="timer-inner">
          <TimerDial remaining={remaining} total={focusMin * 60} />
          <Controls running={running} onToggle={handleToggle} onReset={handleReset} />
          <Sessions done={2} total={4} current={2} />
          <div style={{ height: 24 }} />
          <Presets value={focusMin} options={PRESETS} onChange={handlePreset} />
        </div>
      </div>

      <Dashboard
        focusedSec={focusedSec}
        distractions={distractions}
        score={score}
        cameraStatus={cameraStatus}
        monitoring={monitoring}
        videoRef={videoRef}
        debug={debug}
        frame={frame}
        onRequestCamera={onRequestCamera}
        onToggleMonitoring={onToggleMonitoring}
        onToggleDebug={() => setDebug(d => !d)}
      />

      <div className="grid grid-2 card-row">
        <StatusCard />
        <div className="card status-card">
          <div className={`status-icon ${cameraStatus === "active" ? "" : "muted"}`}>
            <Icon.Sparkle />
          </div>
          <div className="status-body">
            <div className="status-title">
              IA de atenção
              {cameraStatus === "active" ? <span className="live-dot"></span> : <span className="pill-tag">offline</span>}
            </div>
            <div className="status-sub">
              {cameraStatus === "active"
                ? "Detectando celular nas mãos em tempo real."
                : "Ative a câmera para começar a monitorar a sua atenção."}
            </div>
          </div>
        </div>
      </div>

      <div id="settings-anchor">
        <Settings focusMin={focusMin} breakMin={breakMin} intensity={intensity} theme={theme} set={set} />
      </div>

      <div className="floating-row">
        {cameraStatus === "active" && (
          <button className="simulate-btn" onClick={() => { stopCamera(); setMonitoring(false); }}>
            <Icon.Camera /> Desligar câmera
          </button>
        )}
        <button className="simulate-btn" onClick={() => { setAlertSrc("manual"); setShowAlert(true); }}>
          <span className="pulse-y"></span>
          Simular alerta
        </button>
      </div>

      {showAlert && (
        <AutoDistractionAlert
          message={alertSrc === "detected"
            ? "Você parece estar distraído com o celular."
            : "Você parece estar mexendo no celular."}
          autoMs={0}
          urgent={true}
          onDismiss={() => setShowAlert(false)}
        />
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
