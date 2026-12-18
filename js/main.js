const heartBtn = document.getElementById('heart-btn');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const statusMessage = document.getElementById('status-message');
const introScreen = document.getElementById('intro-screen');
const mainContent = document.getElementById('main-content');
const sealBtn = document.getElementById('seal-btn');
const letterContent = document.getElementById('letter-content');

// Música (YouTube IFrame API). Arranca con el primer toque al corazón.
const VIDEO_ID = '4h0BSep-4xs'; // Melendi - Tu jardín con enanitos (audio)
const musicBtn = document.getElementById('music-btn');
let player = null;
let musicWanted = false;
let musicPlaying = false;

const ytScript = document.createElement('script');
ytScript.src = 'https://www.youtube.com/iframe_api';
document.head.appendChild(ytScript);

window.onYouTubeIframeAPIReady = () => {
  player = new YT.Player('yt-player', {
    width: '200',
    height: '200',
    videoId: VIDEO_ID,
    playerVars: { loop: 1, playlist: VIDEO_ID, playsinline: 1 },
    events: {
      onReady: () => { if (musicWanted) player.playVideo(); },
      onStateChange: (e) => {
        musicPlaying = e.data === YT.PlayerState.PLAYING;
        musicBtn.classList.toggle('paused', !musicPlaying);
      }
    }
  });
};

function startMusic() {
  if (musicWanted) return;
  musicWanted = true;
  musicBtn.hidden = false;
  if (player && player.playVideo) player.playVideo();
}

musicBtn.addEventListener('click', () => {
  if (!player || !player.playVideo) return;
  if (musicPlaying) player.pauseVideo(); else player.playVideo();
});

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

  startMusic();
  boom(Math.min(progress + step, 100) / 100);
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

// Efecto "boom" en cada toque: explosión de partículas, onda, sacudida, sonido y vibración.
// La intensidad crece con el progreso (0..1).
let audioCtx = null;

function boomSound(intensity) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160 + intensity * 60, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.35);
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.4);
  } catch (e) { /* sin audio: se ignora */ }
}

function boom(intensity) {
  const rect = heartBtn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const count = Math.round(16 + intensity * 30);
  const symbols = ['❤️', '✨', '🎉', '💖', '🎈', '🎆'];
  const colors = ['#e11d48', '#fb7185', '#f59e0b', '#ec4899', '#8b5cf6'];

  // onda expansiva
  const ring = document.createElement('div');
  ring.className = 'boom-ring';
  ring.style.left = cx + 'px';
  ring.style.top = cy + 'px';
  document.body.appendChild(ring);
  setTimeout(() => ring.remove(), 700);

  // partículas que salen disparadas desde el corazón
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'boom-particle';
    const angle = Math.random() * Math.PI * 2;
    const dist = 80 + Math.random() * (140 + intensity * 120);
    if (Math.random() > 0.45) {
      p.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      p.style.fontSize = (14 + Math.random() * 14) + 'px';
    } else {
      p.style.width = p.style.height = (6 + Math.random() * 8) + 'px';
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      p.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    }
    p.style.left = cx + 'px';
    p.style.top = cy + 'px';
    p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    p.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
    p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1000);
  }

  // destello y sacudida de pantalla
  document.body.classList.remove('shake');
  void document.body.offsetWidth;
  document.body.classList.add('shake');

  boomSound(intensity);
  if (navigator.vibrate) navigator.vibrate(40 + intensity * 120);
}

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
