import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import Phaser from 'phaser';
import MainScene from './scenes/MainScene';
import Preload from './scenes/Preload';

@Component({
  selector: 'app-game',
  templateUrl: './game.html',
  styleUrls: ['./game.css'],
  imports: []
})
export class Game implements AfterViewInit {
  private game!: Phaser.Game;
  @ViewChild('gameContainer', { static: true }) gameContainer!: ElementRef;

  ngAfterViewInit(): void {
    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      backgroundColor: '#000000',
      parent: this.gameContainer.nativeElement,
      scene: [Preload,MainScene],
      dom: { createContainer: true },

      scale: {
        mode: Phaser.Scale.RESIZE,      // 🔥 Use RESIZE to always match screen
        autoCenter: Phaser.Scale.NO_CENTER,
        width: window.innerWidth,
        height: window.innerHeight,
      },
    };

    this.game = new Phaser.Game(config);
    this.adjustCanvas();
    window.addEventListener('resize', () => this.adjustCanvas());
  }

  private adjustCanvas() {
    if (!this.game) return;

    const canvas = this.game.canvas;

    // Force absolute fullscreen coverage
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.margin = '0';
    canvas.style.padding = '0';
    canvas.style.border = 'none';
  }
}
