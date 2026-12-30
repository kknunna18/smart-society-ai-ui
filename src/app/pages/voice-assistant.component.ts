import { CommonModule } from '@angular/common';
import { Component, OnDestroy, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { SocietyContextService } from '../core/society-context.service';

type VoiceEvent = { type: string; [key: string]: any };

@Component({
  selector: 'ss-voice-assistant',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  template: `
    <main class="voice-page">
      <a routerLink="/app/assistant" class="back-link">← Back to text assistant</a>
      <section class="voice-card">
        <div class="eyebrow">SMART SOCIETY AI · REALTIME VOICE</div>
        <div class="assistant-avatar" [class.active]="connected()" [class.connecting]="connecting()" role="img" aria-label="Smart Society AI voice assistant avatar">
          <div class="avatar-halo"></div>
          <img class="avatar-art" src="/assets/voice-assistant-avatar.jpg" alt="South Indian AI assistant wearing a green saree and headset" />
          <span class="avatar-mouth" [class.speaking]="assistantSpeaking()" [style.transform]="mouthTransform()"></span>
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
            <option value="auto">Auto-detect</option>
          </select>
        </div>
        <div class="status">{{status()}}</div>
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
    </main>
  `,
  styles: [`
    .voice-page{max-width:900px;margin:0 auto;padding:28px 20px}.back-link{color:#16877e;text-decoration:none;font-size:13px;font-weight:700}
    .voice-card{max-width:650px;margin:34px auto;background:white;border:1px solid #e4eceb;border-radius:24px;padding:42px 34px;text-align:center;box-shadow:0 16px 50px #173b3210}
    .assistant-avatar{position:relative;width:142px;height:142px;margin:22px auto 10px;border-radius:50%;display:grid;place-items:center}.avatar-halo{position:absolute;inset:0;border:2px solid #bde9df;border-radius:50%;box-shadow:0 0 0 9px #edf9f5}.avatar-art{position:relative;width:142px;height:142px;object-fit:cover;border-radius:50%;z-index:1;box-shadow:0 8px 24px #176b5c20}.avatar-mouth{position:absolute;z-index:2;left:51%;top:47%;width:13px;height:6px;border-radius:50% 50% 55% 55%;background:#8b4a49;border:1px solid #a95f53;box-sizing:border-box;opacity:0;transform-origin:center;transition:opacity .12s ease}.avatar-mouth.speaking{opacity:.95;animation:avatarLipSync 150ms ease-in-out infinite alternate}@keyframes avatarLipSync{from{transform:translate(-50%,-50%) scaleY(.25)}to{transform:translate(-50%,-50%) scaleY(1.9)}}.avatar-status{position:absolute;z-index:2;bottom:-5px;left:50%;transform:translateX(-50%);white-space:nowrap;padding:5px 10px;border-radius:20px;background:#fff;border:1px solid #dcece7;color:#47746a;font-size:9px;font-weight:800;letter-spacing:.06em;box-shadow:0 3px 10px #173b3210}.avatar-status span{display:inline-block;width:6px;height:6px;margin-right:5px;border-radius:50%;background:#9aa9a4}.assistant-avatar.active .avatar-status span{background:#16a34a;box-shadow:0 0 0 3px #dcfce7}.assistant-avatar.active .avatar-halo{animation:avatarPulse 1.6s ease-in-out infinite}.assistant-avatar.connecting .avatar-halo{animation:avatarPulse .8s ease-in-out infinite}@keyframes avatarPulse{50%{transform:scale(1.06);opacity:.65}}.eyebrow{font-size:10px;letter-spacing:.16em;font-weight:800;color:#17877d}.orb{width:112px;height:112px;border-radius:50%;display:grid;place-items:center;margin:28px auto 20px;background:#e8f6f3;color:#17877d;transition:.2s}.orb mat-icon{font-size:48px;width:48px;height:48px}.orb.active{background:#c9f0e6;box-shadow:0 0 0 12px #e9f8f4,0 0 0 24px #f4fbf9;animation:pulse 1.8s infinite}
    @keyframes pulse{50%{transform:scale(1.04)}}h1{font-size:27px;color:#173c35;margin:10px 0}.sub{color:#71847e;line-height:1.7;font-size:14px;max-width:500px;margin:0 auto}.language-picker{display:flex;align-items:center;justify-content:center;gap:12px;margin:22px auto 8px;color:#48645c;font-size:13px;font-weight:600}.language-picker select{border:1px solid #d7e5e1;border-radius:9px;padding:9px 12px;background:#fff;color:#173c35;font:inherit}.status{margin:24px auto 18px;color:#16877e;font-size:13px;font-weight:700}.status.error{color:#b42318}.actions{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}.transcript{text-align:left;margin-top:30px;padding:16px;border-radius:12px;background:#f6faf9;color:#3f5750;font-size:13px}.transcript p{white-space:pre-wrap;line-height:1.6}.privacy{font-size:11px;color:#94a49e;line-height:1.6;margin-top:28px}audio{display:none}
    @media(max-width:600px){.voice-card{padding:32px 18px;margin:24px auto}.actions{flex-direction:column}.actions button{width:100%}}
  `]
})
export class VoiceAssistantComponent implements OnDestroy {
  selectedLanguage = signal('te');
  connecting = signal(false);
  connected = signal(false);
  status = signal('Ready when you are.');
  error = signal('');
  transcript = signal('');
  private peer?: RTCPeerConnection;
  private stream?: MediaStream;
  private channel?: RTCDataChannel;
  private audio?: HTMLAudioElement;
  private audioContext?: AudioContext;
  private audioAnalyser?: AnalyserNode;
  private animationFrameId?: number;
  speakingLevel = signal(0);
  assistantSpeaking = signal(false);
  private conversationId: string = crypto.randomUUID();

  constructor(private http: HttpClient, private society: SocietyContextService) {}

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
        this.startAvatarAudioMeter(event.streams[0]);
        void this.audio.play().catch(() => {
          this.status.set('Audio playback needs browser permission. Please interact with the page and try again.');
        });
      };
      this.stream.getTracks().forEach(track => this.peer!.addTrack(track, this.stream!));
      this.channel = this.peer.createDataChannel('oai-events');
      this.channel.onopen = () => {
        this.connected.set(true); this.connecting.set(false); this.status.set('Listening — speak naturally.');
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
    // Drive visible lip movement from Realtime's audio lifecycle events.
    // This is more reliable than waiting for analyser thresholds on different browsers.
    if (event.type === 'response.output_audio.delta' || event.type === 'response.audio.delta') {
      this.assistantSpeaking.set(true);
    }
    if (event.type === 'response.output_audio.done' || event.type === 'response.audio.done'
        || event.type === 'response.done') {
      this.assistantSpeaking.set(false);
    }
    if (event.type === 'conversation.item.input_audio_transcription.completed' && event['transcript']) {
      this.transcript.update(value => value + '\nYou: ' + event['transcript']);
    }
    if (event.type === 'response.output_audio_transcript.done' && event['transcript']) {
      this.transcript.update(value => value + '\nAssistant: ' + event['transcript']);
    }
    if (event.type !== 'response.function_call_arguments.done'
        || event['name'] !== 'ask_smart_society_assistant' || !event['call_id']) return;

    this.status.set('Checking society information…');
    try {
      const args = JSON.parse(event['arguments'] || '{}');
      const result = await firstValueFrom(this.http.post<{answer:string;conversationId:string}>(
        '/api/ai/voice/tool', {
          societyId, conversationId: this.conversationId,
          question: String(args.question || '')
        }));
      this.conversationId = result.conversationId || this.conversationId;
      this.channel?.send(JSON.stringify({
        type: 'conversation.item.create',
        item: { type: 'function_call_output', call_id: event['call_id'], output: JSON.stringify({ answer: result.answer }) }
      }));
      this.channel?.send(JSON.stringify({ type: 'response.create' }));
      this.status.set('Listening — speak naturally.');
    } catch (e: any) {
      this.channel?.send(JSON.stringify({
        type: 'conversation.item.create',
        item: { type: 'function_call_output', call_id: event['call_id'], output: JSON.stringify({ error: e?.error?.message || 'The request could not be completed.' }) }
      }));
      this.channel?.send(JSON.stringify({ type: 'response.create' }));
      this.status.set('I could not complete that request.');
    }
  }

  mouthTransform(): string {
    return 'translate(-50%, -50%) scaleY(' + (0.18 + this.speakingLevel() * 1.8) + ')';
  }

  private startAvatarAudioMeter(remoteStream: MediaStream): void {
    if (this.audioContext) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    this.audioContext = new AudioContextClass();
    this.audioAnalyser = this.audioContext.createAnalyser();
    this.audioAnalyser.fftSize = 512;
    this.audioAnalyser.smoothingTimeConstant = 0.55;

    // Analyse the incoming Realtime audio track directly. The audio element remains
    // responsible for playback; this avoids depending on media-element routing.
    const source = this.audioContext.createMediaStreamSource(remoteStream);
    source.connect(this.audioAnalyser);

    const samples = new Uint8Array(this.audioAnalyser.fftSize);
    const measure = () => {
      if (!this.audioAnalyser || !this.audioContext || this.audioContext.state === 'closed') {
        this.speakingLevel.set(0);
        this.animationFrameId = undefined;
        return;
      }

      this.audioAnalyser.getByteTimeDomainData(samples);
      let energy = 0;
      for (const sample of samples) {
        const normalized = (sample - 128) / 128;
        energy += normalized * normalized;
      }
      const rms = Math.sqrt(energy / samples.length);
      // Ignore background noise and map speech amplitude to visible mouth movement.
      const level = Math.max(0, Math.min(1, (rms - 0.008) * 9));
      this.speakingLevel.set(level);
      this.animationFrameId = requestAnimationFrame(measure);
    };

    void this.audioContext.resume().then(measure);
  }

  private stopAvatarAudioMeter(): void {
    if (this.animationFrameId !== undefined) cancelAnimationFrame(this.animationFrameId);
    this.animationFrameId = undefined;
    this.speakingLevel.set(0);
    this.assistantSpeaking.set(false);
    void this.audioContext?.close();
    this.audioContext = undefined;
    this.audioAnalyser = undefined;
  }

  stop(): void {
    this.stopAvatarAudioMeter();
    this.channel?.close(); this.peer?.close();
    this.stream?.getTracks().forEach(track => track.stop());
    if (this.audio) this.audio.srcObject = null;
    this.channel = undefined; this.peer = undefined; this.stream = undefined;
    this.connected.set(false); this.connecting.set(false);
    if (!this.error()) this.status.set('Conversation ended.');
  }

  ngOnDestroy(): void { this.stop(); }
}
