// Time, sleep, and sun-position helpers. All race timestamps are ISO with offset.
window.U = {
  // Format an ISO timestamp in any IANA timezone.
  fmt(iso, tz, opts) {
    return new Date(iso).toLocaleString('en-US', { timeZone: tz, ...opts });
  },
  // Numeric hour 0–23 in a given timezone.
  hourIn(iso, tz) {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hour12: false });
    return parseInt(f.format(new Date(iso))) % 24;
  },
  // Returns {d,h,m,s,ms} until target, or null if past.
  countdown(iso, now) {
    const ms = new Date(iso) - now;
    if (ms <= 0) return null;
    const d = Math.floor(ms / 86400000);
    const h = Math.floor((ms % 86400000) / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return { d, h, m, s, ms };
  },
  // Sleep rating per session in your local TZ — 0 (easy) … 4 (brutal).
  sleepRating(hour) {
    if (hour >= 1 && hour < 6) return { score: 4, label: 'Brutal',  tag: 'middle of the night' };
    if (hour >= 23 || hour < 1) return { score: 3, label: 'Late',    tag: 'after midnight' };
    if (hour >= 6 && hour < 8)  return { score: 2, label: 'Early',   tag: 'pre-dawn' };
    if (hour >= 21 && hour < 23)return { score: 1, label: 'Evening', tag: 'late evening' };
    return { score: 0, label: 'Easy', tag: 'daylight' };
  },
  // Aggregate sleep score for the race weekend in user's TZ.
  weekendScore(race, tz) {
    let total = 0;
    const detail = [];
    for (const s of race.sessions) {
      const h = U.hourIn(s.t, tz);
      const r = U.sleepRating(h);
      total += r.score;
      detail.push({ ...s, hour: h, rating: r });
    }
    const max = race.sessions.length * 4;
    const pct = total / max;
    let band;
    if (pct < 0.15) band = 'Friendly';
    else if (pct < 0.35) band = 'Manageable';
    else if (pct < 0.6) band = 'Demanding';
    else band = 'Punishing';
    return { total, max, pct, band, detail };
  },
  // Subsolar point — approximate (no equation of time correction).
  subsolar(date) {
    const d = new Date(date);
    const start = Date.UTC(d.getUTCFullYear(), 0, 0);
    const doy = (d - start) / 86400000;
    const decl = 23.45 * Math.sin(2 * Math.PI * (doy - 81) / 365);
    const uth = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
    let lng = (12 - uth) * 15;
    while (lng > 180) lng -= 360;
    while (lng < -180) lng += 360;
    return { lat: decl, lng };
  },
  // Cosine of solar zenith — >0 means daylight at that point in time.
  solarCos(siteLat, siteLng, date) {
    const s = U.subsolar(date);
    const dlng = (siteLng - s.lng) * Math.PI / 180;
    const sl = siteLat * Math.PI / 180;
    const sbl = s.lat * Math.PI / 180;
    return Math.sin(sl)*Math.sin(sbl) + Math.cos(sl)*Math.cos(sbl)*Math.cos(dlng);
  },
  nextRace(races, now) {
    return races.find(r => new Date(r.sessions.at(-1).t) > now) || races.at(-1);
  },
  nextSession(race, now) {
    return race.sessions.find(s => new Date(s.t) > now) || race.sessions.at(-1);
  },
  // Day-of-year (1..365)
  doy(d) {
    const start = Date.UTC(d.getUTCFullYear(), 0, 0);
    return Math.floor((d - start) / 86400000);
  },
  monthShort(iso) {
    return new Date(iso).toLocaleString('en-US', { month: 'short' });
  },
  // Common timezone list for the picker.
  tzList: [
    'America/Los_Angeles','America/Denver','America/Chicago','America/New_York','America/Toronto',
    'America/Mexico_City','America/Sao_Paulo','Europe/London','Europe/Lisbon','Europe/Madrid',
    'Europe/Paris','Europe/Berlin','Europe/Rome','Europe/Amsterdam','Europe/Athens','Europe/Istanbul',
    'Africa/Cairo','Africa/Johannesburg','Asia/Dubai','Asia/Tehran','Asia/Karachi','Asia/Kolkata',
    'Asia/Bangkok','Asia/Singapore','Asia/Hong_Kong','Asia/Shanghai','Asia/Tokyo','Asia/Seoul',
    'Australia/Perth','Australia/Sydney','Australia/Melbourne','Pacific/Auckland','UTC',
  ],
  tzShort(tz, date) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' })
        .formatToParts(date || new Date());
      const tzn = parts.find(p => p.type === 'timeZoneName');
      return tzn ? tzn.value : '';
    } catch { return ''; }
  },
  tzCity(tz) { return tz.split('/').pop().replace(/_/g, ' '); },
  detectTZ() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; }
    catch { return 'UTC'; }
  },
};
