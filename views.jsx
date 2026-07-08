// Screens: NextView (featured race), SeasonView (pixel calendar), GlobeView, CinemaOverlay.

// ── Currency conversion for costs card ───────────────────────────────────────
const _EUR = new Set(['AT','BE','CY','EE','FI','FR','DE','GR','IE','IT','LV','LT','LU','MT','MC','NL','PT','SK','SI','ES']);
const COUNTRY_CURRENCY = (() => {
  const m = {
    US:'USD', GB:'GBP', JP:'JPY', CN:'CNY', AU:'AUD', CA:'CAD', BR:'BRL',
    MX:'MXN', SG:'SGD', AE:'AED', SA:'SAR', QA:'QAR', BH:'BHD', AZ:'AZN',
    HU:'HUF', CH:'CHF', KR:'KRW', IN:'INR', TH:'THB', MY:'MYR', HK:'HKD',
    NZ:'NZD', ZA:'ZAR', NO:'NOK', SE:'SEK', DK:'DKK', PL:'PLN', TR:'TRY',
  };
  _EUR.forEach(cc => { m[cc] = 'EUR'; });
  return m;
})();
function getCostLabel(costs) {
  if (costs.ticketMin < 200) return 'budget';
  if (costs.ticketMin < 350) return 'midRange';
  return 'premium';
}

function fmtCurrency(usdAmount, currency, rates) {
  const rate = (rates && rates[currency]) || 1;
  try {
    return new Intl.NumberFormat(navigator.language, { style:'currency', currency, maximumFractionDigits:0 }).format(Math.round(usdAmount * rate));
  } catch {
    return `${currency} ${Math.round(usdAmount * rate)}`;
  }
}

// ── Calendar export — generates .ics and triggers browser download ─────────
function exportCalendar(race) {
  const DUR = { fp1: 60, fp2: 60, fp3: 60, sq: 45, spr: 30, qual: 60, race: 90 };
  const NAMES = { fp1: 'Practice 1', fp2: 'Practice 2', fp3: 'Practice 3',
                  sq: 'Sprint Qualifying', spr: 'Sprint', qual: 'Qualifying', race: 'Race' };
  const toICS = (iso) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '').replace(/Z$/, 'Z');
  const addMin = (iso, m) => new Date(new Date(iso).getTime() + m * 60000).toISOString();
  const events = race.sessions.map(s => [
    'BEGIN:VEVENT',
    `UID:${race.id}-${s.k}-2026@apex.f1`,
    `DTSTART:${toICS(s.t)}`,
    `DTEND:${toICS(addMin(s.t, DUR[s.k] || 60))}`,
    `SUMMARY:F1 2026 ${race.country} GP — ${NAMES[s.k] || s.k}`,
    `DESCRIPTION:Round ${race.round} · ${race.circuit} · ${race.city}`,
    'END:VEVENT',
  ].join('\r\n'));
  const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Apex F1//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH',...events,'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  Object.assign(document.createElement('a'), { href: url, download: `f1-${race.id}-2026.ics` }).click();
  URL.revokeObjectURL(url);
}

// ── Race/qualifying/sprint result hooks ───────────────────────────────────
function useRaceResult(round, isPast) {
  const [results, setResults] = React.useState(null);
  React.useEffect(() => {
    if (!isPast) { setResults(null); return; }
    fetch(`${window.API_BASE}/seasons/${window.SEASON_YEAR}/races/${round}/results`)
      .then(r => r.json())
      .then(data => setResults(data?.results ?? []))
      .catch(() => setResults([]));
  }, [round, isPast]);
  return results;
}

function useQualifyingResult(round, isQualDone) {
  const [qualifying, setQualifying] = React.useState(null);
  React.useEffect(() => {
    if (!isQualDone) { setQualifying(null); return; }
    fetch(`${window.API_BASE}/seasons/${window.SEASON_YEAR}/races/${round}/qualifying`)
      .then(r => r.json())
      .then(data => setQualifying(data?.qualifying ?? []))
      .catch(() => setQualifying([]));
  }, [round, isQualDone]);
  return qualifying;
}

function useSprintResult(round, isSprintDone) {
  const [sprint, setSprint] = React.useState(null);
  React.useEffect(() => {
    if (!isSprintDone) { setSprint(null); return; }
    fetch(`${window.API_BASE}/seasons/${window.SEASON_YEAR}/races/${round}/sprint`)
      .then(r => r.json())
      .then(data => setSprint(data?.sprint ?? []))
      .catch(() => setSprint([]));
  }, [round, isSprintDone]);
  return sprint;
}

function useSprintQualifyingResult(round, isSqDone) {
  const [sprintQual, setSprintQual] = React.useState(null);
  React.useEffect(() => {
    if (!isSqDone) { setSprintQual(null); return; }
    fetch(`${window.API_BASE}/seasons/${window.SEASON_YEAR}/races/${round}/sprint-qualifying`)
      .then(r => r.json())
      .then(data => setSprintQual(data?.sprintQualifying ?? []))
      .catch(() => setSprintQual([]));
  }, [round, isSqDone]);
  return sprintQual;
}

// ── Team colours + nationality flag helpers ───────────────────────────────
const TEAM_COLORS = {
  mercedes:     '#00D2BE',
  red_bull:     '#3671C6',
  ferrari:      '#E8002D',
  mclaren:      '#FF8000',
  alpine:       '#FF87BC',
  aston_martin: '#229971',
  williams:     '#005AFF',
  rb:           '#6692FF',
  haas:         '#B6BABD',
  sauber:       '#52E252',
  audi:         '#BB0000',
  cadillac:     '#C5003E',
};

// Full sponsor-inclusive entrant names, for display in standings/detail views.
const CONSTRUCTOR_FULL_NAME = {
  mercedes:     'Mercedes-AMG PETRONAS F1 Team',
  red_bull:     'Oracle Red Bull Racing',
  ferrari:      'Scuderia Ferrari HP',
  mclaren:      'McLaren Mastercard F1 Team',
  alpine:       'BWT Alpine F1 Team',
  aston_martin: 'Aston Martin Aramco F1 Team',
  williams:     'Atlassian Williams F1 Team',
  rb:           'Visa Cash App Racing Bulls F1 Team',
  haas:         'TGR Haas F1 Team',
  audi:         'Audi Revolut F1 Team',
  cadillac:     'Cadillac F1 Team',
};

const NATIONALITY_ISO = {
  'British': 'gb', 'Dutch': 'nl', 'Spanish': 'es', 'Australian': 'au',
  'Finnish': 'fi', 'Mexican': 'mx', 'Monégasque': 'mc', 'Monegasque': 'mc',
  'French': 'fr', 'Brazilian': 'br', 'Japanese': 'jp', 'Canadian': 'ca',
  'American': 'us', 'Thai': 'th', 'Danish': 'dk', 'German': 'de',
  'Italian': 'it', 'New Zealander': 'nz', 'Chinese': 'cn', 'Argentine': 'ar',
  'Swedish': 'se', 'Austrian': 'at', 'Belgian': 'be', 'Swiss': 'ch',
  'Russian': 'ru', 'Polish': 'pl', 'Portuguese': 'pt', 'Hungarian': 'hu',
  'South African': 'za', 'Emirati': 'ae', 'Israeli': 'il',
};

function CheckeredFlag({ size = 10 }) {
  const blacks = [[0,0],[2,0],[1,1],[3,1],[0,2],[2,2],[1,3],[3,3]];
  return (
    <svg width={size} height={size} viewBox="0 0 4 4" aria-hidden="true" style={{ borderRadius:1, flexShrink:0 }}>
      <rect width="4" height="4" fill="white"/>
      {blacks.map(([x,y]) => <rect key={`${x}${y}`} x={x} y={y} width="1" height="1" fill="black"/>)}
    </svg>
  );
}

function CrownIcon({ size = 10, color }) {
  return (
    <svg width={size} height={Math.round(size * 0.75)} viewBox="0 0 16 12" fill={color || 'currentColor'} aria-hidden="true">
      <path d="M0 11L0 6.5L4 9L8 1L12 9L16 6.5L16 11Z"/>
    </svg>
  );
}

function HeartIcon({ filled = false, size = 14 }) {
  return (
    <svg width={size} height={Math.round(size * 13 / 14)} viewBox="0 0 14 13" fill="none" aria-hidden="true">
      <path d="M7 12C7 12 1 7.8 1 4.5C1 2.6 2.6 1 4.5 1C5.6 1 6.7 1.6 7 2.5C7.3 1.6 8.4 1 9.5 1C11.4 1 13 2.6 13 4.5C13 7.8 7 12 7 12Z"
            fill={filled ? 'currentColor' : 'none'}
            stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
    </svg>
  );
}

const SESSION_ABBR = { fp1:'FP1', fp2:'FP2', fp3:'FP3', sq:'S.QUALI', spr:'SPRINT', qual:'QUALI', race:'RACE' };

// F1-broadcast style: prefer short, recognisable names for the big title.
const DISPLAY_NAME = {
  'United States':         'USA',
  'United Kingdom':        'GREAT BRITAIN',
  'United Arab Emirates':  'ABU DHABI',
};

const ZH_COUNTRY = {
  'Australia':             '澳大利亚',
  'China':                 '中国',
  'Japan':                 '日本',
  'Bahrain':               '巴林',
  'Saudi Arabia':          '沙特',
  'United States':         '美国',
  'Canada':                '加拿大',
  'Monaco':                '摩纳哥',
  'Spain':                 '西班牙',
  'Austria':               '奥地利',
  'United Kingdom':        '英国',
  'Belgium':               '比利时',
  'Hungary':               '匈牙利',
  'Netherlands':           '荷兰',
  'Italy':                 '意大利',
  'Azerbaijan':            '阿塞拜疆',
  'Singapore':             '新加坡',
  'Mexico':                '墨西哥',
  'Brazil':                '巴西',
  'Qatar':                 '卡塔尔',
  'United Arab Emirates':  '阿联酋',
};

const JA_COUNTRY = {
  'Australia':             'オーストラリア',
  'China':                 '中国',
  'Japan':                 '日本',
  'Bahrain':               'バーレーン',
  'Saudi Arabia':          'サウジアラビア',
  'United States':         'アメリカ',
  'Canada':                'カナダ',
  'Monaco':                'モナコ',
  'Spain':                 'スペイン',
  'Austria':               'オーストリア',
  'United Kingdom':        'イギリス',
  'Belgium':               'ベルギー',
  'Hungary':               'ハンガリー',
  'Netherlands':           'オランダ',
  'Italy':                 'イタリア',
  'Azerbaijan':            'アゼルバイジャン',
  'Singapore':             'シンガポール',
  'Mexico':                'メキシコ',
  'Brazil':                'ブラジル',
  'Qatar':                 'カタール',
  'United Arab Emirates':  'UAE',
};

function displayCountry(country, lang) {
  if (lang === 'zh') return ZH_COUNTRY[country] || country;
  if (lang === 'ja') return JA_COUNTRY[country] || country;
  return DISPLAY_NAME[country] || country;
}

// Compact flag chip — uses real flag SVGs from flagcdn.com keyed by ISO 3166-1 alpha-2.
// We map our internal race ids to country codes; multi-race countries (USA: Miami,
// Austin, Vegas) all resolve to "us" and Spain twice (Barcelona + Madrid) to "es".
const RACE_ISO = {
  aus:'au', chn:'cn', jpn:'jp', bhr:'bh', sau:'sa', mia:'us', can:'ca',
  mon:'mc', esp:'es', aut:'at', gbr:'gb', bel:'be', hun:'hu', ned:'nl',
  ita:'it', spa:'es', azb:'az', sgp:'sg', usa:'us', mex:'mx', bra:'br',
  vgs:'us', qat:'qa', abu:'ae',
};
function FlagChip({ race, height = 24, style = {} }) {
  const code = RACE_ISO[race.id];
  if (!code) return null;
  const width = Math.round(height * 1.5);
  return (
    <img
      src={`https://flagcdn.com/${code}.svg`}
      alt={race.country + ' flag'}
      width={width}
      height={height}
      style={{
        display: 'block',
        width, height,
        objectFit: 'cover',
        borderRadius: 2,
        boxShadow: '0 0 0 0.5px rgba(0,0,0,0.28), 0 2px 6px rgba(0,0,0,0.18)',
        flexShrink: 0,
        ...style,
      }}
    />
  );
}

// ── A row in the sessions list ────────────────────────────────────────────
function SessionRow({ s, tz, clock24, showTrackLocal, palette, isNext, isPast, onResultClick }) {
  const lang = React.useContext(window.LangContext);
  const dark = palette === 'Night';
  const sub  = dark ? 'rgba(244,236,224,0.55)' : 'rgba(28,26,23,0.5)';
  const fmt = { weekday:'short', hour:'2-digit', minute:'2-digit', hour12: !clock24 };
  const local = window.U.fmt(s.t, tz, fmt);
  const track = window.U.fmt(s.t, s._trackTz, fmt);
  const sleepH = window.U.hourIn(s.t, tz);
  const inNight = (sleepH >= 22 || sleepH < 6);
  const SLEEP_KEYS = ['sleepDaylight','sleepEvening','sleepPreDawn','sleepAfterMidnight','sleepMidnight'];
  const rating = window.U.sleepRating(sleepH);
  const canTap = isPast && !!onResultClick;

  const rowContent = (
    <div style={{
      display:'grid', gridTemplateColumns:'70px 1fr auto', alignItems:'center',
      padding: '12px 0',
      borderTop: dark ? '0.5px solid rgba(255,255,255,0.08)' : '0.5px solid rgba(28,26,23,0.08)',
    }}>
      <div style={{ display:'flex', alignItems:'center', gap:4 }}>
        <div style={{
          fontFamily:'JetBrains Mono, monospace', fontSize:11, letterSpacing:'0.12em',
          textTransform:'uppercase',
          color: (isNext || canTap) ? (dark ? '#f5c46b' : '#a07330') : sub,
        }}>{window.t('sess_'+s.k, lang)}</div>
        {canTap && (
          <span title={window.t('tapForResults', lang)} style={{ position:'relative', top:-1, marginLeft:-2, lineHeight:0 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9 3a2 2 0 0 1 2 2v5.5l1.5-1a2 2 0 0 1 2.8.5l.2.3a2 2 0 0 1 2.7.6l.1.2a2 2 0 0 1 2.7.9V17a6 6 0 0 1-6 6h-1a7 7 0 0 1-5.74-3L5 15.5a2 2 0 0 1 2.83-2.83L9 13.5V5a2 2 0 0 1 2-2z" stroke={dark ? '#f5c46b' : '#a07330'} strokeWidth="1.8" strokeLinejoin="round"/>
            </svg>
          </span>
        )}
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:2 }}>
        <div style={{
          fontFamily:'Geist, sans-serif', fontSize:15, fontWeight:500,
          color: dark ? '#f4ece0' : '#1c1a17',
        }}>{local}</div>
        {showTrackLocal && (
          <div style={{
            fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.08em',
            color: dark ? 'rgba(244,236,224,0.5)' : 'rgba(28,26,23,0.45)',
          }}>{track} <span style={{ opacity:0.6 }}>· track</span></div>
        )}
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.08em', color:sub }}>
          {window.t(SLEEP_KEYS[rating.score], lang)}
        </span>
        {inNight ? (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M9.5 7.5a4 4 0 1 1-5-5 3.2 3.2 0 0 0 5 5z" fill={dark ? '#f5c46b' : '#a07330'}/>
          </svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <circle cx="6" cy="6" r="2.4" fill={dark ? '#f5c46b' : '#a07330'}/>
            <g stroke={dark ? '#f5c46b' : '#a07330'} strokeWidth="1" strokeLinecap="round" opacity="0.7">
              <line x1="6" y1="0.7" x2="6" y2="2"/>
              <line x1="6" y1="10" x2="6" y2="11.3"/>
              <line x1="0.7" y1="6" x2="2" y2="6"/>
              <line x1="10" y1="6" x2="11.3" y2="6"/>
            </g>
          </svg>
        )}
      </div>
    </div>
  );

  if (canTap) {
    return (
      <button onClick={onResultClick} style={{
        appearance:'none', border:'none', background:'transparent',
        width:'100%', textAlign:'left', cursor:'pointer', padding:0, display:'block',
      }}>
        {rowContent}
      </button>
    );
  }
  return rowContent;
}

// ── NEXT VIEW ─────────────────────────────────────────────────────────────
function NextView({ race, tz, clock24, density, showSleep, showTrackLocal, palette, onOpenCinema, onPickRace, allRaces, onOpenResult }) {
  const lang = React.useContext(window.LangContext);
  const dark = palette === 'Night';
  const text = window.textOn(palette);
  const sub  = window.subTextOn(palette);
  const now  = new Date();
  const nextS = window.U.nextSession(race, now);
  const racePast = new Date(race.sessions.at(-1).t) < now;
  const results = useRaceResult(race.round, racePast);

  const qualSession   = race.sessions.find(s => s.k === 'qual');
  const sprintSession = race.sessions.find(s => s.k === 'spr');
  const sqSession     = race.sessions.find(s => s.k === 'sq');
  const qualPast   = qualSession   ? new Date(qualSession.t)   < now : false;
  const sprintPast = sprintSession ? new Date(sprintSession.t) < now : false;
  const sqPast     = sqSession     ? new Date(sqSession.t)     < now : false;
  const qualifying           = useQualifyingResult(race.round, qualPast);
  const sprintResults        = useSprintResult(race.round, sprintPast);
  const sprintQualifyingGrid = useSprintQualifyingResult(race.round, sqPast);

  // Map session keys → result data for tappable rows + "See all" button
  const sessionResultMap = {
    race: racePast && results        && results.length        > 0 ? { type: 'race',             data: results        } : null,
    qual: qualPast && qualifying     && qualifying.length     > 0 ? { type: 'qualifying',        data: qualifying     } : null,
    spr:  sprintPast && sprintResults && sprintResults.length > 0 ? { type: 'sprint',            data: sprintResults  } : null,
    sq:   sqPast && sprintQualifyingGrid && sprintQualifyingGrid.length > 0 ? { type: 'sprintQualifying', data: sprintQualifyingGrid } : null,
  };

  // attach trackTz to sessions for SessionRow
  const sessions = race.sessions.map(s => ({ ...s, _trackTz: race.tz }));
  const ny = (s) => new Date(s.t) > now;
  const nextIdx = race.sessions.findIndex(ny);

  const pad = density === 'Compact' ? 14 : 20;
  const gap = density === 'Compact' ? 14 : 18;

  return (
    <div style={{
      padding: `${pad}px ${pad}px 28px`, display:'flex', flexDirection:'column', gap,
      color: text, minHeight: '100%',
    }}>
      {/* Meta row */}
      <div style={{
        display:'flex', justifyContent:'space-between', alignItems:'center',
        fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.18em',
        textTransform:'uppercase', color: sub,
      }}>
        <span>{window.t('roundOf', lang)} {String(race.round).padStart(2,'0')} · {window.t('outOf', lang)}</span>
        <span>{race.sprint ? window.t('sprintWeekend', lang) : window.t('raceWeekend', lang)}</span>
      </div>

      {/* Title block */}
      {(() => {
        const display = displayCountry(race.country, lang);
        const titleSize = display.length > 11 ? 42
                       : display.length > 7  ? 52
                                              : 60;
        const accent = palette === 'Night' ? '#f5c46b' : '#a07330';
        return (
          <div style={{ marginTop: 4 }}>
            <FlagChip race={race} height={24} style={{ marginBottom: 12 }}/>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <div style={{
                fontFamily: '"Titillium Web", sans-serif',
                fontStyle: 'italic',
                fontWeight: 900,
                fontSize: titleSize,
                lineHeight: 0.88,
                letterSpacing: '-0.005em',
                textTransform: 'uppercase',
                color: text,
              }}>{display}</div>
              {racePast && <CheckeredFlag size={18}/>}
            </div>
            <div style={{
              fontFamily: '"Titillium Web", sans-serif',
              fontWeight: 700,
              fontSize: 11,
              letterSpacing: '0.32em',
              textTransform: 'uppercase',
              color: accent,
              marginTop: 8,
            }}>{window.t('grandPrix', lang)}</div>
            <div style={{
              marginTop: 6,
              fontFamily:'Geist, sans-serif', fontSize: 13, fontWeight: 400,
              color: sub, letterSpacing: 0,
            }}>{race.circuit} · {race.city}</div>
          </div>
        );
      })()}

      {/* Track silhouette */}
      <GlassCard style={{ padding: 14, position:'relative' }}>
        {/* cinema pill — only this region is clickable */}
        <button onClick={onOpenCinema} style={{
          position:'absolute', top: 12, right: 12,
          appearance:'none', border:'none', cursor:'pointer',
          display:'flex', alignItems:'center', gap: 5,
          padding:'5px 9px', borderRadius: 99,
          background: dark ? 'rgba(0,0,0,0.38)' : 'rgba(255,255,255,0.55)',
          backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)',
          boxShadow: dark ? '0 0 0 0.5px rgba(255,255,255,0.12)' : '0 0 0 0.5px rgba(255,255,255,0.7)',
          zIndex: 2,
        }}>
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <polygon points="1,1 9,5 1,9" fill={sub}/>
          </svg>
          <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.14em', textTransform:'uppercase', color: sub }}>
            {window.t('cinemaLabel', lang)}
          </span>
        </button>
        <div style={{ marginTop: 32 }}>
          <TrackSilhouette raceId={race.id} color={text} stroke={2.6} height={170}/>
        </div>
        <div style={{
          display:'flex', justifyContent:'space-between', alignItems:'baseline',
          marginTop: 6, paddingTop: 10,
          borderTop: dark ? '0.5px solid rgba(255,255,255,0.08)' : '0.5px solid rgba(28,26,23,0.08)',
        }}>
          <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.14em', textTransform:'uppercase', color: sub }}>
            {race.circuit}
          </div>
          <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.08em', color: sub }}>
            {window.U.fmt(race.sessions.at(-1).t, race.tz, { hour:'2-digit', minute:'2-digit', hour12:false })} track
          </div>
        </div>
      </GlassCard>

      {/* Countdown */}
      {!racePast && nextS && (
        <div>
          <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.18em', textTransform:'uppercase', color: sub, marginBottom: 10 }}>
            {window.t('sess_'+nextS.k, lang)} {window.t('sessIn', lang)}
          </div>
          <Countdown targetISO={nextS.t} palette={palette}/>
        </div>
      )}

      {/* Sleep impact */}
      {showSleep && (
        <GlassCard>
          <SleepBar race={race} tz={tz} palette={palette}
                     allRaces={allRaces} onPickRace={onPickRace}/>
        </GlassCard>
      )}

      {/* Race result (past races only) — inline top-5, "See all" opens full sheet */}
      {racePast && results && results.length > 0 && (
        <GlassCard>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
            <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.18em', textTransform:'uppercase', color:sub }}>
              {window.t('raceResult', lang)}
            </div>
            <button onClick={() => onOpenResult('race', results)} style={{
              appearance:'none', border:'none', background:'transparent', cursor:'pointer',
              fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.12em',
              color: dark ? '#f5c46b' : '#a07330',
            }}>
              {window.t('seeAll', lang)} ›
            </button>
          </div>
          {results.slice(0, 5).map((r, i) => (
            <div key={r.driver.driverId} style={{
              display:'grid', gridTemplateColumns:'22px 44px 1fr auto', alignItems:'center', gap:8,
              padding:'9px 0',
              borderTop: i === 0 ? 'none' : (dark ? '0.5px solid rgba(255,255,255,0.08)' : '0.5px solid rgba(28,26,23,0.08)'),
            }}>
              <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:11, color:sub, textAlign:'right' }}>{r.position}</span>
              <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:12, fontWeight:500, color:text, letterSpacing:'0.06em' }}>{r.driver.code}</span>
              <span style={{ fontFamily:'Geist, sans-serif', fontSize:12, color:sub }}>{r.constructor?.name}</span>
              <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:11, color:sub, textAlign:'right', whiteSpace:'nowrap' }}>
                {r.time || r.status}
              </span>
            </div>
          ))}
        </GlassCard>
      )}

      {/* Qualifying grid (after qualifying session runs) */}
      {qualPast && qualifying && qualifying.length > 0 && (
        <GlassCard>
          <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.18em', textTransform:'uppercase', color:sub, marginBottom:10 }}>
            {window.t('qualifyingResult', lang)}
          </div>
          {qualifying.slice(0, 10).map((r, i) => (
            <div key={r.driver.driverId} style={{
              display:'grid', gridTemplateColumns:'22px 44px 1fr auto', alignItems:'center', gap:8,
              padding:'9px 0',
              borderTop: i === 0 ? 'none' : (dark ? '0.5px solid rgba(255,255,255,0.08)' : '0.5px solid rgba(28,26,23,0.08)'),
            }}>
              <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:11, color:sub, textAlign:'right' }}>{r.position}</span>
              <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:12, fontWeight:500, color:text, letterSpacing:'0.06em' }}>{r.driver.code}</span>
              <span style={{ fontFamily:'Geist, sans-serif', fontSize:12, color:sub }}>{r.constructor?.name}</span>
              <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:11, color:sub, textAlign:'right', whiteSpace:'nowrap' }}>
                {r.q3 || r.q2 || r.q1 || '—'}
              </span>
            </div>
          ))}
        </GlassCard>
      )}

      {/* Sprint qualifying grid (sprint weekends only, after SQ session runs) */}
      {sqPast && sprintQualifyingGrid && sprintQualifyingGrid.length > 0 && (
        <GlassCard>
          <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.18em', textTransform:'uppercase', color:sub, marginBottom:10 }}>
            {window.t('sprintQualifyingResult', lang)}
          </div>
          {sprintQualifyingGrid.slice(0, 8).map((r, i) => (
            <div key={r.driver.driverId} style={{
              display:'grid', gridTemplateColumns:'22px 44px 1fr auto', alignItems:'center', gap:8,
              padding:'9px 0',
              borderTop: i === 0 ? 'none' : (dark ? '0.5px solid rgba(255,255,255,0.08)' : '0.5px solid rgba(28,26,23,0.08)'),
            }}>
              <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:11, color:sub, textAlign:'right' }}>{r.position}</span>
              <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:12, fontWeight:500, color:text, letterSpacing:'0.06em' }}>{r.driver.code}</span>
              <span style={{ fontFamily:'Geist, sans-serif', fontSize:12, color:sub }}>{r.constructor?.name}</span>
              <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:11, color:sub, textAlign:'right', whiteSpace:'nowrap' }}>
                {r.sq3 || r.sq2 || r.sq1 || '—'}
              </span>
            </div>
          ))}
        </GlassCard>
      )}

      {/* Sessions */}
      <GlassCard>
        <div style={{
          fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.18em',
          textTransform:'uppercase', color: sub, marginBottom: 4,
        }}>Sessions · your time</div>
        {sessions.map((s, i) => {
          const srData = sessionResultMap[s.k];
          return (
            <SessionRow key={s.k} s={s} tz={tz} clock24={clock24}
                         showTrackLocal={showTrackLocal} palette={palette}
                         isNext={i === nextIdx}
                         isPast={new Date(s.t) < now}
                         onResultClick={srData ? () => onOpenResult(srData.type, srData.data) : null}/>
          );
        })}
      </GlassCard>

      {/* Cinema mode + Calendar + Share */}
      <div style={{ display:'flex', gap: 8 }}>
        <button onClick={onOpenCinema} style={{
          flex: 1, appearance:'none', border:'none', cursor:'pointer',
          background: dark ? 'rgba(255,255,255,0.1)' : 'rgba(28,26,23,0.06)',
          color: text, fontFamily:'Geist, sans-serif', fontSize: 14, fontWeight: 500,
          padding: '14px 18px', borderRadius: 16,
          display:'flex', alignItems:'center', justifyContent:'space-between', gap: 8,
          backdropFilter:'blur(12px)', WebkitBackdropFilter:'blur(12px)',
        }}>
          <span style={{ display:'flex', flexDirection:'column', alignItems:'flex-start', gap:2 }}>
            <span style={{ fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight: 700, fontSize: 22, lineHeight: 1, letterSpacing: '-0.01em' }}>
              {window.t('enterCinema', lang)}
            </span>
            <span style={{ fontSize: 11, letterSpacing:'0.08em', textTransform:'uppercase',
                            fontFamily:'JetBrains Mono, monospace', color: sub }}>
              {window.t('cinemaCountdownHint', lang)}
            </span>
          </span>
          <svg width="22" height="14" viewBox="0 0 22 14" fill="none">
            <path d="M1 7h19m0 0l-6-6m6 6l-6 6" stroke={text} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        <button onClick={() => exportCalendar(race)} title={window.t('addToCalendar', lang)} aria-label={window.t('addToCalendar', lang)} style={{
          appearance:'none', border:'none', cursor:'pointer',
          background: dark ? 'rgba(255,255,255,0.1)' : 'rgba(28,26,23,0.06)',
          color: sub, borderRadius: 16, padding: '0 16px',
          display:'flex', alignItems:'center', justifyContent:'center',
          backdropFilter:'blur(12px)', WebkitBackdropFilter:'blur(12px)',
        }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <rect x="1" y="3" width="16" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M1 7h16" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M5 1v4M13 1v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M5 11h4M5 14h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>

        {typeof navigator.share === 'function' && (
          <button onClick={() => {
            const display = displayCountry(race.country, lang);
            const raceDate = window.U.fmt(race.sessions.at(-1).t, race.tz, { weekday:'short', month:'short', day:'numeric' });
            navigator.share({
              title: window.t('shareTitle', lang)(display, race.round),
              text: window.t('shareText', lang)(race.round, race.circuit, raceDate),
              url: window.location.href,
            }).catch(() => {});
          }} style={{
            appearance:'none', border:'none', cursor:'pointer',
            background: dark ? 'rgba(255,255,255,0.1)' : 'rgba(28,26,23,0.06)',
            color: sub, borderRadius: 16, padding: '0 18px',
            display:'flex', alignItems:'center', justifyContent:'center',
            backdropFilter:'blur(12px)', WebkitBackdropFilter:'blur(12px)',
          }}>
            <svg width="18" height="20" viewBox="0 0 18 20" fill="none">
              <circle cx="15" cy="3" r="2.2" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="15" cy="17" r="2.2" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="3" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M5 8.8l7.8-4.6M5 11.2l7.8 4.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        )}
      </div>

      {/* Season ribbon — switch between races (bottom of view) */}
      <SeasonRibbon races={allRaces} currentId={race.id} tz={tz} palette={palette} onPickRace={onPickRace}/>
    </div>
  );
}

// ── Season ribbon: progress timeline + scrollable race cards ──────────────
function SeasonRibbon({ races, currentId, tz, palette, onPickRace }) {
  const lang = React.useContext(window.LangContext);
  const dark = palette === 'Night';
  const text = window.textOn(palette);
  const sub  = window.subTextOn(palette);
  const now  = new Date();
  const ref  = React.useRef(null);

  const start = new Date(races[0].sessions[0].t);
  const end   = new Date(races.at(-1).sessions.at(-1).t);
  const span  = end - start;
  const todayPct    = Math.min(1, Math.max(0, (now - start) / span));
  const currentRace = races.find(r => r.id === currentId) || races[0];
  const selectedPct = Math.min(1, Math.max(0, (new Date(currentRace.sessions.at(-1).t) - start) / span));
  const finishedCount = races.filter(r => new Date(r.sessions.at(-1).t) < now).length;
  const nextOverall   = races.find(r => new Date(r.sessions.at(-1).t) > now);

  // Auto-scroll ribbon to keep selected centered when it changes.
  React.useEffect(() => {
    const ribbon = ref.current;
    const el = ribbon?.querySelector(`[data-race='${currentId}']`);
    if (el && ribbon) {
      const target = el.offsetLeft - ribbon.clientWidth / 2 + el.clientWidth / 2;
      ribbon.scrollTo({ left: target, behavior: 'smooth' });
    }
  }, [currentId]);

  const monthMarks = [];
  for (let m = 2; m <= 11; m++) {
    const t = new Date(2026, m, 1);
    const pct = (t - start) / span;
    if (pct >= -0.02 && pct <= 1.02) monthMarks.push({ m, pct, label: ['J','F','M','A','M','J','J','A','S','O','N','D'][m] });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 4 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{
          fontFamily: 'JetBrains Mono, monospace', fontSize: 10, letterSpacing: '0.18em',
          textTransform: 'uppercase', color: sub,
        }}>Season · 2026</span>
        <span style={{
          fontFamily: 'JetBrains Mono, monospace', fontSize: 10, letterSpacing: '0.14em', color: sub,
        }}>{finishedCount} / {races.length} run</span>
      </div>

      {/* progress track */}
      <div style={{ position: 'relative', height: 26 }}>
        {/* baseline */}
        <div style={{
          position: 'absolute', top: 14, left: 0, right: 0, height: 1,
          background: dark ? 'rgba(255,255,255,0.15)' : 'rgba(28,26,23,0.13)',
        }}/>
        {/* progress run */}
        <div style={{
          position: 'absolute', top: 14, left: 0, width: `${todayPct * 100}%`, height: 1,
          background: dark ? 'rgba(244,236,224,0.6)' : 'rgba(28,26,23,0.55)',
        }}/>
        {/* month ticks */}
        {monthMarks.map(mm => (
          <div key={mm.m} style={{
            position: 'absolute', top: 9, left: `${mm.pct * 100}%`, transform: 'translateX(-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
          }}>
            <div style={{ width: 1, height: 5, background: dark ? 'rgba(255,255,255,0.22)' : 'rgba(28,26,23,0.2)' }}/>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 8, color: sub, letterSpacing: '0.08em' }}>
              {mm.label}
            </div>
          </div>
        ))}
        {/* race dots underneath */}
        {races.map(r => {
          const p = (new Date(r.sessions.at(-1).t) - start) / span;
          const past = new Date(r.sessions.at(-1).t) < now;
          const isThis = r.id === currentId;
          return (
            <div key={r.id} style={{
              position: 'absolute', top: 12, left: `${p * 100}%`, transform: 'translate(-50%, -50%)',
              width: isThis ? 8 : 5, height: isThis ? 8 : 5, borderRadius: '50%',
              background: past
                ? (dark ? 'rgba(244,236,224,0.25)' : 'rgba(28,26,23,0.25)')
                : `oklch(0.78 0.12 ${r.hue})`,
              outline: isThis ? `1.5px solid ${dark ? '#f4ece0' : '#1c1a17'}` : 'none',
              outlineOffset: 1.5,
              transition: 'all 280ms ease',
            }}/>
          );
        })}
        {/* today marker (gold pin) */}
        <div style={{
          position: 'absolute', top: 4, left: `${todayPct * 100}%`, transform: 'translateX(-50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
        }}>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace', fontSize: 8, letterSpacing: '0.12em',
            textTransform: 'uppercase', color: dark ? '#f5c46b' : '#a07330', marginBottom: 1,
          }}>{window.t('now', lang)}</div>
          <div style={{ width: 2, height: 16, background: dark ? '#f5c46b' : '#a07330', borderRadius: 1 }}/>
        </div>
      </div>

      <style>{`.apex-ribbon::-webkit-scrollbar{display:none}`}</style>
      {/* race card ribbon */}
      <div ref={ref} className="apex-ribbon"
        onTouchStart={e => e.stopPropagation()}
        onTouchEnd={e => e.stopPropagation()}
        style={{
        display: 'flex', gap: 8, overflowX: 'auto', overflowY: 'hidden',
        paddingBottom: 8, paddingTop: 8,
        marginLeft: -20, marginRight: -20, paddingLeft: 20, paddingRight: 20,
        scrollSnapType: 'x proximity', WebkitOverflowScrolling: 'touch',
        scrollbarWidth: 'none', msOverflowStyle: 'none',
      }}>
        {races.map(r => {
          const past = new Date(r.sessions.at(-1).t) < now;
          const isThis = r.id === currentId;
          const isNextUp = nextOverall && nextOverall.id === r.id && !isThis;
          const dateLabel = window.U.fmt(r.sessions.at(-1).t, r.tz, { month: 'short', day: 'numeric' });
          const localDay  = window.U.fmt(r.sessions.at(-1).t, tz, { weekday: 'short' });
          const score = window.U.weekendScore(r, tz);

          return (
            <button key={r.id} data-race={r.id} onClick={() => onPickRace(r.id)} style={{
              appearance: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
              flexShrink: 0, width: isThis ? 124 : 96, padding: '12px 12px 10px',
              borderRadius: 14, position: 'relative', overflow: 'hidden',
              background: past
                ? `linear-gradient(160deg, oklch(0.85 0.018 ${r.hue}), oklch(0.92 0.012 ${r.hue}))`
                : `linear-gradient(160deg, oklch(0.93 0.085 ${r.hue}), oklch(0.96 0.045 ${(r.hue + 30) % 360}))`,
              opacity: past ? 0.6 : 1,
              outline: isThis ? `1.5px solid ${dark ? '#f4ece0' : '#1c1a17'}` : 'none',
              outlineOffset: 2,
              transition: 'width 320ms cubic-bezier(0.22,0.61,0.36,1)',
              color: '#1c1a17',
              boxShadow: isThis
                ? '0 1px 0 rgba(255,255,255,0.75) inset, 0 0 0 1px rgba(28,26,23,0.14), 0 10px 24px -10px rgba(60,40,20,0.32)'
                : '0 1px 0 rgba(255,255,255,0.55) inset, 0 0 0 1px rgba(28,26,23,0.10), 0 4px 12px -8px rgba(60,40,20,0.18)',
              scrollSnapAlign: 'center',
            }}>
              {/* faint track silhouette as backdrop */}
              <div style={{ position: 'absolute', right: -14, bottom: -14, width: 92, opacity: 0.32 }}>
                <svg viewBox="0 0 200 100" width="92">
                  <path d={window.TRACKS[r.id]} fill="none" stroke="#1c1a17" strokeWidth="1.2"
                        strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>

              <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {/* round + flag */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <FlagChip race={r} height={12}/>
                  <span style={{
                    fontFamily: 'JetBrains Mono, monospace', fontSize: 9, letterSpacing: '0.16em',
                    color: 'rgba(28,26,23,0.55)',
                  }}>R{String(r.round).padStart(2,'0')}</span>
                  {r.sprint && (
                    <span style={{
                      fontFamily: 'JetBrains Mono, monospace', fontSize: 8, letterSpacing: '0.12em',
                      padding: '2px 5px', borderRadius: 4,
                      background: 'rgba(28,26,23,0.85)', color: '#f4ece0',
                    }}>SPR</span>
                  )}
                </div>
                {/* big country code */}
                <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:4 }}>
                  <div style={{
                    fontFamily: '"Titillium Web", sans-serif', fontStyle: 'italic',
                    fontWeight: 900, fontSize: 26, lineHeight: 0.95,
                    letterSpacing: '-0.005em', textTransform: 'uppercase',
                  }}>{r.id.toUpperCase()}</div>
                  {past && <CheckeredFlag size={11}/>}
                </div>
                {/* date — track local + your weekday */}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4, whiteSpace: 'nowrap' }}>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, letterSpacing: '0.06em', color: 'rgba(28,26,23,0.78)', whiteSpace: 'nowrap' }}>
                    {dateLabel}
                  </span>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: 'rgba(28,26,23,0.45)', whiteSpace: 'nowrap' }}>
                    {localDay}
                  </span>
                </div>
                {/* sleep dots */}
                <div style={{ display: 'flex', gap: 2.5, marginTop: 6 }}>
                  {score.detail.map((s, i) => {
                    const night = (s.hour >= 22 || s.hour < 6);
                    return (
                      <span key={i} style={{
                        width: 7, height: 3, borderRadius: 1,
                        background: night ? '#1c1a17' : 'rgba(28,26,23,0.18)',
                      }}/>
                    );
                  })}
                </div>
                {/* status */}
                <div style={{
                  marginTop: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 8,
                  letterSpacing: '0.16em', textTransform: 'uppercase', minHeight: 11,
                  color: isThis ? '#1c1a17'
                       : isNextUp ? '#a07330'
                       : past ? 'rgba(28,26,23,0.42)'
                       : 'rgba(28,26,23,0.45)',
                }}>
                  {isThis ? 'Focused' : isNextUp ? 'Up next' : past ? 'Finished' : r.country}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── SEASON VIEW — pixel calendar ──────────────────────────────────────────
function SeasonView({ races, tz, palette, currentId, onPickRace }) {
  const lang = React.useContext(window.LangContext);
  const dark = palette === 'Night';
  const text = window.textOn(palette);
  const sub  = window.subTextOn(palette);
  const accent = dark ? '#f5c46b' : '#a07330';
  const now = new Date();

  // Scroll to the selected race card when this tab is opened.
  React.useEffect(() => {
    const el = document.querySelector(`[data-season-race="${currentId}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  // Group races by month of the race day (in track tz)
  const groups = {};
  races.forEach(r => {
    const raceISO = r.sessions.at(-1).t;
    const m = window.U.fmt(raceISO, r.tz, { month:'long' });
    (groups[m] ||= []).push(r);
  });

  return (
    <div style={{ padding: '20px 20px 32px', color: text, display:'flex', flexDirection:'column', gap: 22 }}>
      <div>
        <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.18em', textTransform:'uppercase', color: sub }}>
          Calendar
        </div>
        <div style={{ fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:900, fontSize:42, lineHeight:1, marginTop: 6, letterSpacing:'-0.02em', textTransform:'uppercase' }}>
          {races.length} {window.t('weekends', lang)}
        </div>
        <div style={{ fontFamily:'Geist, sans-serif', fontSize:13, color: sub, marginTop: 6 }}>
          Every race, every hue. Tap a tile to focus.
        </div>
      </div>

      {Object.entries(groups).map(([month, list]) => (
        <div key={month}>
          <div style={{
            display:'flex', alignItems:'baseline', justifyContent:'space-between',
            marginBottom: 10,
          }}>
            <div style={{
              fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:700, fontSize: 20, letterSpacing:'-0.01em',
            }}>{month}</div>
            <div style={{
              fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.14em',
              textTransform:'uppercase', color: sub,
            }}>{list.length} round{list.length>1?'s':''}</div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2, 1fr)', gap: 10 }}>
            {list.map(r => {
              const raceISO = r.sessions.at(-1).t;
              const dayLabel = window.U.fmt(raceISO, r.tz, { day:'numeric', month:'short' });
              const userTime = window.U.fmt(raceISO, tz, { weekday:'short', hour:'2-digit', minute:'2-digit', hour12:false });
              const past = new Date(raceISO) < now;
              const isThis = r.id === currentId;
              const score = window.U.weekendScore(r, tz);
              return (
                <button key={r.id} data-season-race={r.id} onClick={() => onPickRace(r.id)} style={{
                  appearance:'none', border:'none', cursor:'pointer',
                  textAlign:'left', padding: 12, borderRadius: 16,
                  background: `linear-gradient(135deg, oklch(0.93 0.07 ${r.hue}), oklch(0.95 0.04 ${(r.hue+30)%360}))`,
                  outline: isThis ? `1.5px solid ${dark ? '#f4ece0' : '#1c1a17'}` : 'none',
                  outlineOffset: 2,
                  opacity: past ? 0.5 : 1,
                  position:'relative', overflow:'hidden',
                  boxShadow: '0 1px 0 rgba(255,255,255,0.6) inset, 0 6px 18px -8px rgba(60,40,20,0.18)',
                  color:'#1c1a17',
                }}>
                  {/* mini track silhouette */}
                  <div style={{ position:'absolute', right: -10, bottom: -14, width: 110, opacity: 0.5 }}>
                    <svg viewBox="0 0 200 100" width="110">
                      <path d={window.TRACKS[r.id]} fill="none" stroke="#1c1a17" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div style={{ position:'relative', zIndex:1 }}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 4 }}>
                      <div style={{
                        fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.16em',
                        textTransform:'uppercase', color:'rgba(28,26,23,0.55)',
                      }}>R{String(r.round).padStart(2,'0')} · {dayLabel}</div>
                      <FlagChip race={r} height={14}/>
                    </div>
                    {(() => {
                      const display = displayCountry(r.country, lang);
                      const fs = display.length > 11 ? 16 : display.length > 8 ? 19 : 22;
                      return (
                        <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:4 }}>
                          <div style={{
                            fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic',
                            fontWeight: 900, fontSize: fs, lineHeight: 1.05,
                            letterSpacing:'-0.005em', textTransform:'uppercase',
                          }}>{display}</div>
                          {past && <CheckeredFlag size={10}/>}
                        </div>
                      );
                    })()}
                    <div style={{
                      fontFamily:'JetBrains Mono, monospace', fontSize: 10, letterSpacing:'0.06em',
                      color: 'rgba(28,26,23,0.7)', marginTop: 14,
                    }}>{userTime}</div>
                    <div style={{ display:'flex', gap: 3, marginTop: 8, alignItems:'center' }}>
                      {score.detail.map((s, i) => {
                        const night = (s.hour >= 22 || s.hour < 6);
                        return (
                          <span key={i} style={{
                            width: 8, height: 3, borderRadius: 1,
                            background: night ? 'rgba(28,26,23,0.82)' : 'rgba(28,26,23,0.16)',
                          }}/>
                        );
                      })}
                      {score.band === 'Friendly' && (
                        <span style={{ marginLeft: 3, fontSize: 9, color: '#a07330', lineHeight: 1 }}>★</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Legend — session falls inside / outside your night (22:00 – 06:00) */}
      <div style={{
        marginTop: 6, display:'flex', flexWrap:'wrap', gap: 14,
        fontFamily:'JetBrains Mono, monospace', fontSize: 10, letterSpacing:'0.08em',
        textTransform:'uppercase', color: sub,
      }}>
        <span style={{ display:'flex', alignItems:'center', gap: 6 }}>
          <span style={{ width: 10, height: 4, borderRadius: 1, background: dark ? 'rgba(244,236,224,0.18)' : 'rgba(28,26,23,0.16)' }}/>
          {window.t('yourDay', lang)}
        </span>
        <span style={{ display:'flex', alignItems:'center', gap: 6 }}>
          <span style={{ width: 10, height: 4, borderRadius: 1, background: dark ? 'rgba(244,236,224,0.82)' : 'rgba(28,26,23,0.82)' }}/>
          {window.t('yourNight', lang)}
        </span>
        {races.some(r => window.U.weekendScore(r, tz).band === 'Friendly') && (
          <span style={{ display:'flex', alignItems:'center', gap: 6 }}>
            <span style={{ fontSize: 10, color: accent, lineHeight: 1 }}>★</span>
            {window.t('bestSleep', lang)}
          </span>
        )}
      </div>
    </div>
  );
}

// ── GLOBE VIEW — flat world map, season flight arcs, home → GP distance ────

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371, r = Math.PI / 180;
  const a = Math.sin(r*(lat2-lat1)/2)**2 + Math.cos(r*lat1)*Math.cos(r*lat2)*Math.sin(r*(lng2-lng1)/2)**2;
  return R * 2 * Math.asin(Math.sqrt(a));
}

function estFlightHours(km) {
  return Math.max(1, Math.round((km / 850 + 1.5) * 2) / 2);
}

function gcPathD(lat1, lng1, lat2, lng2, W, H, steps = 48) {
  const r = Math.PI / 180;
  const φ1 = lat1*r, λ1 = lng1*r, φ2 = lat2*r, λ2 = lng2*r;
  const d = Math.acos(Math.max(-1, Math.min(1, Math.sin(φ1)*Math.sin(φ2) + Math.cos(φ1)*Math.cos(φ2)*Math.cos(λ2-λ1))));
  if (d < 1e-4) return `M${((lng1+180)/360*W).toFixed(1)},${((90-lat1)/180*H).toFixed(1)}`;
  let path = '', prevX = null;
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const A = Math.sin((1-f)*d)/Math.sin(d), B = Math.sin(f*d)/Math.sin(d);
    const x3 = A*Math.cos(φ1)*Math.cos(λ1) + B*Math.cos(φ2)*Math.cos(λ2);
    const y3 = A*Math.cos(φ1)*Math.sin(λ1) + B*Math.cos(φ2)*Math.sin(λ2);
    const z3 = A*Math.sin(φ1) + B*Math.sin(φ2);
    const lat = Math.atan2(z3, Math.sqrt(x3*x3+y3*y3)) / r;
    const lng = Math.atan2(y3, x3) / r;
    const px = ((lng+180)/360*W), py = ((90-lat)/180*H);
    if (prevX !== null && Math.abs(px - prevX) > W/2) {
      path += `M${px.toFixed(1)},${py.toFixed(1)}`;
    } else {
      path += (prevX === null ? 'M' : 'L') + `${px.toFixed(1)},${py.toFixed(1)}`;
    }
    prevX = px;
  }
  return path;
}

function geoFeatureD(feature, W, H) {
  const px = ([lng, lat]) => `${((lng+180)/360*W).toFixed(1)},${((90-lat)/180*H).toFixed(1)}`;
  const ring = cs => cs.map((c,i) => (i===0?'M':'L')+px(c)).join('')+'Z';
  const { type, coordinates: co } = feature.geometry || {};
  if (type === 'Polygon') return co.map(ring).join('');
  if (type === 'MultiPolygon') return co.flatMap(p => p.map(ring)).join('');
  return '';
}

function GlobeView({ races, currentId, tz, palette, clock24, onPickRace, userPos, setUserPos, geoAsked, setGeoAsked, geoError, setGeoError, userCurrency, setUserCurrency, circuitData, rates, reduceMotion }) {
  const lang = React.useContext(window.LangContext);
  const dark = palette === 'Night';
  const text = window.textOn(palette);
  const sub  = window.subTextOn(palette);
  const accent = palette === 'Night' ? '#f5c46b' : '#a07330';

  const race = races.find(r => r.id === currentId) || races[0];
  const idx = races.findIndex(r => r.id === race.id);
  const prev = races[(idx - 1 + races.length) % races.length];
  const next = races[(idx + 1) % races.length];

  const [worldFeatures, setWorldFeatures] = React.useState([]);
  const [zoom,      setZoom]      = React.useState(1);
  const [pan,       setPan]       = React.useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = React.useState(null);

  // Reverse-geocode once when userPos is first set to determine local currency.
  React.useEffect(() => {
    if (!userPos || userCurrency) return;
    fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${userPos.lat}&longitude=${userPos.lng}&localityLanguage=en`)
      .then(r => r.json())
      .then(d => setUserCurrency(COUNTRY_CURRENCY[d.countryCode] || 'USD'))
      .catch(() => setUserCurrency('USD'));
  }, [userPos]);

  const svgRef   = React.useRef(null);
  const touchRef = React.useRef(null);
  // Mirror state in refs so non-passive event handlers don't go stale
  const zoomRef = React.useRef(zoom);
  const panRef  = React.useRef(pan);
  zoomRef.current = zoom;
  panRef.current  = pan;

  const W = 360, H = 180;
  const vw = W / zoom, vh = H / zoom;
  const vx = Math.max(0, Math.min(W - vw, pan.x));
  const vy = Math.max(0, Math.min(H - vh, pan.y));
  const viewBox = `${vx.toFixed(2)} ${vy.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`;
  const z = zoom; // shorthand for inline SVG scaling

  React.useEffect(() => {
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(r => r.json())
      .then(topo => setWorldFeatures(topojson.feature(topo, topo.objects.countries).features))
      .catch(() => {});
  }, []);

  // Non-passive listeners — must be attached via addEventListener, not React props
  React.useEffect(() => {
    const el = svgRef.current;
    if (!el) return;

    const getVB = () => {
      const z = zoomRef.current, p = panRef.current;
      const vwc = W / z, vhc = H / z;
      return { vx: Math.max(0, Math.min(W - vwc, p.x)), vy: Math.max(0, Math.min(H - vhc, p.y)), vw: vwc, vh: vhc };
    };
    const applyZoomPan = (nz, npx, npy) => {
      nz = Math.max(1, Math.min(8, nz));
      const nvw = W / nz, nvh = H / nz;
      const nx = Math.max(0, Math.min(W - nvw, npx));
      const ny = Math.max(0, Math.min(H - nvh, npy));
      zoomRef.current = nz; panRef.current = { x: nx, y: ny };
      setZoom(nz); setPan({ x: nx, y: ny });
    };

    const onTouchMove = (e) => {
      const t = touchRef.current;
      if (!t) return;
      const rect = el.getBoundingClientRect();
      const { vx, vy, vw, vh } = getVB();

      if (t.type === 'pinch' && e.touches.length === 2) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const nz = t.startZoom * (dist / t.startDist);
        const nvw = W / Math.max(1, Math.min(8, nz));
        const nvh = H / Math.max(1, Math.min(8, nz));
        applyZoomPan(
          nz,
          t.svgMidX - (t.clientMidX - rect.left) / rect.width  * nvw,
          t.svgMidY - (t.clientMidY - rect.top)  / rect.height * nvh
        );
      } else if (t.type === 'pan' && e.touches.length === 1 && zoomRef.current > 1) {
        e.preventDefault();
        const dx = (e.touches[0].clientX - t.startClientX) / rect.width  * vw;
        const dy = (e.touches[0].clientY - t.startClientY) / rect.height * vh;
        applyZoomPan(zoomRef.current, t.startPan.x - dx, t.startPan.y - dy);
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      const { vx, vy, vw, vh } = getVB();
      const rect = el.getBoundingClientRect();
      const factor = e.deltaY > 0 ? 1 / 1.15 : 1.15;
      const nz = Math.max(1, Math.min(8, zoomRef.current * factor));
      if (nz <= 1) { applyZoomPan(1, 0, 0); return; }
      const nvw = W / nz, nvh = H / nz;
      const svgMx = vx + (e.clientX - rect.left) / rect.width  * vw;
      const svgMy = vy + (e.clientY - rect.top)  / rect.height * vh;
      applyZoomPan(nz, svgMx - (e.clientX - rect.left) / rect.width * nvw, svgMy - (e.clientY - rect.top) / rect.height * nvh);
    };

    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('wheel',     onWheel,     { passive: false });
    return () => {
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('wheel',     onWheel);
    };
  }, []);

  const onTouchStart = (e) => {
    const rect = svgRef.current.getBoundingClientRect();
    if (e.touches.length === 2) {
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      touchRef.current = {
        type: 'pinch',
        startDist: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY),
        startZoom: zoom,
        clientMidX: midX, clientMidY: midY,
        svgMidX: vx + (midX - rect.left) / rect.width  * vw,
        svgMidY: vy + (midY - rect.top)  / rect.height * vh,
      };
    } else if (e.touches.length === 1) {
      touchRef.current = { type: 'pan', startClientX: e.touches[0].clientX, startClientY: e.touches[0].clientY, startPan: { ...pan } };
    }
  };

  const zoomIn = () => {
    const nz = Math.min(8, zoom * 1.6);
    const nvw = W / nz, nvh = H / nz;
    const cx = (race.lng + 180) / 360 * W;
    const cy = (90 - race.lat) / 180 * H;
    setZoom(nz);
    setPan({ x: Math.max(0, Math.min(W - nvw, cx - nvw / 2)), y: Math.max(0, Math.min(H - nvh, cy - nvh / 2)) });
  };
  const zoomOut = () => {
    const nz = Math.max(1, zoom / 1.6);
    if (nz <= 1) { setZoom(1); setPan({ x: 0, y: 0 }); return; }
    const nvw = W / nz, nvh = H / nz;
    const cx = vx + vw / 2, cy = vy + vh / 2;
    setZoom(nz);
    setPan({ x: Math.max(0, Math.min(W - nvw, cx - nvw / 2)), y: Math.max(0, Math.min(H - nvh, cy - nvh / 2)) });
  };

  const requestGeo = () => {
    setGeoAsked(true);
    navigator.geolocation.getCurrentPosition(
      pos => setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setGeoError(true),
      { timeout: 10000 }
    );
  };

  const dist    = userPos ? haversineKm(userPos.lat, userPos.lng, race.lat, race.lng) : null;
  const hours   = dist ? estFlightHours(dist) : null;
  const flightD = userPos ? gcPathD(userPos.lat, userPos.lng, race.lat, race.lng, W, H) : null;
  const seasonD = races.reduce((d, r, i) => {
    if (i === 0) return d;
    return d + ' ' + gcPathD(races[i-1].lat, races[i-1].lng, r.lat, r.lng, W, H);
  }, '').trim();

  const zoomBtnStyle = (disabled) => ({
    appearance:'none', border:'none', cursor: disabled ? 'default' : 'pointer',
    width:26, height:26, borderRadius:6, lineHeight:'26px',
    display:'flex', alignItems:'center', justifyContent:'center',
    fontFamily:'JetBrains Mono, monospace', fontSize:15,
    background: dark ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.72)',
    backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)',
    boxShadow: dark ? '0 0 0 0.5px rgba(255,255,255,0.12)' : '0 0 0 0.5px rgba(0,0,0,0.14)',
    color: disabled ? sub : (dark ? '#f4ece0' : '#1c1a17'),
    opacity: disabled ? 0.35 : 1,
  });

  return (
    <div style={{ padding:'20px 20px 32px', color: text, display:'flex', flexDirection:'column', gap: 20 }}>
      {/* Header */}
      <div>
        <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.18em', textTransform:'uppercase', color: sub }}>
          Flight paths · R{String(race.round).padStart(2,'0')}
        </div>
        <div style={{ fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:900, fontSize:36, lineHeight:1, marginTop:6, letterSpacing:'-0.02em', textTransform:'uppercase' }}>
          {displayCountry(race.country, lang)}
        </div>
        <div style={{ fontFamily:'Geist, sans-serif', fontSize:13, color:sub, marginTop:6 }}>
          {race.circuit} · {race.city}
        </div>
      </div>

      {/* World map */}
      <div style={{ margin:'0 -20px', background: dark ? '#181512' : '#ccc4bb', position:'relative', overflow:'hidden' }}>
        <svg ref={svgRef} viewBox={viewBox}
          style={{ display:'block', width:'100%', touchAction: zoom > 1 ? 'none' : 'auto' }}
          onTouchStart={onTouchStart}
          onTouchEnd={() => { touchRef.current = null; }}>
          <rect width={W} height={H} fill={dark ? '#1e1a16' : '#d4cdc4'}/>

          {worldFeatures.map((f, i) => (
            <path key={i} d={geoFeatureD(f, W, H)}
              fill={dark ? '#2a2420' : '#e6ddd3'}
              stroke={dark ? '#3c342c' : '#b8b0a6'} strokeWidth={0.25 / z}/>
          ))}

          <path d={seasonD} fill="none"
            stroke={dark ? 'rgba(244,236,224,0.18)' : 'rgba(28,26,23,0.14)'}
            strokeWidth={0.6 / z} strokeDasharray={`${1.5/z},${2.5/z}`} strokeLinecap="round"/>

          {flightD && (
            <path d={flightD} fill="none" stroke={accent}
              strokeWidth={1.2 / z} strokeDasharray={`${3/z},${3/z}`} strokeLinecap="round" opacity="0.9">
              {!reduceMotion && (
                <animate attributeName="stroke-dashoffset" from="0" to={String(-12 / z)} dur="0.6s" repeatCount="indefinite"/>
              )}
            </path>
          )}

          {races.map(r => {
            const cx = ((r.lng+180)/360*W), cy = ((90-r.lat)/180*H);
            const focused = r.id === currentId;
            return (
              <g key={r.id} onClick={() => onPickRace(r.id)}
                onMouseEnter={() => setHoveredId(r.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{ cursor:'pointer' }}>
                <circle cx={cx} cy={cy} r={7 / z} fill="transparent"/>
                {focused && <circle cx={cx} cy={cy} r={5.5 / z} fill="none" stroke={accent} strokeWidth={0.8 / z} opacity="0.45"/>}
                <circle cx={cx} cy={cy} r={(focused ? 2.8 : 1.6) / z}
                  fill={focused ? accent : (dark ? 'rgba(244,236,224,0.55)' : 'rgba(28,26,23,0.45)')}/>
              </g>
            );
          })}

          {userPos && (() => {
            const cx = ((userPos.lng+180)/360*W), cy = ((90-userPos.lat)/180*H);
            const c = dark ? '#f4ece0' : '#1c1a17';
            return (
              <g>
                <circle cx={cx} cy={cy} r={4 / z} fill="none" stroke={c} strokeWidth={0.7 / z} opacity="0.4"/>
                <circle cx={cx} cy={cy} r={2 / z} fill={c}/>
              </g>
            );
          })()}

          {/* Hover tooltip */}
          {hoveredId && (() => {
            const hr = races.find(r => r.id === hoveredId);
            if (!hr) return null;
            const hcx = ((hr.lng+180)/360*W), hcy = ((90-hr.lat)/180*H);
            const label = `R${String(hr.round).padStart(2,'0')} ${displayCountry(hr.country, lang)}`;
            const fs = 9 / z;
            const pw = 3 / z, ph = 2.2 / z;
            const bw = label.length * fs * 0.62 + pw * 2;
            const bh = fs + ph * 2;
            const gap = 4 / z;
            const showBelow = (hcy - gap - bh) < vy;
            const bx = Math.max(vx + 1/z, Math.min(vx + vw - bw - 1/z, hcx - bw / 2));
            const by = showBelow ? hcy + gap + 2.8/z : hcy - gap - bh;
            return (
              <g pointerEvents="none">
                <rect x={bx} y={by} width={bw} height={bh} rx={1.5/z}
                  fill={dark ? 'rgba(18,16,14,0.9)' : 'rgba(255,255,255,0.94)'}
                  stroke={dark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.10)'} strokeWidth={0.5/z}/>
                <text x={bx + bw/2} y={by + bh - ph}
                  textAnchor="middle" fontSize={fs}
                  fontFamily="JetBrains Mono, monospace"
                  fill={dark ? '#f4ece0' : '#1c1a17'}>{label}</text>
              </g>
            );
          })()}
        </svg>

        {/* Zoom buttons */}
        <div style={{ position:'absolute', top:8, right:8, display:'flex', flexDirection:'column', gap:4 }}>
          <button onClick={zoomIn}  disabled={zoom >= 8} style={zoomBtnStyle(zoom >= 8)}>+</button>
          <button onClick={zoomOut} disabled={zoom <= 1} style={zoomBtnStyle(zoom <= 1)}>−</button>
        </div>

        {/* Legend */}
        <div style={{ position:'absolute', bottom:7, right:8, display:'flex', gap:5 }}>
          {[
            { label:'season arc', color: dark ? 'rgba(244,236,224,0.4)' : 'rgba(28,26,23,0.3)' },
            ...(userPos ? [{ label:'your flight', color: accent }] : []),
          ].map(({ label, color }) => (
            <span key={label} style={{
              fontFamily:'JetBrains Mono, monospace', fontSize:7.5, letterSpacing:'0.12em', textTransform:'uppercase',
              padding:'2px 6px', borderRadius:99,
              background: dark ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.65)',
              backdropFilter:'blur(8px)', WebkitBackdropFilter:'blur(8px)',
              color, display:'flex', alignItems:'center', gap:4,
            }}>
              <span style={{ display:'inline-block', width:8, height:1.5, borderRadius:1, background:color, verticalAlign:'middle' }}/>
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Flight info */}
      {userPos && dist && (
        <GlassCard>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:10 }}>
            <div>
              <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.14em', textTransform:'uppercase', color:sub }}>{window.t('distance', lang)}</div>
              <div style={{ fontFamily:'"Titillium Web", sans-serif', fontWeight:700, fontSize:28, marginTop:4, letterSpacing:'-0.01em' }}>
                {Math.round(dist).toLocaleString()} km
              </div>
            </div>
            <div>
              <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.14em', textTransform:'uppercase', color:sub }}>{window.t('estFlight', lang)}</div>
              <div style={{ fontFamily:'"Titillium Web", sans-serif', fontWeight:700, fontSize:28, marginTop:4, letterSpacing:'-0.01em' }}>
                {hours}h
              </div>
            </div>
          </div>
          <div style={{ fontFamily:'Geist, sans-serif', fontSize:12.5, color:sub, lineHeight:1.5 }}>
            {hours <= 2  ? 'A short hop — basically a domestic flight.' :
             hours <= 5  ? 'A medium-haul journey. Bring a book.' :
             hours <= 9  ? 'Long-haul. Time to find a good seat.' :
             hours <= 14 ? 'A serious schlep. Pack for the jet lag.' :
                           'An epic journey to the other side of the world.'}
          </div>
        </GlassCard>
      )}

      {!geoAsked && !userPos && (
        <GlassCard>
          <div style={{ fontFamily:'Geist, sans-serif', fontSize:13.5, fontWeight:500, color:text, marginBottom:6 }}>
            How far are you from the grid?
          </div>
          <div style={{ fontFamily:'Geist, sans-serif', fontSize:12.5, color:sub, marginBottom:14, lineHeight:1.5 }}>
            {window.t('locationPrompt', lang)}
          </div>
          <button onClick={requestGeo} style={{
            appearance:'none', border:'none', cursor:'pointer',
            background: dark ? 'rgba(245,196,107,0.16)' : 'rgba(160,115,48,0.11)',
            color: accent, padding:'9px 16px', borderRadius:10,
            fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.16em', textTransform:'uppercase',
          }}>{window.t('shareLocation', lang)}</button>
        </GlassCard>
      )}
      {geoAsked && !userPos && !geoError && (
        <div style={{ fontFamily:'Geist, sans-serif', fontSize:13, color:sub, textAlign:'center' }}>Locating…</div>
      )}
      {geoError && (
        <GlassCard>
          <div style={{ fontFamily:'Geist, sans-serif', fontSize:13, color:sub, lineHeight:1.5 }}>
            {window.t('locationDenied', lang)}
          </div>
        </GlassCard>
      )}

      {/* Estimated costs — only after location is shared, prices in local currency */}
      {userPos && (() => {
        const costs = (circuitData || {})[race.id];
        if (!costs) return null;
        const currency = userCurrency || 'USD';
        const fmtRange = (min, max) => `${fmtCurrency(min, currency, rates)} – ${fmtCurrency(max, currency, rates)}`;
        const labelKey = getCostLabel(costs);
        const LABEL_COLOR = { budget: '#2f8a4a', midRange: '#c98412', premium: '#a8254f' };
        const LABEL_COLOR_DARK = { budget: '#7ee29c', midRange: '#ffc657', premium: '#ff5b8a' };
        const labelColor = dark ? LABEL_COLOR_DARK[labelKey] : LABEL_COLOR[labelKey];
        return (
          <GlassCard>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
              <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.18em', textTransform:'uppercase', color:sub }}>
                {window.t('estCosts', lang)}
              </div>
              <div style={{
                fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.12em', textTransform:'uppercase',
                color: labelColor, background: `${labelColor}18`,
                border: `0.5px solid ${labelColor}55`,
                borderRadius: 99, padding: '3px 8px',
              }}>
                {window.t(`costLabel${labelKey.charAt(0).toUpperCase() + labelKey.slice(1)}`, lang)}
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:10 }}>
              <div>
                <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.14em', textTransform:'uppercase', color:sub }}>{window.t('ticket3day', lang)}</div>
                <div style={{ fontFamily:'"Titillium Web", sans-serif', fontWeight:700, fontSize:20, marginTop:4, letterSpacing:'-0.01em', lineHeight:1.1 }}>
                  {fmtRange(costs.ticketMin, costs.ticketMax)}
                </div>
              </div>
              <div>
                <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.14em', textTransform:'uppercase', color:sub }}>{window.t('hotelNight', lang)}</div>
                <div style={{ fontFamily:'"Titillium Web", sans-serif', fontWeight:700, fontSize:20, marginTop:4, letterSpacing:'-0.01em', lineHeight:1.1 }}>
                  {fmtRange(costs.hotelMin, costs.hotelMax)}
                </div>
              </div>
            </div>
            <div style={{ fontFamily:'Geist, sans-serif', fontSize:11.5, color:sub }}>
              {window.t('costsDisclaimer', lang)}
            </div>
          </GlassCard>
        );
      })()}

      <div style={{ display:'flex', gap:8 }}>
        <button onClick={() => onPickRace(prev.id)} style={navBtn(dark)}>
          <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.14em', textTransform:'uppercase', color:sub }}>← R{String(prev.round).padStart(2,'0')}</span>
          <span style={{ fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:700, fontSize:15 }}>{prev.country}</span>
        </button>
        <button onClick={() => onPickRace(next.id)} style={{ ...navBtn(dark), alignItems:'flex-end' }}>
          <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.14em', textTransform:'uppercase', color:sub }}>R{String(next.round).padStart(2,'0')} →</span>
          <span style={{ fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:700, fontSize:15 }}>{next.country}</span>
        </button>
      </div>
    </div>
  );
}
function navBtn(dark) {
  return {
    appearance:'none', cursor:'pointer', flex: 1,
    border: 'none',
    background: dark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.4)',
    backdropFilter:'blur(12px)', WebkitBackdropFilter:'blur(12px)',
    padding: '12px 14px', borderRadius: 14,
    display:'flex', flexDirection:'column', gap: 4, alignItems:'flex-start',
    color: dark ? '#f4ece0' : '#1c1a17',
  };
}

// ── Cinematic track display — initial stroke-draw, slow rotation, plus
// three layered effects: 3-sector glow, apex constellations, pulse runner.
// Circuits driven counterclockwise in real life — all others are clockwise.
const CCW_CIRCUITS = new Set(['mia', 'sgp', 'usa', 'bra', 'vgs']);

function CinemaTrack({ race, baseColor = '#f4ece0', reduceMotion = false }) {
  const probeRef = React.useRef(null);
  const [length, setLength] = React.useState(0);
  const [reversed, setReversed] = React.useState(false);

  React.useLayoutEffect(() => {
    const el = probeRef.current;
    if (!el) return;
    const L = el.getTotalLength();
    setLength(L);

    // Shoelace signed area to determine SVG winding direction.
    // In SVG coords (Y increases downward): area > 0 → clockwise.
    const N = 64;
    const pts = [];
    for (let i = 0; i <= N; i++) pts.push(el.getPointAtLength((i / N) * L));
    let area = 0;
    for (let i = 0; i < N; i++) area += pts[i].x * pts[i+1].y - pts[i+1].x * pts[i].y;
    const isCWinSVG = area > 0;
    const shouldBeCW = !CCW_CIRCUITS.has(race.id);
    setReversed(isCWinSVG !== shouldBeCW);
  }, [race.id]);

  const d = window.TRACKS[race.id];
  const sectorLen = length / 3;
  const SECTOR_COLORS = ['#b85ad8', '#5cd06b', '#f5c46b'];

  return (
    <svg key={race.id} viewBox="0 0 200 100" width="100%"
         style={{ maxWidth: 340, overflow: 'visible' }}>
      <style>{`
        @keyframes cinemaTrace  { from { stroke-dashoffset: ${length}; } to { stroke-dashoffset: 0; } }
        @keyframes cinemaSecFade{ from { opacity: 0; } to { opacity: 1; } }
        @keyframes cinemaRunIn  { from { opacity: 0; } to { opacity: 1; } }
        @keyframes cinemaRunPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.35); } }
      `}</style>
      <g>
        {/* halo behind everything */}
        <path d={d} fill="none" stroke={baseColor} strokeOpacity="0.12" strokeWidth="5"
              strokeLinecap="round" strokeLinejoin="round"
              style={{ filter: 'blur(2px)' }}/>

        {/* initial stroke-draw guide */}
        <path ref={probeRef} d={d} fill="none" stroke={baseColor} strokeWidth="0.9"
              strokeLinecap="round" strokeLinejoin="round" opacity="0.55"
              style={length > 0 ? {
                strokeDasharray: `${length}`,
                animation: 'cinemaTrace 2400ms cubic-bezier(0.22,0.61,0.36,1) forwards',
              } : { opacity: 0 }}/>

        {/* SECTOR GLOW — 3 stroke-only segments tint the track */}
        {length > 0 && [0, 1, 2].map(i => (
          <path key={i} d={d} fill="none"
                stroke={SECTOR_COLORS[i]} strokeWidth="1.7"
                strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={`${sectorLen} ${length - sectorLen}`}
                strokeDashoffset={-i * sectorLen}
                style={{
                  opacity: 0,
                  animation: 'cinemaSecFade 1200ms cubic-bezier(0.22,0.61,0.36,1) forwards',
                  animationDelay: `${2400 + i * 220}ms`,
                  filter: `drop-shadow(0 0 3px ${SECTOR_COLORS[i]})`,
                  mixBlendMode: 'screen',
                }}/>
        ))}

        {/* PULSE RUNNER — high-contrast cyan dot circling the track.
            Skipped under reduce-motion: perpetual motion is exactly what it disables. */}
        {length > 0 && !reduceMotion && (
          <g style={{
            opacity: 0,
            animation: 'cinemaRunIn 800ms ease forwards',
            animationDelay: '3600ms',
          }}>
            {reversed
              ? <animateMotion dur="9s" repeatCount="indefinite" begin="3.6s"
                               path={d} rotate="auto"
                               keyPoints="1;0" keyTimes="0;1" calcMode="linear"/>
              : <animateMotion dur="9s" repeatCount="indefinite" begin="3.6s"
                               path={d} rotate="auto"/>
            }
            {/* outer halo */}
            <circle r="3.6" fill="#7df9ff" opacity="0.35"
                    style={{ filter: 'blur(1.6px)' }}/>
            {/* core dot */}
            <circle r="2.0" fill="#ffffff"
                    style={{ filter: 'drop-shadow(0 0 4px #7df9ff)' }}/>
            <circle r="1.0" fill="#7df9ff"/>
          </g>
        )}
      </g>
    </svg>
  );
}
function CinemaOverlay({ race, tz, palette, onClose, autoCycle, races, onCycle, circuitData, reduceMotion }) {
  const lang = React.useContext(window.LangContext);
  const dialogRef = window.useDialogA11y(onClose);
  const text = '#f4ece0';
  const sub = 'rgba(244,236,224,0.6)';
  const _nextS = window.U.nextSession(race, new Date());
  const raceFinished = new Date(_nextS.t) <= new Date();
  const nextS = raceFinished ? null : _nextS;
  const sessionISO = nextS ? nextS.t : race.sessions.at(-1).t;

  // Track time (live) at the circuit
  const [trackTime, setTrackTime] = React.useState(() =>
    window.U.fmt(new Date(), race.tz, { hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false }));
  React.useEffect(() => {
    const id = setInterval(() => {
      setTrackTime(window.U.fmt(new Date(), race.tz, { hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false }));
    }, 1000);
    return () => clearInterval(id);
  }, [race.tz]);

  // Auto-cycle through races
  React.useEffect(() => {
    if (!autoCycle) return;
    const id = setInterval(() => onCycle(), 8000);
    return () => clearInterval(id);
  }, [autoCycle, race.id, onCycle]);

  // Sky tint based on current sun cos at the circuit
  const cos = window.U.solarCos(race.lat, race.lng, new Date());
  let skyHueShift, lightness;
  if (cos < -0.3)      { skyHueShift = -20; lightness = 0.16; }
  else if (cos < 0)    { skyHueShift = -10; lightness = 0.32; }
  else if (cos < 0.3)  { skyHueShift = 10;  lightness = 0.55; }
  else                 { skyHueShift = 30;  lightness = 0.72; }

  const bg = `radial-gradient(circle at 50% 30%, oklch(${lightness + 0.15} 0.10 ${(race.hue + skyHueShift + 360) % 360}) 0%, oklch(${lightness - 0.05} 0.07 ${(race.hue + skyHueShift + 30 + 360) % 360}) 55%, oklch(${Math.max(lightness - 0.18, 0.08)} 0.04 ${race.hue}) 100%)`;

  React.useEffect(() => {
    document.body.classList.add('cinema');
    return () => document.body.classList.remove('cinema');
  }, []);

  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={window.t('cinemaLabel', lang)} tabIndex={-1} onClick={onClose} style={{
      position:'absolute', inset: 0, zIndex: 200,
      background: bg,
      color: text,
      display:'flex', flexDirection:'column',
      padding: '70px 28px 40px',
      overflowY: 'auto',
      cursor:'pointer',
      animation: 'cinemaIn 800ms cubic-bezier(0.22,0.61,0.36,1)',
    }}>
      <style>{`
        @keyframes cinemaIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes traceIn { from { stroke-dashoffset: 1000; } to { stroke-dashoffset: 0; } }
      `}</style>

      {/* top: meta */}
      <div>
        <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.22em', textTransform:'uppercase', color: sub }}>
          {window.t('cinemaTapToExit', lang)}
        </div>
        {(() => {
          const display = displayCountry(race.country, lang);
          const fs = display.length > 11 ? 38 : display.length > 7 ? 46 : 54;
          return (
            <>
              <FlagChip race={race} height={26} style={{ marginTop: 16 }}/>
              <div style={{
                fontFamily: '"Titillium Web", sans-serif', fontStyle: 'italic',
                fontWeight: 900, fontSize: fs, lineHeight: 0.92,
                letterSpacing:'-0.005em', textTransform:'uppercase',
                marginTop: 10, color: text,
              }}>{display}</div>
              <div style={{
                fontFamily: '"Titillium Web", sans-serif', fontWeight: 700,
                fontSize: 11, letterSpacing: '0.32em', textTransform: 'uppercase',
                color: '#f5c46b', marginTop: 8,
              }}>{window.t('grandPrix', lang)}</div>
            </>
          );
        })()}
        <div style={{ fontFamily:'Geist, sans-serif', fontSize: 13, color: sub, marginTop: 6 }}>
          {race.circuit}
        </div>
      </div>

      {/* center: track silhouette tracing */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'20px 0 16px', minHeight: 180, flexShrink: 0 }}>
        <CinemaTrack race={race} baseColor={text} reduceMotion={reduceMotion}/>
      </div>

      {/* stats strip */}
      {(() => {
        const st = { ...(window.CIRCUIT_STATS || {})[race.id], ...(circuitData || {})[race.id] };
        if (!st) return null;
        const hr = <div style={{ height:'0.5px', background:'rgba(244,236,224,0.15)', margin:'16px 0' }}/>;
        const monoSub = { fontFamily:'JetBrains Mono, monospace', fontSize:8, letterSpacing:'0.18em', textTransform:'uppercase', color: sub };
        const bigItalic = { fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:900, fontSize:26, color:text, lineHeight:1 };

        const StatCell = ({ icon, label, value }) => (
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            <div style={{ display:'flex', alignItems:'center', gap:5 }}>
              <span style={{ color:'#f5c46b', display:'flex' }}>{icon}</span>
              <span style={monoSub}>{label}</span>
            </div>
            <div style={{ fontFamily:'"Titillium Web", sans-serif', fontWeight:700, fontSize:17, color:text, lineHeight:1 }}>{value}</div>
          </div>
        );

        // Icons
        const ILaps      = () => <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M11 6A5 5 0 1 1 6 1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><path d="M6 1l2 2M6 1l2-2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
        const ILength    = () => <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M1 6h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><path d="M1 6l2-2M1 6l2 2M11 6l-2-2M11 6l-2 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
        const ICorners   = () => <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2 10 Q2 2 10 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" fill="none"/><path d="M10 2l2 1.5M10 2l.5-2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
        const ICalendar  = () => <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><rect x="1" y="2.5" width="10" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M1 5.5h10" stroke="currentColor" strokeWidth="1.3"/><path d="M4 1v3M8 1v3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>;
        const IAltitude  = () => <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M6 1.5l-4.5 9h9L6 1.5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/><path d="M6 1.5v9" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.4"/></svg>;
        const IDirection = () => <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/><path d="M6 3.5v3l2 1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>;
        const IStopwatch = () => <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="8.5" r="4.8" stroke="currentColor" strokeWidth="1.4"/><path d="M7 5.5v3.5l2 1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/><path d="M5 1h4M7 1v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
        const ITrophy    = () => <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M4.5 2h5v4a2.5 2.5 0 0 1-5 0V2z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="M4.5 3.5H3a1.2 1.2 0 0 0 0 2.4h1.5M9.5 3.5H11a1.2 1.2 0 0 0 0 2.4H9.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><path d="M7 9v2.5M5 11.5h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
        const IFlag      = () => <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 1v12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><path d="M2.5 2.5h9l-2 3 2 3h-9z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/></svg>;

        return (
          <div style={{ marginBottom:20 }}>
            {hr}

            {/* nickname */}
            <div style={{ ...monoSub, marginBottom:16, letterSpacing:'0.14em', fontSize:9 }}>{st.nickname}</div>

            {/* 6-stat grid */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', rowGap:18, columnGap:16 }}>
              <StatCell icon={<ILaps/>}      label={window.t('statLaps', lang)}      value={st.laps}/>
              <StatCell icon={<ILength/>}    label={window.t('statLength', lang)}    value={`${st.lengthKm} km`}/>
              <StatCell icon={<ICorners/>}   label={window.t('statCorners', lang)}   value={st.corners}/>
              <StatCell icon={<ICalendar/>}  label={window.t('statFirstGP', lang)}   value={st.firstGP}/>
              <StatCell icon={<IAltitude/>}  label={window.t('statAltitude', lang)}  value={`${st.altitudeM} m`}/>
              <StatCell icon={<IDirection/>} label={window.t('statDirection', lang)} value={st.direction === 'Clockwise' ? window.t('dirClockwise', lang) : window.t('dirAnti', lang)}/>
            </div>

            {hr}

            {/* Lap Record */}
            <div style={{ display:'flex', alignItems:'flex-start', gap:10 }}>
              <span style={{ color:'#f5c46b', marginTop:16, flexShrink:0 }}><IStopwatch/></span>
              <div>
                <div style={{ ...monoSub, marginBottom:6 }}>{window.t('statLapRecord', lang)}</div>
                <div style={{ display:'flex', alignItems:'baseline', gap:10, flexWrap:'wrap' }}>
                  <div style={bigItalic}>{st.lapRecord}</div>
                  {st.recordHolder !== '—' && (
                    <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, color:sub }}>
                      {st.recordHolder} · {st.recordYear}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {hr}

            {/* Most Wins */}
            <div style={{ display:'flex', alignItems:'flex-start', gap:10 }}>
              <span style={{ color:'#f5c46b', marginTop:16, flexShrink:0 }}><ITrophy/></span>
              <div>
                <div style={{ ...monoSub, marginBottom:6 }}>{window.t('statMostWins', lang)}</div>
                {st.mostWins > 0 ? (
                  <div style={{ display:'flex', alignItems:'baseline', gap:10 }}>
                    <div style={bigItalic}>{st.mostWinsHolder}</div>
                    <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, color:sub }}>×{st.mostWins}</div>
                  </div>
                ) : (
                  <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:11, color:sub, marginTop:4 }}>{window.t('inauguralRace', lang)}</div>
                )}
              </div>
            </div>

            {hr}

            {/* Season winner (shown once the race at this circuit has been run) */}
            {st.seasonWinner && (
              <>
                <div style={{ display:'flex', alignItems:'flex-start', gap:10 }}>
                  <span style={{ color:'#f5c46b', marginTop:16, flexShrink:0 }}><IFlag/></span>
                  <div>
                    <div style={{ ...monoSub, marginBottom:6 }}>{window.t('statSeasonWinner', lang)} · {window.SEASON_YEAR}</div>
                    <div style={bigItalic}>{st.seasonWinner}</div>
                  </div>
                </div>
                {hr}
              </>
            )}
          </div>
        );
      })()}

      {/* bottom: countdown + tracktime + sun */}
      <div style={{ marginTop:'auto', display:'flex', justifyContent:'space-between', alignItems:'flex-end', gap: 20 }}>
        <div style={{ flex: 1 }}>
          {nextS ? (
            <>
              <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.18em', textTransform:'uppercase', color: sub, marginBottom: 10 }}>
                {window.t('sess_'+nextS.k, lang)} {window.t('sessIn', lang)}
              </div>
              <Countdown targetISO={nextS.t} palette="Night"/>
            </>
          ) : (
            <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.18em', textTransform:'uppercase', color: sub }}>
              {window.t('raceFinished', lang)}
            </div>
          )}
        </div>
        <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap: 8 }}>
          <SunGlobe siteLat={race.lat} siteLng={race.lng} iso={new Date().toISOString()} size={66} palette="Night"/>
          <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize: 11, color: text, letterSpacing:'0.06em' }}>
            {trackTime}
          </div>
          <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize: 9, letterSpacing:'0.14em', textTransform:'uppercase', color: sub }}>
            {window.t('atTheCircuit', lang)}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Standings sheet — driver & constructor standings with favourites ────────
function StandingsSheet({ onClose, palette, lang, mode = 'standings' }) {
  const dialogRef = window.useDialogA11y(onClose);
  const dark   = palette === 'Night';
  const text   = window.textOn(palette);
  const sub    = window.subTextOn(palette);
  const accent = dark ? '#f5c46b' : '#a07330';

  const [view,       setView]       = React.useState('drivers');
  const [driverData, setDriverData] = React.useState(null);
  const [constrData, setConstrData] = React.useState(null);
  const [loading,    setLoading]    = React.useState(true);
  const [fetchErr,   setFetchErr]   = React.useState(false);
  const [detailEntry, setDetailEntry] = React.useState(null);

  const [favD, setFavD] = React.useState(() => new Set(window.APEX.favDrivers));
  const [favC, setFavC] = React.useState(() => new Set(window.APEX.favConstructors));

  React.useEffect(() => {
    Promise.all([
      fetch(`${window.API_BASE}/seasons/${window.SEASON_YEAR}/standings/drivers`).then(r => r.json()),
      fetch(`${window.API_BASE}/seasons/${window.SEASON_YEAR}/standings/constructors`).then(r => r.json()),
    ]).then(([d, c]) => {
      setDriverData(d?.standings ?? []);
      setConstrData(c?.standings ?? []);
      setLoading(false);
    }).catch(() => { setFetchErr(true); setLoading(false); });
  }, []);

  const toggleD = (code) => { window.APEX.toggleFavDriver(code); setFavD(new Set(window.APEX.favDrivers)); };
  const toggleC = (id)   => { window.APEX.toggleFavConstructor(id); setFavC(new Set(window.APEX.favConstructors)); };

  const withFavsFirst = (list, isFav) =>
    [...list].sort((a, b) => (isFav(a) ? 0 : 1) - (isFav(b) ? 0 : 1) || parseInt(a.position) - parseInt(b.position));

  const rowBase = (isFav) => ({
    display:'flex', alignItems:'center', gap:10, padding:'11px 14px', cursor:'pointer',
    background: isFav ? (dark ? 'rgba(245,196,107,0.06)' : 'rgba(160,115,48,0.05)') : 'transparent',
  });
  const divLine = { height:'0.5px', background: dark ? 'rgba(255,255,255,0.07)' : 'rgba(28,26,23,0.07)' };

  const backdropStyle = {
    position:'absolute', inset:0, zIndex:100,
    background:'rgba(0,0,0,0.2)', backdropFilter:'blur(2px)',
    display:'flex', flexDirection:'column', justifyContent:'flex-end',
    animation:'tzFadeIn 280ms ease',
  };
  const sheetStyle = {
    background: dark ? 'rgba(18,16,14,0.97)' : 'rgba(253,251,248,0.97)',
    backdropFilter:'blur(32px) saturate(1.5)', WebkitBackdropFilter:'blur(32px) saturate(1.5)',
    borderTopLeftRadius:28, borderTopRightRadius:28,
    maxHeight:'88%', display:'flex', flexDirection:'column',
    boxShadow:'0 -8px 40px rgba(0,0,0,0.22)',
    animation:'tzSlideUp 380ms cubic-bezier(0.22,0.61,0.36,1)',
  };

  // ── Detail sub-view ──────────────────────────────────────────────────────
  if (detailEntry) {
    const { type, data } = detailEntry;
    const isDriver = type === 'driver';
    const driver   = isDriver ? data.driver : null;
    const constr   = isDriver ? data.constructor : data.constructor;
    const isFav    = isDriver ? favD.has(driver.code) : favC.has(constr.constructorId);
    const teamColor = constr?.constructorId ? TEAM_COLORS[constr.constructorId] : null;
    const flagCode  = driver?.nationality?.toLowerCase() || null;

    return (
      <div onClick={onClose} style={backdropStyle}>
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={window.t('standings', lang)} onClick={e => e.stopPropagation()} style={sheetStyle}>
          <div style={{ width:36, height:4, borderRadius:99, background:sub, alignSelf:'center', marginTop:14, marginBottom:4, flexShrink:0 }}/>
          <div style={{ padding:'10px 20px 14px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink:0 }}>
            <button onClick={() => setDetailEntry(null)} style={{
              appearance:'none', border:'none', background:'transparent', cursor:'pointer',
              display:'flex', alignItems:'center', gap:7,
              fontFamily:'JetBrains Mono, monospace', fontSize:11, letterSpacing:'0.12em', textTransform:'uppercase', color:sub,
            }}>
              <svg width="7" height="11" viewBox="0 0 7 11" fill="none">
                <path d="M6 1L1 5.5 6 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {mode === 'picks' ? window.t('myFavs', lang) : window.t('standings', lang)}
            </button>
            <button onClick={onClose} style={{ appearance:'none', border:'none', background:'transparent', cursor:'pointer', fontFamily:'JetBrains Mono, monospace', fontSize:11, letterSpacing:'0.14em', textTransform:'uppercase', color:sub }}>
              {window.t('done', lang)}
            </button>
          </div>

          <div style={{ overflowY:'auto', flex:1 }}>
            {/* Constructor hero image */}
            {!isDriver && (() => {
              const imgSrc = `assets/constructors/${constr.constructorId}-img1.png`;
              return (
                <div style={{ position:'relative', width:'100%', aspectRatio:'1456 / 816', background: teamColor ? `${teamColor}18` : (dark ? 'rgba(255,255,255,0.04)' : 'rgba(28,26,23,0.04)'), overflow:'hidden', flexShrink:0 }}>
                  <style>{`@keyframes apexShimmer { 0% { background-position: 150% 0; } 100% { background-position: -150% 0; } }
                    @media (prefers-reduced-motion: reduce) { .apex-shimmer { animation: none !important; } }`}</style>
                  <div className="apex-shimmer" aria-hidden="true" style={{ position:'absolute', inset:0, zIndex:0,
                    background:'linear-gradient(100deg, transparent 25%, rgba(255,255,255,0.14) 50%, transparent 75%)',
                    backgroundSize:'220% 100%', animation:'apexShimmer 1.5s ease-in-out infinite' }}/>
                  <img src={imgSrc} alt={constr.name} onError={e => { e.currentTarget.parentElement.style.display='none'; }}
                    style={{ position:'relative', zIndex:1, display:'block', width:'100%', height:'100%', objectFit:'cover' }}/>
                  <div style={{ position:'absolute', zIndex:2, bottom:0, left:0, right:0, height:80,
                    background:`linear-gradient(to bottom, transparent, ${dark ? 'rgba(18,16,14,0.97)' : 'rgba(253,251,248,0.97)'})` }}/>
                </div>
              );
            })()}
            <div style={{ padding: isDriver ? '22px 20px 44px' : '16px 20px 44px' }}>
            {/* Identity row */}
            <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12 }}>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                  {isDriver && flagCode && (
                    <img src={`https://flagcdn.com/${flagCode}.svg`} alt="" width={38} height={25}
                         style={{ borderRadius:3, objectFit:'cover', flexShrink:0, boxShadow:'0 0 0 0.5px rgba(0,0,0,0.2)' }}/>
                  )}
                  {!isDriver && teamColor && (
                    <span style={{ width:18, height:18, borderRadius:'50%', background:teamColor, flexShrink:0 }}/>
                  )}
                  <div style={{ fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:900, fontSize: isDriver ? 44 : 30, lineHeight:1, letterSpacing:'-0.02em', color:text }}>
                    {isDriver ? driver.code : (CONSTRUCTOR_FULL_NAME[constr.constructorId] || constr.name)}
                  </div>
                  {isDriver && driver.number != null && (
                    <div style={{
                      display:'flex', alignItems:'center', justifyContent:'center',
                      minWidth:40, height:40, borderRadius:10, flexShrink:0,
                      background: teamColor ? `${teamColor}26` : (dark ? 'rgba(255,255,255,0.08)' : 'rgba(28,26,23,0.06)'),
                    }}>
                      <span style={{
                        fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:900,
                        fontSize:20, lineHeight:1, letterSpacing:'-0.02em',
                        color: teamColor || text,
                      }}>{driver.number}</span>
                    </div>
                  )}
                </div>
                {isDriver && (
                  <div style={{ fontFamily:'Geist, sans-serif', fontSize:14, color:sub, marginTop:8 }}>
                    {driver.givenName} {driver.familyName}
                  </div>
                )}
              </div>
              <button onClick={() => isDriver ? toggleD(driver.code) : toggleC(constr.constructorId)}
                aria-label={window.t('favourite', lang)} aria-pressed={isFav} style={{
                appearance:'none', border:'none', background:'transparent', cursor:'pointer',
                color: isFav ? accent : sub, padding:'4px', flexShrink:0,
              }}>
                <HeartIcon filled={isFav} size={22}/>
              </button>
            </div>

            {/* Team line (drivers only) */}
            {isDriver && (
              <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:14 }}>
                {teamColor && <span style={{ width:9, height:9, borderRadius:'50%', background:teamColor, flexShrink:0 }}/>}
                <span style={{ fontFamily:'Geist, sans-serif', fontSize:14, color:text }}>{constr?.name}</span>
                {driver.nationality && (
                  <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, color:sub }}>· {driver.nationality}</span>
                )}
              </div>
            )}

            {/* Stats grid */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:10, marginTop:26 }}>
              {[
                { label: '#',                         value: data.position },
                { label: window.t('pts', lang),       value: data.points   },
                { label: window.t('wins', lang),      value: data.wins     },
              ].map(({ label, value }) => (
                <div key={label} style={{ borderRadius:12, background: dark ? 'rgba(255,255,255,0.06)' : 'rgba(28,26,23,0.05)', padding:'14px' }}>
                  <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.18em', textTransform:'uppercase', color:sub, marginBottom:8 }}>{label}</div>
                  <div style={{ fontFamily:'"Titillium Web", sans-serif', fontWeight:900, fontStyle:'italic', fontSize:34, lineHeight:1, color: label === '#' && data.position === '1' ? accent : text }}>{value}</div>
                </div>
              ))}
            </div>
            </div>{/* end padding wrapper */}
          </div>
        </div>
      </div>
    );
  }

  // ── Picks view ───────────────────────────────────────────────────────────
  if (mode === 'picks') {
    const favDriversList = (driverData || []).filter(d => favD.has(d.driver.code));
    const favConstrList  = (constrData || []).filter(c => favC.has(c.constructor.constructorId));
    const hasAny = favDriversList.length > 0 || favConstrList.length > 0;
    const PickSection = ({ label }) => (
      <div style={{ padding:'12px 14px 4px', fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.18em', textTransform:'uppercase', color:accent }}>
        {label}
      </div>
    );
    return (
      <div onClick={onClose} style={backdropStyle}>
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={window.t('standings', lang)} onClick={e => e.stopPropagation()} style={sheetStyle}>
          <div style={{ width:36, height:4, borderRadius:99, background:sub, alignSelf:'center', marginTop:14, marginBottom:4, flexShrink:0 }}/>
          <div style={{ padding:'10px 20px 0', display:'flex', justifyContent:'space-between', alignItems:'baseline', flexShrink:0 }}>
            <div style={{ fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:900, fontSize:30, letterSpacing:'-0.02em', textTransform:'uppercase', color:text }}>
              {window.t('myFavs', lang)}
            </div>
            <button onClick={onClose} style={{ appearance:'none', border:'none', background:'transparent', cursor:'pointer', fontFamily:'JetBrains Mono, monospace', fontSize:11, letterSpacing:'0.14em', textTransform:'uppercase', color:sub }}>
              {window.t('done', lang)}
            </button>
          </div>
          <div style={{ overflowY:'auto', padding:'6px 0 32px', flex:1 }}>
            {loading && (
              <div style={{ padding:'28px 20px', fontFamily:'Geist, sans-serif', fontSize:13, color:sub, textAlign:'center' }}>Loading…</div>
            )}
            {!loading && !hasAny && (
              <div style={{ padding:'48px 28px', textAlign:'center', display:'flex', flexDirection:'column', alignItems:'center', gap:14 }}>
                <span style={{ color:sub, opacity:0.5 }}><HeartIcon filled={false} size={34}/></span>
                <div style={{ fontFamily:'Geist, sans-serif', fontSize:13.5, color:sub, lineHeight:1.6 }}>
                  {window.t('noFavs', lang)}
                </div>
              </div>
            )}
            {!loading && favDriversList.length > 0 && (
              <>
                <PickSection label={window.t('driverStandings', lang)}/>
                <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.04)' : 'rgba(28,26,23,0.03)', margin:'0 20px' }}>
                  {favDriversList.map((d, i) => {
                    const flagCode  = d.driver.nationality ? d.driver.nationality.toLowerCase() : null;
                    const teamColor = d.constructor?.constructorId ? TEAM_COLORS[d.constructor.constructorId] : null;
                    return (
                      <div key={d.driver.driverId} onClick={() => setDetailEntry({ type:'driver', data:d })}
                           style={{ ...rowBase(true), borderTop: i === 0 ? 'none' : (dark ? '0.5px solid rgba(255,255,255,0.06)' : '0.5px solid rgba(28,26,23,0.06)') }}>
                        <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:11, color:sub, width:20, textAlign:'right', flexShrink:0 }}>{d.position}</span>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                            {flagCode && (
                              <div style={{ width:18, height:18, borderRadius:'50%', overflow:'hidden', flexShrink:0, boxShadow:'0 0 0 0.5px rgba(0,0,0,0.15)' }}>
                                <img src={`https://flagcdn.com/${flagCode}.svg`} alt="" width={27} height={18} style={{ display:'block', objectFit:'cover', marginLeft:-4 }}/>
                              </div>
                            )}
                            <span style={{ fontFamily:'Geist, sans-serif', fontSize:14, fontWeight:500, color:text }}>{d.driver.code}</span>
                            <span style={{ fontFamily:'Geist, sans-serif', fontSize:12, fontWeight:400, opacity:0.55, color:text }}>{d.driver.givenName} {d.driver.familyName}</span>
                          </div>
                          <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:5 }}>
                            {teamColor && <span style={{ width:7, height:7, borderRadius:'50%', background:teamColor, flexShrink:0 }}/>}
                            <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, color:sub }}>{d.constructor?.name}</span>
                          </div>
                        </div>
                        <div style={{ textAlign:'right', flexShrink:0 }}>
                          <div style={{ fontFamily:'"Titillium Web", sans-serif', fontWeight:700, fontSize:20, color:text, lineHeight:1 }}>{d.points}</div>
                          <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.1em', color:sub, marginTop:1 }}>{window.t('pts', lang)}</div>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); toggleD(d.driver.code); }} aria-label={window.t('favourite', lang)} aria-pressed={true} style={{ appearance:'none', border:'none', background:'transparent', cursor:'pointer', padding:'4px', color:accent, flexShrink:0 }}>
                          <HeartIcon filled={true} size={15}/>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
            {!loading && favConstrList.length > 0 && (
              <>
                <PickSection label={window.t('constructorStandings', lang)}/>
                <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.04)' : 'rgba(28,26,23,0.03)', margin:'0 20px' }}>
                  {favConstrList.map((c, i) => {
                    const teamColor = c.constructor?.constructorId ? TEAM_COLORS[c.constructor.constructorId] : null;
                    return (
                      <div key={c.constructor.constructorId} onClick={() => setDetailEntry({ type:'constructor', data:c })}
                           style={{ ...rowBase(true), borderTop: i === 0 ? 'none' : (dark ? '0.5px solid rgba(255,255,255,0.06)' : '0.5px solid rgba(28,26,23,0.06)') }}>
                        <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:11, color:sub, width:20, textAlign:'right', flexShrink:0 }}>{c.position}</span>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                            {teamColor && <span style={{ width:8, height:8, borderRadius:'50%', background:teamColor, flexShrink:0 }}/>}
                            <div style={{ fontFamily:'Geist, sans-serif', fontSize:14, fontWeight:500, color:text }}>{CONSTRUCTOR_FULL_NAME[c.constructor.constructorId] || c.constructor.name}</div>
                          </div>
                          <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, color:sub, marginTop:2 }}>{c.wins} {window.t('wins', lang)}</div>
                        </div>
                        <div style={{ textAlign:'right', flexShrink:0 }}>
                          <div style={{ fontFamily:'"Titillium Web", sans-serif', fontWeight:700, fontSize:20, color:text, lineHeight:1 }}>{c.points}</div>
                          <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.1em', color:sub, marginTop:1 }}>{window.t('pts', lang)}</div>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); toggleC(c.constructor.constructorId); }} aria-label={window.t('favourite', lang)} aria-pressed={true} style={{ appearance:'none', border:'none', background:'transparent', cursor:'pointer', padding:'4px', color:accent, flexShrink:0 }}>
                          <HeartIcon filled={true} size={15}/>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── List view ────────────────────────────────────────────────────────────
  return (
    <div onClick={onClose} style={backdropStyle}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={window.t('standings', lang)} onClick={e => e.stopPropagation()} style={sheetStyle}>
        <div style={{ width:36, height:4, borderRadius:99, background:sub, alignSelf:'center', marginTop:14, marginBottom:4, flexShrink:0 }}/>
        <div style={{ padding:'10px 20px 0', display:'flex', justifyContent:'space-between', alignItems:'baseline', flexShrink:0 }}>
          <div style={{ fontFamily:'"Titillium Web", sans-serif', fontStyle:'italic', fontWeight:900, fontSize:30, letterSpacing:'-0.02em', textTransform:'uppercase', color:text }}>
            {window.t('standings', lang)}
          </div>
          <button onClick={onClose} style={{ appearance:'none', border:'none', background:'transparent', cursor:'pointer', fontFamily:'JetBrains Mono, monospace', fontSize:11, letterSpacing:'0.14em', textTransform:'uppercase', color:sub }}>
            {window.t('done', lang)}
          </button>
        </div>

        {/* Driver / Constructor toggle */}
        <div style={{ padding:'12px 20px 0', flexShrink:0 }}>
          <div style={{ display:'flex', gap:6, background: dark ? 'rgba(0,0,0,0.25)' : 'rgba(28,26,23,0.08)', borderRadius:10, padding:4 }}>
            {[['drivers', window.t('driverStandings', lang)], ['constructors', window.t('constructorStandings', lang)]].map(([k, label]) => {
              const sel = view === k;
              return (
                <button key={k} onClick={() => setView(k)} style={{
                  flex:1, appearance:'none', border:'none', cursor:'pointer', borderRadius:8, padding:'8px',
                  background: sel ? (dark ? 'rgba(244,236,224,0.92)' : 'rgba(28,26,23,0.9)') : 'transparent',
                  color: sel ? (dark ? '#1c1a17' : '#f4ece0') : sub,
                  fontFamily:'JetBrains Mono, monospace', fontSize:10, letterSpacing:'0.1em', textTransform:'uppercase',
                  fontWeight: sel ? 500 : 400, transition:'background 180ms, color 180ms',
                }}>{label}</button>
              );
            })}
          </div>
        </div>

        <div style={{ fontFamily:'Geist, sans-serif', fontSize:11.5, color:sub, padding:'10px 20px 0', flexShrink:0 }}>
          {window.t('dataDisclaimer', lang)}
        </div>

        <div style={{ overflowY:'auto', padding:'10px 0 32px', flex:1 }}>
          {loading && (
            <div style={{ padding:'28px 20px', fontFamily:'Geist, sans-serif', fontSize:13, color:sub, textAlign:'center' }}>Loading…</div>
          )}
          {fetchErr && (
            <div style={{ padding:'28px 20px', fontFamily:'Geist, sans-serif', fontSize:13, color:sub, textAlign:'center' }}>{window.t('noStandings', lang)}</div>
          )}

          {!loading && !fetchErr && view === 'drivers' && driverData && (
            <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.04)' : 'rgba(28,26,23,0.03)', margin:'6px 20px 0' }}>
              {favD.size > 0 && (
                <div style={{ padding:'6px 14px 2px', fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.18em', textTransform:'uppercase', color:accent }}>{window.t('myFavs', lang)}</div>
              )}
              {withFavsFirst(driverData, d => favD.has(d.driver.code)).map((d, i, arr) => {
                const isFav    = favD.has(d.driver.code);
                const prevFav  = i > 0 && favD.has(arr[i-1].driver.code);
                const flagCode = d.driver.nationality ? d.driver.nationality.toLowerCase() : null;
                const teamColor = d.constructor?.constructorId ? TEAM_COLORS[d.constructor.constructorId] : null;
                return (
                  <React.Fragment key={d.driver.driverId}>
                    {!isFav && prevFav && <div style={divLine}/>}
                    <div onClick={() => setDetailEntry({ type: 'driver', data: d })}
                         style={{ ...rowBase(isFav), borderTop: (i === 0 || (!isFav && prevFav)) ? 'none' : (dark ? '0.5px solid rgba(255,255,255,0.06)' : '0.5px solid rgba(28,26,23,0.06)') }}>
                      {d.position === '1'
                        ? <span style={{ width:20, flexShrink:0, display:'flex', flexDirection:'column', alignItems:'center', gap:1 }}>
                            <CrownIcon size={10} color={accent}/>
                            <span style={{ width:20, height:20, borderRadius:'50%', background:accent, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'JetBrains Mono, monospace', fontSize:11, fontWeight:700, color:'#1c1a17' }}>1</span>
                          </span>
                        : <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:11, color:sub, width:20, textAlign:'right', flexShrink:0 }}>{d.position}</span>
                      }
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                          {flagCode && (
                            <div style={{ width:18, height:18, borderRadius:'50%', overflow:'hidden', flexShrink:0, boxShadow:'0 0 0 0.5px rgba(0,0,0,0.15)' }}>
                              <img src={`https://flagcdn.com/${flagCode}.svg`} alt="" width={27} height={18} style={{ display:'block', objectFit:'cover', marginLeft:-4 }}/>
                            </div>
                          )}
                          <span style={{ fontFamily:'Geist, sans-serif', fontSize:14, fontWeight:500, color:text }}>{d.driver.code}</span>
                          <span style={{ fontFamily:'Geist, sans-serif', fontSize:12, fontWeight:400, opacity:0.55, color:text }}>{d.driver.givenName} {d.driver.familyName}</span>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:5 }}>
                          {teamColor && <span style={{ width:7, height:7, borderRadius:'50%', background:teamColor, flexShrink:0 }}/>}
                          <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, color:sub }}>{d.constructor?.name}</span>
                        </div>
                      </div>
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <div style={{ fontFamily:'"Titillium Web", sans-serif', fontWeight:700, fontSize:20, color:text, lineHeight:1 }}>{d.points}</div>
                        <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.1em', color:sub, marginTop:1 }}>{window.t('pts', lang)}</div>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); toggleD(d.driver.code); }} aria-label={window.t('favourite', lang)} aria-pressed={isFav} style={{ appearance:'none', border:'none', background:'transparent', cursor:'pointer', padding:'4px', color: isFav ? accent : sub, flexShrink:0 }}>
                        <HeartIcon filled={isFav} size={15}/>
                      </button>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          )}

          {!loading && !fetchErr && view === 'constructors' && constrData && (
            <div style={{ borderRadius:14, overflow:'hidden', background: dark ? 'rgba(255,255,255,0.04)' : 'rgba(28,26,23,0.03)', margin:'6px 20px 0' }}>
              {favC.size > 0 && (
                <div style={{ padding:'6px 14px 2px', fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.18em', textTransform:'uppercase', color:accent }}>{window.t('myFavs', lang)}</div>
              )}
              {withFavsFirst(constrData, c => favC.has(c.constructor.constructorId)).map((c, i, arr) => {
                const isFav     = favC.has(c.constructor.constructorId);
                const prevFav   = i > 0 && favC.has(arr[i-1].constructor.constructorId);
                const teamColor = c.constructor?.constructorId ? TEAM_COLORS[c.constructor.constructorId] : null;
                return (
                  <React.Fragment key={c.constructor.constructorId}>
                    {!isFav && prevFav && <div style={divLine}/>}
                    <div onClick={() => setDetailEntry({ type: 'constructor', data: c })}
                         style={{ ...rowBase(isFav), borderTop: (i === 0 || (!isFav && prevFav)) ? 'none' : (dark ? '0.5px solid rgba(255,255,255,0.06)' : '0.5px solid rgba(28,26,23,0.06)') }}>
                      {c.position === '1'
                        ? <span style={{ width:20, flexShrink:0, display:'flex', flexDirection:'column', alignItems:'center', gap:1 }}>
                            <CrownIcon size={10} color={accent}/>
                            <span style={{ width:20, height:20, borderRadius:'50%', background:accent, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'JetBrains Mono, monospace', fontSize:11, fontWeight:700, color:'#1c1a17' }}>1</span>
                          </span>
                        : <span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:11, color:sub, width:20, textAlign:'right', flexShrink:0 }}>{c.position}</span>
                      }
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          {teamColor && <span style={{ width:8, height:8, borderRadius:'50%', background:teamColor, flexShrink:0 }}/>}
                          <div style={{ fontFamily:'Geist, sans-serif', fontSize:14, fontWeight:500, color:text }}>{CONSTRUCTOR_FULL_NAME[c.constructor.constructorId] || c.constructor.name}</div>
                        </div>
                        <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:10, color:sub, marginTop:2 }}>{c.wins} {window.t('wins', lang)}</div>
                      </div>
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <div style={{ fontFamily:'"Titillium Web", sans-serif', fontWeight:700, fontSize:20, color:text, lineHeight:1 }}>{c.points}</div>
                        <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:9, letterSpacing:'0.1em', color:sub, marginTop:1 }}>{window.t('pts', lang)}</div>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); toggleC(c.constructor.constructorId); }} aria-label={window.t('favourite', lang)} aria-pressed={isFav} style={{ appearance:'none', border:'none', background:'transparent', cursor:'pointer', padding:'4px', color: isFav ? accent : sub, flexShrink:0 }}>
                        <HeartIcon filled={isFav} size={15}/>
                      </button>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { NextView, SeasonView, GlobeView, CinemaOverlay, StandingsSheet });
