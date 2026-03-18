let word, guessed, wrongCount, gameOver, hintUsed;
const MAX_WRONG = 6;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function initGame() {
  word = getTodayWord();
  guessed = new Set();
  wrongCount = 0;
  gameOver = false;
  hintUsed = false;

  document.getElementById('message').textContent = '';
  document.getElementById('message').className = '';
  document.getElementById('new-game-btn').style.display = 'none';
  document.getElementById('hint-btn').style.display = '';
  document.getElementById('hint-box').style.display = 'none';
  document.getElementById('date-display').textContent =
    new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // reset hangman parts
  for (let i = 0; i < 6; i++) {
    document.getElementById('part-' + i).style.display = 'none';
  }

  renderWord();
  renderKeyboard();
  updateWrongCount();
}

function renderWord() {
  const display = word.split('').map(ch => guessed.has(ch) ? ch : '_').join(' ');
  document.getElementById('word-display').textContent = display;
}

function renderKeyboard() {
  const kb = document.getElementById('keyboard');
  kb.innerHTML = '';
  LETTERS.forEach(letter => {
    const btn = document.createElement('button');
    btn.textContent = letter;
    btn.className = 'key';
    if (guessed.has(letter)) {
      btn.disabled = true;
      btn.classList.add(word.includes(letter) ? 'correct' : 'wrong');
    }
    btn.onclick = () => guess(letter);
    kb.appendChild(btn);
  });
}

function guess(letter) {
  if (gameOver || guessed.has(letter)) return;
  guessed.add(letter);

  if (!word.includes(letter)) {
    wrongCount++;
    document.getElementById('part-' + (wrongCount - 1)).style.display = '';
  }

  renderWord();
  renderKeyboard();
  updateWrongCount();
  checkEnd();
}

function updateWrongCount() {
  document.getElementById('wrong-count').textContent = `Wrong guesses: ${wrongCount} / ${MAX_WRONG}`;
}

function checkEnd() {
  const won = word.split('').every(ch => guessed.has(ch));
  const lost = wrongCount >= MAX_WRONG;
  if (won) {
    endGame(true);
  } else if (lost) {
    endGame(false);
  }
}

function endGame(won) {
  gameOver = true;
  const msg = document.getElementById('message');
  if (won) {
    msg.textContent = hintUsed ? '🎉 You won (with a hint)! Still counts!' : '🎉 You won!';
    msg.className = 'win';
  } else {
    msg.textContent = `💀 Game over! The word was ${word}`;
    msg.className = 'lose';
  }
  document.getElementById('new-game-btn').style.display = '';
  document.getElementById('hint-btn').style.display = 'none';
  // disable all keys
  document.querySelectorAll('.key').forEach(b => b.disabled = true);
}

function showHint() {
  hintUsed = true;
  const unrevealed = word.split('').filter(ch => !guessed.has(ch));
  if (unrevealed.length === 0) return;
  const hintLetter = unrevealed[Math.floor(Math.random() * unrevealed.length)];
  document.getElementById('hint-box').style.display = 'block';
  document.getElementById('hint-box').textContent = `💡 Hint: Try the letter "${hintLetter}"`;
  // auto-guess the hint letter
  guess(hintLetter);
}

// keyboard support
document.addEventListener('keydown', e => {
  const key = e.key.toUpperCase();
  if (LETTERS.includes(key) && !gameOver) {
    guess(key);
  }
});

initGame();
