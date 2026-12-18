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
    drumRoll();
    setTimeout(startMusic, 1300); // la canción entra después del redoble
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

function getAudio() {
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// Bombo: seno grave con caída rápida de tono + un golpe corto de ruido
function kick(when, power) {
  const ctx = getAudio();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(170, when);
  osc.frequency.exponentialRampToValueAtTime(42, when + 0.22);
  gain.gain.setValueAtTime(0.9 * power, when);
  gain.gain.exponentialRampToValueAtTime(0.001, when + 0.5);
  osc.connect(gain).connect(ctx.destination);
  osc.start(when);
  osc.stop(when + 0.5);
  noiseHit(when, 0.04, 0.25 * power, 1200);
}

// Caja / redoble: ruido filtrado
function noiseHit(when, dur, vol, freq) {
  const ctx = getAudio();
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, when);
  gain.gain.exponentialRampToValueAtTime(0.001, when + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(when);
}

// Cada toque: “bom” de bombo; los últimos toques suenan más fuertes y con doble golpe
function boomSound(intensity) {
  try {
    const t = getAudio().currentTime;
    kick(t, 0.6 + intensity * 0.4);
    if (intensity >= 0.6) kick(t + 0.13, 0.5);
  } catch (e) { /* sin audio: se ignora */ }
}

// Final: redoble de caja que acelera y cierra con un bombo grande
function drumRoll() {
  try {
    const t = getAudio().currentTime + 0.25;
    for (let i = 0; i < 14; i++) {
      noiseHit(t + i * 0.07, 0.06, 0.15 + i * 0.02, 1800);
    }
    kick(t + 1.0, 1);
    noiseHit(t + 1.0, 0.5, 0.35, 600);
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

// Corazones flotando de fondo
const floatSymbols = ['❤️', '💖', '✨', '🌸'];
setInterval(() => {
  const el = document.createElement('div');
  el.className = 'floating-heart';
  el.textContent = floatSymbols[Math.floor(Math.random() * floatSymbols.length)];
  el.style.left = Math.random() * 100 + 'vw';
  el.style.fontSize = (12 + Math.random() * 18) + 'px';
  el.style.animationDuration = (7 + Math.random() * 5) + 's';
  el.style.setProperty('--sway', (Math.random() * 80 - 40) + 'px');
  el.style.setProperty('--spin', (Math.random() * 60 - 30) + 'deg');
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 12500);
}, 900);

// Las polaroids y la carta aparecen al hacer scroll
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.polaroid, .letter-box, .footer-card').forEach((el) => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});
