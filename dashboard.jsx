// Focus Timer — Camera + Dashboard components

const { useState: useDState, useEffect: useDEffect, useRef: useDRef } = React;

// ---------- Small UI atoms ----------
function StatTile({ label, value, sub, accent, children }) {
  return (
    <div className={`stat-tile ${accent || ""}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
      {children}
    </div>
  );
}

function ScoreRing({ score }) {
  const pct = Math.max(0, Math.min(100, score));
  const R = 22; const C = 2 * Math.PI * R;
  const off = C * (1 - pct / 100);
  const tone =
    pct >= 80 ? "var(--purple-600)" :
    pct >= 50 ? "var(--purple-500)" :
    "var(--yellow-500)";
  return (
    <div className="score-ring">
      <svg viewBox="0 0 52 52" width="52" height="52" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="26" cy="26" r={R} fill="none" stroke="var(--purple-50)" strokeWidth="4" />
        <circle cx="26" cy="26" r={R} fill="none" stroke={tone} strokeWidth="4"
                strokeDasharray={C} strokeDashoffset={off} strokeLinecap="round"
                style={{ transition: "stroke-dashoffset 600ms cubic-bezier(.4,0,.2,1), stroke 400ms" }}/>
      </svg>
      <div className="score-ring-num">{Math.round(pct)}</div>
    </div>
  );
}

// ---------- Detection overlay (debug mode) ----------
function DetectionOverlay({ frame, mirror = true }) {
  if (!frame || !frame.videoW || !frame.videoH) return null;
  const preds = frame.all || [];
  return (
    <div className="det-overlay">
      {preds.map((p, i) => {
        const [x, y, w, h] = p.bbox;
        const lp = mirror ? (1 - (x + w) / frame.videoW) * 100 : (x / frame.videoW) * 100;
        const tp = (y / frame.videoH) * 100;
        const wp = (w / frame.videoW) * 100;
        const hp = (h / frame.videoH) * 100;
        const isPhone = p.class === "cell phone";
        return (
          <div
            key={i}
            className={`det-box ${isPhone ? "phone" : ""}`}
            style={{ left: `${lp}%`, top: `${tp}%`, width: `${wp}%`, height: `${hp}%` }}
          >
            <span className="det-label">{p.class} · {Math.round(p.score * 100)}%</span>
          </div>
        );
      })}
    </div>
  );
}

// ---------- Camera tile ----------
function CameraTile({ videoRef, status, monitoring, debug, frame, onRequest, onToggleMonitoring, onToggleDebug }) {
  // status: 'off' | 'requesting' | 'loading-model' | 'active' | 'denied' | 'no-camera' | 'error'
  const isActive = status === "active";
  const isWorking = status === "requesting" || status === "loading-model";

  const statusLabel = {
    off: "Câmera desligada",
    requesting: "Pedindo permissão…",
    "loading-model": "Carregando IA…",
    active: monitoring ? "Monitoramento ativo" : "Câmera ativa",
    denied: "Acesso negado",
    "no-camera": "Câmera não encontrada",
    error: "Erro na câmera",
  }[status] || "Câmera";

  return (
    <div className={`stat-tile camera-tile ${isActive ? "is-on" : ""}`}>
      <div className="stat-label">Câmera inteligente</div>

      <div className="camera-frame">
        {/* video element is always present so the ref is stable */}
        <video
          ref={videoRef}
          className={`camera-video ${isActive ? "show" : ""}`}
          autoPlay
          playsInline
          muted
        />

        {!isActive && (
          <div className={`camera-placeholder ${isWorking ? "working" : ""}`}>
            {isWorking ? (
              <div className="spinner"></div>
            ) : (
              <Icon.Camera />
            )}
          </div>
        )}

        {isActive && (
          <div className="camera-overlay">
            <span className="rec-dot"></span>
            <span>LIVE</span>
          </div>
        )}

        {/* Subtle scan line when monitoring */}
        {isActive && monitoring && <div className="camera-scan"></div>}

        {/* Debug overlay: bounding boxes */}
        {isActive && debug && <DetectionOverlay frame={frame} mirror={true} />}
      </div>

      {/* Debug info line */}
      {isActive && debug && (
        <div className="det-readout">
          {frame && frame.all && frame.all.length > 0
            ? frame.all.slice(0, 3).map(p =>
                `${p.class} ${Math.round(p.score * 100)}%`).join(" · ")
            : "nada detectado ainda…"}
        </div>
      )}

      <div className="camera-foot">
        <div className="camera-status">
          {isActive ? <span className="live-dot small"></span> :
           status === "denied" || status === "error" || status === "no-camera" ? <span className="err-dot"></span> :
           <span className="off-dot"></span>}
          <span>{statusLabel}</span>
        </div>

        {status === "off" && (
          <button className="btn-mini" onClick={onRequest}>Ativar</button>
        )}
        {(status === "denied" || status === "error" || status === "no-camera") && (
          <button className="btn-mini" onClick={onRequest}>Tentar</button>
        )}
        {isActive && (
          <div className="tile-actions">
            <button
              className={`icon-btn-mini ${debug ? "active" : ""}`}
              onClick={onToggleDebug}
              title={debug ? "Ocultar debug" : "Mostrar o que a IA está vendo"}
              aria-label="Debug"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </button>
            <button
              className={`switch ${monitoring ? "on" : ""}`}
              onClick={onToggleMonitoring}
              aria-label="Alternar monitoramento"
              title={monitoring ? "Desativar monitoramento" : "Ativar monitoramento"}
            >
              <span className="switch-knob"></span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Dashboard ----------
function Dashboard({ focusedSec, distractions, score, cameraStatus, monitoring, videoRef, debug, frame, onRequestCamera, onToggleMonitoring, onToggleDebug }) {
  const fm = Math.floor(focusedSec / 60).toString().padStart(2, "0");
  const fs = Math.floor(focusedSec % 60).toString().padStart(2, "0");

  return (
    <section className="dashboard">
      <div className="dashboard-head">
        <div>
          <h2>Painel de <em>foco</em></h2>
          <p>Sua sessão em tempo real.</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <StatTile
          label="Tempo focado"
          value={<span><span className="num">{fm}</span><span className="num-sep">:</span><span className="num">{fs}</span></span>}
          sub="nesta sessão"
        />

        <StatTile
          label="Distrações"
          value={<span><span className="num">{distractions}</span></span>}
          sub={distractions === 0 ? "tudo limpo ✨" : distractions === 1 ? "uma queda de atenção" : `${distractions} quedas de atenção`}
          accent={distractions > 0 ? "warn" : ""}
        />

        <StatTile
          label="Score de foco"
          value={
            <div className="score-flex">
              <ScoreRing score={score} />
              <div className="score-meta">
                <div className="score-meta-label">de 100</div>
                <div className="score-meta-tag">
                  {score >= 80 ? "excelente" : score >= 50 ? "bom" : "atenção"}
                </div>
              </div>
            </div>
          }
        />

        <CameraTile
          videoRef={videoRef}
          status={cameraStatus}
          monitoring={monitoring}
          debug={debug}
          frame={frame}
          onRequest={onRequestCamera}
          onToggleMonitoring={onToggleMonitoring}
          onToggleDebug={onToggleDebug}
        />
      </div>
    </section>
  );
}

// ---------- Distraction Alert (auto-dismiss variant) ----------
function AutoDistractionAlert({ message, onDismiss, autoMs = 5000, urgent = false }) {
  React.useEffect(() => {
    if (!autoMs) return;
    const id = setTimeout(onDismiss, autoMs);
    return () => clearTimeout(id);
  }, [autoMs, onDismiss]);

  return (
    <div className={`alert-overlay ${urgent ? "urgent" : ""}`} role="dialog" aria-modal="true">
      <div className="alert-card">
        <div className="alert-mark"><Icon.Phone /></div>
        <h1 className="alert-title">FOCO</h1>
        <p className="alert-msg">{message || "Você parece estar distraído com o celular."}</p>
        <p className="alert-msg-plain">Volte para o seu momento de concentração. Você ainda tem tempo.</p>
        <button className="btn btn-alert" onClick={onDismiss}>Voltar ao foco</button>
        {autoMs > 0 && (
          <div className="alert-progress"><span style={{ animationDuration: `${autoMs}ms` }}></span></div>
        )}
      </div>
    </div>
  );
}

// Export
Object.assign(window, { StatTile, ScoreRing, CameraTile, Dashboard, AutoDistractionAlert });
