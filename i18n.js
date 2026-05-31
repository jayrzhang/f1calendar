window.I18N = {
  en: {
    // Tabs
    tabNext: 'Next', tabSeason: 'Season', tabGlobe: 'Globe',
    // TopBar / misc
    live: 'LIVE', nowBtn: 'Now',
    // Settings
    settings: 'Settings', done: 'Done',
    sectionAppearance: 'Appearance', sectionLanguage: 'Language',
    sectionTime: 'Time', sectionDisplay: 'Display', sectionCinema: 'Cinema',
    clock24: '24-hour clock', showTrackLocal: 'Show track time',
    layoutDensity: 'Layout density', comfortable: 'Comfortable', compact: 'Compact',
    sleepImpact: 'Sleep impact', autoCycle: 'Auto-cycle races',
    enterCinema: 'Enter cinema', cinemaCountdownHint: 'ambient countdown',
    // Timezone sheet
    yourTimezone: 'Your timezone',
    // Race header
    grandPrix: 'Grand Prix', raceWeekend: 'Race Weekend', sprintWeekend: 'Sprint Weekend',
    roundOf: 'Round', outOf: '24',
    // Sessions
    sess_fp1: 'FP1', sess_fp2: 'FP2', sess_fp3: 'FP3',
    sess_sq: 'S.QUALI', sess_spr: 'SPRINT', sess_qual: 'QUALI', sess_race: 'RACE',
    sessIn: 'in',
    // Track card
    cinemaLabel: 'Cinema',
    // Cinema overlay
    cinemaTapToExit: 'Cinema · tap to exit',
    atTheCircuit: 'at the circuit',
    // Sleep labels
    sleepDaylight: 'daylight', sleepEvening: 'evening', sleepPreDawn: 'pre-dawn',
    sleepAfterMidnight: 'after midnight', sleepMidnight: 'middle of night',
    // Band labels
    bandFriendly: 'Friendly', bandManageable: 'Manageable', bandDemanding: 'Demanding', bandPunishing: 'Punishing',
    // Sleep bar
    watchWindow: 'Watch window',
    yourNightRange: (s, e) => `Your night · ${s}:00 — ${e}:00`,
    sessionsInside: (n, t) => `${n} of ${t} inside`,
    bestSleep: 'best for your sleep',
    now: 'now',
    // Countdown
    days: 'days', day: 'day', hr: 'hr', min: 'min', sec: 'sec',
    // Season
    weekends: 'weekends', yourDay: 'your day', yourNight: 'your night',
    // Globe
    shareLocation: 'Share location',
    locationPrompt: 'Share your location to see estimated flight times and distances to every race on the calendar.',
    locationDenied: 'Location access was denied.',
    estFlight: 'Est. flight', fromHome: 'from home', distance: 'distance',
    // Stats (cinema)
    statLaps: 'Laps', statLength: 'Length', statCorners: 'Corners',
    statFirstGP: 'First GP', statAltitude: 'Altitude', statDirection: 'Direction',
    statLapRecord: 'Lap Record', statMostWins: 'Most Wins at Circuit',
    statSeasonWinner: 'Season winner',
    inauguralRace: 'Inaugural race in 2026',
    dirClockwise: 'Clockwise', dirAnti: 'Anti-clockwise',
    // Share
    shareTitle: (name, round) => `${name} Grand Prix 2026`,
    shareText: (round, circuit, date) => `Round ${round} · ${circuit} · Race on ${date}`,
    // Calendar export
    addToCalendar: 'Add to calendar',
    // Standings
    standings: 'Standings',
    driverStandings: 'Drivers',
    constructorStandings: 'Constructors',
    pts: 'PTS', wins: 'W',
    noStandings: 'No data yet',
    myFavs: 'My picks',
    noFavs: 'No picks yet — star a driver or team in Standings',
    // Results
    seeAll: 'See all',
    tapForResults: 'Tap to see results',
    raceFinished: 'Race finished',
    raceResult: 'Race result',
    qualifyingResult: 'Qualifying',
    sprintResult: 'Sprint result',
    sprintQualifyingResult: 'Sprint qualifying',
    // Globe costs
    estCosts: 'Est. costs',
    ticket3day: '3-day ticket',
    hotelNight: 'Hotel / night',
    costsDisclaimer: 'Rough estimates · may vary',
    costLabelBudget: 'Budget', costLabelMidRange: 'Mid-range', costLabelPremium: 'Premium',
  },
  zh: {
    // Tabs
    tabNext: '下一场', tabSeason: '赛季', tabGlobe: '地图',
    // TopBar / misc
    live: '实时', nowBtn: '当前',
    // Settings
    settings: '设置', done: '完成',
    sectionAppearance: '外观', sectionLanguage: '语言',
    sectionTime: '时间', sectionDisplay: '显示', sectionCinema: '影院',
    clock24: '24小时制', showTrackLocal: '显示赛道时间',
    layoutDensity: '布局密度', comfortable: '舒适', compact: '紧凑',
    sleepImpact: '睡眠影响', autoCycle: '自动切换赛程',
    enterCinema: '影院模式', cinemaCountdownHint: '环境倒计时',
    // Timezone sheet
    yourTimezone: '时区选择',
    // Race header
    grandPrix: '大奖赛', raceWeekend: '比赛周末', sprintWeekend: '冲刺周末',
    roundOf: '第', outOf: '24场',
    // Sessions
    sess_fp1: '练习1', sess_fp2: '练习2', sess_fp3: '练习3',
    sess_sq: '冲刺排位', sess_spr: '冲刺赛', sess_qual: '排位赛', sess_race: '正赛',
    sessIn: '倒计时',
    // Track card
    cinemaLabel: '影院',
    // Cinema overlay
    cinemaTapToExit: '影院模式 · 点击退出',
    atTheCircuit: '赛道本地时间',
    // Sleep labels
    sleepDaylight: '白天', sleepEvening: '傍晚', sleepPreDawn: '黎明前',
    sleepAfterMidnight: '午夜后', sleepMidnight: '深夜',
    // Band labels
    bandFriendly: '轻松', bandManageable: '尚可', bandDemanding: '费力', bandPunishing: '煎熬',
    // Sleep bar
    watchWindow: '观看窗口',
    yourNightRange: (s, e) => `您的夜间 · ${s}:00 — ${e}:00`,
    sessionsInside: (n, t) => `${t}场中${n}场在夜间`,
    bestSleep: '睡眠最友好',
    now: '现在',
    // Countdown
    days: '天', day: '天', hr: '时', min: '分', sec: '秒',
    // Season
    weekends: '个周末', yourDay: '您的白天', yourNight: '您的夜晚',
    // Globe
    shareLocation: '分享位置',
    locationPrompt: '分享您的位置，查看前往每站比赛的预计飞行时间和距离。',
    locationDenied: '位置访问被拒绝。',
    estFlight: '预计飞行', fromHome: '出发地', distance: '距离',
    // Stats (cinema)
    statLaps: '圈数', statLength: '赛道长度', statCorners: '弯角数',
    statFirstGP: '首届GP', statAltitude: '海拔', statDirection: '行驶方向',
    statLapRecord: '最快圈速', statMostWins: '最多胜场',
    statSeasonWinner: '本赛季冠军',
    inauguralRace: '2026年首届比赛',
    dirClockwise: '顺时针', dirAnti: '逆时针',
    // Share
    shareTitle: (name, round) => `${name} 大奖赛 2026`,
    shareText: (round, circuit, date) => `第${round}站 · ${circuit} · 正赛 ${date}`,
    // Calendar export
    addToCalendar: '添加到日历',
    // Standings
    standings: '积分榜',
    driverStandings: '车手',
    constructorStandings: '车队',
    pts: '分', wins: '胜',
    noStandings: '暂无积分数据',
    myFavs: '我的收藏',
    noFavs: '暂无收藏 — 在积分榜中点赞车手或车队',
    // Results
    seeAll: '查看全部',
    tapForResults: '点击查看结果',
    raceFinished: '比赛已结束',
    raceResult: '比赛结果',
    qualifyingResult: '排位赛结果',
    sprintResult: '冲刺赛结果',
    sprintQualifyingResult: '冲刺排位赛结果',
    // Globe costs
    estCosts: '预计费用',
    ticket3day: '3日票价',
    hotelNight: '每晚住宿',
    costsDisclaimer: '粗略估算 · 仅供参考',
    costLabelBudget: '经济', costLabelMidRange: '中等', costLabelPremium: '高价',
  },
};

window.t = function(key, lang) {
  const l = lang && window.I18N[lang] ? lang : 'en';
  const v = window.I18N[l][key];
  if (v !== undefined) return v;
  return window.I18N.en[key] !== undefined ? window.I18N.en[key] : key;
};
