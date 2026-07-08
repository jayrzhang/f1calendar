// Shared visual components — track silhouette, sun globe, sleep bar, glass card.

// ── Watch-window band → high-contrast accent palette + face glyph ─────────
const BAND_STYLE = {
  Friendly:   { light: '#2f8a4a', dark: '#7ee29c' }, // vivid green
  Manageable: { light: '#c98412', dark: '#ffc657' }, // gold amber
  Demanding:  { light: '#c0421f', dark: '#ff8a5e' }, // strong orange
  Punishing:  { light: '#a8254f', dark: '#ff5b8a' }, // hot magenta
};
function bandColor(band, dark) {
  const s = BAND_STYLE[band] || BAND_STYLE.Demanding;
  return dark ? s.dark : s.light;
}

// ── Tiny face glyph keyed to a watch-window band ──────────────────────────
//  Friendly   = bright open face        (you're awake & happy)
//  Manageable = calm content face       (no problem)
//  Demanding  = tired squint            (you'll feel it)
//  Punishing  = sleeping face with Z    (you'd be unconscious)
function BandGlyph({ band, color = 'currentColor', size = 16 }) {
  const s = size, c = s / 2;
  const ring = { fill:'none', stroke: color, strokeWidth: 1.2 };
  const stroke = { stroke: color, strokeWidth: 1.1, fill:'none', strokeLinecap:'round' };
  const dot = (cx, cy) => <circle cx={cx} cy={cy} r="0.7" fill={color}/>;
  if (band === 'Friendly') {
    return (
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} aria-label="friendly">
        <circle cx={c} cy={c} r={c - 1} {...ring}/>
        {dot(c - 2, c - 1.2)}{dot(c + 2, c - 1.2)}
        <path d={`M ${c - 2.6} ${c + 1.4} Q ${c} ${c + 4.2}, ${c + 2.6} ${c + 1.4}`} {...stroke}/>
      </svg>
    );
  }
  if (band === 'Manageable') {
    return (
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} aria-label="manageable">
        <circle cx={c} cy={c} r={c - 1} {...ring}/>
        {dot(c - 2, c - 1.2)}{dot(c + 2, c - 1.2)}
        <path d={`M ${c - 2.4} ${c + 2.2} L ${c + 2.4} ${c + 2.2}`} {...stroke}/>
      </svg>
    );
  }
  if (band === 'Demanding') {
    return (
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} aria-label="demanding">
        <circle cx={c} cy={c} r={c - 1} {...ring}/>
        {/* squinting eyes */}
        <path d={`M ${c - 3.2} ${c - 1.3} L ${c - 1.2} ${c - 1.3}`} {...stroke}/>
        <path d={`M ${c + 1.2} ${c - 1.3} L ${c + 3.2} ${c - 1.3}`} {...stroke}/>
        {/* slightly downturned mouth */}
        <path d={`M ${c - 2.4} ${c + 2.6} Q ${c} ${c + 1.5}, ${c + 2.4} ${c + 2.6}`} {...stroke}/>
      </svg>
    );
  }
  // Punishing — sleeping face with a little Z
  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} aria-label="punishing">
      <circle cx={c} cy={c} r={c - 1} {...ring}/>
      {/* closed eyes (gentle arches) */}
      <path d={`M ${c - 3.2} ${c - 0.8} Q ${c - 2.2} ${c - 2}, ${c - 1.2} ${c - 0.8}`} {...stroke}/>
      <path d={`M ${c + 1.2} ${c - 0.8} Q ${c + 2.2} ${c - 2}, ${c + 3.2} ${c - 0.8}`} {...stroke}/>
      {/* small open mouth */}
      <circle cx={c} cy={c + 2.4} r="0.9" fill="none" stroke={color} strokeWidth="0.9"/>
      {/* Z over the head */}
      <path d={`M ${s - 4.6} 2 L ${s - 1.6} 2 L ${s - 4.6} 5 L ${s - 1.6} 5`}
            stroke={color} strokeWidth="0.9" fill="none" strokeLinejoin="miter" strokeLinecap="round"/>
    </svg>
  );
}

// ── Glass card on warm pastel ──────────────────────────────────────────────
function GlassCard({ children, style = {}, onClick }) {
  return (
    <div onClick={onClick} className="apex-glass" style={{
      borderRadius: 22,
      background: 'rgba(255,255,255,0.42)',
      backdropFilter: 'blur(20px) saturate(1.4)',
      WebkitBackdropFilter: 'blur(20px) saturate(1.4)',
      border: '0.5px solid rgba(255,255,255,0.7)',
      boxShadow: '0 1px 0 rgba(255,255,255,0.6) inset, 0 12px 30px -10px rgba(60,40,20,0.12)',
      padding: 16,
      ...style,
    }}>{children}</div>
  );
}

// ── Per-race ambient gradient ──────────────────────────────────────────────
function raceGradient(hue, mode = 'Daytime') {
  // soft pastel radial built from race hue
  if (mode === 'Night') {
    return `radial-gradient(circle at 28% 22%, oklch(0.30 0.08 ${hue}) 0%, oklch(0.18 0.04 ${(hue + 30) % 360}) 55%, #0d0c10 100%)`;
  }
  if (mode === 'Dusk') {
    return `radial-gradient(circle at 28% 22%, oklch(0.78 0.09 ${hue}) 0%, oklch(0.68 0.07 ${(hue + 40) % 360}) 50%, oklch(0.66 0.06 ${(hue + 80) % 360}) 100%)`;
  }
  return `radial-gradient(circle at 28% 22%, oklch(0.94 0.07 ${hue}) 0%, oklch(0.92 0.04 ${(hue + 40) % 360}) 55%, oklch(0.95 0.02 80) 100%)`;
}

function textOn(mode) {
  return mode === 'Night' ? '#f4ece0' : '#1c1a17';
}
function subTextOn(mode) {
  return mode === 'Night' ? 'rgba(244,236,224,0.7)' : 'rgba(28,26,23,0.7)';
}

// ── Dialog a11y: Escape-to-close, focus trap, focus restore ─────────────────
// Returns a ref to attach to the dialog's content element (the one with
// role="dialog"). Reads ref.current lazily so it survives sub-view swaps.
function useDialogA11y(onClose) {
  const ref = React.useRef(null);
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;

  React.useEffect(() => {
    const prevFocus = document.activeElement;
    const getFocusables = () => {
      const node = ref.current;
      if (!node) return [];
      return Array.from(node.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )).filter(el => !el.disabled && el.offsetParent !== null);
    };

    const first = getFocusables()[0];
    if (first) first.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); return; }
      if (e.key !== 'Tab') return;
      const items = getFocusables();
      if (!items.length) return;
      const lo = items[0], hi = items[items.length - 1];
      const active = document.activeElement;
      if (ref.current && !ref.current.contains(active)) { e.preventDefault(); lo.focus(); }
      else if (e.shiftKey && active === lo) { e.preventDefault(); hi.focus(); }
      else if (!e.shiftKey && active === hi) { e.preventDefault(); lo.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (prevFocus && prevFocus.focus) prevFocus.focus();
    };
  }, []);

  return ref;
}

// ── Track silhouette with stroke-draw animation on change ──────────────────
function TrackSilhouette({ raceId, color = 'currentColor', stroke = 2.2, height = 180 }) {
  const d = window.TRACKS[raceId] || window.TRACKS.aus;
  const pathRef = React.useRef(null);
  const prevRef = React.useRef(raceId);

  React.useEffect(() => {
    if (prevRef.current === raceId) return;
    prevRef.current = raceId;
    const el = pathRef.current;
    if (!el) return;
    const len = el.getTotalLength();
    el.style.transition = 'none';
    el.style.strokeDasharray = `${len} ${len}`;
    el.style.strokeDashoffset = String(len);
    // force reflow
    void el.getBoundingClientRect();
    el.style.transition = 'stroke-dashoffset 1400ms cubic-bezier(0.22, 0.61, 0.36, 1)';
    el.style.strokeDashoffset = '0';
  }, [raceId]);

  // initial draw
  React.useEffect(() => {
    const el = pathRef.current; if (!el) return;
    const len = el.getTotalLength();
    el.style.strokeDasharray = `${len} ${len}`;
    el.style.strokeDashoffset = String(len);
    void el.getBoundingClientRect();
    el.style.transition = 'stroke-dashoffset 1800ms cubic-bezier(0.22, 0.61, 0.36, 1)';
    el.style.strokeDashoffset = '0';
  }, []);

  return (
    <svg viewBox="0 0 200 100" width="100%" height={height} preserveAspectRatio="xMidYMid meet"
         style={{ display: 'block' }}>
      {/* soft halo */}
      <path d={d} fill="none" stroke={color} strokeOpacity="0.14" strokeWidth={stroke * 2.4}
            strokeLinecap="round" strokeLinejoin="round"/>
      {/* main line */}
      <path ref={pathRef} d={d} fill="none" stroke={color} strokeWidth={stroke}
            strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// ── Sun globe — orthographic-ish disk centered on the subsolar point ──────
// The visible disk is "the day side" — site marker visibility doubles as the
// day/night indicator (visible = circuit is in daylight). A soft fade toward
// the rim hints at the terminator.
function SunGlobe({ siteLat, siteLng, iso, size = 88, palette = 'Daytime' }) {
  const sub = window.U.subsolar(iso);
  const cosZ = window.U.solarCos(siteLat, siteLng, iso);
  const isNight = cosZ < 0;
  const dark = palette === 'Night';
  const gid = React.useId();

  const r = size / 2 - 4;

  // Orthographic projection: place observer above subsolar.
  // x = cos(lat) * sin(lng - sub.lng) ; y = -[cos(sub.lat)*sin(lat) - sin(sub.lat)*cos(lat)*cos(lng-sub.lng)]
  const project = (lat, lng) => {
    const la = lat * Math.PI / 180;
    let dl = (lng - sub.lng) * Math.PI / 180;
    while (dl > Math.PI) dl -= 2 * Math.PI;
    while (dl < -Math.PI) dl += 2 * Math.PI;
    const sla = sub.lat * Math.PI / 180;
    const x = Math.cos(la) * Math.sin(dl);
    const y = -(Math.cos(sla) * Math.sin(la) - Math.sin(sla) * Math.cos(la) * Math.cos(dl));
    const z = Math.sin(sla) * Math.sin(la) + Math.cos(sla) * Math.cos(la) * Math.cos(dl);
    return { x: x * r, y: y * r, visible: z > -0.01 };
  };

  const sitePt = project(siteLat, siteLng);

  // colours
  const earthBase = dark ? 'oklch(0.32 0.04 240)' : 'oklch(0.78 0.04 70)';
  const earthRim  = dark ? 'oklch(0.10 0.02 250)' : 'oklch(0.45 0.05 60)';
  const land      = dark ? 'rgba(255,255,255,0.05)' : 'rgba(28,26,23,0.06)';
  const ring      = dark ? 'rgba(255,255,255,0.16)' : 'rgba(28,26,23,0.14)';
  const sunFill   = '#f5c46b';
  const sunHalo   = 'rgba(245,196,107,0.45)';
  const sitePin   = dark ? '#f4ece0' : '#1c1a17';

  // sample some lat/lng dots for a "continent" texture (faked but consistent)
  const dots = React.useMemo(() => {
    const pts = [];
    for (let la = -75; la <= 75; la += 18) {
      for (let lo = -180; lo < 180; lo += 18) {
        // pseudo-noise: only keep a subset that *suggests* land masses
        const n = (Math.sin(la * 0.13) + Math.cos(lo * 0.07 + la * 0.05) + Math.sin(lo * 0.03)) * 0.5 + 0.3;
        if (n > 0.5) pts.push({ la, lo });
      }
    }
    return pts;
  }, []);

  return (
    <div style={{ position:'relative', width: size, height: size }}>
      <svg viewBox={`${-size/2} ${-size/2} ${size} ${size}`} width={size} height={size}>
        <defs>
          <radialGradient id={`g${gid}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={earthBase}/>
            <stop offset="80%" stopColor={earthBase}/>
            <stop offset="100%" stopColor={earthRim}/>
          </radialGradient>
          <clipPath id={`c${gid}`}>
            <circle cx="0" cy="0" r={r}/>
          </clipPath>
        </defs>

        {/* disk */}
        <circle cx="0" cy="0" r={r} fill={`url(#g${gid})`}/>

        {/* dotted continents — orthographically projected */}
        <g clipPath={`url(#c${gid})`} fill={land}>
          {dots.map((p, i) => {
            const pt = project(p.la, p.lo);
            if (!pt.visible) return null;
            return <circle key={i} cx={pt.x} cy={pt.y} r={r * 0.045}/>;
          })}
        </g>

        {/* meridians & equator (great circles) */}
        <g clipPath={`url(#c${gid})`} fill="none" stroke={ring} strokeWidth="0.5">
          {/* equator */}
          {(() => {
            const a = project(0, sub.lng - 90);
            const b = project(0, sub.lng + 90);
            return <line x1={a.x} y1={a.y} x2={b.x} y2={b.y}/>;
          })()}
          {/* visible side outline of meridian through subsolar point */}
          <line x1="0" y1={-r} x2="0" y2={r}/>
        </g>

        {/* terminator ring — fades the rim into night */}
        <circle cx="0" cy="0" r={r} fill="none"
                stroke={dark ? 'rgba(0,0,0,0.4)' : 'rgba(28,26,23,0.25)'}
                strokeWidth={Math.max(2, r * 0.18)} opacity="0.45"
                style={{ filter: 'blur(2px)' }}/>

        {/* disk outline */}
        <circle cx="0" cy="0" r={r} fill="none" stroke={ring} strokeWidth="1"/>

        {/* sun (subsolar center) */}
        <circle cx="0" cy="0" r={r * 0.16} fill={sunHalo} opacity="0.6"/>
        <circle cx="0" cy="0" r="2.4" fill={sunFill}
                style={{ filter: 'drop-shadow(0 0 4px rgba(245,196,107,0.8))' }}/>

        {/* site marker */}
        {sitePt.visible && (
          <g>
            <circle cx={sitePt.x} cy={sitePt.y} r="3.6" fill="none" stroke={sitePin} strokeWidth="1"/>
            <circle cx={sitePt.x} cy={sitePt.y} r="1.4" fill={sitePin}/>
          </g>
        )}
        {!sitePt.visible && (
          // night-side site: small open ring on the antipodal edge
          <g opacity="0.5">
            <circle cx={-sitePt.x} cy={-sitePt.y} r="3.2"
                    fill="none" stroke={sitePin} strokeWidth="0.8" strokeDasharray="1.5 1.5"/>
          </g>
        )}
      </svg>
    </div>
  );
}

// ── Watch window — single 24-hour timeline with session dots ──────────────
//  One day, all sessions plotted on a 24h horizontal axis. Your night
//  (22:00 → 06:00) is shaded so dots landing inside are "in your sleep".
//  Beneath: chronological list of sessions with day/night state.
function SleepBar({ race, tz, palette = 'Daytime', allRaces, onPickRace }) {
  const lang = React.useContext(window.LangContext);
  const w = window.U.weekendScore(race, tz);
  const dark = palette === 'Night';
  const text = dark ? '#f4ece0' : '#1c1a17';
  const sub  = dark ? 'rgba(244,236,224,0.55)' : 'rgba(28,26,23,0.5)';
  const SESSION_TINY = { fp1:'P1', fp2:'P2', fp3:'P3', sq:'SQ', spr:'SP', qual:'Q', race:'R' };

  const NIGHT_START = 22;
  const NIGHT_END   = 6;
  const isNightHour = (h) => (h >= NIGHT_START || h < NIGHT_END);

  // colours
  const trackDay   = dark ? 'rgba(244,236,224,0.16)' : 'rgba(28,26,23,0.08)';
  const trackNight = dark ? 'rgba(0,0,0,0.55)' : 'rgba(28,26,23,0.78)';
  const dotDay     = dark ? '#f4ece0' : '#1c1a17';
  const dotNight   = dark ? '#f5c46b' : '#a07330';
  const baseFace   = dark ? '#231f1a' : '#f6efe4';
  const accent     = dark ? '#f5c46b' : '#a07330';

  // Parse each session in user's TZ.
  const sessions = w.detail.map(s => {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour:'numeric', minute:'2-digit', hour12: false });
    const parts = f.formatToParts(new Date(s.t));
    const hr = parseInt(parts.find(p => p.type === 'hour').value) % 24;
    const mn = parseInt(parts.find(p => p.type === 'minute').value);
    const total = hr + mn / 60;
    return { ...s, hr, mn, total, pct: total / 24,
             timeStr: `${String(hr).padStart(2,'0')}:${String(mn).padStart(2,'0')}`,
             isNight: isNightHour(hr) };
  });

  const sortedSessions = [...sessions].sort((a,b) => a.total - b.total);
  const insideNight = sessions.filter(s => s.isNight).length;

  // Sleep-friendliest race (lowest weekend pct, that isn't the current race).
  let easiest = null;
  if (allRaces && allRaces.length > 1) {
    const ranked = allRaces.map(r => ({
      race: r,
      score: window.U.weekendScore(r, tz),
    })).sort((a,b) => a.score.pct - b.score.pct);
    easiest = ranked.find(r => r.race.id !== race.id) || null;
  }

  const BAR_TOP = 26;
  const BAR_H   = 12;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap: 14 }}>
      {/* header */}
      <div style={{
        display:'flex', justifyContent:'space-between', alignItems:'center',
        fontFamily:'JetBrains Mono, monospace', fontSize: 10, letterSpacing:'0.18em',
        textTransform:'uppercase', color: sub,
      }}>
        <span>{window.t('watchWindow', lang)}</span>
        <span style={{
          display:'inline-flex', alignItems:'center', gap: 7,
          color: bandColor(w.band, dark),
          fontWeight: 600,
        }}>
          <BandGlyph band={w.band} color={bandColor(w.band, dark)}/>
          {window.t('band' + w.band, lang)}
        </span>
      </div>

      {/* 24h timeline */}
      <div style={{ position:'relative', height: BAR_TOP + BAR_H + 18, width:'100%' }}>
        {/* day bar */}
        <div style={{
          position:'absolute', left:0, right:0, top: BAR_TOP, height: BAR_H,
          background: trackDay, borderRadius: BAR_H/2,
        }}/>
        {/* night left (0–6) */}
        <div style={{
          position:'absolute', left: 0, top: BAR_TOP,
          width: `${(NIGHT_END/24)*100}%`, height: BAR_H,
          background: trackNight,
          borderRadius: `${BAR_H/2}px 0 0 ${BAR_H/2}px`,
        }}/>
        {/* night right (22–24) */}
        <div style={{
          position:'absolute', left: `${(NIGHT_START/24)*100}%`, right: 0, top: BAR_TOP,
          height: BAR_H, background: trackNight,
          borderRadius: `0 ${BAR_H/2}px ${BAR_H/2}px 0`,
        }}/>
        {/* hour ticks */}
        {[6, 12, 18].map(h => (
          <div key={h} style={{
            position:'absolute', left: `${(h/24)*100}%`, top: BAR_TOP - 5,
            width: 1, height: BAR_H + 10,
            background: dark ? 'rgba(244,236,224,0.2)' : 'rgba(255,255,255,0.45)',
          }}/>
        ))}
        {/* now marker */}
        {(() => {
          const now = new Date();
          const nf = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour:'numeric', minute:'2-digit', hour12: false });
          const ps = nf.formatToParts(now);
          const nh = parseInt(ps.find(p => p.type === 'hour').value) % 24;
          const nm = parseInt(ps.find(p => p.type === 'minute').value);
          const pct = (nh + nm/60) / 24;
          return (
            <div style={{
              position:'absolute', left: `${pct*100}%`, top: BAR_TOP - 8,
              transform:'translateX(-50%)',
              fontFamily:'JetBrains Mono, monospace', fontSize: 7,
              letterSpacing:'0.14em', textTransform:'uppercase',
              color: accent, whiteSpace:'nowrap',
            }}>
              <div style={{ textAlign:'center' }}>{window.t('now', lang)}</div>
              <div style={{ width: 1.5, height: BAR_H + 8, background: accent, margin:'0 auto', marginTop: 1 }}/>
            </div>
          );
        })()}
        {/* session dots */}
        {sortedSessions.map((s, i) => (
          <div key={s.k} style={{
            position:'absolute', left: `${s.pct*100}%`, top: BAR_TOP + BAR_H/2,
            transform:'translate(-50%, -50%)',
            width: 14, height: 14, borderRadius:'50%',
            background: s.isNight ? dotNight : dotDay,
            boxShadow: `0 0 0 2.5px ${baseFace}`,
            zIndex: 2,
          }} title={`${s.name} · ${s.timeStr}`}/>
        ))}
        {/* axis labels */}
        <div style={{
          position:'absolute', left: 0, top: BAR_TOP + BAR_H + 6,
          fontFamily:'JetBrains Mono, monospace', fontSize: 8, color: sub, letterSpacing:'0.08em',
        }}>00</div>
        <div style={{
          position:'absolute', left: '25%', top: BAR_TOP + BAR_H + 6,
          transform:'translateX(-50%)',
          fontFamily:'JetBrains Mono, monospace', fontSize: 8, color: sub, letterSpacing:'0.08em',
        }}>06</div>
        <div style={{
          position:'absolute', left: '50%', top: BAR_TOP + BAR_H + 6,
          transform:'translateX(-50%)',
          fontFamily:'JetBrains Mono, monospace', fontSize: 8, color: sub, letterSpacing:'0.08em',
        }}>12</div>
        <div style={{
          position:'absolute', left: '75%', top: BAR_TOP + BAR_H + 6,
          transform:'translateX(-50%)',
          fontFamily:'JetBrains Mono, monospace', fontSize: 8, color: sub, letterSpacing:'0.08em',
        }}>18</div>
        <div style={{
          position:'absolute', right: 0, top: BAR_TOP + BAR_H + 6,
          fontFamily:'JetBrains Mono, monospace', fontSize: 8, color: sub, letterSpacing:'0.08em',
        }}>24</div>
      </div>

      {/* sorted session row — time + session abbrev */}
      <div style={{ display:'flex', justifyContent:'space-between', gap: 4 }}>
        {sortedSessions.map(s => (
          <div key={s.k} style={{
            flex: 1, display:'flex', flexDirection:'column', alignItems:'center', gap: 2,
            opacity: s.isNight ? 1 : 0.7,
          }}>
            <span style={{
              fontFamily:'JetBrains Mono, monospace', fontSize: 11, fontWeight: 500,
              color: text, letterSpacing:'0.02em',
            }}>{s.timeStr}</span>
            <span style={{
              fontFamily:'JetBrains Mono, monospace', fontSize: 9, letterSpacing:'0.12em',
              color: s.isNight ? accent : sub,
            }}>{SESSION_TINY[s.k]}</span>
          </div>
        ))}
      </div>

      {/* footer */}
      <div style={{
        display:'flex', justifyContent:'space-between', alignItems:'center',
        paddingTop: 10,
        borderTop: dark ? '0.5px solid rgba(255,255,255,0.08)' : '0.5px solid rgba(28,26,23,0.08)',
        fontFamily:'JetBrains Mono, monospace', fontSize: 10, letterSpacing:'0.08em',
        color: sub,
      }}>
        <span>{window.t('yourNightRange', lang)(NIGHT_START, NIGHT_END)}</span>
        <span style={{ color: text }}>{window.t('sessionsInside', lang)(insideNight, sessions.length)}</span>
      </div>

    </div>
  );
}

// ── Countdown digits (large, monospace) ───────────────────────────────────
function Countdown({ targetISO, tickRef, palette = 'Daytime' }) {
  const lang = React.useContext(window.LangContext);
  const [c, setC] = React.useState(() => window.U.countdown(targetISO, new Date()));
  React.useEffect(() => {
    const id = setInterval(() => setC(window.U.countdown(targetISO, new Date())), 1000);
    return () => clearInterval(id);
  }, [targetISO]);
  if (!c) return null;
  const big = { fontFamily: 'Instrument Serif, serif', fontSize: 52, lineHeight: 1, letterSpacing: '-0.02em' };
  const smallNum = { fontFamily: 'JetBrains Mono, monospace', fontSize: 22, lineHeight: 1 };
  const sub = { fontFamily: 'JetBrains Mono, monospace', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', opacity: 0.55, marginTop: 6 };
  const dark = palette === 'Night';
  const col = dark ? '#f4ece0' : '#1c1a17';
  const pad = (n) => String(n).padStart(2, '0');
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18, color: col }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
        <span style={big}>{c.d}</span>
        <span style={sub}>{window.t(c.d === 1 ? 'day' : 'days', lang)}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, paddingBottom: 4 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={smallNum}>{pad(c.h)}</div>
          <div style={sub}>{window.t('hr', lang)}</div>
        </div>
        <div style={{ ...smallNum, opacity: 0.4, paddingBottom: 14 }}>:</div>
        <div style={{ textAlign: 'center' }}>
          <div style={smallNum}>{pad(c.m)}</div>
          <div style={sub}>{window.t('min', lang)}</div>
        </div>
        <div style={{ ...smallNum, opacity: 0.4, paddingBottom: 14 }}>:</div>
        <div style={{ textAlign: 'center' }}>
          <div style={smallNum}>{pad(c.s)}</div>
          <div style={sub}>{window.t('sec', lang)}</div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { GlassCard, TrackSilhouette, SunGlobe, SleepBar, Countdown, raceGradient, textOn, subTextOn, useDialogA11y });
