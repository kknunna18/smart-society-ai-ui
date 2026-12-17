import { Component, OnInit, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ApiService } from '../core/api.service';
import { SocietyContextService } from '../core/society-context.service';

@Component({ selector: 'ss-dashboard', standalone: true, imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule], template: `
<div class="page dashboard-page">
  <section class="dashboard-hero">
    <div class="hero-copy"><span class="hero-kicker"><i></i> YOUR COMMUNITY, IN SYNC</span><h1>Good {{greeting()}}, {{name() || 'there'}}.</h1><p>Here's the latest overview of your community. Everything you need to keep things running smoothly, all in one place.</p><div class="hero-actions"><a mat-flat-button routerLink="/app/assistant"><mat-icon>auto_awesome</mat-icon> Ask Society AI</a><a class="hero-secondary" routerLink="/app/residents">Explore residents <mat-icon>arrow_forward</mat-icon></a></div></div>
    <div class="hero-art" aria-hidden="true"><div class="hero-sun"></div><div class="hero-building hb-one"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="hero-building hb-two"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="hero-building hb-three"><i></i><i></i><i></i><i></i></div><div class="hero-plant"></div><div class="hero-ground"></div><div class="hero-float-card"><span class="float-icon"><mat-icon>verified</mat-icon></span><span><strong>Community hub</strong><small>All systems in one place</small></span></div></div>
  </section>
  <div class="dashboard-section-heading"><div><span class="section-kicker">COMMUNITY SNAPSHOT</span><h2>Your society at a glance</h2></div><span class="snapshot-caption"><mat-icon>schedule</mat-icon> Live from your workspace</span></div>
  <section class="stat-grid">
    <article class="stat-card stat-society"><div class="stat-card-top"><span class="stat-icon"><mat-icon>domain</mat-icon></span><span class="stat-overline">YOUR ACCESS</span></div><div class="stat-value">{{societies()}}</div><div class="stat-label">Societies</div><div class="stat-note">Communities linked to your account</div></article>
    <article class="stat-card stat-apartments"><div class="stat-card-top"><span class="stat-icon"><mat-icon>apartment</mat-icon></span><span class="stat-overline">PROPERTY</span></div><div class="stat-value">{{apartments()}}</div><div class="stat-label">Apartments</div><div class="stat-note">Units in the selected society</div></article>
    <article class="stat-card stat-residents"><div class="stat-card-top"><span class="stat-icon"><mat-icon>groups</mat-icon></span><span class="stat-overline">COMMUNITY</span></div><div class="stat-value">{{residents()}}</div><div class="stat-label">Residents</div><div class="stat-note">Registered community members</div></article>
    <article class="stat-card stat-payments"><div class="stat-card-top"><span class="stat-icon"><mat-icon>account_balance_wallet</mat-icon></span><span class="stat-overline">ATTENTION</span></div><div class="stat-value">{{pending()}}</div><div class="stat-label">Pending payments</div><div class="stat-note">Payments awaiting attention</div></article>
  </section>
  <section class="analytics-strip">
    <div class="analytics-heading"><div><span class="section-kicker">LIVE OPERATIONS</span><h2>Community health</h2><p>Live counts from the selected society. No estimated financial figures.</p></div><a routerLink="/app/payments">Open payment history <mat-icon>arrow_forward</mat-icon></a></div>
    <div class="health-grid">
      <article class="health-card"><div class="health-top"><span class="health-icon green"><mat-icon>apartment</mat-icon></span><span>PROPERTY</span></div><strong>{{apartments()}}</strong><p>Registered apartments</p><div class="health-meter"><i [style.width.%]="apartments() ? 100 : 0"></i></div></article>
      <article class="health-card"><div class="health-top"><span class="health-icon blue"><mat-icon>groups</mat-icon></span><span>COMMUNITY</span></div><strong>{{residents()}}</strong><p>Registered residents</p><div class="health-meter blue-meter"><i [style.width.%]="residents() ? 100 : 0"></i></div></article>
      <article class="health-card"><div class="health-top"><span class="health-icon amber"><mat-icon>pending_actions</mat-icon></span><span>PAYMENTS</span></div><strong>{{pending()}}</strong><p>Pending payments requiring attention</p><div class="health-meter amber-meter"><i [style.width.%]="pending() ? 100 : 0"></i></div></article>
    </div>
  </section>
  <div class="dashboard-lower-grid">
    <section class="dashboard-panel quick-panel"><div class="panel-heading"><div><span class="section-kicker">GET THINGS DONE</span><h2>Quick actions</h2><p>Shortcuts to the things you manage most.</p></div><span class="panel-heading-icon"><mat-icon>north_east</mat-icon></span></div><div class="quick-grid">
      <a routerLink="/app/societies" class="quick-action"><span class="quick-icon qi-green"><mat-icon>domain_add</mat-icon></span><span class="quick-text"><strong>Manage societies</strong><small>Community details and access</small></span><mat-icon class="quick-arrow">arrow_outward</mat-icon></a>
      <a routerLink="/app/apartments" class="quick-action"><span class="quick-icon qi-blue"><mat-icon>apartment</mat-icon></span><span class="quick-text"><strong>Manage apartments</strong><small>Units, floors and inventory</small></span><mat-icon class="quick-arrow">arrow_outward</mat-icon></a>
      <a routerLink="/app/residents" class="quick-action"><span class="quick-icon qi-orange"><mat-icon>person_add_alt</mat-icon></span><span class="quick-text"><strong>Resident directory</strong><small>People and household records</small></span><mat-icon class="quick-arrow">arrow_outward</mat-icon></a>
      <a routerLink="/app/payments" class="quick-action"><span class="quick-icon qi-violet"><mat-icon>receipt_long</mat-icon></span><span class="quick-text"><strong>Payments</strong><small>Track dues and payment status</small></span><mat-icon class="quick-arrow">arrow_outward</mat-icon></a>
    </div></section>
    <section class="ai-feature-panel"><div class="ai-feature-top"><span class="ai-feature-badge"><mat-icon>auto_awesome</mat-icon> SMART SOCIETY AI</span><span class="ai-sparkle">✦</span></div><div class="ai-feature-orb"><mat-icon>forum</mat-icon><span></span></div><h2>Your community has answers.</h2><p>Ask in plain language about residents, apartments, maintenance payments and society policies. Your assistant works within your authorized society data.</p><a mat-flat-button routerLink="/app/assistant">Start a conversation <mat-icon>arrow_forward</mat-icon></a><div class="ai-feature-foot"><mat-icon>shield</mat-icon> Private to your society workspace</div></section>
  </div>
  <section class="dashboard-bottom-note"><span class="note-icon"><mat-icon>tips_and_updates</mat-icon></span><span><strong>Make your workspace work for you</strong><small>Choose a society from the top bar to switch the data shown across your workspace.</small></span><mat-icon class="note-arrow">east</mat-icon></section>
</div>`, styles:[`.analytics-strip{margin:26px 0 28px}.analytics-heading{display:flex;justify-content:space-between;align-items:end;gap:16px;margin-bottom:14px}.analytics-heading h2{font:800 19px Manrope;color:var(--navy);margin:5px 0}.analytics-heading p{font-size:11px;color:var(--muted);margin:0}.analytics-heading a{display:flex;align-items:center;gap:6px;color:#187b60;font-size:11px;font-weight:700;text-decoration:none}.analytics-heading a mat-icon{font-size:16px;width:16px;height:16px}.health-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.health-card{background:#fff;border:1px solid var(--line);border-radius:15px;padding:17px 18px;box-shadow:0 5px 18px rgba(26,58,45,.035)}.health-top{display:flex;align-items:center;justify-content:space-between;color:#8a9a92;font-size:9px;font-weight:800;letter-spacing:.1em}.health-icon{width:32px;height:32px;border-radius:10px;display:grid;place-items:center}.health-icon mat-icon{font-size:18px;width:18px;height:18px}.health-icon.green{background:#e8f5ed;color:#267b50}.health-icon.blue{background:#eaf2fb;color:#477db5}.health-icon.amber{background:#fff4df;color:#b47a1d}.health-card>strong{display:block;font:800 25px Manrope;color:var(--navy);margin-top:13px}.health-card p{font-size:11px;color:var(--muted);margin:4px 0 13px}.health-meter{height:5px;border-radius:8px;background:#edf3ef;overflow:hidden}.health-meter i{display:block;height:100%;border-radius:8px;background:#54a878}.health-meter.blue-meter i{background:#6d9dce}.health-meter.amber-meter i{background:#e3ae4e}@media(max-width:760px){.health-grid{grid-template-columns:1fr}.analytics-heading{align-items:flex-start;flex-direction:column}}`] })
export class DashboardComponent implements OnInit {
  societies = signal(0); apartments = signal(0); residents = signal(0); pending = signal(0); name = signal('');
  constructor(private api: ApiService, private context: SocietyContextService) {
    effect(() => {
      const societyId = this.context.selectedSocietyId();
      if (societyId) this.loadSociety(societyId);
      else { this.apartments.set(0); this.residents.set(0); this.pending.set(0); }
    });
  }
  ngOnInit(): void {
    const raw = sessionStorage.getItem('ss_user');
    this.name.set(raw ? JSON.parse(raw).fullName?.split(' ')[0] || '' : '');
    this.api.mySocieties().subscribe(list => this.societies.set(list.length));
  }
  greeting(): string { const hour = new Date().getHours(); return hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'; }
  private loadSociety(id: number | undefined | null): void { if (!id) return; this.api.apartments(id).subscribe(x => this.apartments.set(x.length)); this.api.residentCount(id).subscribe(x => this.residents.set(x)); this.api.pendingPaymentCount(id).subscribe(x => this.pending.set(x)); }
}
