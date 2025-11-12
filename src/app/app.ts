import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Game } from "./game/game";
import { AiMode } from "./components/ai-mode/ai-mode";
import { MenuModal } from "./components/menu-modal/menu-modal";



@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Game, AiMode, MenuModal],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('chess-game');
}
