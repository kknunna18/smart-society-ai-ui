import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { SocietyContextService } from '../core/society-context.service';
import { AiConversationMessageResponse, AiConversationSummary } from '../core/models';

type VoiceEvent = { type: string; [key: string]: any };

@Component({
  selector: 'ss-voice-assistant',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, RouterLink],
  template: `
    <main class="voice-page">
      <a routerLink="/app/assistant" class="back-link">← Back to text assistant</a>
      <section class="voice-layout">
      <section class="voice-card">
        <div class="eyebrow">SMART SOCIETY AI · REALTIME VOICE</div>
        <div class="assistant-avatar" [class.active]="connected()" [class.connecting]="connecting()" role="img" aria-label="Smart Society AI voice assistant avatar">
          <div class="avatar-halo"></div>
          <img class="avatar-art" src="/assets/voice-assistant-avatar.jpg" alt="South Indian AI assistant wearing a green saree and headset" />
          <span class="avatar-status"><span></span>{{connected() ? "LIVE" : connecting() ? "CONNECTING" : "AI ASSISTANT"}}</span>
        </div>
        <h1>Talk to your society assistant</h1>
        <p class="sub">Choose your starting language. You can switch languages naturally while talking.</p>
        <div class="language-picker">
          <label for="voice-language">Starting language</label>
          <select id="voice-language" [value]="selectedLanguage()" (change)="onLanguageChange($any($event.target).value)" [disabled]="connecting() || connected()">
            <option value="te">తెలుగు — Telugu</option>
            <option value="en">English</option>
            <option value="hi">हिन्दी — Hindi</option>
            <option value="ta">தமிழ் — Tamil</option>
            <option value="kn">ಕನ್ನಡ — Kannada</option>
            <option value="auto">Auto-detect</option>
          </select>
        </div>
        <div class="voice-state" [class.is-listening]="voiceState() === 'listening'" [class.is-speaking]="voiceState() === 'speaking'" role="status" aria-live="polite"><span class="state-dot"></span><strong>{{voiceStateLabel()}}</strong><span class="state-detail">{{status()}}</span></div>
        <div class="waveform" [class.active]="connected()" [class.speaking]="voiceState() === 'speaking'" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="status error" *ngIf="error()">{{error()}}</div>
        <div class="actions">
          <button mat-flat-button color="primary" (click)="start()" [disabled]="connecting() || connected() || !societyId()">
            <mat-icon>mic</mat-icon> {{connecting() ? 'Connecting…' : 'Start talking'}}
          </button>
          <button mat-stroked-button color="warn" (click)="stop()" [disabled]="!connected() && !connecting()">
            <mat-icon>stop</mat-icon> End conversation
          </button>
        </div>
        <div class="transcript" *ngIf="transcript()"><strong>Conversation transcript</strong><p>{{transcript()}}</p></div>
        <p class="privacy">Microphone audio is sent to the Realtime service while connected. End the session when finished. Write actions still require explicit confirmation.</p>
        <audio #remoteAudio autoplay></audio>
      </section>
      <aside class="history-panel">
        <div class="history-header"><div><span class="history-eyebrow">SAVED CHATS</span><h2>Recent conversations</h2></div><span class="history-count">{{history().length}} / 10</span></div>
        <button class="new-chat" type="button" (click)="newConversation()" [disabled]="connected() || connecting()"><mat-icon>add</mat-icon> New conversation</button>
        <p class="history-message" *ngIf="historyLoading()">Loading conversations…</p>
        <p class="history-message error" *ngIf="historyError()">{{historyError()}}</p>
        <p class="history-message" *ngIf="!historyLoading() && !history().length">Your voice conversations will appear here after your first exchange.</p>
        <button class="history-item" type="button" *ngFor="let item of history()" [class.selected]="selectedConversationId() === item.conversationId" (click)="openConversation(item)" [disabled]="connected() || connecting()">
          <mat-icon>chat_bubble_outline</mat-icon><span class="history-copy"><strong>{{item.title}}</strong><small>{{item.updatedAt | date:'MMM d, h:mm a'}}</small></span>
        </button>
      </aside>
      </section>
    </main>
  `,
  styles: [`
    .voice-page{max-width:1180px;margin:0 auto;padding:28px 20px}.back-link{color:#16877e;text-decoration:none;font-size:13px;font-weight:700}.voice-layout{display:grid;grid-template-columns:minmax(0,1fr) 285px;gap:20px;align-items:start}.history-panel{margin:34px 0;background:#fff;border:1px solid #e4eceb;border-radius:18px;padding:20px;box-shadow:0 12px 35px #173b3209}.history-header{display:flex;align-items:center;justify-content:space-between;gap:8px}.history-eyebrow{font-size:9px;letter-spacing:.14em;font-weight:800;color:#16877e}.history-header h2{font-size:15px;color:#173c35;margin:5px 0 0}.history-count{font-size:10px;font-weight:800;color:#16877e;background:#eaf6f1;padding:5px 8px;border-radius:20px}.new-chat{display:flex;align-items:center;gap:6px;width:100%;justify-content:center;margin:16px 0 10px;padding:9px;border:1px solid #cfe4d8;border-radius:9px;background:#f3faf6;color:#236344;font-weight:700;cursor:pointer}.new-chat:disabled,.history-item:disabled{opacity:.55;cursor:not-allowed}.history-message{font-size:11px;line-height:1.5;color:#82938b;padding:10px 2px}.history-message.error{color:#b42318}.history-item{display:flex;align-items:center;gap:9px;width:100%;padding:10px 8px;margin:2px 0;text-align:left;border:1px solid transparent;border-radius:9px;background:transparent;color:#587267;cursor:pointer}.history-item.selected{background:#edf7f1;border-color:#d8ece0;color:#1d563d}.history-item>mat-icon{font-size:17px;width:17px;height:17px}.history-copy{min-width:0;flex:1}.history-copy strong,.history-copy small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.history-copy strong{font-size:11px}.history-copy small{font-size:9px;color:#8a9e94;margin-top:3px}
    .voice-card{max-width:650px;margin:34px auto;background:white;border:1px solid #e4eceb;border-radius:24px;padding:42px 34px;text-align:center;box-shadow:0 16px 50px #173b3210}
    .assistant-avatar{position:relative;width:142px;height:142px;margin:22px auto 10px;border-radius:50%;display:grid;place-items:center}.avatar-halo{position:absolute;inset:0;border:2px solid #bde9df;border-radius:50%;box-shadow:0 0 0 9px #edf9f5}.avatar-art{position:relative;width:142px;height:142px;object-fit:cover;border-radius:50%;z-index:1;box-shadow:0 8px 24px #176b5c20}.avatar-status{position:absolute;z-index:2;bottom:-5px;left:50%;transform:translateX(-50%);white-space:nowrap;padding:5px 10px;border-radius:20px;background:#fff;border:1px solid #dcece7;color:#47746a;font-size:9px;font-weight:800;letter-spacing:.06em;box-shadow:0 3px 10px #173b3210}.avatar-status span{display:inline-block;width:6px;height:6px;margin-right:5px;border-radius:50%;background:#9aa9a4}.assistant-avatar.active .avatar-status span{background:#16a34a;box-shadow:0 0 0 3px #dcfce7}.assistant-avatar.active .avatar-halo{animation:avatarPulse 1.6s ease-in-out infinite}.assistant-avatar.connecting .avatar-halo{animation:avatarPulse .8s ease-in-out infinite}@keyframes avatarPulse{50%{transform:scale(1.06);opacity:.65}}.eyebrow{font-size:10px;letter-spacing:.16em;font-weight:800;color:#17877d}.orb{width:112px;height:112px;border-radius:50%;display:grid;place-items:center;margin:28px auto 20px;background:#e8f6f3;color:#17877d;transition:.2s}.orb mat-icon{font-size:48px;width:48px;height:48px}.orb.active{background:#c9f0e6;box-shadow:0 0 0 12px #e9f8f4,0 0 0 24px #f4fbf9;animation:pulse 1.8s infinite}
    @keyframes pulse{50%{transform:scale(1.04)}}h1{font-size:27px;color:#173c35;margin:10px 0}.sub{color:#71847e;line-height:1.7;font-size:14px;max-width:500px;margin:0 auto}.language-picker{display:flex;align-items:center;justify-content:center;gap:12px;margin:22px auto 8px;color:#48645c;font-size:13px;font-weight:600}.language-picker select{border:1px solid #d7e5e1;border-radius:9px;padding:9px 12px;background:#fff;color:#173c35;font:inherit}.voice-state{display:flex;align-items:center;justify-content:center;gap:9px;flex-wrap:wrap;margin:24px auto 8px;color:#42645a;font-size:12px}.state-dot{width:9px;height:9px;border-radius:50%;background:#aab8b1}.voice-state.is-listening .state-dot{background:#16a34a;box-shadow:0 0 0 5px #dcfce7}.voice-state.is-speaking .state-dot{background:#2878c7;box-shadow:0 0 0 5px #e0efff}.voice-state.is-listening strong{color:#16834b}.voice-state.is-speaking strong{color:#2868aa}.state-detail{color:#8a9992;font-weight:400}.waveform{height:42px;display:flex;align-items:center;justify-content:center;gap:4px;margin:8px auto 18px;opacity:.35}.waveform i{display:block;width:4px;height:8px;border-radius:8px;background:#7fb9a6}.waveform.active{opacity:1}.waveform.active i{animation:voiceWave .85s ease-in-out infinite alternate}.waveform i:nth-child(2n){animation-delay:.18s}.waveform i:nth-child(3n){animation-delay:.34s}.waveform.speaking i{background:#5b9bd5;animation-duration:.55s}@keyframes voiceWave{from{height:7px}to{height:30px}}.actions{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}.transcript{text-align:left;margin-top:30px;padding:16px;border-radius:12px;background:#f6faf9;color:#3f5750;font-size:13px}.transcript p{white-space:pre-wrap;line-height:1.6}.privacy{font-size:11px;color:#94a49e;line-height:1.6;margin-top:28px}audio{display:none}
    @media(max-width:850px){.voice-layout{grid-template-columns:1fr}.history-panel{margin:0 0 24px}.voice-card{margin:24px auto}}@media(max-width:600px){.voice-card{padding:32px 18px;margin:24px auto}.actions{flex-direction:column}.actions button{width:100%}}
  `]
})
export class VoiceAssistantComponent implements OnInit, OnDestroy {
  selectedLanguage = signal('te');
  connecting = signal(false);
  connected = signal(false);
  status = signal('Ready when you are.');
  error = signal('');
  transcript = signal('');
  voiceState = signal<'idle'|'listening'|'speaking'|'processing'>('idle');
  history = signal<AiConversationSummary[]>([]);
  historyLoading = signal(false);
  historyError = signal('');
  selectedConversationId = signal<string | null>(null);
  voiceStateLabel = () => ({idle:'Ready',listening:'Listening',speaking:'Speaking',processing:'Working'}[this.voiceState()]);
  private peer?: RTCPeerConnection;
  private stream?: MediaStream;
  private channel?: RTCDataChannel;
  private audio?: HTMLAudioElement;
  private conversationId: string = crypto.randomUUID();
  private persistenceQueue: Promise<void> = Promise.resolve();

  constructor(private http: HttpClient, private society: SocietyContextService) {}

  ngOnInit(): void { this.refreshHistory(); }

  refreshHistory(): void {
    const societyId = this.societyId();
    if (!societyId) { this.history.set([]); return; }
    this.historyLoading.set(true); this.historyError.set('');
    this.http.get<AiConversationSummary[]>('/api/ai/conversations', { params: { societyId } }).subscribe({
      next: items => { this.history.set(items.slice(0, 10)); this.historyLoading.set(false); },
      error: e => { this.historyError.set(e?.error?.message || 'Could not load conversation history.'); this.historyLoading.set(false); }
    });
  }

  openConversation(item: AiConversationSummary): void {
    if (this.connected() || this.connecting()) { this.historyError.set('End the current voice session before switching conversations.'); return; }
    const societyId = this.societyId(); if (!societyId) return;
    this.http.get<AiConversationMessageResponse[]>(`/api/ai/conversations/${encodeURIComponent(item.conversationId)}/messages`, { params: { societyId } }).subscribe({
      next: messages => {
        this.conversationId = item.conversationId;
        this.selectedConversationId.set(item.conversationId);
        this.transcript.set(messages.map(m => `${m.role === 'user' ? 'You' : 'Assistant'}: ${m.content}`).join('\n'));
        this.historyError.set('');
      },
      error: e => this.historyError.set(e?.error?.message || 'Could not open this conversation.')
    });
  }

  newConversation(): void {
    if (this.connected() || this.connecting()) return;
    this.conversationId = crypto.randomUUID();
    this.selectedConversationId.set(null);
    this.transcript.set(''); this.historyError.set('');
  }

  private persistTranscriptMessage(role: 'user' | 'assistant', content: string): Promise<void> {
    const societyId = this.societyId();
    const conversationId = this.conversationId;
    const literalContent = content.trim();
    if (!societyId || !literalContent) return Promise.resolve();

    // Realtime events can arrive while an earlier HTTP save is still in flight.
    // Serialize writes so the database message order matches the event order.
    const save = async (): Promise<void> => {
      try {
        await firstValueFrom(this.http.post<void>('/api/ai/voice/message', {
          societyId, conversationId, role, content: literalContent
        }));
        this.selectedConversationId.set(conversationId);
      } catch (e: any) {
        this.historyError.set(e?.error?.message || 'A transcript message could not be saved.');
      }
    };
    this.persistenceQueue = this.persistenceQueue.then(save, save);
    return this.persistenceQueue;
  }

  societyId(): number | null { return this.society.selectedSocietyId(); }

  onLanguageChange(language: string): void { this.selectedLanguage.set(language); }

  async start(): Promise<void> {
    const societyId = this.societyId();
    if (!societyId || this.connecting() || this.connected()) return;
    this.connecting.set(true); this.error.set(''); this.status.set('Requesting microphone access…');
    try {
      this.audio = new Audio();
      this.audio.autoplay = true;
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const session = await firstValueFrom(this.http.post<{clientSecret:string;model:string}>(
        '/api/ai/voice/session', { societyId, preferredLanguage: this.selectedLanguage() }));
      this.peer = new RTCPeerConnection();
      this.peer.ontrack = event => {
        if (!this.audio) return;
        this.audio.srcObject = event.streams[0];
        void this.audio.play().catch(() => {
          this.status.set('Audio playback needs browser permission. Please interact with the page and try again.');
        });
      };
      this.stream.getTracks().forEach(track => this.peer!.addTrack(track, this.stream!));
      this.channel = this.peer.createDataChannel('oai-events');
      this.channel.onopen = () => {
        this.connected.set(true); this.connecting.set(false); this.voiceState.set('listening'); this.status.set('Speak naturally. You can interrupt me at any time.');
      };
      this.channel.onmessage = event => void this.handleEvent(JSON.parse(event.data) as VoiceEvent, societyId);
      this.peer.onconnectionstatechange = () => {
        if (this.peer?.connectionState === 'failed' || this.peer?.connectionState === 'disconnected') {
          this.status.set('Voice connection interrupted.');
        }
      };
      const offer = await this.peer.createOffer();
      await this.peer.setLocalDescription(offer);
      const response = await fetch('https://api.openai.com/v1/realtime/calls', {
        method: 'POST',
        body: offer.sdp,
        headers: { Authorization: 'Bearer ' + session.clientSecret, 'Content-Type': 'application/sdp' }
      });
      if (!response.ok) {
        const errorBody = await response.text();
        let detail = errorBody;
        try {
          const parsed = JSON.parse(errorBody);
          detail = parsed?.error?.message || errorBody;
        } catch {
          // Keep the provider response text for diagnostics.
        }
        throw new Error('Realtime connection failed (' + response.status + '): ' + detail);
      }
      await this.peer.setRemoteDescription({ type: 'answer', sdp: await response.text() });
    } catch (e: any) {
      this.error.set(e?.message || 'Unable to start voice assistant.');
      this.status.set('Could not connect.');
      this.stop();
    } finally {
      this.connecting.set(false);
    }
  }

  private async handleEvent(event: VoiceEvent, societyId: number): Promise<void> {
    if (event.type === 'input_audio_buffer.speech_started') this.voiceState.set('listening');
    if (event.type === 'input_audio_buffer.speech_stopped') this.voiceState.set('processing');
    if (event.type === 'response.created') this.voiceState.set('speaking');
    if (event.type === 'response.done') this.voiceState.set('listening');
    if (event.type === 'conversation.item.input_audio_transcription.completed' && event['transcript']) {
      const content = String(event['transcript']).trim();
      if (content) {
        this.transcript.update(value => value ? value + '\nYou: ' + content : 'You: ' + content);
        await this.persistTranscriptMessage('user', content);
      }
    }
    if (event.type === 'response.output_audio_transcript.done' && event['transcript']) {
      const content = String(event['transcript']).trim();
      if (content) {
        this.transcript.update(value => value + '\nAssistant: ' + content);
        await this.persistTranscriptMessage('assistant', content);
        this.refreshHistory();
      }
    }
    if (event.type !== 'response.function_call_arguments.done'
        || event['name'] !== 'ask_smart_society_assistant' || !event['call_id']) return;

    this.voiceState.set('processing'); this.status.set('Checking society information…');
    try {
      const args = JSON.parse(event['arguments'] || '{}');
      const result = await firstValueFrom(this.http.post<{answer:string;conversationId:string}>(
        '/api/ai/voice/tool', {
          societyId, conversationId: this.conversationId,
          question: String(args.question || '')
        }));
      this.conversationId = result.conversationId || this.conversationId;
      this.selectedConversationId.set(this.conversationId);
      this.refreshHistory();
      this.channel?.send(JSON.stringify({
        type: 'conversation.item.create',
        item: { type: 'function_call_output', call_id: event['call_id'], output: JSON.stringify({ answer: result.answer }) }
      }));
      this.channel?.send(JSON.stringify({ type: 'response.create' }));
      this.voiceState.set('listening'); this.status.set('Speak naturally. You can interrupt me at any time.');
    } catch (e: any) {
      this.channel?.send(JSON.stringify({
        type: 'conversation.item.create',
        item: { type: 'function_call_output', call_id: event['call_id'], output: JSON.stringify({ error: e?.error?.message || 'The request could not be completed.' }) }
      }));
      this.channel?.send(JSON.stringify({ type: 'response.create' }));
      this.voiceState.set('listening'); this.status.set('I could not complete that request.');
    }
  }

  stop(): void {
    this.channel?.close(); this.peer?.close();
    this.stream?.getTracks().forEach(track => track.stop());
    if (this.audio) this.audio.srcObject = null;
    this.channel = undefined; this.peer = undefined; this.stream = undefined;
    this.connected.set(false); this.connecting.set(false); this.voiceState.set('idle');
    if (!this.error()) this.status.set('Conversation ended.');
  }

  ngOnDestroy(): void { this.stop(); }
}
