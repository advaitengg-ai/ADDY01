const EMOJI_POOL = ['🐶','🐱','🦊','🐼','🦁','🐸','🐵','🦄','🐙','🦋','🐝','🐢','🦖','🐳','🍕','🎈','🍩','🚀','🌈','🔥','🎸','⚽','🍉','🧩'];

const SIZES = {
  '4x3': { cols: 4, rows: 3 },
  '4x4': { cols: 4, rows: 4 },
  '6x4': { cols: 6, rows: 4 },
};

const board = document.getElementById('board');
const movesEl = document.getElementById('moves');
const timerEl = document.getElementById('timer');
const bestEl = document.getElementById('best');
const restartBtn = document.getElementById('restart');
const difficultyEl = document.getElementById('difficulty');
const winOverlay = document.getElementById('winOverlay');
const winStats = document.getElementById('winStats');
const playAgainBtn = document.getElementById('playAgain');
const confettiCanvas = document.getElementById('confetti');
const ctx = confettiCanvas.getContext('2d');

let currentSize = '4x3';
let cards = [];
let flipped = [];
let matchedCount = 0;
let moves = 0;
let seconds = 0;
let timerInterval = null;
let lockBoard = false;

function shuffle(array) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

function bestKey() {
  return `emoji-match-best-${currentSize}`;
}

function loadBest() {
  const val = localStorage.getItem(bestKey());
  bestEl.textContent = val ? val : '—';
}

function saveBestIfNeeded() {
  const key = bestKey();
  const prev = localStorage.getItem(key);
  const prevMoves = prev ? parseInt(prev.split(' ')[0], 10) : null;
  if (prevMoves === null || moves < prevMoves) {
    localStorage.setItem(key, `${moves} moves / ${formatTime(seconds)}`);
    loadBest();
    return true;
  }
  return false;
}

function startTimer() {
  stopTimer();
  seconds = 0;
  timerEl.textContent = formatTime(seconds);
  timerInterval = setInterval(() => {
    seconds++;
    timerEl.textContent = formatTime(seconds);
  }, 1000);
}

function stopTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null;
}

function buildBoard() {
  const { cols, rows } = SIZES[currentSize];
  const total = cols * rows;
  const pairCount = total / 2;
  const chosen = shuffle(EMOJI_POOL).slice(0, pairCount);
  const deck = shuffle([...chosen, ...chosen]);

  board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  board.innerHTML = '';
  cards = [];
  flipped = [];
  matchedCount = 0;
  moves = 0;
  lockBoard = false;
  movesEl.textContent = '0';
  winOverlay.classList.remove('show');

  deck.forEach((emoji, index) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.emoji = emoji;
    card.dataset.index = index;
    card.innerHTML = `
      <div class="card-face card-front"></div>
      <div class="card-face card-back">${emoji}</div>
    `;
    card.addEventListener('click', () => handleCardClick(card));
    board.appendChild(card);
    cards.push(card);
  });

  loadBest();
  startTimer();
}

function handleCardClick(card) {
  if (lockBoard) return;
  if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
  if (flipped.length === 2) return;

  card.classList.add('flipped');
  flipped.push(card);

  if (flipped.length === 2) {
    moves++;
    movesEl.textContent = moves;
    checkMatch();
  }
}

function checkMatch() {
  const [a, b] = flipped;
  if (a.dataset.emoji === b.dataset.emoji) {
    a.classList.add('matched');
    b.classList.add('matched');
    matchedCount += 2;
    flipped = [];
    if (matchedCount === cards.length) {
      onWin();
    }
  } else {
    lockBoard = true;
    a.classList.add('mismatch');
    b.classList.add('mismatch');
    setTimeout(() => {
      a.classList.remove('flipped', 'mismatch');
      b.classList.remove('flipped', 'mismatch');
      flipped = [];
      lockBoard = false;
    }, 700);
  }
}

function onWin() {
  stopTimer();
  const isNewBest = saveBestIfNeeded();
  winStats.textContent = `${moves} moves in ${formatTime(seconds)}${isNewBest ? ' — new best! 🎊' : ''}`;
  winOverlay.classList.add('show');
  launchConfetti();
}

restartBtn.addEventListener('click', buildBoard);
playAgainBtn.addEventListener('click', buildBoard);

difficultyEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.diff-btn');
  if (!btn) return;
  difficultyEl.querySelectorAll('.diff-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  currentSize = btn.dataset.size;
  buildBoard();
});

// --- Confetti ---
let confettiParticles = [];
let confettiRunning = false;

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function launchConfetti() {
  const colors = ['#ff6b9d', '#c774e8', '#6bd4ff', '#ffd166', '#06d6a0'];
  confettiParticles = Array.from({ length: 140 }, () => ({
    x: Math.random() * confettiCanvas.width,
    y: -20 - Math.random() * confettiCanvas.height * 0.3,
    r: 4 + Math.random() * 5,
    color: colors[Math.floor(Math.random() * colors.length)],
    vx: -2 + Math.random() * 4,
    vy: 2 + Math.random() * 3,
    rotation: Math.random() * 360,
    vr: -6 + Math.random() * 12,
  }));

  if (!confettiRunning) {
    confettiRunning = true;
    requestAnimationFrame(animateConfetti);
  }

  setTimeout(() => {
    confettiParticles = [];
  }, 3200);
}

function animateConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiParticles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.vr;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r);
    ctx.restore();
  });

  if (confettiParticles.length > 0) {
    requestAnimationFrame(animateConfetti);
  } else {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiRunning = false;
  }
}

buildBoard();
