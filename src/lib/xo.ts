export type Player = "X" | "O";
export type Cell = Player | null;
export type Board = Cell[];

const WIN_LINES: Array<[number, number, number]> = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function createEmptyBoard(): Board {
  return Array.from({ length: 9 }, () => null);
}

export function getWinner(board: Board): Player | null {
  for (const [a, b, c] of WIN_LINES) {
    const v = board[a];
    if (v && v === board[b] && v === board[c]) return v;
  }
  return null;
}

export function isDraw(board: Board): boolean {
  return !getWinner(board) && board.every((c) => c !== null);
}

export function getAvailableMoves(board: Board): number[] {
  const moves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

function pickWinningMove(board: Board, player: Player): number | null {
  const moves = getAvailableMoves(board);
  for (const idx of moves) {
    const next = board.slice();
    next[idx] = player;
    if (getWinner(next) === player) return idx;
  }
  return null;
}

export function pickComputerMoveHeuristic(board: Board, computer: Player): number {
  const human: Player = computer === "X" ? "O" : "X";

  const win = pickWinningMove(board, computer);
  if (win !== null) return win;

  const block = pickWinningMove(board, human);
  if (block !== null) return block;

  if (board[4] === null) return 4;

  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];

  const sides = [1, 3, 5, 7].filter((i) => board[i] === null);
  if (sides.length) return sides[Math.floor(Math.random() * sides.length)];

  // fallback (shouldn't happen)
  const moves = getAvailableMoves(board);
  return moves[0] ?? 0;
}

