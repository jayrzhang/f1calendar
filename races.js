// 2026 race calendar — plausible dates / session times. All session timestamps
// are written in the circuit's LOCAL time (with offset) so we can render either
// "track local" or any user timezone via Intl.
//
// Sprint weekend session shape:
//   Fri: Practice 1, Sprint Qualifying
//   Sat: Sprint, Qualifying
//   Sun: Race
// Standard weekend:
//   Fri: Practice 1, Practice 2
//   Sat: Practice 3, Qualifying
//   Sun: Race
const stdSessions = (fri, sat, sun, off) => [
  { k: 'fp1',  name: 'Practice 1',  t: `${fri}T13:30:00${off}` },
  { k: 'fp2',  name: 'Practice 2',  t: `${fri}T17:00:00${off}` },
  { k: 'fp3',  name: 'Practice 3',  t: `${sat}T12:30:00${off}` },
  { k: 'qual', name: 'Qualifying',  t: `${sat}T16:00:00${off}` },
  { k: 'race', name: 'Race',        t: `${sun}T15:00:00${off}` },
];
const sprSessions = (fri, sat, sun, off) => [
  { k: 'fp1',  name: 'Practice 1',       t: `${fri}T12:30:00${off}` },
  { k: 'sq',   name: 'Sprint Qualifying',t: `${fri}T16:30:00${off}` },
  { k: 'spr',  name: 'Sprint',           t: `${sat}T12:00:00${off}` },
  { k: 'qual', name: 'Qualifying',       t: `${sat}T16:00:00${off}` },
  { k: 'race', name: 'Race',             t: `${sun}T15:00:00${off}` },
];

window.RACES = [
  { id:'aus', round:1,  country:'Australia',     city:'Melbourne',   circuit:'Albert Park',         tz:'Australia/Melbourne',
    lat:-37.85, lng:144.97, off:'+11:00', hue:188, sprint:false,
    sessions: stdSessions('2026-03-06','2026-03-07','2026-03-08','+11:00') },
  { id:'chn', round:2,  country:'China',         city:'Shanghai',    circuit:'Shanghai International', tz:'Asia/Shanghai',
    lat:31.34, lng:121.22, off:'+08:00', hue:14,  sprint:true,
    sessions: sprSessions('2026-03-13','2026-03-14','2026-03-15','+08:00') },
  { id:'jpn', round:3,  country:'Japan',         city:'Suzuka',      circuit:'Suzuka Circuit',      tz:'Asia/Tokyo',
    lat:34.84, lng:136.54, off:'+09:00', hue:340, sprint:false,
    sessions: stdSessions('2026-03-27','2026-03-28','2026-03-29','+09:00') },
  { id:'bhr', round:4,  country:'Bahrain',       city:'Sakhir',      circuit:'Bahrain International', tz:'Asia/Bahrain',
    lat:26.03, lng:50.51, off:'+03:00', hue:28,  sprint:false,
    sessions: [
      { k:'fp1', name:'Practice 1', t:'2026-04-10T14:30:00+03:00' },
      { k:'fp2', name:'Practice 2', t:'2026-04-10T18:00:00+03:00' },
      { k:'fp3', name:'Practice 3', t:'2026-04-11T15:30:00+03:00' },
      { k:'qual',name:'Qualifying', t:'2026-04-11T19:00:00+03:00' },
      { k:'race',name:'Race',       t:'2026-04-12T18:00:00+03:00' },
    ] },
  { id:'sau', round:5,  country:'Saudi Arabia',  city:'Jeddah',      circuit:'Jeddah Corniche',     tz:'Asia/Riyadh',
    lat:21.63, lng:39.10, off:'+03:00', hue:48,  sprint:false,
    sessions: [
      { k:'fp1', name:'Practice 1', t:'2026-04-17T16:30:00+03:00' },
      { k:'fp2', name:'Practice 2', t:'2026-04-17T20:00:00+03:00' },
      { k:'fp3', name:'Practice 3', t:'2026-04-18T16:30:00+03:00' },
      { k:'qual',name:'Qualifying', t:'2026-04-18T20:00:00+03:00' },
      { k:'race',name:'Race',       t:'2026-04-19T20:00:00+03:00' },
    ] },
  { id:'mia', round:6,  country:'United States', city:'Miami',       circuit:'Miami International', tz:'America/New_York',
    lat:25.96, lng:-80.24, off:'-04:00', hue:175, sprint:true,
    sessions: sprSessions('2026-05-01','2026-05-02','2026-05-03','-04:00') },
  { id:'can', round:7,  country:'Canada',        city:'Montréal',    circuit:'Gilles-Villeneuve',   tz:'America/Toronto',
    lat:45.50, lng:-73.52, off:'-04:00', hue:208, sprint:true,
    sessions: sprSessions('2026-05-22','2026-05-23','2026-05-24','-04:00') },
  { id:'mon', round:8,  country:'Monaco',        city:'Monte Carlo', circuit:'Circuit de Monaco',   tz:'Europe/Monaco',
    lat:43.73, lng:7.42,  off:'+02:00', hue:355, sprint:false,
    sessions: stdSessions('2026-06-05','2026-06-06','2026-06-07','+02:00') },
  { id:'esp', round:9,  country:'Spain',         city:'Barcelona',   circuit:'Circuit de Barcelona-Catalunya', tz:'Europe/Madrid',
    lat:41.57, lng:2.26,  off:'+02:00', hue:32,  sprint:false,
    sessions: stdSessions('2026-06-12','2026-06-13','2026-06-14','+02:00') },
  { id:'aut', round:10, country:'Austria',       city:'Spielberg',   circuit:'Red Bull Ring',       tz:'Europe/Vienna',
    lat:47.22, lng:14.76, off:'+02:00', hue:130, sprint:false,
    sessions: stdSessions('2026-06-26','2026-06-27','2026-06-28','+02:00') },
  { id:'gbr', round:11, country:'United Kingdom',city:'Silverstone', circuit:'Silverstone Circuit', tz:'Europe/London',
    lat:52.07, lng:-1.01, off:'+01:00', hue:158, sprint:false,
    sessions: stdSessions('2026-07-03','2026-07-04','2026-07-05','+01:00') },
  { id:'bel', round:12, country:'Belgium',       city:'Spa',         circuit:'Spa-Francorchamps',   tz:'Europe/Brussels',
    lat:50.44, lng:5.97,  off:'+02:00', hue:248, sprint:true,
    sessions: sprSessions('2026-07-17','2026-07-18','2026-07-19','+02:00') },
  { id:'hun', round:13, country:'Hungary',       city:'Budapest',    circuit:'Hungaroring',         tz:'Europe/Budapest',
    lat:47.58, lng:19.25, off:'+02:00', hue:288, sprint:false,
    sessions: stdSessions('2026-07-24','2026-07-25','2026-07-26','+02:00') },
  { id:'ned', round:14, country:'Netherlands',   city:'Zandvoort',   circuit:'Circuit Zandvoort',   tz:'Europe/Amsterdam',
    lat:52.39, lng:4.54,  off:'+02:00', hue:22,  sprint:false,
    sessions: stdSessions('2026-08-21','2026-08-22','2026-08-23','+02:00') },
  { id:'ita', round:15, country:'Italy',         city:'Monza',       circuit:'Autodromo di Monza',  tz:'Europe/Rome',
    lat:45.62, lng:9.28,  off:'+02:00', hue:5,   sprint:false,
    sessions: stdSessions('2026-09-04','2026-09-05','2026-09-06','+02:00') },
  { id:'spa', round:16, country:'Spain',         city:'Madrid',      circuit:'Madring',             tz:'Europe/Madrid',
    lat:40.42, lng:-3.70, off:'+02:00', hue:42,  sprint:false,
    sessions: stdSessions('2026-09-11','2026-09-12','2026-09-13','+02:00') },
  { id:'azb', round:17, country:'Azerbaijan',    city:'Baku',        circuit:'Baku City Circuit',   tz:'Asia/Baku',
    lat:40.37, lng:49.85, off:'+04:00', hue:172, sprint:false,
    sessions: stdSessions('2026-09-25','2026-09-26','2026-09-27','+04:00') },
  { id:'sgp', round:18, country:'Singapore',     city:'Singapore',   circuit:'Marina Bay',          tz:'Asia/Singapore',
    lat:1.29, lng:103.86, off:'+08:00', hue:295, sprint:false,
    sessions: [
      { k:'fp1', name:'Practice 1', t:'2026-10-09T17:30:00+08:00' },
      { k:'fp2', name:'Practice 2', t:'2026-10-09T21:00:00+08:00' },
      { k:'fp3', name:'Practice 3', t:'2026-10-10T17:30:00+08:00' },
      { k:'qual',name:'Qualifying', t:'2026-10-10T21:00:00+08:00' },
      { k:'race',name:'Race',       t:'2026-10-11T20:00:00+08:00' },
    ] },
  { id:'usa', round:19, country:'United States', city:'Austin',      circuit:'Circuit of the Americas', tz:'America/Chicago',
    lat:30.13, lng:-97.64, off:'-05:00', hue:18, sprint:true,
    sessions: sprSessions('2026-10-23','2026-10-24','2026-10-25','-05:00') },
  { id:'mex', round:20, country:'Mexico',        city:'Mexico City', circuit:'Autódromo Hermanos Rodríguez', tz:'America/Mexico_City',
    lat:19.40, lng:-99.09, off:'-06:00', hue:118, sprint:false,
    sessions: stdSessions('2026-10-30','2026-10-31','2026-11-01','-06:00') },
  { id:'bra', round:21, country:'Brazil',        city:'São Paulo',   circuit:'Interlagos',          tz:'America/Sao_Paulo',
    lat:-23.70, lng:-46.69, off:'-03:00', hue:88, sprint:true,
    sessions: sprSessions('2026-11-06','2026-11-07','2026-11-08','-03:00') },
  { id:'vgs', round:22, country:'United States', city:'Las Vegas',   circuit:'Las Vegas Strip',     tz:'America/Los_Angeles',
    lat:36.12, lng:-115.17, off:'-08:00', hue:268, sprint:false,
    sessions: [
      { k:'fp1', name:'Practice 1', t:'2026-11-19T17:30:00-08:00' },
      { k:'fp2', name:'Practice 2', t:'2026-11-19T21:00:00-08:00' },
      { k:'fp3', name:'Practice 3', t:'2026-11-20T17:30:00-08:00' },
      { k:'qual',name:'Qualifying', t:'2026-11-20T21:00:00-08:00' },
      { k:'race',name:'Race',       t:'2026-11-21T20:00:00-08:00' },
    ] },
  { id:'qat', round:23, country:'Qatar',         city:'Lusail',      circuit:'Lusail International',tz:'Asia/Qatar',
    lat:25.49, lng:51.45, off:'+03:00', hue:55,  sprint:true,
    sessions: [
      { k:'fp1', name:'Practice 1',        t:'2026-11-27T13:30:00+03:00' },
      { k:'sq',  name:'Sprint Qualifying', t:'2026-11-27T17:30:00+03:00' },
      { k:'spr', name:'Sprint',            t:'2026-11-28T14:00:00+03:00' },
      { k:'qual',name:'Qualifying',        t:'2026-11-28T18:00:00+03:00' },
      { k:'race',name:'Race',              t:'2026-11-29T19:00:00+03:00' },
    ] },
  { id:'abu', round:24, country:'United Arab Emirates', city:'Abu Dhabi', circuit:'Yas Marina',     tz:'Asia/Dubai',
    lat:24.47, lng:54.60, off:'+04:00', hue:208, sprint:false,
    sessions: [
      { k:'fp1', name:'Practice 1', t:'2026-12-04T13:30:00+04:00' },
      { k:'fp2', name:'Practice 2', t:'2026-12-04T17:00:00+04:00' },
      { k:'fp3', name:'Practice 3', t:'2026-12-05T14:30:00+04:00' },
      { k:'qual',name:'Qualifying', t:'2026-12-05T18:00:00+04:00' },
      { k:'race',name:'Race',       t:'2026-12-06T17:00:00+04:00' },
    ] },
];


// Simple stripe palettes per country flag — used as a compact "tab" icon next
// to the race title. We approximate each flag as 2-4 horizontal or vertical
// color bars; details (symbols/crosses) are intentionally dropped so the chip
// reads at small sizes and stays consistent with the cinematic style.
window.FLAGS = {
  aus: { c: ['#012169', '#FFFFFF', '#E4002B'], o: 'h' },
  chn: { c: ['#DE2910', '#FFDE00'],            o: 'h' },
  jpn: { c: ['#FFFFFF', '#BC002D', '#FFFFFF'], o: 'h' },
  bhr: { c: ['#FFFFFF', '#CE1126'],            o: 'v' },
  sau: { c: ['#006C35', '#FFFFFF'],            o: 'h' },
  mia: { c: ['#B22234', '#FFFFFF', '#3C3B6E'], o: 'h' },
  can: { c: ['#FF0000', '#FFFFFF', '#FF0000'], o: 'v' },
  mon: { c: ['#CE1126', '#FFFFFF'],            o: 'h' },
  esp: { c: ['#AA151B', '#F1BF00', '#AA151B'], o: 'h' },
  aut: { c: ['#ED2939', '#FFFFFF', '#ED2939'], o: 'h' },
  gbr: { c: ['#012169', '#FFFFFF', '#C8102E'], o: 'h' },
  bel: { c: ['#000000', '#FAE042', '#ED2939'], o: 'v' },
  hun: { c: ['#CE2939', '#FFFFFF', '#477050'], o: 'h' },
  ned: { c: ['#AE1C28', '#FFFFFF', '#21468B'], o: 'h' },
  ita: { c: ['#008C45', '#FFFFFF', '#CD212A'], o: 'v' },
  spa: { c: ['#AA151B', '#F1BF00', '#AA151B'], o: 'h' },
  azb: { c: ['#00B5E2', '#EF3340', '#509E2F'], o: 'h' },
  sgp: { c: ['#EF3340', '#FFFFFF'],            o: 'h' },
  usa: { c: ['#B22234', '#FFFFFF', '#3C3B6E'], o: 'h' },
  mex: { c: ['#006847', '#FFFFFF', '#CE1126'], o: 'v' },
  bra: { c: ['#009C3B', '#FFDF00', '#002776'], o: 'h' },
  vgs: { c: ['#B22234', '#FFFFFF', '#3C3B6E'], o: 'h' },
  qat: { c: ['#8A1538', '#FFFFFF'],            o: 'v' },
  abu: { c: ['#00732F', '#FFFFFF', '#000000', '#FF0000'], o: 'h' },
};
