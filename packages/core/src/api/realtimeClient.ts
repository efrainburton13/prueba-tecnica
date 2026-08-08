import { Client, type IMessage, type IStompSocket, type StompSubscription } from '@stomp/stompjs';

import { getCoreConfig } from '../config';
import { likeChangedEventSchema, postCreatedEventSchema } from '../domain/schemas';
import type { LikeChangedEvent, PostCreatedEvent, RealtimeStatus } from '../domain/types';

export const TOPIC_LIKES = '/topic/posts.likes';
export const TOPIC_POSTS = '/topic/posts';

export type Unsubscribe = () => void;

export interface RealtimeClientEvents {
  status: RealtimeStatus;

  error: string;
}

type Listener<E extends keyof RealtimeClientEvents> = (payload: RealtimeClientEvents[E]) => void;

export class RealtimeClient {
  private client: Client | null = null;
  private token: string | null = null;
  private status: RealtimeStatus = 'idle';

  private readonly likeListeners = new Set<(event: LikeChangedEvent) => void>();
  private readonly postListeners = new Set<(event: PostCreatedEvent) => void>();
  private readonly statusListeners = new Set<Listener<'status'>>();
  private readonly errorListeners = new Set<Listener<'error'>>();

  private stompSubscriptions: StompSubscription[] = [];

  private pendingTeardown: Promise<void> = Promise.resolve();

  buildUrl(token: string): string {
    const { wsUrl } = getCoreConfig();
    const separator = wsUrl.includes('?') ? '&' : '?';
    return `${wsUrl}${separator}access_token=${encodeURIComponent(token)}`;
  }

  getStatus(): RealtimeStatus {
    return this.status;
  }

  isConnected(): boolean {
    return this.status === 'connected';
  }

  onStatusChange(listener: Listener<'status'>): Unsubscribe {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  onError(listener: Listener<'error'>): Unsubscribe {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  subscribeLikes(callback: (event: LikeChangedEvent) => void): Unsubscribe {
    this.likeListeners.add(callback);
    return () => this.likeListeners.delete(callback);
  }

  subscribePosts(callback: (event: PostCreatedEvent) => void): Unsubscribe {
    this.postListeners.add(callback);
    return () => this.postListeners.delete(callback);
  }

  connect(token: string): void {
    if (this.client && this.token === token) {
      return;
    }
    if (this.client) {
      this.teardown();
    }

    this.token = token;
    this.setStatus('connecting');

    const { reconnectDelayMs } = getCoreConfig();
    const client = new Client({
      webSocketFactory: () => new WebSocket(this.buildUrl(token)) as unknown as IStompSocket,
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: reconnectDelayMs,

      heartbeatIncoming: 10_000,
      heartbeatOutgoing: 10_000,
      onConnect: () => {
        this.setStatus('connected');
        this.attachTopicSubscriptions(client);
      },
      onStompError: (frame) => {
        this.setStatus('error');
        this.emitError(frame.headers['message'] ?? 'Error STOMP sin mensaje');
      },
      onWebSocketError: () => {
        this.setStatus('error');
        this.emitError('Error de transporte WebSocket');
      },
      onWebSocketClose: () => {
        this.clearStompSubscriptions();

        this.setStatus(this.client ? 'reconnecting' : 'idle');
      },
    });

    this.client = client;
    client.activate();
  }

  async disconnect(): Promise<void> {
    this.teardown();
    await this.pendingTeardown;
  }

  private attachTopicSubscriptions(client: Client): void {
    this.clearStompSubscriptions();
    this.stompSubscriptions = [
      client.subscribe(TOPIC_LIKES, (message: IMessage) => {
        const event = this.parse(message.body, likeChangedEventSchema.safeParse.bind(likeChangedEventSchema));
        if (event) {
          this.likeListeners.forEach((listener) => listener(event));
        }
      }),
      client.subscribe(TOPIC_POSTS, (message: IMessage) => {
        const event = this.parse(message.body, postCreatedEventSchema.safeParse.bind(postCreatedEventSchema));
        if (event) {
          this.postListeners.forEach((listener) => listener(event));
        }
      }),
    ];
  }

  private parse<T>(body: string, safeParse: (value: unknown) => { success: boolean; data?: T }): T | null {
    let raw: unknown;
    try {
      raw = JSON.parse(body);
    } catch {
      this.emitError('Mensaje de tiempo real ilegible (JSON inválido)');
      return null;
    }
    const result = safeParse(raw);
    if (!result.success || result.data === undefined) {
      this.emitError('Mensaje de tiempo real que no cumple el contrato');
      return null;
    }
    return result.data;
  }

  private clearStompSubscriptions(): void {
    this.stompSubscriptions.forEach((subscription) => {
      try {
        subscription.unsubscribe();
      } catch {
      }
    });
    this.stompSubscriptions = [];
  }

  private teardown(): void {
    const client = this.client;
    this.client = null;
    this.token = null;
    this.clearStompSubscriptions();
    this.setStatus('idle');
    if (!client) {
      return;
    }

    this.pendingTeardown = this.pendingTeardown
      .then(() => client.deactivate())
      .then(() => undefined)
      .catch(() => undefined);
  }

  private setStatus(status: RealtimeStatus): void {
    if (this.status === status) {
      return;
    }
    this.status = status;
    this.statusListeners.forEach((listener) => listener(status));
  }

  private emitError(message: string): void {
    this.errorListeners.forEach((listener) => listener(message));
  }
}

export const realtimeClient = new RealtimeClient();
