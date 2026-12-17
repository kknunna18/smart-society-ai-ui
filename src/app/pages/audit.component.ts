import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, JsonPipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../core/api.service';

@Component({selector:'ss-audit',standalone:true,imports:[CommonModule,JsonPipe,MatButtonModule,MatIconModule],template:`
<div class="page"><div class="page-head"><div><div class="eyebrow">GOVERNANCE & TRACEABILITY</div><h1>AI tool audit</h1><p>Review recorded AI tool executions. Access is controlled by backend authorization.</p></div><button mat-stroked-button (click)="load()"><mat-icon>refresh</mat-icon> Refresh</button></div>
<div class="surface surface-pad"><div class="toolbar"><strong>{{records().length}} audit records</strong><span class="grow"></span><span class="muted">Page {{page()+1}}</span></div><div class="audit-list"><article class="audit-row" *ngFor="let r of records();let i=index"><div class="audit-icon"><mat-icon>terminal</mat-icon></div><div class="audit-main"><strong>{{label(r)}}</strong><small>{{date(r)}}</small><pre>{{r | json}}</pre></div></article><div class="empty" *ngIf="!records().length">No audit records returned, or you do not have permission to view this resource.</div></div><div class="pagination"><button mat-button (click)="change(-1)" [disabled]="page()===0">Previous</button><button mat-button (click)="change(1)" [disabled]="records().length<size">Next</button></div><div class="inline-error" *ngIf="error()">{{error()}}</div></div></div>`,styles:[`.audit-list{display:flex;flex-direction:column}.audit-row{display:flex;gap:14px;padding:17px 0;border-bottom:1px solid var(--line)}.audit-icon{width:36px;height:36px;border-radius:10px;background:#edf4f8;color:#527b9b;display:grid;place-items:center;flex:none}.audit-main{min-width:0;flex:1}.audit-main strong,.audit-main small{display:block}.audit-main strong{font-size:13px}.audit-main small{font-size:10px;color:var(--muted);margin-top:4px}.audit-main pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f6f9fb;padding:10px;border-radius:8px;font-size:10px;color:#56718a;max-height:180px;overflow:auto}.pagination{display:flex;justify-content:flex-end;gap:8px;padding-top:12px}`]})
export class AuditComponent implements OnInit {
  records=signal<Record<string,unknown>[]>([]);page=signal(0);size=20;error=signal('');
  constructor(private api:ApiService){}
  ngOnInit():void{this.load();}
  load():void{this.error.set('');this.api.aiAudit(this.page(),this.size).subscribe({next:r=>this.records.set(r.content||[]),error:e=>this.error.set(e?.error?.message||'Could not load audit history. This screen may require an administrator role.')});}
  change(d:number):void{this.page.update(x=>Math.max(0,x+d));this.load();}
  label(r:Record<string,unknown>):string{return String(r['toolName']||r['tool']||r['action']||r['id']||'AI tool execution');}
  date(r:Record<string,unknown>):string{return String(r['createdAt']||r['timestamp']||'Recorded execution');}
}
