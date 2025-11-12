// src/game/scenes/MainScene.ts
import Phaser from "phaser";
import { ASSETS } from "../constants/assets";
import ChessBoard from "../objects/ChessBoard";
import ChessAlgorithm from "../util/chess-algorithm/ChessAlgorithm";
import MenuBar from "../objects/MenuBar";
import ComputerButton from "../objects/ComputerButton";
import EventBus from "../util/event-bus/EventBus";
import EasyMode from "../util/ai/EasyMode";
import MediumMode from "../util/ai/MediumMode";
import HardMode from "../util/ai/HardMode";

type AIMode = EasyMode | MediumMode | HardMode | null;

export default class MainScene extends Phaser.Scene {
    private background!: Phaser.GameObjects.Image;
    private chessBoard!: ChessBoard;
    private chessAlgorithm!: ChessAlgorithm;
    private selectedPiece: { x: number; y: number } | null = null;

    private menuBar!: MenuBar;
    private computerButton!: ComputerButton;

    private box1!: Phaser.GameObjects.Rectangle;
    private box2!: Phaser.GameObjects.Rectangle;
    private box3!: Phaser.GameObjects.Rectangle;

    private readonly MOBILE_BREAKPOINT = 1024;
    private aiMode: AIMode = null;

    constructor() { super({ key: "MainScene" }); }

    create() {
        const { width, height } = this.scale;

        // Background
        this.background = this.add.image(0, 0, ASSETS.BACKGROUND).setOrigin(0, 0);
        this.resizeBackground(width, height);

        // Layout boxes
        this.createBoxes(width, height);

        // Chess Board
        this.chessBoard = new ChessBoard(this);
        this.chessBoard.setImage(ASSETS.CHESS_BOARD);
        this.chessBoard.fitToBox(this.box2);
        this.chessBoard.drawGrid();
        this.chessBoard.setupInitialPieces();

        // Chess Algorithm
        this.chessAlgorithm = new ChessAlgorithm(this.chessBoard);

        // Menu and AI Buttons
        this.menuBar = new MenuBar(this);
        this.computerButton = new ComputerButton(this);

        this.updateMenuGroup();
        this.updateGameModeButtons();

        // Pointer handling for chess moves
        this.input.on("pointerdown", async (pointer: Phaser.Input.Pointer) => {
            const board = this.chessBoard;
            const x = Math.floor((pointer.x - board.startX) / board.cellWidth);
            const y = Math.floor((pointer.y - board.startY) / board.cellHeight);
            if (x < 0 || x > 7 || y < 0 || y > 7) return;

            const piece = board.getPiece(x, y);
            const turn = this.chessAlgorithm.getCurrentTurn();

            if (piece && piece.color === turn) {
                const moves = this.chessAlgorithm.getValidMoves(x, y);
                board.clearHighlights();
                board.highlightSelection(x, y);
                board.highlightMoves(moves);
                this.selectedPiece = { x, y };
                return;
            }

            if (this.selectedPiece) {
                const moved = this.chessAlgorithm.movePiece(
                    this.selectedPiece.x,
                    this.selectedPiece.y,
                    x,
                    y
                );

                if (moved) {
                    this.sound.play(ASSETS.MOVE_SOUND, { volume: 0.5 });
                    this.selectedPiece = null;
                    board.clearHighlights();

                    const status = this.chessAlgorithm.isGameOver();
                    if (status.over) { this.handleGameOver(status.winner); return; }

                    await this.playAITurns();
                }
            }
        });

        // AI Mode events
        EventBus.on("AIModeSelected", async (difficulty: "Easy" | "Medium" | "Hard") => {
            switch(difficulty){
                case "Easy": this.aiMode = new EasyMode(this.chessBoard, this.chessAlgorithm); break;
                case "Medium": this.aiMode = new MediumMode(this.chessBoard, this.chessAlgorithm); break;
                case "Hard": this.aiMode = new HardMode(this.chessBoard, this.chessAlgorithm); break;
            }
            if(this.chessAlgorithm.getCurrentTurn() === "black") await this.playAITurns();
        });
        EventBus.on("AIModeDisabled", () => { this.aiMode = null; });

        // Responsive resize
        this.scale.on("resize", () => {
            const { width, height } = this.scale;
            this.resizeBackground(width, height);
            this.updateBoxes(width, height);
            this.chessBoard.fitToBox(this.box2);
            this.chessBoard.drawGrid();
            this.updateMenuGroup();
            this.updateGameModeButtons();
        });
    }

    private async playAITurns() {
        while(this.aiMode && this.chessAlgorithm.getCurrentTurn() === "black") {
            await this.delay(500);
            this.aiMode.play();
            this.sound.play(ASSETS.MOVE_SOUND, { volume: 0.5 });
            this.chessBoard.clearHighlights();

            const status = this.chessAlgorithm.isGameOver();
            if(status.over) { this.handleGameOver(status.winner); break; }
        }
    }

    private delay(ms:number){ return new Promise(res=>setTimeout(res, ms)); }

    private handleGameOver(winner:"white"|"black"|"draw"|null){
        console.log("Game Over! Winner:", winner);
        this.input.enabled = false;
        this.aiMode = null;
    }

    private updateMenuGroup(){
    const width = this.scale.width;
    const boxBounds = this.box1.getBounds();

    const isMobile = width <= this.MOBILE_BREAKPOINT;

    const menuScale = isMobile ? this.menuBar.MOBILE_SCALE : this.menuBar.DESKTOP_SCALE;
    const menuX = boxBounds.centerX;

    // Keep visual vertical centering
    const menuY = isMobile
        ? boxBounds.top + boxBounds.height * 0.5  // center of box for mobile/tablet
        : boxBounds.top + boxBounds.height * this.menuBar.DESKTOP_TOP_OFFSET_RATIO;

    this.menuBar.create(menuX, menuY, menuScale);
}


    private updateGameModeButtons(){
        const width = this.scale.width;
        const boxBounds = this.box3.getBounds();
        const isMobile = width <= this.MOBILE_BREAKPOINT;

        const compScale = isMobile ? this.computerButton.MOBILE_SCALE : this.computerButton.DESKTOP_SCALE;
        const compX = boxBounds.centerX;
        const compY = boxBounds.top + boxBounds.height * (isMobile ? this.computerButton.MOBILE_TOP_OFFSET_RATIO : this.computerButton.DESKTOP_TOP_OFFSET_RATIO);

        this.computerButton.create(compX, compY, compScale);
    }

    private resizeBackground(width:number, height:number){
        const scaleX = width/this.background.width;
        const scaleY = height/this.background.height;
        const scale = Math.max(scaleX, scaleY);
        this.background.setScale(scale).setPosition(0,0);
    }

    private createBoxes(width:number,height:number){
        this.box1 = this.add.rectangle(0,0,0,0,0xff0000,0).setOrigin(0,0).setStrokeStyle(2,0xff0000);
        this.box2 = this.add.rectangle(0,0,0,0,0xff0000,0).setOrigin(0,0).setStrokeStyle(2,0xff0000);
        this.box3 = this.add.rectangle(0,0,0,0,0xff0000,0).setOrigin(0,0).setStrokeStyle(2,0xff0000);
        this.updateBoxes(width,height);
    }

    private updateBoxes(width:number,height:number){
        const verticalLayout = width <= this.MOBILE_BREAKPOINT;
        if(verticalLayout){
            this.box1.setSize(width,height*0.2).setPosition(0,0);
            this.box2.setSize(width,height*0.6).setPosition(0,height*0.2);
            this.box3.setSize(width,height*0.2).setPosition(0,height*0.8);
        } else {
            this.box1.setSize(width*0.2,height).setPosition(0,0);
            this.box2.setSize(width*0.6,height).setPosition(width*0.2,0);
            this.box3.setSize(width*0.2,height).setPosition(width*0.8,0);
        }
    }
}








































