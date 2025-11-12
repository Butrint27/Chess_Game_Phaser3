// src/game/objects/ComputerButton.ts
import Phaser from "phaser";
import { ASSETS } from "../constants/assets";
import EventBus from "../util/event-bus/EventBus";

export default class ComputerButton {
  public button!: Phaser.GameObjects.Image;
  public label!: Phaser.GameObjects.Text;

  readonly DESKTOP_SCALE = 0.8;
  readonly DESKTOP_TOP_OFFSET_RATIO = 0.15;
  readonly MOBILE_SCALE = 0.8;
  readonly MOBILE_TOP_OFFSET_RATIO = 0.35;

  constructor(private scene: Phaser.Scene) {}

  create(x: number, y: number, scale: number) {
    // Button
    if (!this.button) {
      this.button = this.scene.add.image(x, y, ASSETS.COMPUTER_BUTTON)
        .setOrigin(0.5)
        .setScale(scale)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => this.button.setTint(0xffffaa))
        .on('pointerout', () => this.button.clearTint())
        .on('pointerup', () => EventBus.openAIModal());
    } else {
      this.button.setPosition(x, y).setScale(scale);
    }

    // Label
    const fontSize = Math.floor(20 * scale);
    if (!this.label) {
      this.label = this.scene.add.text(x, y, "AI Mode", {
        font: `${fontSize}px Arial`,
        color: "#A26F09",
        align: "center"
      }).setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerup', () => EventBus.openAIModal());
    } else {
      this.label.setPosition(x, y).setFontSize(fontSize);
    }
  }
}














