// La sorpresa estuvo disponible 4 días desde su publicación (18/12/2026 15:30, hora de Colombia/Perú, UTC-5).
// Pasada esa fecha se muestra un aviso y no se carga el resto de la página (ni la música).
const EXPIRES_AT = new Date('2026-12-22T15:30:00-05:00');

if (Date.now() >= EXPIRES_AT.getTime()) {
  document.body.innerHTML =
    '<div class="expired">' +
    '<div class="expired-emoji">💌</div>' +
    '<h1>Esta sorpresa ya no está disponible</h1>' +
    '<p>Fue un regalo por tiempo limitado. ¡Gracias por haberla vivido! ❤️</p>' +
    '</div>';
} else {
  const s = document.createElement('script');
  s.src = 'js/main.js';
  document.body.appendChild(s);
}
