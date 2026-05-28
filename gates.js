// Feature gates — all open while everything is free.
// To lock a feature: flip isPro() to check a stored subscription flag.
// Gate check usage: window.APEX.can('featureName')
(function () {
  const storedD = localStorage.getItem('apex_favs_drivers') || '';
  const storedC = localStorage.getItem('apex_favs_constr')  || '';
  const favD = new Set(storedD.split(',').filter(Boolean));
  const favC = new Set(storedC.split(',').filter(Boolean));

  window.APEX = {
    isPro: () => true,
    can:   () => true,

    favDrivers:     favD,
    favConstructors: favC,

    toggleFavDriver: (code) => {
      favD.has(code) ? favD.delete(code) : favD.add(code);
      try { localStorage.setItem('apex_favs_drivers', [...favD].join(',')); } catch {}
    },
    toggleFavConstructor: (id) => {
      favC.has(id) ? favC.delete(id) : favC.add(id);
      try { localStorage.setItem('apex_favs_constr', [...favC].join(',')); } catch {}
    },
  };
})();
