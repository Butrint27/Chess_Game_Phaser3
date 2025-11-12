// src/game/objects/MenuBar.ts
import Phaser from "phaser";
import { ASSETS } from "../constants/assets";
import EventBus from "../util/event-bus/EventBus";

export default class MenuBar {
  public button!: Phaser.GameObjects.Image;

  // Original design scales and offsets
  readonly DESKTOP_SCALE = 0.5;
  readonly DESKTOP_TOP_OFFSET_RATIO = 0.15;
  readonly MOBILE_SCALE = 0.7;
  readonly MOBILE_TOP_OFFSET_RATIO = 0.05;

  constructor(private scene: Phaser.Scene) {}

  create(x: number, y: number, scale: number) {
    if (!this.button) {
      this.button = this.scene.add.image(x, y, ASSETS.MENU_BAR)
        .setOrigin(0.5)
        .setScale(scale)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => this.button.setTint(0xffffaa))  // hover effect
        .on('pointerout', () => this.button.clearTint())
        .on('pointerup', () => EventBus.openMenuModal());         // opens menu-modal
    } else {
      this.button.setPosition(x, y).setScale(scale);
    }
  }
}












