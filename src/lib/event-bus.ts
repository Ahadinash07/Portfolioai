// Smart Event Bus — Typed event emitter with BroadcastChannel for multi-tab sync
// Simulates microservices communication inside one app

type EventHandler = (data: any) => void;

interface EventDefinitions {
    resume_uploaded: { userId: string; filename: string };
    interview_completed: { userId: string; interviewId: string; score: number };
    portfolio_published: { userId: string; username: string };
    level_up: { userId: string; oldLevel: string; newLevel: string };
    xp_awarded: { userId: string; amount: number; reason: string };
    badge_unlocked: { userId: string; badge: string };
    test_passed: { userId: string; problemId: string; passRate: number };
    code_analyzed: { userId: string; qualityScore: number };
    profile_viewed: { viewerId: string; profileId: string };
    error_occurred: { source: string; message: string; stack?: string };
    data_synced: { filename: string; action: 'read' | 'write' };
}

type EventName = keyof EventDefinitions;

class EventBus {
    private handlers: Map<string, Set<EventHandler>> = new Map();
    private history: { event: string; data: any; timestamp: number }[] = [];
    private broadcastChannel: BroadcastChannel | null = null;
    private maxHistory = 100;

    constructor() {
        // Initialize BroadcastChannel for multi-tab sync
        if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
            try {
                this.broadcastChannel = new BroadcastChannel('portfolioai-events');
                this.broadcastChannel.onmessage = (event) => {
                    const { name, data } = event.data;
                    // Don't re-broadcast — only handle locally
                    this.handleLocal(name, data);
                };
            } catch {
                // BroadcastChannel not supported
            }
        }
    }

    // Emit an event
    emit<K extends EventName>(event: K, data: EventDefinitions[K]): void {
        this.handleLocal(event, data);

        // Broadcast to other tabs
        if (this.broadcastChannel) {
            try {
                this.broadcastChannel.postMessage({ name: event, data });
            } catch {
                // Silently fail if channel is closed
            }
        }
    }

    // Subscribe to an event
    on<K extends EventName>(event: K, handler: (data: EventDefinitions[K]) => void): () => void {
        if (!this.handlers.has(event)) this.handlers.set(event, new Set());
        this.handlers.get(event)!.add(handler as EventHandler);

        // Return unsubscribe function
        return () => {
            this.handlers.get(event)?.delete(handler as EventHandler);
        };
    }

    // Subscribe once
    once<K extends EventName>(event: K, handler: (data: EventDefinitions[K]) => void): void {
        const unsub = this.on(event, (data) => {
            handler(data);
            unsub();
        });
    }

    // Get event history
    getHistory(event?: EventName, limit: number = 20): typeof this.history {
        let h = this.history;
        if (event) h = h.filter(e => e.event === event);
        return h.slice(-limit);
    }

    // Clear all handlers
    destroy(): void {
        this.handlers.clear();
        this.history = [];
        this.broadcastChannel?.close();
    }

    private handleLocal(event: string, data: any): void {
        // Add to history
        this.history.push({ event, data, timestamp: Date.now() });
        if (this.history.length > this.maxHistory) this.history.shift();

        // Call handlers
        const handlers = this.handlers.get(event);
        if (handlers) {
            for (const handler of handlers) {
                try { handler(data); } catch (e) { console.error(`[EventBus] Error in handler for ${event}:`, e); }
            }
        }
    }
}

// Singleton instance
let busInstance: EventBus | null = null;

export function getEventBus(): EventBus {
    if (!busInstance) busInstance = new EventBus();
    return busInstance;
}

export { EventBus };
export type { EventName, EventDefinitions };
