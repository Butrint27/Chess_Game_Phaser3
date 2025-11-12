type EventHandler = (...args: any[]) => void;

export default class EventBus {
  private static events: { [key: string]: EventHandler[] } = {};

  private static menuModalVisible = false;
  private static aiModalVisible = false;

  // Generic event methods
  static on(event: string, handler: EventHandler) {
    if (!this.events[event]) this.events[event] = [];
    this.events[event].push(handler);
  }

  static off(event: string, handler: EventHandler) {
    if (!this.events[event]) return;
    this.events[event] = this.events[event].filter(h => h !== handler);
  }

  static emit(event: string, ...args: any[]) {
    if (!this.events[event]) return;
    this.events[event].forEach(h => h(...args));
  }

  // --- MENU MODAL ---
  static openMenuModal() {
    if (!this.menuModalVisible) {
      this.menuModalVisible = true;
      this.emit('MenuModalChanged', true);
    }
  }

  static closeMenuModal() {
    if (this.menuModalVisible) {
      this.menuModalVisible = false;
      this.emit('MenuModalChanged', false);
    }
  }

  static showMenuModal() {
    return this.menuModalVisible;
  }

  // --- AI MODE MODAL ---
  static openAIModal() {
    if (!this.aiModalVisible) {
      this.aiModalVisible = true;
      this.emit('AIModalChanged', true);
    }
  }

  static closeAIModal() {
    if (this.aiModalVisible) {
      this.aiModalVisible = false;
      this.emit('AIModalChanged', false);
    }
  }

  static showAIModal() {
    return this.aiModalVisible;
  }
}















