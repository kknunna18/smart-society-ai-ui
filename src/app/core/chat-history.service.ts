import type { PendingPaymentActionSummary } from './models';

import { Injectable } from '@angular/core';

export interface StoredChatMessage {
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
  paymentAction?: PendingPaymentActionSummary;
}

export interface StoredConversation {
  id: string;
  title: string;
  societyId: number;
  messages: StoredChatMessage[];
  createdAt: string;
  updatedAt: string;
}

const MAX_CONVERSATIONS = 10;

@Injectable({ providedIn: 'root' })
export class ChatHistoryService {
  private storageKey(userId: number, societyId: number): string {
    return `ss_ai_conversations_v1:${userId}:${societyId}`;
  }

  private activeKey(userId: number, societyId: number): string {
    return `ss_ai_active_conversation_v1:${userId}:${societyId}`;
  }

  list(userId: number, societyId: number): StoredConversation[] {
    try {
      const raw = localStorage.getItem(this.storageKey(userId, societyId));
      if (!raw) return [];
      const parsed = JSON.parse(raw) as StoredConversation[];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(c => !!c && typeof c.id === 'string' && Array.isArray(c.messages))
        .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
        .slice(0, MAX_CONVERSATIONS);
    } catch {
      return [];
    }
  }

  activeId(userId: number, societyId: number): string | null {
    try { return localStorage.getItem(this.activeKey(userId, societyId)); }
    catch { return null; }
  }

  setActive(userId: number, societyId: number, conversationId: string): void {
    try { localStorage.setItem(this.activeKey(userId, societyId), conversationId); }
    catch { /* Storage may be disabled; the current in-memory chat still works. */ }
  }

  save(userId: number, societyId: number, conversation: StoredConversation): void {
    const conversations = this.list(userId, societyId).filter(c => c.id !== conversation.id);
    conversations.unshift({ ...conversation, updatedAt: new Date().toISOString() });
    try {
      localStorage.setItem(this.storageKey(userId, societyId), JSON.stringify(conversations.slice(0, MAX_CONVERSATIONS)));
      this.setActive(userId, societyId, conversation.id);
    } catch {
      // Do not interrupt chat if browser storage is full or unavailable.
    }
  }

  readonly limit = MAX_CONVERSATIONS;
}
