import { Component, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../core/api.service';
import { SocietyContextService } from '../core/society-context.service';
import { AuthService } from '../core/auth.service';
import { AiConversationSummary, AiConversationMessageResponse, PendingPaymentActionSummary } from '../core/models';
import { OnInit } from '@angular/core';

type ChatMessage = { role: 'user'|'assistant'; text: string; createdAt: string; paymentAction?: PendingPaymentActionSummary };
@Component({selector:'ss-assistant',standalone:true,imports:[CommonModule,ReactiveFormsModule,MatButtonModule,MatFormFieldModule,MatInputModule,MatIconModule],template:`
<div class="page"><div class="page-head"><div><div class="eyebrow">YOUR COMMUNITY COPILOT</div><h1>Smart Society AI</h1><p>Ask questions and get help with everyday society operations.</p></div><button mat-stroked-button (click)="newConversation()"><mat-icon>add</mat-icon> New conversation</button><a href="/app/assistant/voice" class="voice-launch"><mat-icon>mic</mat-icon> Talk to assistant</a></div>
<div class="assistant-layout"><section class="surface chat-panel"><div class="chat-header"><div class="assistant-avatar"><mat-icon>auto_awesome</mat-icon></div><div><strong>Society assistant</strong><small>Connected to your authorized society data</small></div><span class="online-dot"></span></div><div class="chat-messages" #messageList><div class="welcome" *ngIf="!messages().length"><div class="welcome-orb"><mat-icon>auto_awesome</mat-icon></div><h2>How can I help today?</h2><p>Ask about residents, apartments, maintenance payments or society policies.</p><div class="prompt-chips"><button *ngFor="let p of prompts" mat-stroked-button (click)="usePrompt(p)">{{p}}</button></div></div><div *ngFor="let m of messages()" class="bubble" [class.user]="m.role==='user'" [class.assistant]="m.role==='assistant'"><span *ngIf="m.role==='assistant'" class="assistant-label">SOCIETY AI</span>{{m.text}}<div class="payment-confirm-card" *ngIf="m.paymentAction as pa"><div class="payment-card-head"><div><span class="payment-card-kicker">PAYMENT REVIEW</span><strong>Confirm maintenance payment</strong></div><span class="payment-status" [class.done]="pa.status==='COMPLETED'">{{pa.status==='COMPLETED'?'Confirmed':'Awaiting approval'}}</span></div><div class="payment-amount">{{pa.amount | currency:'INR':'symbol':'1.0-2'}}</div><div class="payment-description">{{pa.description}}</div><div class="payment-detail-grid"><div><small>Society</small><strong>{{pa.societyName}}</strong></div><div><small>Apartment</small><strong>{{pa.apartmentNumber}}</strong></div><div><small>Due date</small><strong>{{pa.dueDate | date:'dd MMM yyyy'}}</strong></div><div><small>Billing period</small><strong>{{pa.billingPeriod}}</strong></div></div><div class="payment-card-foot" *ngIf="pa.status!=='COMPLETED'"><span><mat-icon>lock</mat-icon> Not created yet</span><button mat-flat-button color="primary" (click)="confirmPaymentFor(m)" [disabled]="confirming() || pa.status!=='AWAITING_CONFIRMATION'">{{confirming()?'Confirming…':'Confirm payment'}}</button></div><div class="payment-confirmed" *ngIf="pa.status==='COMPLETED'"><mat-icon>check_circle</mat-icon> Payment #{{pa.paymentId}} created successfully.</div></div></div><div class="bubble assistant" *ngIf="sending()">Thinking…</div></div><form class="chat-compose" [formGroup]="form" (ngSubmit)="send()"><mat-form-field appearance="outline" subscriptSizing="dynamic"><textarea matInput rows="1" formControlName="message" placeholder="Message your society assistant…" (keydown.enter)="$event.preventDefault();send()"></textarea></mat-form-field><button mat-flat-button color="primary" type="submit" [disabled]="form.invalid||sending()||!societyId()"><mat-icon>send</mat-icon></button></form><div class="inline-error" *ngIf="error()">{{error()}}</div></section>
<aside class="surface assistant-aside"><div class="history-heading"><div><div class="eyebrow">SAVED CHATS</div><strong>Recent conversations</strong></div><span class="history-count">{{history().length}} / 10</span></div><div class="history-empty" *ngIf="!history().length">Your conversations will appear here after your first message.</div><button class="history-item" *ngFor="let c of history()" [class.selected]="c.conversationId===conversationId()" (click)="openConversation(c)"><mat-icon>chat_bubble_outline</mat-icon><span class="history-copy"><strong>{{c.title}}</strong><small>{{c.updatedAt | date:'MMM d, h:mm a'}}</small></span><mat-icon class="history-open">chevron_right</mat-icon></button>
<div class="aside-divider"></div><div class="eyebrow">CONVERSATION DETAILS</div><div class="detail-row"><span>Conversation</span><strong>{{conversationId().slice(0,8)}}…</strong></div><div class="detail-row"><span>Society scope</span><strong>{{societyName()}}</strong></div><div class="aside-divider"></div><h3>Try asking</h3><button class="suggestion" *ngFor="let p of prompts" (click)="usePrompt(p)"><mat-icon>north_west</mat-icon>{{p}}</button><div class="privacy-note"><mat-icon>shield</mat-icon><span>Responses use the permissions of your signed-in account. Avoid sharing passwords or sensitive personal information.</span></div></aside></div></div>`,styles:[`.chat-header{display:flex;align-items:center;gap:12px;padding:17px 20px;border-bottom:1px solid var(--line)}.assistant-avatar{width:38px;height:38px;border-radius:12px;background:#e5f5f2;color:#0d8988;display:grid;place-items:center}.chat-header strong,.chat-header small{display:block}.chat-header strong{font-size:13px}.chat-header small{font-size:11px;color:var(--muted);margin-top:3px}.online-dot{width:8px;height:8px;border-radius:50%;background:#27ae70;margin-left:auto}.welcome{margin:auto;text-align:center;max-width:520px;padding:28px 12px}.welcome-orb{width:58px;height:58px;border-radius:18px;background:#e5f5f2;color:#0d8988;display:grid;place-items:center;margin:0 auto 16px}.welcome h2{font:800 22px Manrope;color:var(--navy);margin:0 0 8px}.welcome p{color:var(--muted);font-size:13px}.prompt-chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:22px}.prompt-chips button{font-size:11px}.assistant-label{display:block;font-size:9px;letter-spacing:.12em;font-weight:800;color:#0d8988;margin-bottom:6px}.chat-compose{align-items:center}.chat-compose mat-form-field{margin:0}.chat-compose textarea{resize:none}.assistant-aside{padding:20px;height:max-content}.assistant-aside h3{font:800 15px Manrope;color:var(--navy);margin:18px 0 8px}.detail-row{display:flex;justify-content:space-between;gap:8px;margin-top:13px;font-size:11px}.detail-row span{color:var(--muted)}.detail-row strong{color:var(--ink)}.aside-divider{border-top:1px solid var(--line);margin-top:18px}.suggestion{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:none;border:0;padding:10px 0;color:#486581;font:500 12px 'DM Sans';cursor:pointer}.suggestion mat-icon{font-size:16px;width:16px;height:16px;color:#0d8988}.confirm-box{margin-top:20px;padding-top:15px;border-top:1px solid var(--line)}.confirm-box h3{font:800 14px Manrope;color:var(--navy);margin:0 0 6px}.confirm-box p{font-size:10px;color:var(--muted);line-height:1.5}.confirm-box mat-form-field{width:100%;margin-top:6px}.confirm-result{display:block;color:#237a50;margin-top:8px;font-size:11px}.privacy-note{display:flex;gap:9px;margin-top:24px;padding:12px;border-radius:10px;background:#f2f7fa;color:#71889c;font-size:10px;line-height:1.5}.privacy-note mat-icon{font-size:17px;color:#0d8988;flex:none}.history-heading{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}.history-heading strong{display:block;font:800 14px Manrope;color:var(--navy);margin-top:5px}.history-count{font-size:10px;font-weight:800;color:#0d8988;background:#e5f5f2;border-radius:20px;padding:5px 8px}.history-empty{font-size:11px;line-height:1.5;color:var(--muted);padding:12px 10px;background:#f7faf9;border-radius:9px}.history-item{width:100%;display:flex;align-items:center;gap:9px;text-align:left;padding:10px 9px;border:1px solid transparent;border-radius:9px;background:transparent;color:#587267;cursor:pointer;margin:2px 0}.history-item>mat-icon:first-child{font-size:17px;width:17px;height:17px;color:#71988a}.history-item.selected{background:#edf7f1;border-color:#d8ece0;color:#1d563d}.history-copy{min-width:0;flex:1}.history-copy strong,.history-copy small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.history-copy strong{font-size:11px;font-weight:700}.history-copy small{font-size:9px;color:#8a9e94;margin-top:3px}.history-open{font-size:17px;width:17px;height:17px;color:#9aada4}.history-item:hover{background:#f1f7f3}.payment-confirm-card{margin-top:14px;padding:16px;border:1px solid #cfe6d8;border-radius:14px;background:linear-gradient(145deg,#fbfffc,#f0f8f2);color:#193c2d;min-width:260px}.payment-card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.payment-card-kicker{display:block;font-size:9px;letter-spacing:.13em;font-weight:800;color:#39815e;margin-bottom:5px}.payment-card-head strong{display:block;font-size:13px}.payment-status{white-space:nowrap;border-radius:20px;padding:5px 8px;background:#fff2d9;color:#8a5b12;font-size:9px;font-weight:800}.payment-status.done{background:#e0f4e7;color:#267347}.payment-amount{font-size:26px;font-weight:800;letter-spacing:-.04em;margin-top:15px;color:#153f2d}.payment-description{font-size:11px;color:#668173;margin-top:2px}.payment-detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px;margin-top:16px;padding-top:13px;border-top:1px solid #dcece1}.payment-detail-grid small,.payment-detail-grid strong{display:block}.payment-detail-grid small{font-size:9px;color:#81968a;margin-bottom:4px}.payment-detail-grid strong{font-size:11px;color:#244a37}.payment-card-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:15px;padding-top:13px;border-top:1px solid #dcece1}.payment-card-foot>span{display:flex;align-items:center;gap:5px;color:#718b7c;font-size:10px}.payment-card-foot mat-icon,.payment-confirmed mat-icon{font-size:16px;width:16px;height:16px}.payment-confirmed{display:flex;align-items:center;gap:7px;margin-top:14px;padding-top:12px;border-top:1px solid #dcece1;color:#267347;font-size:11px;font-weight:700}.bubble.assistant{max-width:min(82%,680px)}@media(max-width:640px){.payment-card-foot{align-items:stretch;flex-direction:column}.payment-card-foot button{width:100%}.bubble.assistant{max-width:94%}}`]})
export class AssistantComponent implements OnInit {
  messages=signal<ChatMessage[]>([]);
  history=signal<AiConversationSummary[]>([]);
  sending=signal(false);error=signal('');conversationId=signal<string>(crypto.randomUUID());confirming=signal(false);
  prompts=['How many residents are in this society?','Show pending maintenance payments','Explain the maintenance payment process','What society policies are available?'];
  form=this.fb.nonNullable.group({message:['',[Validators.required,Validators.maxLength(4000)]]});
  constructor(private api:ApiService,private fb:FormBuilder,private context:SocietyContextService,private auth:AuthService){
    effect(() => {
      const societyId = this.context.selectedSocietyId();
      if (societyId) this.restoreConversation();
      else { this.messages.set([]); this.history.set([]); }
    });
  }
  ngOnInit():void {}
  societyId():number|null{return this.context.selectedSocietyId();}
  societyName():string{return this.context.selectedSociety()?.name||'Not selected';}
  private activeKey():string { return `ss_ai_active_v2:${this.auth.user()?.userId ?? 'unknown'}:${this.societyId() ?? 'none'}`; }
  private restoreConversation():void {
    const societyId=this.societyId();
    this.messages.set([]); this.history.set([]);
    if(!societyId)return;
    this.conversationId.set(crypto.randomUUID());
    this.api.aiConversations(societyId).subscribe({
      next:list=>{
        this.history.set(list.slice(0,10));
        const activeId=sessionStorage.getItem(this.activeKey());
        const active=list.find(x=>x.conversationId===activeId)||list[0];
        if(active)this.openConversation(active);
      },
      error:e=>this.error.set(e?.error?.message||'Could not load conversation history.')
    });
  }
  private refreshHistory():void {
    const societyId=this.societyId(); if(!societyId)return;
    this.api.aiConversations(societyId).subscribe({next:list=>this.history.set(list.slice(0,10)),error:()=>{}});
  }
  private persistActive():void { try{sessionStorage.setItem(this.activeKey(),this.conversationId());}catch{} }
  openConversation(conversation:AiConversationSummary):void {
    const societyId=this.societyId(); if(!societyId)return;
    this.conversationId.set(conversation.conversationId);this.persistActive();this.messages.set([]);this.error.set('');
    this.api.aiConversationMessages(conversation.conversationId,societyId).subscribe({
      next:items=>this.messages.set(items.map((m:AiConversationMessageResponse)=>({role:m.role,text:m.content,createdAt:m.createdAt}))),
      error:e=>this.error.set(e?.error?.message||'Could not restore this conversation.')
    });
  }
  newConversation():void {
    this.conversationId.set(crypto.randomUUID());this.messages.set([]);this.error.set('');this.persistActive();
  }
  usePrompt(text:string):void{this.form.controls.message.setValue(text);this.send();}
  confirmPaymentFor(message: ChatMessage):void{
    const action=message.paymentAction;
    if(!action || action.status!=='AWAITING_CONFIRMATION' || this.confirming())return;
    const societyId = this.societyId();
    if (!societyId || societyId !== action.societyId) {
      this.error.set('Switch to the society associated with this payment before confirming.');
      return;
    }
    this.confirming.set(true);this.error.set('');
    this.api.confirmAiPayment(this.conversationId(),action.actionId,societyId).subscribe({
      next:r=>{
        this.messages.update(items=>items.map(item=>item===message
          ? {...item,paymentAction:{...action,status:'COMPLETED',paymentId:r.id}}
          : item));
        this.confirming.set(false);
      },
      error:e=>{this.error.set(e?.error?.message||'Payment confirmation failed. Please refresh and check payment status before retrying.');this.confirming.set(false);}
    });
  }

  send():void{
    const message=this.form.controls.message.value.trim(),societyId=this.societyId();
    if(!message||!societyId||this.sending())return;
    this.messages.update(x=>[...x,{role:'user',text:message,createdAt:new Date().toISOString()}]);
    this.persistActive();this.form.reset({message:''});this.sending.set(true);this.error.set('');
    this.api.chat({conversationId:this.conversationId(),societyId,message}).subscribe({
      next:r=>{if(r.conversationId&&r.conversationId!==this.conversationId())this.conversationId.set(r.conversationId);const pending=r.pendingPaymentAction && !this.messages().some(m=>m.paymentAction?.actionId===r.pendingPaymentAction?.actionId) ? r.pendingPaymentAction : undefined;this.messages.update(x=>[...x,{role:'assistant',text:r.answer||'No response was returned.',createdAt:new Date().toISOString(),paymentAction:pending}]);this.refreshHistory();this.persistActive();this.sending.set(false);},
      error:e=>{this.error.set(e?.error?.message||'The assistant could not complete this request.');this.sending.set(false);}
    });
  }
}
