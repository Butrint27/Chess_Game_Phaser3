import ChessBoard from "../../objects/ChessBoard";
import ChessAlgorithm from "../chess-algorithm/ChessAlgorithm";

export default class HardMode {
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

  // ♟️ Board evaluation function — measures strength of board position
  private evaluateBoard(): number {
    let score = 0;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const piece = this.board.getPiece(x, y);
        if (!piece) continue;

        const base = this.pieceValue(piece.type);
        const centerControl = (3.5 - Math.abs(3.5 - x)) + (3.5 - Math.abs(3.5 - y));
        const aggression = piece.color === "black" ? y * 0.25 : (7 - y) * 0.25;

        // Reward forward pawns and active positions
        let value = base + centerControl * 0.1 + aggression * 0.2;

        // Encourage aggressive positioning for black
        if (piece.color === "black" && (piece.type === "queen" || piece.type === "rook" || piece.type === "bishop")) {
          value += 0.3; // more active pieces = higher score
        }

        if (piece.color === "black") score += value;
        else score -= value;
      }
    }
    return score;
  }

  // 🔍 Minimax with Alpha-Beta pruning (depth search)
  private minimax(depth: number, isMaximizing: boolean, alpha: number, beta: number): number {
    if (depth === 0) return this.evaluateBoard();

    const color = isMaximizing ? "black" : "white";
    let bestScore = isMaximizing ? -Infinity : Infinity;

    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const piece = this.board.getPiece(x, y);
        if (!piece || piece.color !== color) continue;

        const moves = this.algo.getValidMoves(x, y);
        for (const mv of moves) {
          const fromPiece = this.board.getPiece(x, y)!;
          const toPiece = this.board.getPiece(mv.x, mv.y);

          // Make move
          this.board.board[y][x] = null;
          this.board.board[mv.y][mv.x] = fromPiece;

          const evalScore = this.minimax(depth - 1, !isMaximizing, alpha, beta);

          // Undo move
          this.board.board[y][x] = fromPiece;
          this.board.board[mv.y][mv.x] = toPiece;

          if (isMaximizing) {
            bestScore = Math.max(bestScore, evalScore);
            alpha = Math.max(alpha, bestScore);
          } else {
            bestScore = Math.min(bestScore, evalScore);
            beta = Math.min(beta, bestScore);
          }

          if (beta <= alpha) break; // prune bad branches
        }
      }
    }

    return bestScore;
  }

  // 🧩 Main play logic — pick the best move after analyzing several turns ahead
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

          // Simulate move
          this.board.board[y][x] = null;
          this.board.board[mv.y][mv.x] = fromPiece;

          const score = this.minimax(3, false, -Infinity, Infinity); // depth 3 = strong AI

          // Undo move
          this.board.board[y][x] = fromPiece;
          this.board.board[mv.y][mv.x] = toPiece;

          // Add small random factor for unpredictability
          const randomness = Math.random() * 0.05;
          const totalScore = score + randomness;

          if (totalScore > bestScore) {
            bestScore = totalScore;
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










