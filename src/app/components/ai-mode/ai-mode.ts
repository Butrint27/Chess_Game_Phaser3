import { Component, OnDestroy } from '@angular/core';
import EventBus from '../../game/util/event-bus/EventBus';

@Component({
  selector: 'app-ai-mode',
  standalone: true,
  templateUrl: './ai-mode.html',
  styleUrls: ['./ai-mode.css'],
})
export class AiMode implements OnDestroy {
  EventBus = EventBus;

  selectMode(level: 'Easy' | 'Medium' | 'Hard') {
    console.log('Selected difficulty:', level);
    EventBus.emit('AIModeSelected', level);
    EventBus.closeAIModal();
  }

  closeModal() {
    EventBus.closeAIModal();
  }

  ngOnDestroy() {}
}















