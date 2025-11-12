import Phaser from "phaser";

export type Piece = {
  type: string;
  color: "white" | "black";
  sprite: Phaser.GameObjects.Image;
};

export default class ChessBoard {
  private scene: Phaser.Scene;
  public boardImage!: Phaser.GameObjects.Image;
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private highlights: Phaser.GameObjects.Graphics[] = [];
  private selectionHighlight?: Phaser.GameObjects.Graphics;
  private checkHighlight?: Phaser.GameObjects.Graphics;
  private checkmateHighlight?: Phaser.GameObjects.Graphics;

  public board: (Piece | null)[][] = [];
  public cellWidth!: number;
  public cellHeight!: number;
  public startX!: number;
  public startY!: number;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    for (let y = 0; y < 8; y++) {
      this.board[y] = [];
      for (let x = 0; x < 8; x++) this.board[y][x] = null;
    }
  }

  setImage(texture: string) {
    const { width, height } = this.scene.scale;
    this.boardImage = this.scene.add.image(width / 2, height / 2, texture).setOrigin(0.5, 0.5);
  }

  fitToBox(box: Phaser.GameObjects.Rectangle) {
    const scaleX = box.width / this.boardImage.width;
    const scaleY = box.height / this.boardImage.height;
    const scale = Math.min(scaleX, scaleY);
    this.boardImage.setScale(scale);
    this.boardImage.setPosition(box.x + box.width / 2, box.y + box.height / 2);

    const boardWidth = this.boardImage.displayWidth * 0.87;
    const boardHeight = this.boardImage.displayHeight * 0.87;
    this.cellWidth = boardWidth / 8;
    this.cellHeight = boardHeight / 8;
    this.startX = this.boardImage.x - boardWidth / 2;
    this.startY = this.boardImage.y - boardHeight / 2;

    // reposition pieces
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const p = this.board[y][x];
        if (p) {
          p.sprite.setDisplaySize(this.cellWidth * 0.9, this.cellHeight * 0.9);
          p.sprite.setPosition(
            this.startX + x * this.cellWidth + this.cellWidth / 2,
            this.startY + y * this.cellHeight + this.cellHeight / 2
          );
        }
      }
    }

    if (this.gridGraphics) this.drawGrid();
  }

  drawGrid() {
    if (this.gridGraphics) this.gridGraphics.destroy();
    this.gridGraphics = this.scene.add.graphics();
    this.gridGraphics.lineStyle(1, 0xffffff, 1);

    for (let i = 0; i <= 8; i++) {
      const x = this.startX + i * this.cellWidth;
      this.gridGraphics.moveTo(x, this.startY);
      this.gridGraphics.lineTo(x, this.startY + 8 * this.cellHeight);

      const y = this.startY + i * this.cellHeight;
      this.gridGraphics.moveTo(this.startX, y);
      this.gridGraphics.lineTo(this.startX + 8 * this.cellWidth, y);
    }

    this.gridGraphics.strokePath();
  }

  placePiece(x: number, y: number, key: string) {
    if (this.board[y][x]) {
      this.board[y][x]!.sprite.destroy();
      this.board[y][x] = null;
    }

    const px = this.startX + x * this.cellWidth + this.cellWidth / 2;
    const py = this.startY + y * this.cellHeight + this.cellHeight / 2;
    const sprite = this.scene.add.image(px, py, key).setOrigin(0.5, 0.5);
    sprite.setDisplaySize(this.cellWidth * 0.9, this.cellHeight * 0.9);

    const color: "white" | "black" = key.toLowerCase().includes("white") ? "white" : "black";
    const type = key.split("-").slice(1).join("-") || key;

    this.board[y][x] = { type, color, sprite };
  }

  removePiece(x: number, y: number) {
    if (this.board[y][x]) {
      this.board[y][x]!.sprite.destroy();
      this.board[y][x] = null;
    }
  }

  getPiece(x: number, y: number) {
    return this.board[y][x] || null;
  }

  highlightSelection(x: number, y: number) {
    if (this.selectionHighlight) this.selectionHighlight.destroy();
    this.selectionHighlight = this.scene.add.graphics();
    this.selectionHighlight.fillStyle(0x0000ff, 0.35); // blue selection
    this.selectionHighlight.fillRect(
      this.startX + x * this.cellWidth,
      this.startY + y * this.cellHeight,
      this.cellWidth,
      this.cellHeight
    );
  }

  highlightMoves(moves: { x: number; y: number }[]) {
    this.clearMoveHighlights();
    moves.forEach(m => {
      const g = this.scene.add.graphics();
      g.fillStyle(0x00ffff, 0.35); // cyan for possible moves
      g.fillRect(
        this.startX + m.x * this.cellWidth,
        this.startY + m.y * this.cellHeight,
        this.cellWidth,
        this.cellHeight
      );
      this.highlights.push(g);
    });
  }

  // ================== CHECK/CHECKMATE ==================
  highlightCheck(x: number, y: number) {
    if (this.checkHighlight) this.checkHighlight.destroy();
    if (this.checkmateHighlight) this.checkmateHighlight.destroy();
    this.checkHighlight = this.scene.add.graphics();
    this.checkHighlight.fillStyle(0x8b4513, 1); // brown
    this.checkHighlight.fillRect(
      this.startX + x * this.cellWidth,
      this.startY + y * this.cellHeight,
      this.cellWidth,
      this.cellHeight
    );

    const piece = this.getPiece(x, y);
    if (piece) piece.sprite.setDepth(1);
  }

  highlightCheckmate(x: number, y: number) {
    if (this.checkHighlight) this.checkHighlight.destroy();
    if (this.checkmateHighlight) this.checkmateHighlight.destroy();
    this.checkmateHighlight = this.scene.add.graphics();
    this.checkmateHighlight.fillStyle(0xff0000, 1); // red
    this.checkmateHighlight.fillRect(
      this.startX + x * this.cellWidth,
      this.startY + y * this.cellHeight,
      this.cellWidth,
      this.cellHeight
    );

    const piece = this.getPiece(x, y);
    if (piece) piece.sprite.setDepth(1);
  }

  clearMoveHighlights() {
    this.highlights.forEach(h => h.destroy());
    this.highlights = [];
  }

  clearHighlights() {
    this.clearMoveHighlights();
    if (this.selectionHighlight) {
      this.selectionHighlight.destroy();
      this.selectionHighlight = undefined;
    }
  }

  clearCheckHighlight() {
    if (this.checkHighlight) { this.checkHighlight.destroy(); this.checkHighlight = undefined; }
    if (this.checkmateHighlight) { this.checkmateHighlight.destroy(); this.checkmateHighlight = undefined; }
  }

  setupInitialPieces() {
    const pieceOrder = ["rook","knight","bishop","queen","king","bishop","knight","rook"];
    for (let x = 0; x < 8; x++) {
      this.placePiece(x, 6, "white-pawn");
      this.placePiece(x, 7, `white-${pieceOrder[x]}`);
      this.placePiece(x, 1, "black-pawn");
      this.placePiece(x, 0, `black-${pieceOrder[x]}`);
    }
  }
}




























