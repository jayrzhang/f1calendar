window.I18N = {
  en: {
    // Tabs
    tabNext: 'Next', tabSeason: 'Season', tabGlobe: 'Globe',
    // TopBar / misc
    live: 'LIVE', nowBtn: 'Now', scrollToTop: 'Scroll to top',
    // Settings
    settings: 'Settings', done: 'Done',
    sectionAppearance: 'Appearance', sectionLanguage: 'Language',
    sectionTime: 'Time', sectionDisplay: 'Display', sectionCinema: 'Cinema',
    sectionAccessibility: 'Accessibility',
    reduceMotion: 'Reduce motion', reduceTransparency: 'Reduce transparency',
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
    favourite: 'Favourite',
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
    // Data disclaimer
    dataDisclaimer: 'Data sourced automatically and may not always be fully accurate. Results are not updated live.',
    // About
    sectionAbout: 'About', privacyAbout: 'Legal & privacy', supportKofi: 'Support on Ko-fi',
    aboutUnofficialTitle: 'Unofficial fan project',
    aboutUnofficialBody: 'Apex is an independent, fan-made app and is not affiliated with, endorsed by, or sponsored by Formula 1, the FIA, or any team, driver, or promoter. Team names, driver names, logos, and colors are the property of their respective owners.',
    aboutStorageTitle: "What's stored on your device",
    aboutStorageBody: "Your language, timezone, theme, layout, accessibility settings, and favourited drivers/teams are saved in your browser's local storage and never leave your device.",
    aboutLocationTitle: 'Location',
    aboutLocationBody: 'The Globe tab can estimate flight distance and cost from your location, only if you tap "Share location". Your coordinates are sent to BigDataCloud for reverse geocoding and are not stored by Apex.',
    aboutAnalyticsTitle: 'Analytics',
    aboutAnalyticsBody: 'Apex uses Vercel Web Analytics, which collects anonymous, aggregated page-view data. It does not use cookies or track individual visitors.',
    aboutDataTitle: 'Schedule, results & standings',
    aboutDataBody: 'Race data is sourced automatically from public sources and may not always be fully accurate. Results and standings are not updated in real time.',
    aboutThirdPartyTitle: 'Third-party services',
    aboutThirdPartyBody: "Apex talks only to its own backend, frankfurter.app (exchange rates), and BigDataCloud (location lookups). None receive personal information beyond what's described above.",
    aboutReportIssue: 'Report an issue',
    aboutCreditsTitle: 'Credits',
    aboutCreditsBody: 'Fonts: Geist, Instrument Serif, JetBrains Mono, and Titillium Web via Google Fonts. Map: TopoJSON. Schedule, results, and standings: Wikipedia, via the apex-backend service. Exchange rates: frankfurter.app. Location lookups: BigDataCloud.',
  },
  zh: {
    // Tabs
    tabNext: '下一场', tabSeason: '赛季', tabGlobe: '地图',
    // TopBar / misc
    live: '实时', nowBtn: '当前', scrollToTop: '回到顶部',
    // Settings
    settings: '设置', done: '完成',
    sectionAppearance: '外观', sectionLanguage: '语言',
    sectionTime: '时间', sectionDisplay: '显示', sectionCinema: '影院',
    sectionAccessibility: '辅助功能',
    reduceMotion: '减弱动态效果', reduceTransparency: '降低透明度',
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
    favourite: '收藏',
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
    // Data disclaimer
    dataDisclaimer: '数据为自动获取，可能不完全准确，比赛结果并非实时更新。',
    // About
    sectionAbout: '关于', privacyAbout: '法律与隐私', supportKofi: '在 Ko-fi 上支持我们',
    aboutUnofficialTitle: '非官方粉丝项目',
    aboutUnofficialBody: 'Apex 是独立的粉丝制作应用，与 Formula 1、FIA 及任何车队、车手或赛事推广方均无关联，也未获得其认可或赞助。车队名称、车手姓名、标志及配色均归其各自所有者所有。',
    aboutStorageTitle: '本地存储的内容',
    aboutStorageBody: '您的语言、时区、主题、布局、辅助功能设置及收藏的车手/车队均保存在浏览器本地存储中，不会离开您的设备。',
    aboutLocationTitle: '位置信息',
    aboutLocationBody: 'Globe 标签页可根据您的位置估算飞行距离和费用，仅在您点击"分享位置"后才会获取。您的坐标会发送至 BigDataCloud 进行反向地理编码，Apex 不会保存该信息。',
    aboutAnalyticsTitle: '统计分析',
    aboutAnalyticsBody: 'Apex 使用 Vercel Web Analytics 收集匿名的聚合页面访问数据，不使用 Cookie，也不追踪个人用户。',
    aboutDataTitle: '赛程、结果与积分榜',
    aboutDataBody: '比赛数据来自公开来源的自动抓取，可能不完全准确，结果与积分榜并非实时更新。',
    aboutThirdPartyTitle: '第三方服务',
    aboutThirdPartyBody: 'Apex 仅与自身后端、frankfurter.app（汇率）及 BigDataCloud（位置查询）通信，均不会获取上述以外的个人信息。',
    aboutReportIssue: '报告问题',
    aboutCreditsTitle: '鸣谢',
    aboutCreditsBody: '字体：Geist、Instrument Serif、JetBrains Mono、Titillium Web（均来自 Google Fonts）。地图：TopoJSON。赛程、结果与积分榜：数据来自 Wikipedia，经 apex-backend 服务提供。汇率：frankfurter.app。位置查询：BigDataCloud。',
  },
  ja: {
    // Tabs
    tabNext: '次戦', tabSeason: 'シーズン', tabGlobe: 'マップ',
    // TopBar / misc
    live: 'ライブ', nowBtn: '現在', scrollToTop: '先頭へ戻る',
    // Settings
    settings: '設定', done: '完了',
    sectionAppearance: '外観', sectionLanguage: '言語',
    sectionTime: '時間', sectionDisplay: '表示', sectionCinema: 'シネマ',
    sectionAccessibility: 'アクセシビリティ',
    reduceMotion: '視差効果を減らす', reduceTransparency: '透明度を下げる',
    clock24: '24時間表示', showTrackLocal: 'サーキット時間を表示',
    layoutDensity: 'レイアウト密度', comfortable: 'ゆったり', compact: 'コンパクト',
    sleepImpact: '睡眠への影響', autoCycle: 'レースを自動切替',
    enterCinema: 'シネマモード', cinemaCountdownHint: 'アンビエントカウントダウン',
    // Timezone sheet
    yourTimezone: 'タイムゾーン',
    // Race header
    grandPrix: 'グランプリ', raceWeekend: 'レースウィークエンド', sprintWeekend: 'スプリントウィークエンド',
    roundOf: '第', outOf: '24戦',
    // Sessions
    sess_fp1: 'FP1', sess_fp2: 'FP2', sess_fp3: 'FP3',
    sess_sq: 'SQ予選', sess_spr: 'スプリント', sess_qual: '予選', sess_race: '決勝',
    sessIn: '開始まで',
    // Track card
    cinemaLabel: 'シネマ',
    // Cinema overlay
    cinemaTapToExit: 'シネマモード · タップで終了',
    atTheCircuit: 'サーキット現地時間',
    // Sleep labels
    sleepDaylight: '日中', sleepEvening: '夕方', sleepPreDawn: '明け方',
    sleepAfterMidnight: '深夜', sleepMidnight: '真夜中',
    // Band labels
    bandFriendly: '快適', bandManageable: 'まずまず', bandDemanding: 'きつい', bandPunishing: '過酷',
    // Sleep bar
    watchWindow: '視聴時間帯',
    yourNightRange: (s, e) => `あなたの夜間 · ${s}:00 — ${e}:00`,
    sessionsInside: (n, t) => `${t}セッション中${n}件が夜間`,
    bestSleep: '睡眠への影響が少ない',
    now: '現在',
    // Countdown
    days: '日', day: '日', hr: '時間', min: '分', sec: '秒',
    // Season
    weekends: '戦', yourDay: 'あなたの日中', yourNight: 'あなたの夜間',
    // Globe
    shareLocation: '位置情報を共有',
    locationPrompt: '位置情報を共有すると、各レースまでのおおよその飛行時間と距離が表示されます。',
    locationDenied: '位置情報へのアクセスが拒否されました。',
    estFlight: '推定飛行時間', fromHome: '自宅から', distance: '距離',
    // Stats (cinema)
    statLaps: '周回数', statLength: 'コース長', statCorners: 'コーナー数',
    statFirstGP: '初開催', statAltitude: '標高', statDirection: '走行方向',
    statLapRecord: 'コースレコード', statMostWins: 'サーキット最多勝',
    statSeasonWinner: 'シーズンチャンピオン',
    inauguralRace: '2026年に初開催',
    dirClockwise: '時計回り', dirAnti: '反時計回り',
    // Share
    shareTitle: (name, round) => `${name} グランプリ 2026`,
    shareText: (round, circuit, date) => `第${round}戦 · ${circuit} · 決勝 ${date}`,
    // Calendar export
    addToCalendar: 'カレンダーに追加',
    // Standings
    standings: 'ランキング',
    driverStandings: 'ドライバー',
    constructorStandings: 'コンストラクター',
    pts: 'PT', wins: '優勝',
    noStandings: 'データはまだありません',
    myFavs: 'マイピック',
    favourite: 'お気に入り',
    noFavs: 'まだ登録がありません — ランキングでドライバーやチームをお気に入り登録しましょう',
    // Results
    seeAll: 'すべて表示',
    tapForResults: 'タップして結果を表示',
    raceFinished: 'レース終了',
    raceResult: 'レース結果',
    qualifyingResult: '予選結果',
    sprintResult: 'スプリント結果',
    sprintQualifyingResult: 'スプリント予選結果',
    // Globe costs
    estCosts: '推定費用',
    ticket3day: '3日間チケット',
    hotelNight: '宿泊（1泊）',
    costsDisclaimer: '概算 · 変動の可能性があります',
    costLabelBudget: '低価格', costLabelMidRange: '中価格帯', costLabelPremium: '高価格帯',
    // Data disclaimer
    dataDisclaimer: 'データは自動取得のため、正確でない場合があります。レース結果はリアルタイムで更新されません。',
    // About
    sectionAbout: 'について', privacyAbout: '法的情報とプライバシー', supportKofi: 'Ko-fiで応援する',
    aboutUnofficialTitle: '非公式のファン制作アプリ',
    aboutUnofficialBody: 'Apexは独立したファン制作アプリであり、Formula 1、FIA、および各チーム・ドライバー・プロモーターとは一切関係なく、公認・後援も受けていません。チーム名、ドライバー名、ロゴ、カラーはそれぞれの権利者に帰属します。',
    aboutStorageTitle: '端末に保存される情報',
    aboutStorageBody: '言語、タイムゾーン、テーマ、レイアウト、アクセシビリティ設定、お気に入りのドライバー/チームはブラウザのローカルストレージに保存され、端末の外には送信されません。',
    aboutLocationTitle: '位置情報',
    aboutLocationBody: 'マップタブでは「位置情報を共有」をタップした場合のみ、位置情報から推定飛行距離と費用を算出します。座標は逆ジオコーディングのためBigDataCloudに送信され、Apexには保存されません。',
    aboutAnalyticsTitle: 'アナリティクス',
    aboutAnalyticsBody: 'ApexはVercel Web Analyticsを使用し、匿名の集計されたページ閲覧データのみを収集します。Cookieの使用や個人の追跡は行いません。',
    aboutDataTitle: 'スケジュール・結果・ランキング',
    aboutDataBody: 'レースデータは公開情報から自動的に取得されており、正確でない場合があります。結果やランキングはリアルタイムで更新されません。',
    aboutThirdPartyTitle: '外部サービス',
    aboutThirdPartyBody: 'Apexが通信するのは自社バックエンド、frankfurter.app（為替レート）、BigDataCloud（位置情報照会）のみです。上記以外の個人情報を受け取ることはありません。',
    aboutReportIssue: '問題を報告する',
    aboutCreditsTitle: 'クレジット',
    aboutCreditsBody: 'フォント：Geist、Instrument Serif、JetBrains Mono、Titillium Web（すべてGoogle Fonts経由）。マップ：TopoJSON。スケジュール・結果・ランキング：Wikipediaのデータをapex-backend経由で使用。為替レート：frankfurter.app。位置情報照会：BigDataCloud。',
  },
};

window.t = function(key, lang) {
  const l = lang && window.I18N[lang] ? lang : 'en';
  const v = window.I18N[l][key];
  if (v !== undefined) return v;
  return window.I18N.en[key] !== undefined ? window.I18N.en[key] : key;
};
