// Apex — Race Weekend Calendar 2026
// Root app: iPhone frame, top TZ bar, tab nav, view orchestration, Tweaks.

const TWEAK_DEFAULTS = JSON.parse(document.getElementById('tweaks-defaults').textContent.replace(/\/\*EDITMODE-(BEGIN|END)\*\//g, ''));

// Jolpica (Ergast-compatible) circuit ID → our internal race ID
const CIRCUIT_ID_MAP = {
  albert_park:   'aus',
  shanghai:      'chn',
  suzuka:        'jpn',
  bahrain:       'bhr',
  jeddah:        'sau',
  miami:         'mia',
  villeneuve:    'can',
  monaco:        'mon',
  catalunya:     'esp',
  red_bull_ring: 'aut',
  silverstone:   'gbr',
  spa:           'bel',
  hungaroring:   'hun',
  zandvoort:     'ned',
  monza:         'ita',
  madrid:        'spa',
  baku:          'azb',
  marina_bay:    'sgp',
  americas:      'usa',
  rodriguez:     'mex',
  interlagos:    'bra',
  las_vegas:     'vgs',
  losail:        'qat',
  yas_marina:    'abu',
};

function buildSessions(apiRace) {
  const isSprint = !!(apiRace.Sprint || apiRace.SprintQualifying);
  const sessions = [];
  const add = (k, name, field) => {
    if (field?.date && field?.time) sessions.push({ k, name, t: `${field.date}T${field.time}` });
  };
  add('fp1', 'Practice 1', apiRace.FirstPractice);
  if (isSprint) {
    add('sq',  'Sprint Qualifying', apiRace.SprintQualifying);
    add('spr', 'Sprint',            apiRace.Sprint);
  } else {
    add('fp2', 'Practice 2', apiRace.SecondPractice);
    add('fp3', 'Practice 3', apiRace.ThirdPractice);
  }
  add('qual', 'Qualifying', apiRace.Qualifying);
  if (apiRace.date) sessions.push({ k: 'race', name: 'Race', t: `${apiRace.date}T${apiRace.time || '00:00:00Z'}` });
  return { isSprint, sessions };
}

function useJolpicaSchedule() {
  const [races, setRaces] = React.useState(window.RACES);
  const [status, setStatus] = React.useState('loading'); // 'loading' | 'live' | 'static'

  React.useEffect(() => {
    fetch('https://api.jolpica.com/ergast/v1/f1/2026.json')
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(data => {
        const apiRaces = data?.MRData?.RaceTable?.Races ?? [];
        if (!apiRaces.length) { setStatus('static'); return; }
        const merged = window.RACES.map(staticRace => {
          const apiRace = apiRaces.find(r => CIRCUIT_ID_MAP[r.Circuit?.circuitId] === staticRace.id);
          if (!apiRace) return staticRace;
          const { isSprint, sessions } = buildSessions(apiRace);
          return { ...staticRace, sprint: isSprint, sessions };
        });
        setRaces(merged);
        setStatus('live');
      })
      .catch(() => setStatus('static'));
  }, []);

  return { races, status };
}

function TZSheet({ value, onChange, onClose, palette }) {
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
      <div onClick={(e) => e.stopPropagation()} style={{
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
            Your timezone
          </div>
          <button onClick={onClose} style={{
            appearance:'none', border:'none', background:'transparent',
            color: sub, fontFamily:'JetBrains Mono, monospace', fontSize: 11,
            letterSpacing:'0.14em', textTransform:'uppercase', cursor:'pointer',
          }}>Done</button>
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
function SettingsSheet({ t, setTweak, onClose, palette, onEnterCinema }) {
  const dark   = palette === 'Night';
  const text   = window.textOn(palette);
  const sub    = window.subTextOn(palette);
  const accent = palette === 'Night' ? '#f5c46b' : '#a07330';

  const pillBtn = {
    appearance:'none', border:'none', cursor:'pointer',
    display:'flex', alignItems:'center', justifyContent:'space-between',
    width:'100%', padding:'13px 0', textAlign:'left',
    background:'transparent', color: text,
    borderTop: dark ? '0.5px solid rgba(255,255,255,0.08)' : '0.5px solid rgba(28,26,23,0.08)',
  };

  const Toggle = ({ value, onChange }) => (
    <button onClick={() => onChange(!value)} style={{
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
    { code:'en', label:'English', native:'English' },
    { code:'fr', label:'French',  native:'Français' },
    { code:'ja', label:'Japanese',native:'日本語' },
    { code:'es', label:'Spanish', native:'Español' },
  ];

  return (
    <div onClick={onClose} style={{
      position:'absolute', inset:0, zIndex:100,
      background:'rgba(0,0,0,0.2)', backdropFilter:'blur(2px)',
      display:'flex', flexDirection:'column', justifyContent:'flex-end',
      animation:'tzFadeIn 280ms ease',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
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
            Settings
          </div>
          <button onClick={onClose} style={{
            appearance:'none', border:'none', background:'transparent', cursor:'pointer',
            fontFamily:'JetBrains Mono, monospace', fontSize:11, letterSpacing:'0.14em', textTransform:'uppercase', color:sub,
          }}>Done</button>
        </div>

        <div style={{ overflowY:'auto', padding:'0 20px 36px' }}>

          {/* ── Appearance ── */}
          <SectionLabel label="Appearance"/>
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
          <SectionLabel label="Language"/>
          <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(28,26,23,0.04)' }}>
            {LANGUAGES.map(({ code, label, native }, i) => {
              const active = code === 'en';
              return (
                <div key={code} style={{
                  display:'flex', justifyContent:'space-between', alignItems:'center',
                  padding:'13px 14px',
                  borderTop: i === 0 ? 'none' : (dark ? '0.5px solid rgba(255,255,255,0.07)' : '0.5px solid rgba(28,26,23,0.07)'),
                  opacity: active ? 1 : 0.42,
                }}>
                  <span style={{ fontFamily:'Geist, sans-serif', fontSize:15, color:text }}>
                    {native}
                    {!active && (
                      <span style={{ marginLeft:8, fontFamily:'JetBrains Mono, monospace', fontSize:8, letterSpacing:'0.14em', textTransform:'uppercase',
                        background: dark ? 'rgba(255,255,255,0.1)' : 'rgba(28,26,23,0.08)', color:sub, padding:'2px 5px', borderRadius:4, verticalAlign:'middle' }}>
                        Soon
                      </span>
                    )}
                  </span>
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
          <SectionLabel label="Time"/>
          <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(28,26,23,0.04)' }}>
            {[
              { label:'24-hour clock',       key:'clock24' },
              { label:'Show track local time',key:'showTrackLocal' },
            ].map(({ label, key }, i) => (
              <div key={key} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'13px 14px',
                borderTop: i === 0 ? 'none' : (dark ? '0.5px solid rgba(255,255,255,0.07)' : '0.5px solid rgba(28,26,23,0.07)') }}>
                <span style={{ fontFamily:'Geist, sans-serif', fontSize:15, color:text }}>{label}</span>
                <Toggle value={t[key]} onChange={v => setTweak(key, v)}/>
              </div>
            ))}
          </div>

          {/* ── Display ── */}
          <SectionLabel label="Display"/>
          <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(28,26,23,0.04)' }}>
            <div style={{ padding:'13px 14px' }}>
              <div style={{ fontFamily:'Geist, sans-serif', fontSize:15, color:text, marginBottom:10 }}>Layout density</div>
              <div style={{ display:'flex', gap:6, background: dark ? 'rgba(0,0,0,0.25)' : 'rgba(28,26,23,0.08)', borderRadius:10, padding:4 }}>
                {['Comfortable','Compact'].map(opt => {
                  const sel = t.density === opt;
                  return (
                    <button key={opt} onClick={() => setTweak('density', opt)} style={{
                      flex:1, appearance:'none', border:'none', cursor:'pointer', borderRadius:8, padding:'8px',
                      background: sel ? (dark ? 'rgba(244,236,224,0.92)' : 'rgba(28,26,23,0.9)') : 'transparent',
                      color: sel ? (dark ? '#1c1a17' : '#f4ece0') : sub,
                      fontFamily:'Geist, sans-serif', fontSize:13, fontWeight: sel ? 500 : 400,
                      transition:'background 180ms, color 180ms',
                    }}>{opt}</button>
                  );
                })}
              </div>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'13px 14px',
              borderTop: dark ? '0.5px solid rgba(255,255,255,0.07)' : '0.5px solid rgba(28,26,23,0.07)' }}>
              <span style={{ fontFamily:'Geist, sans-serif', fontSize:15, color:text }}>Sleep impact</span>
              <Toggle value={t.showSleep} onChange={v => setTweak('showSleep', v)}/>
            </div>
          </div>

          {/* ── Cinema ── */}
          <SectionLabel label="Cinema"/>
          <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(28,26,23,0.04)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'13px 14px' }}>
              <span style={{ fontFamily:'Geist, sans-serif', fontSize:15, color:text }}>Auto-cycle races</span>
              <Toggle value={t.autoCycleCinema} onChange={v => setTweak('autoCycleCinema', v)}/>
            </div>
            <button onClick={() => { onClose(); onEnterCinema(); }} style={{
              appearance:'none', border:'none', cursor:'pointer', width:'100%', textAlign:'left',
              padding:'13px 14px',
              borderTop: dark ? '0.5px solid rgba(255,255,255,0.07)' : '0.5px solid rgba(28,26,23,0.07)',
              background:'transparent', color: accent,
              fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:700, fontSize:15,
              display:'flex', justifyContent:'space-between', alignItems:'center',
            }}>
              Enter cinema
              <svg width="14" height="11" viewBox="0 0 14 11" fill="none">
                <polygon points="2,1 13,5.5 2,10" fill={accent}/>
              </svg>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

function TopBar({ tz, onTzClick, palette, dataStatus, onSettingsClick }) {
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
            <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.14em', color:sub }}>LIVE</span>
          </div>
        )}

        {/* Settings button */}
        <button onClick={onSettingsClick} style={{ ...glassBtn, padding:'9px 11px' }} title="Settings">
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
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
  const dark = palette === 'Night';
  const text = window.textOn(palette);
  const sub  = window.subTextOn(palette);
  const tabs = [
    { k: 'next',   label: 'Next' },
    { k: 'season', label: 'Season' },
    { k: 'globe',  label: 'Globe' },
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
            <button key={t.k} onClick={() => onChange(t.k)} style={{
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
  const [tz, setTz] = React.useState(() => {
    const detected = window.U.detectTZ();
    return window.U.tzList.includes(detected) ? detected : 'UTC';
  });
  const [tzOpen,       setTzOpen]       = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);

  const { races, status } = useJolpicaSchedule();

  // Find next race; allow user to switch focus.
  const [focusId, setFocusId] = React.useState(() => window.U.nextRace(window.RACES, new Date()).id);
  const [cinema, setCinema] = React.useState(false);
  const focusRace = races.find(r => r.id === focusId) || races[0];
  const palette = t.mode;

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

  // Background: morphs per race
  const bg = window.raceGradient(focusRace.hue, palette);

  return (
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
      <div id="phone-scroll" style={{
        position:'absolute', inset: 0,
        overflowY: 'auto', overflowX: 'hidden',
        WebkitOverflowScrolling: 'touch',
      }}>
        <TopBar tz={tz} onTzClick={() => setTzOpen(true)}
                palette={palette} dataStatus={status}
                onSettingsClick={() => setSettingsOpen(true)}/>

        <div style={{ paddingBottom: 100 }}>
          {tab === 'next'   && <NextView race={focusRace} tz={tz}
                                          clock24={t.clock24} density={t.density}
                                          showSleep={t.showSleep} showTrackLocal={t.showTrackLocal}
                                          palette={palette}
                                          allRaces={races}
                                          onPickRace={onPickRace}
                                          onOpenCinema={() => setCinema(true)}/>}
          {tab === 'season' && <SeasonView races={races} tz={tz} palette={palette}
                                            currentId={focusId} onPickRace={onPickRace}/>}
          {tab === 'globe'  && <GlobeView races={races} currentId={focusId} tz={tz}
                                           palette={palette} clock24={t.clock24}
                                           onPickRace={(id) => setFocusId(id)}/>}
        </div>
      </div>

      {/* Floating tab bar — sibling of scroll so it stays pinned */}
      <TabBar tab={tab} onChange={setTab} palette={palette}/>

      {tzOpen && (
        <TZSheet value={tz} onChange={setTz} onClose={() => setTzOpen(false)} palette={palette}/>
      )}

      {settingsOpen && (
        <SettingsSheet t={t} setTweak={setTweak} palette={palette}
                       onClose={() => setSettingsOpen(false)}
                       onEnterCinema={() => setCinema(true)}/>
      )}

      {cinema && (
        <CinemaOverlay race={focusRace} tz={tz} palette={palette}
                        autoCycle={t.autoCycleCinema}
                        races={races} onCycle={onCycleCinema}
                        onClose={() => setCinema(false)}/>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
