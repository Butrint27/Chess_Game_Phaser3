import ChessBoard from "../../objects/ChessBoard";
import ChessAlgorithm from "../chess-algorithm/ChessAlgorithm";

export default class EasyMode {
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
        if (piece.color === "black") score += val;
        else score -= val;
      }
    }
    return score;
  }

  private minimax(depth: number, isMaximizing: boolean): number {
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

          const evalScore = this.minimax(depth - 1, !isMaximizing);

          this.board.board[y][x] = fromPiece;
          this.board.board[mv.y][mv.x] = toPiece;

          best = isMaximizing ? Math.max(best, evalScore) : Math.min(best, evalScore);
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

          const score = this.minimax(1, false); // depth 1 = easy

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







