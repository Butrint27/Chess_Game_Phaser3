import Phaser from "phaser";
import { ASSETS } from "../constants/assets";

export default class Preload extends Phaser.Scene {
  constructor() {
    super({ key: 'Preload' });
  }

  preload() {
    this.load.image(ASSETS.BACKGROUND, 'assets/images/chess-background/wood-background-4.jpg');
    this.load.image(ASSETS.CHESS_BOARD, 'assets/images/chess-board/chess-board.jpg');
    this.load.image(ASSETS.MENU_BAR, 'assets/images/menu-bar.png');
    this.load.image(ASSETS.COMPUTER_BUTTON, 'assets/images/computer-button.png');


    //White Pieces
    this.load.image(ASSETS.WHITE_PAWN, 'assets/images/chess-pieces/white-team/White-Pawn.png');
    this.load.image(ASSETS.WHITE_ROOK, 'assets/images/chess-pieces/white-team/White-Rook.png');
    this.load.image(ASSETS.WHITE_KNIGHT, 'assets/images/chess-pieces/white-team/White-Knight.png');
    this.load.image(ASSETS.WHITE_BISHOP, 'assets/images/chess-pieces/white-team/White-Bishop.png');
    this.load.image(ASSETS.WHITE_QUEEN, 'assets/images/chess-pieces/white-team/White-Queen.png');
    this.load.image(ASSETS.WHITE_KING, 'assets/images/chess-pieces/white-team/White-King.png');

    //Black Pieces
    this.load.image(ASSETS.BLACK_PAWN, 'assets/images/chess-pieces/black-team/Black-Pawn.png');
    this.load.image(ASSETS.BLACK_ROOK, 'assets/images/chess-pieces/black-team/Black-Rook.png');
    this.load.image(ASSETS.BLACK_KNIGHT, 'assets/images/chess-pieces/black-team/Black-Knight.png');
    this.load.image(ASSETS.BLACK_BISHOP, 'assets/images/chess-pieces/black-team/Black-Bishop.png');
    this.load.image(ASSETS.BLACK_QUEEN, 'assets/images/chess-pieces/black-team/Black-Queen.png');
    this.load.image(ASSETS.BLACK_KING, 'assets/images/chess-pieces/black-team/Black-King.png');

    //Sound Effects
    this.load.audio(ASSETS.MOVE_SOUND, 'assets/audio/move-self.mp3');
  }

  create() {
    this.scene.start('MainScene');
  }
}
