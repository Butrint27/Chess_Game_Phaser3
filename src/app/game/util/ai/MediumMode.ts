import ChessBoard from "../../objects/ChessBoard";
import ChessAlgorithm from "../../util/chess-algorithm/ChessAlgorithm";

export default class MediumMode {
  constructor(private board: ChessBoard, private algo: ChessAlgorithm) {}

  private pieceValue(type: string) {
    switch (type) {
      case "pawn": return 1;
      case "knight":
      case "bishop": return 3;
      case "rook": return 5;
      case "queen": return 9;
      case "king": return 1000;
      default: return 0;
    }
  }

  private evaluateBoard(): number {
    let score = 0;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const piece = this.board.getPiece(x, y);
        if (!piece) continue;

        const val = this.pieceValue(piece.type);
        const positional = (3.5 - Math.abs(3.5 - x)) + (3.5 - Math.abs(3.5 - y));
        const total = val + positional * 0.1;

        if (piece.color === "black") score += total;
        else score -= total;
      }
    }
    return score;
  }

  private minimax(depth: number, isMaximizing: boolean, alpha: number, beta: number): number {
    if (depth === 0) return this.evaluateBoard();

    const color = isMaximizing ? "black" : "white";
    let best = isMaximizing ? -Infinity : Infinity;

    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const piece = this.board.getPiece(x, y);
        if (!piece || piece.color !== color) continue;

        const moves = this.algo.getValidMoves(x, y);
        for (const mv of moves) {
          const fromPiece = this.board.getPiece(x, y)!;
          const toPiece = this.board.getPiece(mv.x, mv.y);

          this.board.board[y][x] = null;
          this.board.board[mv.y][mv.x] = fromPiece;

          const evalScore = this.minimax(depth - 1, !isMaximizing, alpha, beta);

          this.board.board[y][x] = fromPiece;
          this.board.board[mv.y][mv.x] = toPiece;

          if (isMaximizing) {
            best = Math.max(best, evalScore);
            alpha = Math.max(alpha, best);
          } else {
            best = Math.min(best, evalScore);
            beta = Math.min(beta, best);
          }

          if (beta <= alpha) break; // pruning
        }
      }
    }
    return best;
  }

  play() {
    let bestMove = null;
    let bestScore = -Infinity;

    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const piece = this.board.getPiece(x, y);
        if (!piece || piece.color !== "black") continue;

        const moves = this.algo.getValidMoves(x, y);
        for (const mv of moves) {
          const fromPiece = this.board.getPiece(x, y)!;
          const toPiece = this.board.getPiece(mv.x, mv.y);

          this.board.board[y][x] = null;
          this.board.board[mv.y][mv.x] = fromPiece;

          const score = this.minimax(2, false, -Infinity, Infinity); // depth 2 = medium

          this.board.board[y][x] = fromPiece;
          this.board.board[mv.y][mv.x] = toPiece;

          if (score > bestScore) {
            bestScore = score;
            bestMove = { from: { x, y }, to: { x: mv.x, y: mv.y } };
          }
        }
      }
    }

    if (bestMove) {
      this.algo.movePiece(bestMove.from.x, bestMove.from.y, bestMove.to.x, bestMove.to.y);
    }
  }
}






