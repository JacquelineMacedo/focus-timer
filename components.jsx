// Focus Timer — UI components
// Icons are inline SVG (stroke-based, 1.5px, lucide-style — consistent across the kit)

const Icon = {
  Settings: (p) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ),
  Bell: (p) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
    </svg>
  ),
  Play: (p) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M7 4.5v15a1 1 0 0 0 1.555.832l11-7.5a1 1 0 0 0 0-1.664l-11-7.5A1 1 0 0 0 7 4.5Z"/>
    </svg>
  ),
  Pause: (p) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" {...p}>
      <rect x="6" y="4" width="4.5" height="16" rx="1.2"/>
      <rect x="13.5" y="4" width="4.5" height="16" rx="1.2"/>
    </svg>
  ),
  Reset: (p) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
      <path d="M3 3v5h5"/>
    </svg>
  ),
  Camera: (p) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/>
      <circle cx="12" cy="13" r="3.5"/>
    </svg>
  ),
  Sparkle: (p) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>
    </svg>
  ),
  Phone: (p) => (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <rect x="6" y="2" width="12" height="20" rx="2.5"/>
      <path d="M11 18h2"/>
    </svg>
  ),
  Focus: (p) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <circle cx="12" cy="12" r="9"/>
      <circle cx="12" cy="12" r="5"/>
      <circle cx="12" cy="12" r="1.5" fill="currentColor"/>
    </svg>
  ),
  Coffee: (p) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M17 8h1a3 3 0 0 1 0 6h-1"/>
      <path d="M3 8h14v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8Z"/>
      <path d="M7 1v3M11 1v3M15 1v3"/>
    </svg>
  ),
};

// ---------- TopBar ----------
function TopBar({ onSettings }) {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark">f</div>
        <div className="brand-name">Focus<i>Timer</i></div>
      </div>
      <div className="nav-actions">
        <button className="icon-btn" title="Notificações"><Icon.Bell /></button>
        <button className="icon-btn" title="Configurações" onClick={onSettings}><Icon.Settings /></button>
      </div>
    </header>
  );
}

// ---------- Hero ----------
function Hero() {
  return (
    <div className="hero">
      <h1>Foque <em>sem</em> distrações.</h1>
      <p>Defina o tempo, respire fundo e deixe o cronômetro te lembrar do que importa agora.</p>
    </div>
  );
}

// ---------- Timer dial ----------
function TimerDial({ remaining, total }) {
  const R = 170;
  const C = 2 * Math.PI * R;
  const pct = total > 0 ? remaining / total : 1;
  const offset = C * (1 - pct);
  const mins = Math.floor(remaining / 60).toString().padStart(2, "0");
  const secs = Math.floor(remaining % 60).toString().padStart(2, "0");

  return (
    <div className="dial-wrap">
      <svg className="dial-svg" viewBox="0 0 380 380">
        <defs>
          <linearGradient id="dialGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--purple-500)" />
            <stop offset="50%" stopColor="var(--pink-500)" />
            <stop offset="100%" stopColor="var(--purple-700)" />
          </linearGradient>
        </defs>
        <circle className="dial-bg" cx="190" cy="190" r={R} strokeWidth="6" fill="none"/>
        <circle className="dial-fg" cx="190" cy="190" r={R} strokeWidth="10" fill="none"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={offset}/>
      </svg>
      <div className="dial-content">
        <div className="timer-digits">
          <span>{mins}</span><span className="sep">:</span><span>{secs}</span>
        </div>
        <div className="timer-meta">modo <strong>foco</strong> · {Math.round(total / 60)} min</div>
      </div>
    </div>
  );
}

// ---------- Controls ----------
function Controls({ running, onToggle, onReset }) {
  return (
    <div className="controls">
      <button className="btn btn-ghost" onClick={onReset}>
        <Icon.Reset /> Resetar
      </button>
      <button className="btn btn-primary" onClick={onToggle}>
        {running ? (<><Icon.Pause /> Pausar</>) : (<><Icon.Play /> Iniciar foco</>)}
      </button>
      <button className="btn btn-secondary">
        <Icon.Coffee /> Pausa curta
      </button>
    </div>
  );
}

// ---------- Sessions strip ----------
function Sessions({ done = 2, total = 4, current = 2 }) {
  return (
    <div className="sessions">
      <span className="sessions-label">ciclo</span>
      {Array.from({ length: total }).map((_, i) => (
        <span key={i} className={`sess-dot ${i < done ? "done" : ""} ${i === current ? "current" : ""}`} />
      ))}
    </div>
  );
}

// ---------- Preset chips ----------
function Presets({ value, options, onChange }) {
  return (
    <div className="presets">
      <span className="preset-label">tempo</span>
      {options.map((m) => (
        <button key={m} className={`chip ${m === value ? "active" : ""}`} onClick={() => onChange(m)}>
          {m}<span className="min">min</span>
        </button>
      ))}
    </div>
  );
}

// ---------- Status cards ----------
function StatusCard() {
  return (
    <div className="card status-card">
      <div className="status-icon"><Icon.Focus /></div>
      <div className="status-body">
        <div className="status-title">Modo foco ativo <span className="live-dot"></span></div>
        <div className="status-sub">Notificações silenciadas · sons ambiente desligados</div>
      </div>
    </div>
  );
}

function CameraCard() {
  return (
    <div className="card status-card">
      <div className="status-icon muted"><Icon.Camera /></div>
      <div className="status-body">
        <div className="status-title">Câmera inteligente <span className="pill-tag">em breve</span></div>
        <div className="status-sub">Vai detectar se você pegar o celular e te trazer de volta.</div>
      </div>
    </div>
  );
}

// ---------- Settings ----------
function SettingSlider({ label, value, min, max, step = 1, suffix = "", onChange }) {
  const p = ((value - min) / (max - min)) * 100;
  return (
    <div className="setting">
      <div className="setting-head">
        <span className="setting-label">{label}</span>
        <span className="setting-value">{value}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
             style={{ "--p": `${p}%` }}
             onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

function SettingTheme({ value, onChange }) {
  const themes = [
    { id: "lilac",  colors: ["#C4B5FD", "#FCE7F1", "#FACC15"] },
    { id: "blush",  colors: ["#F9A8D4", "#FBCFE8", "#FEF08A"] },
    { id: "violet", colors: ["#7C3AED", "#A78BFA", "#FACC15"] },
    { id: "cream",  colors: ["#FDE68A", "#FCE7F1", "#C4B5FD"] },
  ];
  return (
    <div className="setting">
      <div className="setting-head">
        <span className="setting-label">Tema visual</span>
        <span className="setting-value">{value}</span>
      </div>
      <div className="theme-swatches">
        {themes.map((t) => (
          <button key={t.id}
                  className={`theme-swatch ${t.id === value ? "active" : ""}`}
                  onClick={() => onChange(t.id)}
                  style={{ background: `linear-gradient(135deg, ${t.colors[0]} 0%, ${t.colors[0]} 50%, ${t.colors[1]} 50%, ${t.colors[1]} 75%, ${t.colors[2]} 75%, ${t.colors[2]} 100%)` }}
                  title={t.id}/>
        ))}
      </div>
    </div>
  );
}

function Settings({ focusMin, breakMin, intensity, theme, set }) {
  return (
    <div className="card settings">
      <div className="settings-head">
        <div>
          <h2>Personalize seu <em>foco</em></h2>
          <p>Ajustes que tornam cada sessão sua.</p>
        </div>
        <button className="btn btn-ghost"><Icon.Sparkle /> Auto</button>
      </div>
      <div className="setting-grid">
        <SettingSlider label="Tempo de foco" value={focusMin} min={5} max={90} step={5} suffix=" min"
                       onChange={(v) => set("focusMin", v)} />
        <SettingSlider label="Tempo de pausa" value={breakMin} min={3} max={30} suffix=" min"
                       onChange={(v) => set("breakMin", v)} />
        <SettingSlider label="Intensidade do alerta" value={intensity} min={1} max={5} suffix=" / 5"
                       onChange={(v) => set("intensity", v)} />
        <SettingTheme value={theme} onChange={(v) => set("theme", v)} />
      </div>
    </div>
  );
}

// ---------- Distraction alert ----------
function DistractionAlert({ onDismiss }) {
  return (
    <div className="alert-overlay" role="dialog" aria-modal="true">
      <div className="alert-card">
        <div className="alert-mark"><Icon.Phone /></div>
        <h1 className="alert-title">FOCO</h1>
        <p className="alert-msg">Você parece estar mexendo no celular.</p>
        <p className="alert-msg-plain">Volte para o seu momento de concentração. Você ainda tem tempo.</p>
        <button className="btn btn-alert" onClick={onDismiss}>Voltar ao foco</button>
      </div>
    </div>
  );
}

// Export to window for sibling scripts
Object.assign(window, {
  Icon, TopBar, Hero, TimerDial, Controls, Sessions, Presets,
  StatusCard, CameraCard, Settings, DistractionAlert,
});
