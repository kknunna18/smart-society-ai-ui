import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AuthService } from '../core/auth.service';
import { ApiService } from '../core/api.service';
import { SocietyContextService } from '../core/society-context.service';
import { Society } from '../core/models';

@Component({
  selector: 'ss-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, MatSidenavModule, MatToolbarModule, MatListModule, MatIconModule, MatButtonModule, MatSelectModule, MatProgressBarModule],
  template: `
  <mat-sidenav-container class="app-frame">
    <mat-sidenav #drawer [mode]="mobile ? 'over' : 'side'" [opened]="!mobile" class="sidebar">
      <a class="sidebar-brand" routerLink="/app/dashboard" aria-label="Smart Society home">
        <div class="brand-icon"><mat-icon>apartment</mat-icon></div>
        <div class="brand-copy"><strong>smart<span>society</span></strong><small>COMMUNITY OS</small></div>
      </a>
      <div class="workspace-switch"><span class="workspace-dot"></span><span>Workspace</span><mat-icon>expand_more</mat-icon></div>
      <div class="nav-caption">MANAGE</div>
      <mat-nav-list>
        <a mat-list-item routerLink="/app/dashboard" routerLinkActive="active-link" (click)="closeDrawerOnMobile(drawer)"><mat-icon matListItemIcon>grid_view</mat-icon><span matListItemTitle>Overview</span></a>
        <a mat-list-item routerLink="/app/societies" routerLinkActive="active-link" (click)="closeDrawerOnMobile(drawer)"><mat-icon matListItemIcon>domain</mat-icon><span matListItemTitle>Societies</span></a>
        <a mat-list-item routerLink="/app/apartments" routerLinkActive="active-link" (click)="closeDrawerOnMobile(drawer)"><mat-icon matListItemIcon>apartment</mat-icon><span matListItemTitle>Apartments</span></a>
        <a mat-list-item routerLink="/app/residents" routerLinkActive="active-link" (click)="closeDrawerOnMobile(drawer)"><mat-icon matListItemIcon>groups</mat-icon><span matListItemTitle>Residents</span></a>
        <a mat-list-item routerLink="/app/payments" routerLinkActive="active-link" (click)="closeDrawerOnMobile(drawer)"><mat-icon matListItemIcon>account_balance_wallet</mat-icon><span matListItemTitle>Payments</span></a>
        <a mat-list-item routerLink="/app/payment-reports" routerLinkActive="active-link" (click)="closeDrawerOnMobile(drawer)"><mat-icon matListItemIcon>analytics</mat-icon><span matListItemTitle>Collection reports</span></a>
      </mat-nav-list>
      <div class="nav-caption nav-caption-spaced">INTELLIGENCE</div>
      <mat-nav-list>
        <a mat-list-item routerLink="/app/assistant" routerLinkActive="active-link" (click)="closeDrawerOnMobile(drawer)"><mat-icon matListItemIcon>auto_awesome</mat-icon><span matListItemTitle>AI assistant</span><span class="nav-tag">AI</span></a>
        <a mat-list-item routerLink="/app/knowledge" routerLinkActive="active-link" (click)="closeDrawerOnMobile(drawer)"><mat-icon matListItemIcon>library_books</mat-icon><span matListItemTitle>Knowledge base</span></a>
        <a mat-list-item routerLink="/app/audit" routerLinkActive="active-link" (click)="closeDrawerOnMobile(drawer)"><mat-icon matListItemIcon>shield_check</mat-icon><span matListItemTitle>AI audit</span></a>
      </mat-nav-list>
      <div class="sidebar-spacer"></div>
      <div class="sidebar-help"><div class="help-icon"><mat-icon>support_agent</mat-icon></div><div><strong>Need a hand?</strong><small>Ask your AI assistant</small></div><button mat-icon-button routerLink="/app/assistant" aria-label="Open assistant"><mat-icon>arrow_outward</mat-icon></button></div>
      <div class="sidebar-footer"><span class="footer-shield"><mat-icon>verified_user</mat-icon></span><div><strong>Secure by design</strong><small>Society-scoped access</small></div><span class="secure-dot"></span></div>
    </mat-sidenav>
    <mat-sidenav-content class="main-content">
      <mat-toolbar class="topbar">
        <button mat-icon-button class="mobile-menu" (click)="drawer.toggle()" aria-label="Open navigation"><mat-icon>menu</mat-icon></button>
        <div class="topbar-context"><a class="home-link" routerLink="/app/dashboard" aria-label="Go to home"><mat-icon>home</mat-icon><span>Home</span></a><span class="topbar-separator">/</span><strong>{{pageTitle()}}</strong></div>
        <span class="topbar-spacer"></span>
        <div class="society-select"><mat-icon>location_city</mat-icon><mat-select aria-label="Selected society" [value]="context.selectedSocietyId()" (selectionChange)="selectSociety($event.value)" placeholder="Choose society"><mat-option *ngFor="let s of societies()" [value]="s.id">{{s.name}}</mat-option></mat-select><mat-icon class="select-chevron">expand_more</mat-icon></div>
        <div class="topbar-divider"></div>
        <div class="user-chip"><div class="avatar">{{initials()}}</div><div class="user-copy"><strong>{{auth.user()?.fullName || 'User'}}</strong><small>Administrator</small></div></div>
        <button mat-icon-button class="logout-button" (click)="logout()" aria-label="Sign out"><mat-icon>logout</mat-icon></button>
      </mat-toolbar>
      <mat-progress-bar *ngIf="loading()" mode="indeterminate" class="loading-bar"></mat-progress-bar>
      <main class="workspace-main"><router-outlet /></main>
      <footer class="app-footer"><span>© 2026 Smart Society</span><span>Made for better community living <b>✦</b></span></footer>
    </mat-sidenav-content>
  </mat-sidenav-container>`,
  styles: [`
    .app-frame{height:100vh;background:#f5f7f6}.sidebar{width:264px;background:#142b2a;color:#d7e4df;border:0;padding:20px 14px 14px;display:flex;flex-direction:column}.sidebar-brand{height:54px;display:flex;align-items:center;gap:11px;padding:0 10px 8px;text-decoration:none;color:#fff}.brand-icon{height:39px;width:39px;border-radius:13px;background:linear-gradient(145deg,#b7f0d2,#6bd0aa);color:#123d35;display:grid;place-items:center;box-shadow:0 7px 18px #071e1b66}.brand-copy strong{display:block;font:800 17px 'Manrope',sans-serif;letter-spacing:-.7px}.brand-copy strong span{color:#91dfbd}.brand-copy small{display:block;color:#87a49a;font-size:9px;font-weight:800;letter-spacing:1.8px;margin-top:2px}.workspace-switch{height:40px;margin:17px 4px 21px;border:1px solid #ffffff17;border-radius:10px;display:flex;align-items:center;gap:9px;padding:0 11px;color:#b6cbc2;font-size:11px;font-weight:600}.workspace-switch mat-icon{margin-left:auto;font-size:17px;width:17px;height:17px;color:#78978c}.workspace-dot,.secure-dot{width:7px;height:7px;border-radius:50%;background:#7bd6a8;box-shadow:0 0 0 4px #7bd6a81c}.nav-caption{font-size:9px;letter-spacing:1.65px;font-weight:800;color:#6f8d82;padding:0 13px 8px}.nav-caption-spaced{margin-top:20px}.sidebar mat-nav-list{padding:0}.sidebar a[mat-list-item]{height:43px;border-radius:10px;margin:3px 0;color:#a9c0b6;font-size:12px;font-weight:600;--mdc-list-list-item-label-text-color:#a9c0b6}.sidebar a[mat-list-item] mat-icon[matListItemIcon]{color:#829f93;font-size:19px}.sidebar a.active-link{background:linear-gradient(100deg,#2d5d4e,#23483f);color:#effff6;--mdc-list-list-item-label-text-color:#effff6;box-shadow:inset 3px 0 #8ce0b4}.sidebar a.active-link mat-icon[matListItemIcon]{color:#9de7bd}.nav-tag{margin-left:auto;border:1px solid #7bd6a866;border-radius:5px;color:#9ce5bb;padding:2px 5px;font-size:8px;font-weight:800;letter-spacing:.6px}.sidebar-spacer{flex:1;min-height:18px}.sidebar-help{display:flex;align-items:center;gap:9px;padding:11px 8px;border-radius:12px;background:#1d3a35;margin:8px 2px 13px}.help-icon{width:32px;height:32px;border-radius:10px;background:#315a4c;color:#a8e6c4;display:grid;place-items:center}.help-icon mat-icon{font-size:18px}.sidebar-help strong,.sidebar-help small,.sidebar-footer strong,.sidebar-footer small{display:block}.sidebar-help strong{font-size:10px;color:#e8f5ee}.sidebar-help small{font-size:9px;color:#8eafa0;margin-top:3px}.sidebar-help button{margin-left:auto;color:#91c9ad}.sidebar-footer{display:flex;align-items:center;gap:9px;border-top:1px solid #ffffff16;padding:15px 7px 2px}.footer-shield{width:30px;height:30px;border-radius:9px;background:#203f37;color:#90d5af;display:grid;place-items:center}.footer-shield mat-icon{font-size:17px}.sidebar-footer strong{font-size:10px;color:#c9dbd2}.sidebar-footer small{font-size:9px;color:#7d9a8d;margin-top:3px}.sidebar-footer .secure-dot{margin-left:auto;width:6px;height:6px}.main-content{background:#f5f7f6}.topbar{height:76px;background:#fff;border-bottom:1px solid #e8eeea;color:#253c36;padding:0 34px;gap:15px;position:sticky;top:0;z-index:5}.topbar-context{display:flex;align-items:center;gap:10px;font-size:12px}.home-link{display:inline-flex;align-items:center;gap:6px;padding:8px 10px;border:1px solid #e5ece7;border-radius:9px;text-decoration:none;color:#315b45;font-size:11px;font-weight:750;background:#f8fbf8;transition:background .15s,border-color .15s}.home-link:hover{background:#eaf5ed;border-color:#cfe3d4}.home-link mat-icon{font-size:17px;width:17px;height:17px}.topbar-kicker{font-size:9px;letter-spacing:1.4px;font-weight:800;color:#9aaba3}.topbar-separator{color:#cad5ce}.topbar-context strong{font-weight:750;color:#27443b}.topbar-spacer{flex:1}.society-select{display:flex;align-items:center;gap:8px;height:40px;min-width:210px;padding:0 10px;border:1px solid #e5ece7;border-radius:10px;background:#fbfdfb;color:#55796a}.society-select mat-icon{font-size:18px;width:18px;height:18px}.society-select mat-select{font-size:11px;font-weight:650;color:#2f4c41}.society-select .select-chevron{font-size:16px;color:#91a69b}.topbar-divider{height:30px;border-left:1px solid #e8eeea;margin:0 4px}.user-chip{display:flex;align-items:center;gap:9px}.avatar{width:36px;height:36px;border-radius:12px;background:linear-gradient(145deg,#e2f5e9,#c8e8d6);color:#27634a;display:grid;place-items:center;font-size:11px;font-weight:850}.user-copy strong,.user-copy small{display:block}.user-copy strong{font-size:11px;color:#294238}.user-copy small{font-size:9px;color:#8b9e94;margin-top:3px}.logout-button{color:#71877c}.mobile-menu{display:none}.workspace-main{min-height:calc(100vh - 112px)}.app-footer{display:flex;justify-content:space-between;padding:13px 34px 16px;color:#9aaba3;font-size:9px}.app-footer b{color:#53a97b;margin-left:3px}.loading-bar{position:fixed;top:75px;left:0;right:0;z-index:20}
    @media(max-width:760px){.sidebar{width:270px}.topbar{height:64px;padding:0 12px;gap:7px}.topbar-context{display:flex;gap:6px;font-size:11px}.topbar-context .topbar-separator,.topbar-context > strong{display:none}.home-link{padding:7px 8px}.mobile-menu{display:inline-flex}.society-select{min-width:0;width:min(52vw,210px);height:38px}.society-select mat-select{max-width:125px}.topbar-divider,.user-copy{display:none}.logout-button{margin-left:0}.workspace-main{min-height:calc(100vh - 100px)}.app-footer{padding:12px 16px;gap:8px}.loading-bar{top:63px}}
  `]
})
export class ShellComponent implements OnInit {
  societies = signal<Society[]>([]);
  loading = signal(false);
  mobile = window.innerWidth < 760;
  pageTitle = signal('Overview');
  constructor(public auth: AuthService, public context: SocietyContextService, private api: ApiService, private router: Router) {
    this.router.events.subscribe(() => {
      const last = this.router.url.split('/').pop() || 'dashboard';
      this.pageTitle.set(last.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase()));
    });
    window.addEventListener('resize', () => this.mobile = window.innerWidth < 760);
  }
  ngOnInit(): void {
    this.loading.set(true);
    this.api.mySocieties().subscribe({ next: list => {
      this.societies.set(list || []);
      const existing = list?.find(s => s.id === this.context.selectedSocietyId());
      this.context.select(existing || list?.[0] || null);
      this.loading.set(false);
    }, error: () => this.loading.set(false) });
  }
  closeDrawerOnMobile(drawer: { close: () => void }): void {
    if (this.mobile) drawer.close();
  }
  selectSociety(id: number): void { this.context.select(this.societies().find(s => s.id === id) || null); }
  initials(): string { return (this.auth.user()?.fullName || 'U').split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase(); }
  logout(): void { this.auth.logout(); this.router.navigateByUrl('/login'); }
}
