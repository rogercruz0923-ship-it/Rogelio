const heartBtn = document.getElementById('heart-btn');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const statusMessage = document.getElementById('status-message');
const introScreen = document.getElementById('intro-screen');
const mainContent = document.getElementById('main-content');
const sealBtn = document.getElementById('seal-btn');
const letterContent = document.getElementById('letter-content');

let progress = 0;
const step = 20;

const messages = [
  'Toca el corazón varias veces para cargar tu sorpresa...',
  '¡Eso! Sigue tocando, ya casi empieza...',
  '¡Vas por la mitad! Un poco más...',
  '¡Ya casi está listo! Un par de toques más...',
  '¡Último toque para abrir tu regalo! 🎁'
];

heartBtn.addEventListener('click', () => {
  if (progress >= 100) return;

  progress = Math.min(progress + step, 100);

  heartBtn.classList.remove('pulse');
  void heartBtn.offsetWidth; // reinicia la animación
  heartBtn.classList.add('pulse');

  progressFill.style.width = progress + '%';
  progressText.textContent = progress + '% completado';

  const msgIndex = Math.min(Math.floor(progress / step), messages.length - 1);
  statusMessage.textContent = messages[msgIndex];

  if (progress === 100) {
    statusMessage.textContent = '¡Sorpresa desbloqueada! 🎉';
    launchConfetti();
    setTimeout(() => {
      introScreen.classList.add('hidden');
      mainContent.classList.add('visible');
    }, 700);
  }
});

sealBtn.addEventListener('click', () => {
  sealBtn.style.display = 'none';
  letterContent.classList.add('open');
  launchConfetti();
});

function launchConfetti() {
  const colors = ['#e11d48', '#fb7185', '#f59e0b', '#ec4899', '#8b5cf6'];
  for (let i = 0; i < 45; i++) {
    const confetti = document.createElement('div');
    confetti.classList.add('confetti');
    confetti.style.left = Math.random() * 100 + 'vw';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
    confetti.style.opacity = Math.random();
    confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 4000);
  }
}
