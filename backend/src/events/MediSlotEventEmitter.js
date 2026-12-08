import { EventEmitter } from 'node:events';

export class MediSlotEventEmitter extends EventEmitter {
  constructor() {
    super({ captureRejections: true });
    this.on('error', (error, eventName) => {
      console.error(`[EventEmitter] Listener error${eventName ? ` for ${String(eventName)}` : ''}:`, error);
    });
  }

  emit(eventName, ...args) {
    try {
      return super.emit(eventName, ...args);
    } catch (error) {
      super.emit('error', error, eventName);
      return false;
    }
  }
}

export const eventEmitter = new MediSlotEventEmitter();
