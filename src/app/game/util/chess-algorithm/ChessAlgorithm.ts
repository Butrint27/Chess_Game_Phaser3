import ChessBoard, { Piece } from "../../objects/ChessBoard";

type Color = "white" | "black";

export default class ChessAlgorithm {
    private board: ChessBoard;
    private turn: Color;

    private hasKingMoved: Record<Color, boolean> = { white: false, black: false };
    private hasRookMoved: Record<string, boolean> = {}; // key = `${color}-x-y`

    constructor(board: ChessBoard) {
        this.board = board;
        this.turn = "white";
    }

    getCurrentTurn() { return this.turn; }

    switchTurn() { this.turn = this.turn === "white" ? "black" : "white"; }

    movePiece(fromX: number, fromY: number, toX: number, toY: number): boolean {
        const p = this.board.getPiece(fromX, fromY);
        if (!p || p.color !== this.turn) return false;

        const moves = this.getValidMoves(fromX, fromY);
        if (!moves.some(m => m.x === toX && m.y === toY)) return false;

        const target = this.board.getPiece(toX, toY);
        if (target && target.type === "king") return false;

        if (target) this.board.removePiece(toX, toY);

        // ===== CASTLING =====
        if (p.type === "king" && Math.abs(toX - fromX) === 2) {
            const yKing = fromY;
            // king-side
            if (toX === 6) {
                const rook = this.board.getPiece(7, yKing);
                if (rook) this.board.board[yKing][7] = null;
                if (rook) {
                    this.board.board[yKing][5] = rook;
                    rook.sprite.setPosition(
                        this.board.startX + 5 * this.board.cellWidth + this.board.cellWidth / 2,
                        this.board.startY + yKing * this.board.cellHeight + this.board.cellHeight / 2
                    );
                    this.hasRookMoved[`${p.color}-7-${yKing}`] = true;
                }
            }
            // queen-side
            if (toX === 2) {
                const rook = this.board.getPiece(0, yKing);
                if (rook) this.board.board[yKing][0] = null;
                if (rook) {
                    this.board.board[yKing][3] = rook;
                    rook.sprite.setPosition(
                        this.board.startX + 3 * this.board.cellWidth + this.board.cellWidth / 2,
                        this.board.startY + yKing * this.board.cellHeight + this.board.cellHeight / 2
                    );
                    this.hasRookMoved[`${p.color}-0-${yKing}`] = true;
                }
            }
            this.hasKingMoved[p.color] = true;
        }

        // normal move
        this.board.board[fromY][fromX] = null;
        this.board.board[toY][toX] = p;
        p.sprite.setPosition(
            this.board.startX + toX * this.board.cellWidth + this.board.cellWidth / 2,
            this.board.startY + toY * this.board.cellHeight + this.board.cellHeight / 2
        );

        if (p.type === "king") this.hasKingMoved[p.color] = true;
        if (p.type === "rook") this.hasRookMoved[`${p.color}-${fromX}-${fromY}`] = true;

        // pawn promotion
        if (p.type === "pawn" && (toY === 0 || toY === 7)) {
            this.board.removePiece(toX, toY);
            this.board.placePiece(toX, toY, `${p.color}-queen`);
        }

        this.board.clearCheckHighlight();
        this.checkForCheck();

        this.board.clearHighlights();
        this.switchTurn();
        return true;
    }

    private checkForCheck() {
        this.board.clearCheckHighlight();

        const colors: Color[] = ["white", "black"];
        for (const color of colors) {
            const kingPos = this.findKing(color);
            if (!kingPos) continue;

            const inCheck = this.isKingInCheck(color, kingPos.x, kingPos.y);
            if (inCheck) {
                const checkmate = this.isCheckmate(color, kingPos.x, kingPos.y);
                if (checkmate) this.board.highlightCheckmate(kingPos.x, kingPos.y);
                else this.board.highlightCheck(kingPos.x, kingPos.y);
            }
        }
    }

    private findKing(color: Color) {
        for (let y = 0; y < 8; y++) {
            for (let x = 0; x < 8; x++) {
                const p = this.board.getPiece(x, y);
                if (p && p.type === "king" && p.color === color) return { x, y };
            }
        }
        return null;
    }

    private isKingInCheck(color: Color, kingX: number, kingY: number) {
        const opponent: Color = color === "white" ? "black" : "white";
        for (let y = 0; y < 8; y++) {
            for (let x = 0; x < 8; x++) {
                const p = this.board.getPiece(x, y);
                if (p && p.color === opponent) {
                    const moves = this.getValidMoves(x, y, true);
                    if (moves.some(m => m.x === kingX && m.y === kingY)) return true;
                }
            }
        }
        return false;
    }

    private isCheckmate(color: Color, kingX: number, kingY: number) {
        if (!this.isKingInCheck(color, kingX, kingY)) return false;
        for (let y = 0; y < 8; y++) {
            for (let x = 0; x < 8; x++) {
                const p = this.board.getPiece(x, y);
                if (p && p.color === color) {
                    if (this.getValidMoves(x, y).length > 0) return false;
                }
            }
        }
        return true;
    }

    isDraw(): boolean {
        // stalemate
        for (let y = 0; y < 8; y++) {
            for (let x = 0; x < 8; x++) {
                const p = this.board.getPiece(x, y);
                if (p && p.color === this.turn && this.getValidMoves(x, y).length > 0) return false;
            }
        }
        const kingPos = this.findKing(this.turn);
        return kingPos ? !this.isKingInCheck(this.turn, kingPos.x, kingPos.y) : false;
    }

    getValidMoves(x: number, y: number, skipKingSafety = false): { x: number, y: number }[] {
        const p = this.board.getPiece(x, y);
        if (!p) return [];
        const moves: { x: number, y: number }[] = [];
        const dir = p.color === "white" ? -1 : 1;
        const opponent: Color = p.color === "white" ? "black" : "white";

        // ===== PAWN =====
        if (p.type === "pawn") {
            const nextY = y + dir;
            if (nextY >= 0 && nextY <= 7) {
                if (!this.board.getPiece(x, nextY)) moves.push({ x, y: nextY });
                if ((p.color === "white" && y === 6) || (p.color === "black" && y === 1)) {
                    if (!this.board.getPiece(x, nextY) && !this.board.getPiece(x, y + 2 * dir)) moves.push({ x, y: y + 2 * dir });
                }
                if (x > 0) { const t = this.board.getPiece(x - 1, nextY); if (t && t.color === opponent) moves.push({ x: x - 1, y: nextY }); }
                if (x < 7) { const t = this.board.getPiece(x + 1, nextY); if (t && t.color === opponent) moves.push({ x: x + 1, y: nextY }); }
            }
        }

        // ===== KNIGHT =====
        if (p.type === "knight") {
            const offsets = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
            for (const [dx, dy] of offsets) {
                const nx = x + dx, ny = y + dy;
                if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
                    const t = this.board.getPiece(nx, ny);
                    if (!t || t.color === opponent) moves.push({ x: nx, y: ny });
                }
            }
        }

        // ===== ROOK/BISHOP/QUEEN =====
        if (["rook", "bishop", "queen"].includes(p.type)) {
            const dirs: [number, number][] = [];
            if (["rook", "queen"].includes(p.type)) dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
            if (["bishop", "queen"].includes(p.type)) dirs.push([1, 1], [-1, -1], [1, -1], [-1, 1]);
            for (const [dx, dy] of dirs) {
                let nx = x + dx, ny = y + dy;
                while (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
                    const t = this.board.getPiece(nx, ny);
                    if (!t) moves.push({ x: nx, y: ny });
                    else { if (t.color === opponent) moves.push({ x: nx, y: ny }); break; }
                    nx += dx; ny += dy;
                }
            }
        }

        // ===== KING =====
        if (p.type === "king") {
            const dirs = [[1, 0], [1, 1], [1, -1], [-1, 0], [-1, 1], [-1, -1], [0, 1], [0, -1]];
            for (const [dx, dy] of dirs) {
                const nx = x + dx, ny = y + dy;
                if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
                    const t = this.board.getPiece(nx, ny);
                    if (!t || t.color === opponent) moves.push({ x: nx, y: ny });
                }
            }

            // CASTLING
            if (!this.hasKingMoved[p.color] && !skipKingSafety) {
                const yKing = p.color === "white" ? 7 : 0;

                // King side
                const rookK = this.board.getPiece(7, yKing);
                if (rookK && rookK.type === "rook" && !this.hasRookMoved[`${p.color}-7-${yKing}`]) {
                    if (!this.board.getPiece(5, yKing) && !this.board.getPiece(6, yKing)) {
                        if (!this.isKingInCheck(p.color, x, yKing) &&
                            !this.isKingInCheck(p.color, 5, yKing) &&
                            !this.isKingInCheck(p.color, 6, yKing)) {
                            moves.push({ x: 6, y: yKing });
                        }
                    }
                }

                // Queen side
                const rookQ = this.board.getPiece(0, yKing);
                if (rookQ && rookQ.type === "rook" && !this.hasRookMoved[`${p.color}-0-${yKing}`]) {
                    if (!this.board.getPiece(1, yKing) && !this.board.getPiece(2, yKing) && !this.board.getPiece(3, yKing)) {
                        if (!this.isKingInCheck(p.color, x, yKing) &&
                            !this.isKingInCheck(p.color, 2, yKing) &&
                            !this.isKingInCheck(p.color, 3, yKing)) {
                            moves.push({ x: 2, y: yKing });
                        }
                    }
                }
            }
        }

        // ===== FILTER MOVES FOR KING SAFETY =====
        if (!skipKingSafety) {
            const safeMoves: { x: number, y: number }[] = [];
            for (const mv of moves) {
                const target = this.board.getPiece(mv.x, mv.y);
                const from = this.board.getPiece(x, y)!;
                this.board.board[y][x] = null;
                this.board.board[mv.y][mv.x] = from;
                const kingPos = p.type === "king" ? { x: mv.x, y: mv.y } : this.findKing(p.color);
                const safe = kingPos ? !this.isKingInCheck(p.color, kingPos.x, kingPos.y) : true;
                this.board.board[y][x] = from;
                this.board.board[mv.y][mv.x] = target;
                if (safe) safeMoves.push(mv);
            }
            return safeMoves;
        }

        return moves;
    }

    // ================== NEW PUBLIC METHOD ==================
    public isGameOver(): { over: boolean; winner: "white" | "black" | "draw" | null } {
        const whiteKing = this.findKing("white");
        const blackKing = this.findKing("black");

        if (!whiteKing) return { over: true, winner: "black" };
        if (!blackKing) return { over: true, winner: "white" };

        if (whiteKing && this.isCheckmate("white", whiteKing.x, whiteKing.y)) return { over: true, winner: "black" };
        if (blackKing && this.isCheckmate("black", blackKing.x, blackKing.y)) return { over: true, winner: "white" };

        if (this.isDraw()) return { over: true, winner: "draw" };

        return { over: false, winner: null };
    }
}

























