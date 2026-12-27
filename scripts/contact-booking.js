/** Page Contact : affiche la page de réservation Google Agenda dans la langue du site. */
(function () {
  const frame = document.getElementById('booking-frame');
  if (!frame) return;
  const load = () => {
    const src = `${frame.dataset.src}&hl=${document.documentElement.lang === 'en' ? 'en' : 'fr'}`;
    if (frame.src !== src) frame.src = src;
  };
  load();
  new MutationObserver(load).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
