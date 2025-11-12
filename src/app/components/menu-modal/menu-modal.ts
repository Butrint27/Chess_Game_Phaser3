import { Component, signal } from '@angular/core';
import EventBus from '../../game/util/event-bus/EventBus';

@Component({
  selector: 'app-menu-modal',
  templateUrl: './menu-modal.html',
  styleUrls: ['./menu-modal.css'],
  standalone: true,
})
export class MenuModal {
  soundEnabled = signal(true);
  protected readonly EventBus = EventBus;

  toggleSound() {
    this.soundEnabled.set(!this.soundEnabled());
    console.log('Sound toggled:', this.soundEnabled());
  }

  closeModal() {
    EventBus.closeMenuModal();
  }
}




