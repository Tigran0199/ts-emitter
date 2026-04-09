type EventMap = Record<string, any[]>;

type Callback<T extends any[]> = (...args: T) => void;

export class Emitter<T extends EventMap = Record<string, any[]>> {
  private events: Map<keyof T, Set<Callback<any>>> = new Map();

  emit<K extends keyof T>(eventName: K, ...args: T[K]): void {
    const callbacks = this.events.get(eventName);
    if (!callbacks) return;

    callbacks.forEach(cb => cb(...args));
  }

  subscribe<K extends keyof T>(
    eventName: K,
    callback: Callback<T[K]>
  ): () => void {
    if (!this.events.has(eventName)) {
      this.events.set(eventName, new Set());
    }

    const callbacks = this.events.get(eventName)!;
    callbacks.add(callback);

    // return unsubscribe function
    return () => {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        this.events.delete(eventName);
      }
    };
  }

  once<K extends keyof T>(
    eventName: K,
    callback: Callback<T[K]>
  ): void {
    const unsubscribe = this.subscribe(eventName, (...args) => {
      callback(...args);
      unsubscribe();
    });
  }

  unsubscribe<K extends keyof T>(
    eventName: K,
    callback?: Callback<T[K]>
  ): void {
    if (!this.events.has(eventName)) return;

    if (!callback) {
      this.events.delete(eventName);
      return;
    }

    const callbacks = this.events.get(eventName)!;
    callbacks.delete(callback);

    if (callbacks.size === 0) {
      this.events.delete(eventName);
    }
  }

  clear(): void {
    this.events.clear();
  }
}