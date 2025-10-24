// Tournament Mode RPS - script.js
document.addEventListener('DOMContentLoaded', () => {
  // DOM
  const weaponBtns = Array.from(document.querySelectorAll('.btn-weapon'));
  const playerScoreEl = document.getElementById('player-score');
  const computerScoreEl = document.getElementById('computer-score');
  const roundNumberEl = document.getElementById('round-number');
  const playerImgEl = document.getElementById('player-img');
  const computerImgEl = document.getElementById('computer-img');
  const previewEl = document.getElementById('preview');
  const resultRow = document.getElementById('result-row');
  const historyList = document.getElementById('history-list');
  const restartBtn = document.getElementById('restart-btn');

  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayMsg = document.getElementById('overlay-msg');
  const overlayRestart = document.getElementById('overlay-restart');

  // Game config
  const choices = ['rock', 'paper', 'scissors'];
  const imgMap = {
    rock: 'https://img.icons8.com/emoji/96/rock-emoji.png',
    paper: 'https://img.icons8.com/emoji/96/page-facing-up.png',
    scissors: 'https://img.icons8.com/emoji/96/scissors-emoji.png'
  };
  const WIN_TARGET = 3; // first to 3 wins
  const MAX_ROUNDS = 5;  // best of 5

  // State
  let round = 1;
  let playerWins = 0;
  let computerWins = 0;
  let rounds = []; // history: {r, player, computer, result}

  // Helpers
  function getComputerChoice() {
    return choices[Math.floor(Math.random() * choices.length)];
  }

  function determineWinner(player, computer) {
    if (player === computer) return 'draw';
    if (
      (player === 'rock' && computer === 'scissors') ||
      (player === 'paper' && computer === 'rock') ||
      (player === 'scissors' && computer === 'paper')
    ) return 'player';
    return 'computer';
  }

  function updateScoreboard() {
    playerScoreEl.textContent = playerWins;
    computerScoreEl.textContent = computerWins;
    roundNumberEl.textContent = `${Math.min(round, MAX_ROUNDS)} / ${MAX_ROUNDS}`;
  }

  function appendHistoryEntry(r, p, c, res) {
    const li = document.createElement('li');
    li.innerHTML = `<span>Round ${r}</span><span>${p} vs ${c}</span><span class="badge">${res.toUpperCase()}</span>`;
    historyList.prepend(li);
  }

  function showOverlay(winner) {
    overlayTitle.textContent = winner === 'player' ? 'You are the Champion! 🏆' : (winner === 'computer' ? 'Computer Wins the Match' : 'Match Ended');
    overlayMsg.textContent = `Final Score — You ${playerWins} : ${computerWins} Computer.`;
    overlay.classList.add('show');
    overlay.setAttribute('aria-hidden','false');
  }

  function resetMatch() {
    round = 1;
    playerWins = 0;
    computerWins = 0;
    rounds = [];
    historyList.innerHTML = '';
    previewEl.classList.remove('show');
    resultRow.textContent = '';
    overlay.classList.remove('show');
    overlay.setAttribute('aria-hidden','true');
    enableButtons(true);
    updateScoreboard();
  }

  function enableButtons(enabled) {
    weaponBtns.forEach(b => {
      b.disabled = !enabled;
    });
  }

  // play a single round
  async function playRound(playerChoice) {
    // disable to prevent spam
    enableButtons(false);
    resultRow.textContent = '';
    previewEl.classList.remove('show');

    // small "thinking" effect for computer
    playerImgEl.src = imgMap[playerChoice];
    computerImgEl.src = imgMap['rock']; // placeholder
    // show preview (images will fade-in via CSS)
    previewEl.classList.add('show');

    // short delay to build anticipation
    await delay(600);

    const computerChoice = getComputerChoice();
    computerImgEl.src = imgMap[computerChoice];

    // determine winner
    const winner = determineWinner(playerChoice, computerChoice);
    if (winner === 'player') {
      playerWins++;
      resultRow.className = 'result-row win';
      resultRow.textContent = 'You Won this Round 🎉';
    } else if (winner === 'computer') {
      computerWins++;
      resultRow.className = 'result-row lose';
      resultRow.textContent = 'You Lost this Round 😞';
    } else {
      resultRow.className = 'result-row draw';
      resultRow.textContent = "It's a Draw 🤝";
    }

    appendHistoryEntry(round, playerChoice, computerChoice, winner || 'draw');
    rounds.push({ r: round, player: playerChoice, computer: computerChoice, result: winner });

    // update round / scoreboard
    round++;
    updateScoreboard();

    // check match over condition (first to WIN_TARGET wins or rounds exhausted)
    if (playerWins >= WIN_TARGET || computerWins >= WIN_TARGET || round > MAX_ROUNDS) {
      // disable and show overlay after a short delay
      await delay(900);
      const matchWinner = playerWins > computerWins ? 'player' : (computerWins > playerWins ? 'computer' : 'draw');
      showOverlay(matchWinner);
      enableButtons(false);
    } else {
      // re-enable for next round after a short delay
      await delay(900);
      enableButtons(true);
    }
  }

  // utility delay
  function delay(ms){ return new Promise(res => setTimeout(res, ms)); }

  // attach events
  weaponBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const choice = btn.getAttribute('data-choice');
      playRound(choice);
    });
    // keyboard accessibility (Enter / Space)
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        btn.click();
      }
    });
  });

  restartBtn.addEventListener('click', resetMatch);
  overlayRestart.addEventListener('click', () => {
    resetMatch();
    overlay.classList.remove('show');
    overlay.setAttribute('aria-hidden','true');
  });

  // init
  resetMatch();
});
