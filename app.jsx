// Apex — Race Weekend Calendar 2026
// Root app: iPhone frame, top TZ bar, tab nav, view orchestration, Tweaks.

const TWEAK_DEFAULTS = JSON.parse(document.getElementById('tweaks-defaults').textContent.replace(/\/\*EDITMODE-(BEGIN|END)\*\//g, ''));

// Fetches schedule, circuit stats, and exchange rates from the backend in parallel.
function useAppData() {
  const [races,       setRaces]       = React.useState([]);
  const [circuitData, setCircuitData] = React.useState({});
  const [rates,       setRates]       = React.useState({});
  const [loading,     setLoading]     = React.useState(true);
  const [error,       setError]       = React.useState(false);

  React.useEffect(() => {
    const y = window.SEASON_YEAR;
    Promise.all([
      fetch(`${window.API_BASE}/seasons/${y}/races`).then(r => r.json()),
      fetch(`${window.API_BASE}/seasons/${y}/circuits`).then(r => r.json()),
      fetch(`${window.API_BASE}/rates`).then(r => r.json()),
    ]).then(([schedData, circData, ratesData]) => {
      const fetchedRaces = schedData.races || [];
      fetchedRaces.forEach(race => {
        if (!(window.TRACKS || {})[race.id]) {
          console.warn(`[Apex] No track silhouette for circuit "${race.id}" — update tracks.js`);
        }
      });
      setRaces(fetchedRaces);
      setCircuitData(circData.circuits || {});
      setRates(ratesData.rates || {});
      setLoading(false);
    }).catch(() => { setError(true); setLoading(false); });
  }, []);

  return { races, circuitData, rates, loading, error };
}

window.LangContext = React.createContext('en');

function TZSheet({ value, onChange, onClose, palette }) {
  const lang = React.useContext(window.LangContext);
  const dialogRef = window.useDialogA11y(onClose);
  const dark = palette === 'Night';
  const sheetBg = dark ? 'rgba(20,18,16,0.92)' : 'rgba(255,255,255,0.92)';
  const text = dark ? '#f4ece0' : '#1c1a17';
  const sub  = dark ? 'rgba(244,236,224,0.55)' : 'rgba(28,26,23,0.5)';
  const now = new Date();
  return (
    <div onClick={onClose} style={{
      position:'absolute', inset: 0, zIndex: 100,
      background:'rgba(0,0,0,0.18)', backdropFilter:'blur(2px)',
      display:'flex', alignItems:'flex-end',
      animation:'tzFadeIn 280ms ease',
    }}>
      <style>{`@keyframes tzFadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes tzSlideUp { from { transform: translateY(40%); } to { transform: translateY(0); } }`}</style>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={window.t('yourTimezone', lang)} onClick={(e) => e.stopPropagation()} style={{
        background: sheetBg, backdropFilter:'blur(28px) saturate(1.4)', WebkitBackdropFilter:'blur(28px) saturate(1.4)',
        borderTopLeftRadius: 28, borderTopRightRadius: 28,
        width:'100%', maxHeight:'70%', padding:'18px 0 28px',
        boxShadow: '0 -8px 30px rgba(0,0,0,0.18)', overflow:'hidden',
        display:'flex', flexDirection:'column',
        animation:'tzSlideUp 380ms cubic-bezier(0.22, 0.61, 0.36, 1)',
      }}>
        <div style={{ width: 36, height: 4, borderRadius:99, background: sub, alignSelf:'center', marginBottom: 14 }}/>
        <div style={{ padding:'0 20px 12px', display:'flex', justifyContent:'space-between', alignItems:'baseline' }}>
          <div style={{ fontFamily:'Instrument Serif, serif', fontStyle:'italic', fontSize: 26, color: text }}>
            {window.t('yourTimezone', lang)}
          </div>
          <button onClick={onClose} style={{
            appearance:'none', border:'none', background:'transparent',
            color: sub, fontFamily:'JetBrains Mono, monospace', fontSize: 11,
            letterSpacing:'0.14em', textTransform:'uppercase', cursor:'pointer',
          }}>{window.t('done', lang)}</button>
        </div>
        <div style={{ overflowY:'auto', padding:'0 16px' }}>
          {window.U.tzList.map(tz => {
            const sel = tz === value;
            return (
              <button key={tz} onClick={() => { onChange(tz); onClose(); }} style={{
                appearance:'none', border:'none', width:'100%', textAlign:'left', cursor:'pointer',
                background: sel ? (dark ? 'rgba(245,196,107,0.12)' : 'rgba(160,115,48,0.08)') : 'transparent',
                padding:'12px 14px', borderRadius: 12, marginBottom: 2,
                display:'flex', justifyContent:'space-between', alignItems:'center',
                color: text,
              }}>
                <div style={{ display:'flex', flexDirection:'column', gap: 2 }}>
                  <span style={{ fontFamily:'Geist, sans-serif', fontSize: 15, fontWeight: 500 }}>
                    {window.U.tzCity(tz)}
                  </span>
                  <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize: 10, color: sub, letterSpacing:'0.06em' }}>
                    {tz}
                  </span>
                </div>
                <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize: 11, color: sub, letterSpacing:'0.04em' }}>
                  {window.U.tzShort(tz, now)} · {window.U.fmt(now, tz, { hour:'2-digit', minute:'2-digit', hour12: false })}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Settings sheet ────────────────────────────────────────────────────────
function SettingsSheet({ t, setTweak, onClose, palette, onEnterCinema, lang, onLangChange }) {
  const dialogRef = window.useDialogA11y(onClose);
  const dark   = palette === 'Night';
  const text   = window.textOn(palette);
  const sub    = window.subTextOn(palette);
  const accent = palette === 'Night' ? '#f5c46b' : '#a07330';

  const [showAbout, setShowAbout] = React.useState(false);

  const ABOUT_SECTIONS = [
    ['aboutUnofficialTitle', 'aboutUnofficialBody'],
    ['aboutStorageTitle', 'aboutStorageBody'],
    ['aboutLocationTitle', 'aboutLocationBody'],
    ['aboutAnalyticsTitle', 'aboutAnalyticsBody'],
    ['aboutDataTitle', 'aboutDataBody'],
    ['aboutThirdPartyTitle', 'aboutThirdPartyBody'],
    ['aboutCreditsTitle', 'aboutCreditsBody'],
  ];

  const pillBtn = {
    appearance:'none', border:'none', cursor:'pointer',
    display:'flex', alignItems:'center', justifyContent:'space-between',
    width:'100%', padding:'13px 0', textAlign:'left',
    background:'transparent', color: text,
    borderTop: dark ? '0.5px solid rgba(255,255,255,0.08)' : '0.5px solid rgba(28,26,23,0.08)',
  };

  const Toggle = ({ value, onChange, label }) => (
    <button onClick={() => onChange(!value)} role="switch" aria-checked={value} aria-label={label} style={{
      appearance:'none', border:'none', cursor:'pointer', flexShrink: 0,
      width:44, height:26, borderRadius:13, padding:0,
      background: value ? accent : (dark ? 'rgba(255,255,255,0.18)' : 'rgba(28,26,23,0.18)'),
      position:'relative', transition:'background 200ms ease',
    }}>
      <div style={{
        position:'absolute', top:3, left: value ? 21 : 3,
        width:20, height:20, borderRadius:10, background:'#fff',
        boxShadow:'0 1px 4px rgba(0,0,0,0.28)', transition:'left 180ms ease',
      }}/>
    </button>
  );

  const SectionLabel = ({ label }) => (
    <div style={{
      fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.18em',
      textTransform:'uppercase', color: sub, paddingTop: 22, paddingBottom: 6,
    }}>{label}</div>
  );

  const THEMES = [
    { key:'Daytime', bg:'linear-gradient(135deg,#f3ece2,#ebe3d8)', text:'#1c1a17' },
    { key:'Dusk',    bg:'linear-gradient(135deg,oklch(0.72 0.09 40),oklch(0.58 0.07 60))', text:'#1c1a17' },
    { key:'Night',   bg:'linear-gradient(135deg,oklch(0.28 0.07 240),#0d0c10)', text:'#f4ece0' },
  ];

  const LANGUAGES = [
    { code:'en', native:'English' },
    { code:'zh', native:'中文' },
    { code:'ja', native:'日本語' },
  ];

  if (showAbout) {
    return (
      <div onClick={onClose} style={{
        position:'absolute', inset:0, zIndex:100,
        background:'rgba(0,0,0,0.2)', backdropFilter:'blur(2px)',
        display:'flex', flexDirection:'column', justifyContent:'flex-end',
        animation:'tzFadeIn 280ms ease',
      }}>
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={window.t('privacyAbout', lang)} onClick={e => e.stopPropagation()} style={{
          background: dark ? 'rgba(18,16,14,0.97)' : 'rgba(253,251,248,0.97)',
          backdropFilter:'blur(32px) saturate(1.5)', WebkitBackdropFilter:'blur(32px) saturate(1.5)',
          borderTopLeftRadius:28, borderTopRightRadius:28,
          maxHeight:'82%', display:'flex', flexDirection:'column',
          boxShadow:'0 -8px 40px rgba(0,0,0,0.22)',
          animation:'tzSlideUp 380ms cubic-bezier(0.22,0.61,0.36,1)',
        }}>
          <div style={{ width:36, height:4, borderRadius:99, background:sub, alignSelf:'center', marginTop:14, marginBottom:4, flexShrink:0 }}/>
          <div style={{ padding:'10px 20px 0', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink:0 }}>
            <button onClick={() => setShowAbout(false)} style={{
              appearance:'none', border:'none', background:'transparent', cursor:'pointer',
              display:'flex', alignItems:'center', gap:7,
              fontFamily:'JetBrains Mono, monospace', fontSize:11, letterSpacing:'0.12em', textTransform:'uppercase', color:sub,
            }}>
              <svg width="7" height="11" viewBox="0 0 7 11" fill="none">
                <path d="M6 1L1 5.5 6 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {window.t('settings', lang)}
            </button>
            <button onClick={onClose} style={{ appearance:'none', border:'none', background:'transparent', cursor:'pointer', fontFamily:'JetBrains Mono, monospace', fontSize:11, letterSpacing:'0.14em', textTransform:'uppercase', color:sub }}>
              {window.t('done', lang)}
            </button>
          </div>
          <div style={{ padding:'14px 20px 0', flexShrink:0 }}>
            <div style={{ fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:900, fontSize:26, letterSpacing:'-0.02em', textTransform:'uppercase', color:text }}>
              {window.t('privacyAbout', lang)}
            </div>
          </div>
          <div style={{ overflowY:'auto', padding:'6px 20px 36px' }}>
            <a href="https://github.com/jayrzhang/f1calendar/issues/new" target="_blank" rel="noopener" style={{
              textDecoration:'none', display:'flex', justifyContent:'space-between', alignItems:'center',
              padding:'13px 14px', marginTop:14, borderRadius:14, color: text,
              background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(28,26,23,0.04)',
            }}>
              <span style={{ fontFamily:'Geist, sans-serif', fontSize:15 }}>{window.t('aboutReportIssue', lang)}</span>
              <svg width="14" height="11" viewBox="0 0 14 11" fill="none">
                <polygon points="2,1 13,5.5 2,10" fill={sub}/>
              </svg>
            </a>
            {ABOUT_SECTIONS.map(([titleKey, bodyKey]) => (
              <div key={titleKey} style={{ marginTop:20 }}>
                <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.14em', textTransform:'uppercase', color:accent, marginBottom:6 }}>
                  {window.t(titleKey, lang)}
                </div>
                <div style={{ fontFamily:'Geist, sans-serif', fontSize:14, lineHeight:1.55, color: sub }}>
                  {window.t(bodyKey, lang)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div onClick={onClose} style={{
      position:'absolute', inset:0, zIndex:100,
      background:'rgba(0,0,0,0.2)', backdropFilter:'blur(2px)',
      display:'flex', flexDirection:'column', justifyContent:'flex-end',
      animation:'tzFadeIn 280ms ease',
    }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={window.t('settings', lang)} onClick={e => e.stopPropagation()} style={{
        background: dark ? 'rgba(18,16,14,0.97)' : 'rgba(253,251,248,0.97)',
        backdropFilter:'blur(32px) saturate(1.5)', WebkitBackdropFilter:'blur(32px) saturate(1.5)',
        borderTopLeftRadius:28, borderTopRightRadius:28,
        maxHeight:'82%', display:'flex', flexDirection:'column',
        boxShadow:'0 -8px 40px rgba(0,0,0,0.22)',
        animation:'tzSlideUp 380ms cubic-bezier(0.22,0.61,0.36,1)',
      }}>
        {/* Handle */}
        <div style={{ width:36, height:4, borderRadius:99, background:sub, alignSelf:'center', marginTop:14, marginBottom:4, flexShrink:0 }}/>

        {/* Header */}
        <div style={{ padding:'10px 20px 0', display:'flex', justifyContent:'space-between', alignItems:'baseline', flexShrink:0 }}>
          <div style={{ fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:900, fontSize:30, letterSpacing:'-0.02em', textTransform:'uppercase', color:text }}>
            {window.t('settings', lang)}
          </div>
          <button onClick={onClose} style={{
            appearance:'none', border:'none', background:'transparent', cursor:'pointer',
            fontFamily:'JetBrains Mono, monospace', fontSize:11, letterSpacing:'0.14em', textTransform:'uppercase', color:sub,
          }}>{window.t('done', lang)}</button>
        </div>

        <div style={{ overflowY:'auto', padding:'0 20px 36px' }}>

          {/* ── Appearance ── */}
          <SectionLabel label={window.t('sectionAppearance', lang)}/>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8, marginBottom:4 }}>
            {THEMES.map(({ key, bg, text: tc }) => {
              const sel = t.mode === key;
              return (
                <button key={key} onClick={() => setTweak('mode', key)} style={{
                  appearance:'none', border:'none', cursor:'pointer',
                  borderRadius:14, padding:'14px 10px 12px', textAlign:'center',
                  background: bg,
                  outline: sel ? `2px solid ${accent}` : '2px solid transparent',
                  outlineOffset: 2,
                  boxShadow: sel ? `0 0 0 4px ${dark ? 'rgba(245,196,107,0.15)' : 'rgba(160,115,48,0.12)'}` : '0 1px 0 rgba(255,255,255,0.5) inset, 0 3px 10px rgba(0,0,0,0.1)',
                  transition:'outline 160ms, box-shadow 160ms',
                }}>
                  <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.12em', textTransform:'uppercase', color: tc, opacity:0.8 }}>{key}</div>
                  {sel && <div style={{ width:6, height:6, borderRadius:'50%', background:accent, margin:'6px auto 0' }}/>}
                </button>
              );
            })}
          </div>

          {/* ── Language ── */}
          <SectionLabel label={window.t('sectionLanguage', lang)}/>
          <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(28,26,23,0.04)' }}>
            {LANGUAGES.map(({ code, native }, i) => {
              const active = code === lang;
              return (
                <div key={code} onClick={() => onLangChange(code)} style={{
                  display:'flex', justifyContent:'space-between', alignItems:'center',
                  padding:'13px 14px', cursor:'pointer',
                  borderTop: i === 0 ? 'none' : (dark ? '0.5px solid rgba(255,255,255,0.07)' : '0.5px solid rgba(28,26,23,0.07)'),
                  background: active ? (dark ? 'rgba(245,196,107,0.06)' : 'rgba(160,115,48,0.04)') : 'transparent',
                }}>
                  <span style={{ fontFamily:'Geist, sans-serif', fontSize:15, color:text }}>{native}</span>
                  {active && (
                    <svg width="14" height="11" viewBox="0 0 14 11" fill="none">
                      <path d="M1 5.5l4 4L13 1" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
              );
            })}
          </div>

          {/* ── Time ── */}
          <SectionLabel label={window.t('sectionTime', lang)}/>
          <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(28,26,23,0.04)' }}>
            {[
              { label: window.t('clock24', lang),        key:'clock24' },
              { label: window.t('showTrackLocal', lang), key:'showTrackLocal' },
            ].map(({ label, key }, i) => (
              <div key={key} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'13px 14px',
                borderTop: i === 0 ? 'none' : (dark ? '0.5px solid rgba(255,255,255,0.07)' : '0.5px solid rgba(28,26,23,0.07)') }}>
                <span style={{ fontFamily:'Geist, sans-serif', fontSize:15, color:text }}>{label}</span>
                <Toggle value={t[key]} onChange={v => setTweak(key, v)} label={label}/>
              </div>
            ))}
          </div>

          {/* ── Display ── */}
          <SectionLabel label={window.t('sectionDisplay', lang)}/>
          <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(28,26,23,0.04)' }}>
            <div style={{ padding:'13px 14px' }}>
              <div style={{ fontFamily:'Geist, sans-serif', fontSize:15, color:text, marginBottom:10 }}>{window.t('layoutDensity', lang)}</div>
              <div style={{ display:'flex', gap:6, background: dark ? 'rgba(0,0,0,0.25)' : 'rgba(28,26,23,0.08)', borderRadius:10, padding:4 }}>
                {[['Comfortable', window.t('comfortable', lang)], ['Compact', window.t('compact', lang)]].map(([opt, optLabel]) => {
                  const sel = t.density === opt;
                  return (
                    <button key={opt} onClick={() => setTweak('density', opt)} style={{
                      flex:1, appearance:'none', border:'none', cursor:'pointer', borderRadius:8, padding:'8px',
                      background: sel ? (dark ? 'rgba(244,236,224,0.92)' : 'rgba(28,26,23,0.9)') : 'transparent',
                      color: sel ? (dark ? '#1c1a17' : '#f4ece0') : sub,
                      fontFamily:'Geist, sans-serif', fontSize:13, fontWeight: sel ? 500 : 400,
                      transition:'background 180ms, color 180ms',
                    }}>{optLabel}</button>
                  );
                })}
              </div>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'13px 14px',
              borderTop: dark ? '0.5px solid rgba(255,255,255,0.07)' : '0.5px solid rgba(28,26,23,0.07)' }}>
              <span style={{ fontFamily:'Geist, sans-serif', fontSize:15, color:text }}>{window.t('sleepImpact', lang)}</span>
              <Toggle value={t.showSleep} onChange={v => setTweak('showSleep', v)} label={window.t('sleepImpact', lang)}/>
            </div>
          </div>

          {/* ── Accessibility ── */}
          <SectionLabel label={window.t('sectionAccessibility', lang)}/>
          <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(28,26,23,0.04)' }}>
            {[
              { label: window.t('reduceMotion', lang),       key:'reduceMotion' },
              { label: window.t('reduceTransparency', lang), key:'reduceTransparency' },
            ].map(({ label, key }, i) => (
              <div key={key} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'13px 14px',
                borderTop: i === 0 ? 'none' : (dark ? '0.5px solid rgba(255,255,255,0.07)' : '0.5px solid rgba(28,26,23,0.07)') }}>
                <span style={{ fontFamily:'Geist, sans-serif', fontSize:15, color:text }}>{label}</span>
                <Toggle value={t[key]} onChange={v => setTweak(key, v)} label={label}/>
              </div>
            ))}
          </div>

          {/* ── Cinema ── */}
          <SectionLabel label={window.t('sectionCinema', lang)}/>
          <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(28,26,23,0.04)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'13px 14px' }}>
              <span style={{ fontFamily:'Geist, sans-serif', fontSize:15, color:text }}>{window.t('autoCycle', lang)}</span>
              <Toggle value={t.autoCycleCinema} onChange={v => setTweak('autoCycleCinema', v)} label={window.t('autoCycle', lang)}/>
            </div>
            <button onClick={() => { onClose(); onEnterCinema(); }} style={{
              appearance:'none', border:'none', cursor:'pointer', width:'100%', textAlign:'left',
              padding:'13px 14px',
              borderTop: dark ? '0.5px solid rgba(255,255,255,0.07)' : '0.5px solid rgba(28,26,23,0.07)',
              background:'transparent', color: accent,
              fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:700, fontSize:15,
              display:'flex', justifyContent:'space-between', alignItems:'center',
            }}>
              {window.t('enterCinema', lang)}
              <svg width="14" height="11" viewBox="0 0 14 11" fill="none">
                <polygon points="2,1 13,5.5 2,10" fill={accent}/>
              </svg>
            </button>
          </div>

          {/* ── About ── */}
          <SectionLabel label={window.t('sectionAbout', lang)}/>
          <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(28,26,23,0.04)' }}>
            <button onClick={() => setShowAbout(true)} style={{
              appearance:'none', border:'none', cursor:'pointer', width:'100%', textAlign:'left',
              display:'flex', justifyContent:'space-between', alignItems:'center',
              padding:'13px 14px', background:'transparent', color: text,
            }}>
              <span style={{ fontFamily:'Geist, sans-serif', fontSize:15 }}>{window.t('privacyAbout', lang)}</span>
              <svg width="14" height="11" viewBox="0 0 14 11" fill="none">
                <polygon points="2,1 13,5.5 2,10" fill={sub}/>
              </svg>
            </button>
            <a href="https://ko-fi.com/jayzhang" target="_blank" rel="noopener" style={{
              textDecoration:'none', display:'flex', justifyContent:'space-between', alignItems:'center',
              padding:'13px 14px', color: accent,
              borderTop: dark ? '0.5px solid rgba(255,255,255,0.07)' : '0.5px solid rgba(28,26,23,0.07)',
              fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:700, fontSize:15,
            }}>
              {window.t('supportKofi', lang)}
              <svg width="14" height="11" viewBox="0 0 14 11" fill="none">
                <polygon points="2,1 13,5.5 2,10" fill={accent}/>
              </svg>
            </a>
          </div>

          <div style={{ fontFamily:'Geist, sans-serif', fontSize:11.5, color:sub, textAlign:'center', padding:'20px 8px 0' }}>
            {window.t('dataDisclaimer', lang)}
          </div>

        </div>
      </div>
    </div>
  );
}

// ── Full-session results sheet ────────────────────────────────────────────
function ResultSheet({ type, data, palette, onClose }) {
  const lang = React.useContext(window.LangContext);
  const dialogRef = window.useDialogA11y(onClose);
  const dark = palette === 'Night';
  const text = window.textOn(palette);
  const sub  = window.subTextOn(palette);

  const TITLES = {
    race:             'raceResult',
    qualifying:       'qualifyingResult',
    sprint:           'sprintResult',
    sprintQualifying: 'sprintQualifyingResult',
  };

  const renderTime = (r) => {
    if (type === 'qualifying')       return r.q3  || r.q2  || r.q1  || '—';
    if (type === 'sprintQualifying') return r.sq3 || r.sq2 || r.sq1 || '—';
    return r.time || r.status || '—';
  };

  return (
    <div onClick={onClose} style={{
      position:'absolute', inset:0, zIndex:120,
      background:'rgba(0,0,0,0.2)', backdropFilter:'blur(2px)',
      display:'flex', flexDirection:'column', justifyContent:'flex-end',
      animation:'tzFadeIn 280ms ease',
    }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={window.t(TITLES[type], lang)} onClick={e => e.stopPropagation()} style={{
        background: dark ? 'rgba(18,16,14,0.97)' : 'rgba(253,251,248,0.97)',
        backdropFilter:'blur(32px) saturate(1.5)', WebkitBackdropFilter:'blur(32px) saturate(1.5)',
        borderTopLeftRadius:28, borderTopRightRadius:28,
        maxHeight:'85%', display:'flex', flexDirection:'column',
        boxShadow:'0 -8px 40px rgba(0,0,0,0.22)',
        animation:'tzSlideUp 380ms cubic-bezier(0.22,0.61,0.36,1)',
      }}>
        <div style={{ width:36, height:4, borderRadius:99, background:sub, alignSelf:'center', marginTop:14, marginBottom:4, flexShrink:0 }}/>
        <div style={{ padding:'10px 20px 0', display:'flex', justifyContent:'space-between', alignItems:'baseline', flexShrink:0 }}>
          <div style={{ fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:900, fontSize:26, letterSpacing:'-0.02em', textTransform:'uppercase', color:text }}>
            {window.t(TITLES[type], lang)}
          </div>
          <button onClick={onClose} style={{ appearance:'none', border:'none', background:'transparent', cursor:'pointer', fontFamily:'JetBrains Mono, monospace', fontSize:11, letterSpacing:'0.14em', textTransform:'uppercase', color:sub }}>
            {window.t('done', lang)}
          </button>
        </div>
        <div style={{ fontFamily:'Geist, sans-serif', fontSize:11.5, color:sub, padding:'6px 20px 0', flexShrink:0 }}>
          {window.t('dataDisclaimer', lang)}
        </div>
        <div style={{ overflowY:'auto', padding:'10px 0 36px', flex:1 }}>
          <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.04)' : 'rgba(28,26,23,0.03)', margin:'6px 20px 0' }}>
            {data.map((r, i) => {
              const isFinisher = /^\d+$/.test(r.position);
              return (
                <div key={r.driver?.driverId || i} style={{
                  display:'grid', gridTemplateColumns:'28px 44px 1fr auto', alignItems:'center', gap:8,
                  padding:'10px 14px',
                  borderTop: i === 0 ? 'none' : (dark ? '0.5px solid rgba(255,255,255,0.06)' : '0.5px solid rgba(28,26,23,0.06)'),
                  opacity: isFinisher ? 1 : 0.52,
                }}>
                  <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:11, textAlign:'right', color: isFinisher ? sub : (dark ? '#e07070' : '#c04040') }}>
                    {r.position}
                  </span>
                  <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:12, fontWeight:500, color:text, letterSpacing:'0.06em' }}>
                    {r.driver?.code || '—'}
                  </span>
                  <span style={{ fontFamily:'Geist, sans-serif', fontSize:12, color:sub, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    {r.constructor?.name || '—'}
                  </span>
                  <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, color:sub, textAlign:'right', whiteSpace:'nowrap' }}>
                    {renderTime(r)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function TopBar({ tz, onTzClick, palette, dataStatus, onSettingsClick, isOffCurrent, onJumpToNow, onOpenStandings, onOpenMyPick }) {
  const lang = React.useContext(window.LangContext);
  const dark = palette === 'Night';
  const text = window.textOn(palette);
  const sub  = window.subTextOn(palette);
  const now  = new Date();
  const glassBtn = {
    appearance:'none', border:'none', cursor:'pointer',
    display:'flex', alignItems:'center',
    borderRadius:99,
    background: dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.55)',
    backdropFilter:'blur(14px) saturate(1.5)', WebkitBackdropFilter:'blur(14px) saturate(1.5)',
    border: dark ? '0.5px solid rgba(255,255,255,0.18)' : '0.5px solid rgba(255,255,255,0.7)',
    boxShadow:'0 1px 0 rgba(255,255,255,0.6) inset, 0 4px 14px -4px rgba(60,40,20,0.18)',
    color: text,
  };

  return (
    <div style={{
      position:'sticky', top:0, zIndex:30,
      padding:'calc(env(safe-area-inset-top, 0px) + 12px) 16px 8px',
      display:'flex', alignItems:'center', justifyContent:'space-between', gap:8,
    }}>
      {/* Timezone pill */}
      <button onClick={onTzClick} style={{ ...glassBtn, gap:8, padding:'8px 12px' }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6"/>
          <path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18" stroke="currentColor" strokeWidth="1.6"/>
        </svg>
        <span style={{ display:'flex', flexDirection:'column', alignItems:'flex-start', lineHeight:1 }}>
          <span style={{ fontFamily:'Geist, sans-serif', fontSize:12.5, fontWeight:500 }}>{window.U.tzCity(tz)}</span>
          <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.1em', color:sub, marginTop:2 }}>{window.U.tzShort(tz, now)}</span>
        </span>
        <svg width="9" height="6" viewBox="0 0 9 6" style={{ marginLeft:2 }}>
          <path d="M1 1l3.5 3.5L8 1" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      <div style={{ display:'flex', alignItems:'center', gap:6 }}>
        {/* Live data dot */}
        {dataStatus === 'live' && (
          <div title="Live schedule" style={{
            display:'flex', alignItems:'center', gap:4, padding:'4px 8px', borderRadius:99,
            background: dark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.55)',
            backdropFilter:'blur(14px)', WebkitBackdropFilter:'blur(14px)',
            border: dark ? '0.5px solid rgba(255,255,255,0.14)' : '0.5px solid rgba(255,255,255,0.7)',
          }}>
            <div style={{ width:5, height:5, borderRadius:'50%', background:'#4caf50' }}/>
            <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.14em', color:sub }}>{window.t('live', lang)}</span>
          </div>
        )}

        {/* Back to now */}
        {isOffCurrent && (
          <button onClick={onJumpToNow} style={{
            ...glassBtn, gap:5, padding:'7px 10px',
            background: dark ? 'rgba(245,196,107,0.18)' : 'rgba(160,115,48,0.13)',
            border: dark ? '0.5px solid rgba(245,196,107,0.35)' : '0.5px solid rgba(160,115,48,0.3)',
            color: dark ? '#f5c46b' : '#a07330',
          }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <circle cx="5" cy="5" r="3.5" stroke="currentColor" strokeWidth="1.3"/>
              <circle cx="5" cy="5" r="1.2" fill="currentColor"/>
            </svg>
            <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.14em', textTransform:'uppercase' }}>{window.t('nowBtn', lang)}</span>
          </button>
        )}

        {/* My picks (heart) button */}
        <button onClick={onOpenMyPick} style={{ ...glassBtn, padding:'9px 11px' }} title={window.t('myFavs', lang)} aria-label={window.t('myFavs', lang)}>
          <svg width="14" height="13" viewBox="0 0 14 13" fill="none" aria-hidden="true">
            <path d="M7 12C7 12 1 7.8 1 4.5C1 2.6 2.6 1 4.5 1C5.6 1 6.7 1.6 7 2.5C7.3 1.6 8.4 1 9.5 1C11.4 1 13 2.6 13 4.5C13 7.8 7 12 7 12Z" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinejoin="round"/>
          </svg>
        </button>

        {/* Standings button */}
        <button onClick={onOpenStandings} style={{ ...glassBtn, padding:'9px 11px' }} title={window.t('standings', lang)} aria-label={window.t('standings', lang)}>
          <svg width="14" height="13" viewBox="0 0 14 13" fill="none" aria-hidden="true">
            <rect x="5" y="0" width="4" height="13" rx="1" fill="currentColor"/>
            <rect x="0" y="4" width="4" height="9" rx="1" fill="currentColor" opacity="0.7"/>
            <rect x="10" y="6" width="4" height="7" rx="1" fill="currentColor" opacity="0.5"/>
          </svg>
        </button>

        {/* Settings button */}
        <button onClick={onSettingsClick} style={{ ...glassBtn, padding:'9px 11px' }} title={window.t('settings', lang)} aria-label={window.t('settings', lang)}>
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden="true">
            <path d="M0 1.5h4.5M8.5 1.5H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="6.5" cy="1.5" r="2" fill="currentColor"/>
            <path d="M0 6h9.5M13.5 6H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="11.5" cy="6" r="2" fill="currentColor"/>
            <path d="M0 10.5h2.5M6.5 10.5H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="4.5" cy="10.5" r="2" fill="currentColor"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

function TabBar({ tab, onChange, palette }) {
  const lang = React.useContext(window.LangContext);
  const dark = palette === 'Night';
  const text = window.textOn(palette);
  const sub  = window.subTextOn(palette);
  const tabs = [
    { k: 'next',   label: window.t('tabNext', lang) },
    { k: 'season', label: window.t('tabSeason', lang) },
    { k: 'globe',  label: window.t('tabGlobe', lang) },
  ];
  return (
    <div style={{
      position:'absolute', bottom: 'calc(env(safe-area-inset-bottom, 0px) + 14px)', left: 0, right: 0,
      display:'flex', justifyContent:'center', zIndex: 30, pointerEvents:'none',
    }}>
      <div style={{
        display:'flex', gap: 4, padding: 4, borderRadius: 99,
        background: dark ? 'rgba(20,18,16,0.6)' : 'rgba(255,255,255,0.55)',
        backdropFilter:'blur(22px) saturate(1.6)', WebkitBackdropFilter:'blur(22px) saturate(1.6)',
        border: dark ? '0.5px solid rgba(255,255,255,0.14)' : '0.5px solid rgba(255,255,255,0.8)',
        boxShadow: '0 1px 0 rgba(255,255,255,0.6) inset, 0 8px 24px -4px rgba(60,40,20,0.22)',
        pointerEvents:'auto',
      }}>
        {tabs.map(t => {
          const sel = t.k === tab;
          return (
            <button key={t.k} onClick={() => onChange(t.k)} aria-current={sel ? 'page' : undefined} style={{
              appearance:'none', border:'none', cursor:'pointer',
              padding:'9px 16px', borderRadius: 99,
              background: sel ? (dark ? 'rgba(244,236,224,0.95)' : 'rgba(28,26,23,0.92)') : 'transparent',
              color: sel ? (dark ? '#1c1a17' : '#f4ece0') : text,
              fontFamily:'Geist, sans-serif', fontSize: 13, fontWeight: 500,
              transition:'background 280ms ease, color 280ms ease',
            }}>{t.label}</button>
          );
        })}
      </div>
    </div>
  );
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [tab, setTab] = React.useState('next');
  const [lang, setLang] = React.useState(() => {
    const stored = localStorage.getItem('apex_lang');
    return stored && window.I18N[stored] ? stored : 'en';
  });
  const handleLangChange = (l) => {
    setLang(l);
    try { localStorage.setItem('apex_lang', l); } catch {}
  };
  const [tz, setTz] = React.useState(() => {
    const stored = localStorage.getItem('apex_tz');
    if (stored && window.U.tzList.includes(stored)) return stored;
    const detected = window.U.detectTZ();
    return window.U.tzList.includes(detected) ? detected : 'UTC';
  });
  const handleTzChange = (newTz) => {
    setTz(newTz);
    try { localStorage.setItem('apex_tz', newTz); } catch {}
  };
  const [tzOpen,              setTzOpen]              = React.useState(false);
  const [settingsOpen,        setSettingsOpen]        = React.useState(false);
  const [standingsOpen,       setStandingsOpen]       = React.useState(false);
  const [standingsMode,       setStandingsMode]       = React.useState('standings');
  const [resultSheet,         setResultSheet]         = React.useState(null);

  const { races, circuitData, rates, loading, error } = useAppData();

  // Find next race; allow user to switch focus.
  const currentRaceId = races.length ? window.U.nextRace(races, new Date()).id : null;
  const [focusId, setFocusId] = React.useState(null);
  React.useEffect(() => {
    if (races.length && focusId === null) {
      setFocusId(window.U.nextRace(races, new Date()).id);
    }
  }, [races]);
  const [cinema, setCinema] = React.useState(false);
  const focusRace = races.find(r => r.id === focusId) || races[0];
  const palette = t.mode;

  // Accessibility: reflect reduce-motion / reduce-transparency (+ palette, for
  // palette-aware opaque surfaces) onto <html> for global CSS.
  React.useEffect(() => {
    const el = document.documentElement;
    if (t.reduceMotion) el.setAttribute('data-reduce-motion', '1');
    else el.removeAttribute('data-reduce-motion');
    if (t.reduceTransparency) el.setAttribute('data-reduce-transparency', '1');
    else el.removeAttribute('data-reduce-transparency');
    el.setAttribute('data-palette', palette);
  }, [t.reduceMotion, t.reduceTransparency, palette]);

  const [userPos,      setUserPos]      = React.useState(null);
  const [geoAsked,    setGeoAsked]    = React.useState(false);
  const [geoError,    setGeoError]    = React.useState(false);
  const [userCurrency, setUserCurrency] = React.useState(null);
  const [showScrollTop, setShowScrollTop] = React.useState(false);
  const handleScroll = React.useCallback((e) => {
    setShowScrollTop(e.target.scrollTop > 150);
  }, []);

  const onJumpToNow = () => {
    setFocusId(currentRaceId);
    setTab('next');
    requestAnimationFrame(() => {
      document.getElementById('phone-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  // When user picks a race from another tab, jump to NextView and morph in.
  const onPickRace = (id) => {
    setFocusId(id);
    setTab('next');
    // scroll to top of phone content
    requestAnimationFrame(() => {
      const sc = document.getElementById('phone-scroll');
      if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const onCycleCinema = () => {
    const i = races.findIndex(r => r.id === focusId);
    setFocusId(races[(i + 1) % races.length].id);
  };

  // Swipe between tabs
  const TABS = ['next', 'season', 'globe'];
  const tabRef = React.useRef(tab);
  tabRef.current = tab;
  const swipeRef = React.useRef(null);
  const onTouchStart = (e) => {
    swipeRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e) => {
    if (!swipeRef.current) return;
    const dx = e.changedTouches[0].clientX - swipeRef.current.x;
    const dy = e.changedTouches[0].clientY - swipeRef.current.y;
    swipeRef.current = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const i = TABS.indexOf(tabRef.current);
    const next = dx < 0 ? TABS[i + 1] : TABS[i - 1];
    if (next) {
      setTab(next);
      document.getElementById('phone-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Show a minimal loading/error screen until the schedule arrives.
  if (loading || error || !focusId) {
    const text = window.textOn(palette);
    const sub  = window.subTextOn(palette);
    return (
      <window.LangContext.Provider value={lang}>
      <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:12, background: window.raceGradient(200, palette) }}>
        {error
          ? <>
              <div style={{ fontFamily:'"Titillium Web", sans-serif', fontWeight:700, fontSize:18, color:text }}>Unable to load schedule</div>
              <button onClick={() => location.reload()} style={{ appearance:'none', border:'none', background:'transparent', cursor:'pointer', fontFamily:'JetBrains Mono, monospace', fontSize:11, letterSpacing:'0.14em', textTransform:'uppercase', color:sub }}>Retry</button>
            </>
          : <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:11, letterSpacing:'0.18em', textTransform:'uppercase', color:sub }}>Loading…</div>
        }
      </div>
      </window.LangContext.Provider>
    );
  }

  // Background: morphs per race
  const bg = window.raceGradient(focusRace.hue, palette);

  return (
    <window.LangContext.Provider value={lang}>
    <div style={{
      position:'absolute', inset: 0,
      background: bg, transition: 'background 900ms cubic-bezier(0.22,0.61,0.36,1)',
      overflow: 'hidden',
    }}>
      {/* ambient layered noise for cinematic warmth */}
      <div style={{
        position:'absolute', inset: 0, pointerEvents:'none', zIndex: 0,
        background: 'radial-gradient(circle at 70% 110%, rgba(255,255,255,0.18), transparent 60%)',
        mixBlendMode: 'overlay',
      }}/>

      {/* scrollable content */}
      <div id="phone-scroll"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onScroll={handleScroll}
        style={{
          position:'absolute', inset: 0,
          overflowY: 'auto', overflowX: 'hidden',
          WebkitOverflowScrolling: 'touch',
        }}>
        <TopBar tz={tz} onTzClick={() => setTzOpen(true)}
                palette={palette} dataStatus="live"
                onSettingsClick={() => setSettingsOpen(true)}
                isOffCurrent={focusId !== currentRaceId}
                onJumpToNow={onJumpToNow}
                onOpenStandings={() => { setStandingsMode('standings'); setStandingsOpen(true); }}
                onOpenMyPick={() => { setStandingsMode('picks'); setStandingsOpen(true); }}/>

        <div style={{ paddingBottom: 100 }}>
          {tab === 'next'   && <NextView race={focusRace} tz={tz}
                                          clock24={t.clock24} density={t.density}
                                          showSleep={t.showSleep} showTrackLocal={t.showTrackLocal}
                                          palette={palette}
                                          allRaces={races}
                                          onPickRace={onPickRace}
                                          onOpenCinema={() => setCinema(true)}
                                          onOpenResult={(type, data) => setResultSheet({ type, data })}/>}
          {tab === 'season' && <SeasonView races={races} tz={tz} palette={palette}
                                            currentId={focusId} onPickRace={onPickRace}/>}
          {tab === 'globe'  && <GlobeView races={races} currentId={focusId} tz={tz}
                                           palette={palette} clock24={t.clock24}
                                           onPickRace={(id) => setFocusId(id)}
                                           userPos={userPos} setUserPos={setUserPos}
                                           geoAsked={geoAsked} setGeoAsked={setGeoAsked}
                                           geoError={geoError} setGeoError={setGeoError}
                                           userCurrency={userCurrency} setUserCurrency={setUserCurrency}
                                           circuitData={circuitData} rates={rates}
                                           reduceMotion={t.reduceMotion}/>}
        </div>
      </div>

      {/* Scroll-to-top button — visible on Next and Season tabs after scrolling */}
      {showScrollTop && tab !== 'globe' && (
        <button
          onClick={() => document.getElementById('phone-scroll')?.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={window.t('scrollToTop', lang)}
          style={{
            position:'absolute', zIndex:31,
            bottom:'calc(env(safe-area-inset-bottom, 0px) + 76px)', right:20,
            appearance:'none', border:'none', cursor:'pointer',
            width:38, height:38, borderRadius:'50%', padding:0,
            display:'flex', alignItems:'center', justifyContent:'center',
            background: palette === 'Night' ? 'rgba(30,26,22,0.82)' : 'rgba(255,255,255,0.82)',
            backdropFilter:'blur(14px) saturate(1.5)', WebkitBackdropFilter:'blur(14px) saturate(1.5)',
            border: palette === 'Night' ? '0.5px solid rgba(255,255,255,0.18)' : '0.5px solid rgba(255,255,255,0.8)',
            boxShadow:'0 4px 16px rgba(0,0,0,0.18)',
            color: window.textOn(palette),
          }}
        >
          <svg width="12" height="10" viewBox="0 0 12 10" fill="none" aria-hidden="true">
            <path d="M1 7l5-5 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      )}

      {/* Floating tab bar — sibling of scroll so it stays pinned */}
      <TabBar tab={tab} onChange={(newTab) => {
        setTab(newTab);
        document.getElementById('phone-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
      }} palette={palette}/>

      {tzOpen && (
        <TZSheet value={tz} onChange={handleTzChange} onClose={() => setTzOpen(false)} palette={palette}/>
      )}

      {settingsOpen && (
        <SettingsSheet t={t} setTweak={setTweak} palette={palette}
                       onClose={() => setSettingsOpen(false)}
                       onEnterCinema={() => setCinema(true)}
                       lang={lang} onLangChange={handleLangChange}/>
      )}

      {cinema && (
        <CinemaOverlay race={focusRace} tz={tz} palette={palette}
                        autoCycle={t.autoCycleCinema}
                        races={races} onCycle={onCycleCinema}
                        circuitData={circuitData}
                        reduceMotion={t.reduceMotion}
                        onClose={() => setCinema(false)}/>
      )}

      {standingsOpen && (
        <StandingsSheet onClose={() => { setStandingsOpen(false); setStandingsMode('standings'); }}
                        palette={palette} lang={lang}
                        mode={standingsMode}/>
      )}

      {resultSheet && (
        <ResultSheet type={resultSheet.type} data={resultSheet.data}
                     palette={palette} onClose={() => setResultSheet(null)}/>
      )}
    </div>
    </window.LangContext.Provider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
