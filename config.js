// config.js — runtime environment config (no build step).
//
// Picks the backend API base by hostname: localhost uses a local backend,
// everything else uses the deployed one. This is the static-app equivalent of
// .env.local / .env.production.
//
// ⚠️ Set API_DEPLOYED to your deployed backend URL.
(function () {
  var API_LOCAL    = 'http://localhost:4000/apex/v1';
  var API_DEPLOYED = 'https://f1calendar-api.vercel.app/apex/v1';

  var host = location.hostname;
  var isLocal = host === 'localhost' || host === '127.0.0.1';

  window.API_BASE = isLocal ? API_LOCAL : API_DEPLOYED;
  window.SEASON_YEAR = '2027';
})();
