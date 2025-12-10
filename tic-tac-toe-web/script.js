const boardElement = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusElement = document.getElementById('status');
const restartBtn = document.getElementById('restart');

let board = ["", "", "", "", "", "", "", "", ""];
const humanPlayer = 'O';
const aiPlayer = 'X';
let gameOver = false;

// Winning combinations
const winCombos = [
  [0,1,2], [3,4,5], [6,7,8], // rows
  [0,3,6], [1,4,7], [2,5,8], // columns
  [0,4,8], [2,4,6]           // diagonals
];

// Start game
startGame();

function startGame() {
  board.fill("");
  gameOver = false;
  statusElement.textContent = "Your turn";
  cells.forEach(cell => {
    cell.textContent = "";
    cell.addEventListener('click', onCellClick, { once: true });
  });
  restartBtn.addEventListener('click', startGame);
}

function onCellClick(e) {
  const index = e.target.getAttribute('data-index');
  if (gameOver || board[index] !== "") return;

  makeMove(index, humanPlayer);
  if (!gameOver) {
    statusElement.textContent = "AI's turn...";
    setTimeout(() => {
      const aiMoveIndex = bestMove(board);
      makeMove(aiMoveIndex, aiPlayer);
      if (!gameOver) {
        statusElement.textContent = "Your turn";
      }
    }, 500);
  }
}

function makeMove(index, player) {
  board[index] = player;
  cells[index].textContent = player;
  if (checkWin(board, player)) {
    gameOver = true;
    statusElement.textContent = (player === humanPlayer) ? "You win!" : "AI wins!";
    endGame();
  } else if (boardFull(board)) {
    gameOver = true;
    statusElement.textContent = "It's a draw!";
    endGame();
  }
}

function checkWin(board, player) {
  return winCombos.some(combo =>
    combo.every(index => board[index] === player)
  );
}

function boardFull(board) {
  return board.every(cell => cell !== "");
}

function endGame() {
  cells.forEach(cell => cell.removeEventListener('click', onCellClick));
}

// Minimax algorithm with alpha-beta pruning
function minimax(newBoard, isMaximizing, alpha, beta) {
  if (checkWin(newBoard, aiPlayer)) return 10;
  if (checkWin(newBoard, humanPlayer)) return -10;
  if (boardFull(newBoard)) return 0;

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (newBoard[i] === "") {
        newBoard[i] = aiPlayer;
        let evalScore = minimax(newBoard, false, alpha, beta);
        newBoard[i] = "";
        maxEval = Math.max(maxEval, evalScore);
        alpha = Math.max(alpha, evalScore);
        if (beta <= alpha) break;
      }
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (let i = 0; i < 9; i++) {
      if (newBoard[i] === "") {
        newBoard[i] = humanPlayer;
        let evalScore = minimax(newBoard, true, alpha, beta);
        newBoard[i] = "";
        minEval = Math.min(minEval, evalScore);
        beta = Math.min(beta, evalScore);
        if (beta <= alpha) break;
      }
    }
    return minEval;
  }
}

function bestMove(board) {
  let bestScore = -Infinity;
  let move = -1;
  for (let i = 0; i < 9; i++) {
    if (board[i] === "") {
      board[i] = aiPlayer;
      let score = minimax(board, false, -Infinity, Infinity);
      board[i] = "";
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}
