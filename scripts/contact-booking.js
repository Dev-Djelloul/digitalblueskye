/** Page Contact : la page de réservation Google Agenda n’est chargée qu’à la demande (cookies tiers). */
(function () {
  const button = document.getElementById('booking-load');
  const frame = document.getElementById('booking-frame');
  if (!button || !frame) return;
  button.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = frame.dataset.src;
    iframe.title = button.textContent.trim();
    frame.append(iframe);
    frame.hidden = false;
    button.closest('.booking-consent').hidden = true;
  });
})();
