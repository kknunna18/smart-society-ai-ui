import { Component, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';
import { ApiService } from '../core/api.service';
import { Apartment, Payment, PaymentCollectionReport } from '../core/models';
import { SocietyContextService } from '../core/society-context.service';

@Component({
  selector: 'ss-society-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatIconModule, MatDatepickerModule, MatNativeDateModule],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }],
  template: `
  <div class="page">
    <div class="page-head">
      <div><div class="eyebrow">FINANCE & COLLECTIONS</div><h1>Society payment tracking</h1><p>Monitor collections, outstanding dues and payment history across every apartment.</p></div>
      <button mat-stroked-button (click)="refresh()" [disabled]="loading()"><mat-icon>refresh</mat-icon> Refresh report</button>
    </div>

    <section class="report-filters surface surface-pad">
      <div class="filter-title"><div><strong>Collection period</strong><small>Filter report totals and payment history by due date.</small></div><button mat-button (click)="clearDates()">Clear dates</button></div>
      <div class="filter-row">
        <mat-form-field appearance="outline" class="date-field"><mat-label>From date</mat-label><input matInput [matDatepicker]="fromPicker" [(ngModel)]="fromDate" [max]="toDate || null" placeholder="DD/MM/YYYY"><mat-datepicker-toggle matIconSuffix [for]="fromPicker"></mat-datepicker-toggle><mat-datepicker #fromPicker></mat-datepicker></mat-form-field>
        <mat-form-field appearance="outline" class="date-field"><mat-label>To date</mat-label><input matInput [matDatepicker]="toPicker" [(ngModel)]="toDate" [min]="fromDate || null" placeholder="DD/MM/YYYY"><mat-datepicker-toggle matIconSuffix [for]="toPicker"></mat-datepicker-toggle><mat-datepicker #toPicker></mat-datepicker></mat-form-field>
        <button mat-flat-button color="primary" (click)="applyFilters()">Apply period</button>
        <span class="grow"></span><button mat-stroked-button (click)="exportCsv()" [disabled]="!payments().length"><mat-icon>download</mat-icon> Export current page</button>
      </div>
    </section>

    <div class="report-grid" *ngIf="report() as r">
      <article class="report-card"><div class="metric-head"><span>Total billed</span><span class="metric-icon billed"><mat-icon>receipt_long</mat-icon></span></div><strong>{{r.totalBilled | currency:'INR':'symbol':'1.0-0'}}</strong><small>{{r.paymentCount}} payment records</small></article>
      <article class="report-card"><div class="metric-head"><span>Collected</span><span class="metric-icon collected"><mat-icon>account_balance_wallet</mat-icon></span></div><strong>{{r.totalCollected | currency:'INR':'symbol':'1.0-0'}}</strong><small>{{r.paidCount}} payments received</small></article>
      <article class="report-card"><div class="metric-head"><span>Outstanding</span><span class="metric-icon outstanding"><mat-icon>pending_actions</mat-icon></span></div><strong>{{r.outstandingAmount | currency:'INR':'symbol':'1.0-0'}}</strong><small>{{r.pendingCount + r.overdueCount}} payments awaiting collection</small></article>
      <article class="report-card"><div class="metric-head"><span>Overdue</span><span class="metric-icon overdue"><mat-icon>event_busy</mat-icon></span></div><strong>{{r.overdueAmount | currency:'INR':'symbol':'1.0-0'}}</strong><small>{{r.overdueCount}} overdue payments</small></article>
    </div>
    <section class="collection-progress surface" *ngIf="report() as r">
      <div class="progress-copy"><div><strong>Collection rate</strong><small>Collected amount compared with total billed amount</small></div><strong>{{r.collectionRate | number:'1.0-2'}}%</strong></div>
      <div class="progress-track"><div class="progress-value" [style.width.%]="Math.min(100, Math.max(0, r.collectionRate))"></div></div>
    </section>

    <section class="surface surface-pad history-panel">
      <div class="history-heading"><div><div class="eyebrow">SOCIETY LEDGER</div><h2>Payment history</h2><p>Search and review transactions across all active apartments.</p></div><span class="record-count">{{totalElements()}} records</span></div>
      <div class="filters">
        <mat-form-field appearance="outline"><mat-label>Apartment</mat-label><mat-select [(ngModel)]="apartmentId"><mat-option [value]="null">All apartments</mat-option><mat-option *ngFor="let a of apartments()" [value]="a.id">{{a.apartmentNumber}}</mat-option></mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Status</mat-label><mat-select [(ngModel)]="status"><mat-option value="ALL">All statuses</mat-option><mat-option value="PENDING">Pending</mat-option><mat-option value="OVERDUE">Overdue</mat-option><mat-option value="PAID">Paid</mat-option><mat-option value="CANCELLED">Cancelled</mat-option></mat-select></mat-form-field>
        <mat-form-field appearance="outline" class="search"><mat-label>Search description / apartment</mat-label><mat-icon matPrefix>search</mat-icon><input matInput [(ngModel)]="search" (keyup.enter)="applyFilters()"></mat-form-field>
        <button mat-flat-button color="primary" (click)="applyFilters()">Search</button>
      </div>
      <div class="error" *ngIf="error()"><mat-icon>error_outline</mat-icon>{{error()}}</div>
      <div class="loading" *ngIf="loading()">Loading society payment records…</div>
      <div class="table-wrap" *ngIf="!loading()">
        <table class="data-table"><thead><tr><th>Payment</th><th>Apartment</th><th>Billing period</th><th>Amount</th><th>Due date</th><th>Paid on</th><th>Status</th></tr></thead>
        <tbody>
          <tr *ngFor="let p of payments()"><td><strong>{{p.description}}</strong><small class="sub-id">#{{p.id}} · Created {{p.createdAt | date:'dd MMM yyyy'}}</small></td><td>{{p.apartmentNumber}}</td><td>{{p.billingPeriod || '—'}}</td><td class="amount">{{p.amount | currency:'INR':'symbol':'1.2-2'}}</td><td>{{p.dueDate | date:'dd MMM yyyy'}}</td><td>{{p.paidAt ? (p.paidAt | date:'dd MMM yyyy, h:mm a') : '—'}}</td><td><span class="pill" [class.success]="p.status==='PAID'" [class.warning]="p.status==='PENDING'||p.status==='OVERDUE'" [class.danger]="p.status==='CANCELLED'">{{p.status}}</span></td></tr>
          <tr *ngIf="!payments().length"><td colspan="7" class="empty">No payment records found for the selected filters.</td></tr>
        </tbody></table>
      </div>
      <div class="pagination"><span>Page {{page()+1}} of {{totalPages()}} · {{totalElements()}} records</span><div><button mat-button (click)="changePage(-1)" [disabled]="page()===0 || loading()">Previous</button><button mat-button (click)="changePage(1)" [disabled]="page()+1>=totalPages() || loading()">Next</button></div></div>
    </section>
  </div>`,
  styles: [`
    .report-filters{margin-bottom:16px}.filter-title,.filter-row,.metric-head,.progress-copy,.history-heading,.pagination{display:flex;align-items:center;justify-content:space-between;gap:12px}.filter-title strong,.filter-title small,.progress-copy small{display:block}.filter-title strong,.progress-copy strong{font:800 13px Manrope;color:var(--navy)}.filter-title small,.progress-copy small{font-size:10px;color:var(--muted);margin-top:4px}.filter-row{justify-content:flex-start;flex-wrap:wrap;margin-top:14px}.filter-row mat-form-field{width:180px}.filter-row .grow{flex:1}.report-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin-bottom:14px}.report-card{padding:16px;background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 5px 18px rgba(24,55,39,.035);min-width:0}.metric-head{font-size:11px;font-weight:700;color:var(--muted)}.metric-icon{width:32px;height:32px;border-radius:10px;display:grid;place-items:center}.metric-icon mat-icon{font-size:18px}.billed{background:#edf2fa;color:#5279a9}.collected{background:#e8f6ed;color:#25804c}.outstanding{background:#fff4df;color:#a66a16}.overdue{background:#fff0ee;color:#b74e43}.report-card>strong{display:block;font:800 21px Manrope;color:var(--navy);margin-top:12px;overflow-wrap:anywhere}.report-card>small{display:block;font-size:10px;color:var(--muted);margin-top:5px}.collection-progress{padding:16px 18px;margin-bottom:18px}.progress-copy>strong{font-size:17px;color:#26764b}.progress-track{height:8px;border-radius:20px;background:#eaf0ec;margin-top:13px;overflow:hidden}.progress-value{height:100%;border-radius:20px;background:linear-gradient(90deg,#69bd8b,#238454);transition:width .25s}.history-heading{margin-bottom:15px}.history-heading h2{font:800 19px Manrope;color:var(--navy);margin:5px 0}.history-heading p{font-size:11px;color:var(--muted);margin:0}.record-count{background:#edf6ef;color:#367650;border-radius:20px;padding:6px 10px;font-size:10px;font-weight:800;white-space:nowrap}.filters{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.filters mat-form-field{width:180px}.filters .search{width:260px;flex:1}.amount{font-weight:750;color:var(--navy)}.sub-id{display:block;font-size:10px;color:#91a4b5;margin-top:4px}.pagination{padding-top:12px;font-size:11px;color:var(--muted)}.pagination>div{display:flex;gap:6px}.error{display:flex;align-items:center;gap:8px;background:#fff1ef;color:#a33d32;padding:10px;border-radius:8px;font-size:11px;margin:10px 0}.loading{padding:26px;text-align:center;color:var(--muted);font-size:12px}@media(max-width:900px){.report-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.report-grid{gap:8px}.report-card{padding:12px}.report-card>strong{font-size:18px}.filter-row mat-form-field,.filters mat-form-field,.filters .search{width:100%;flex:1 1 100%}.filter-row button,.filters>button{width:100%}.history-heading{align-items:flex-start}.pagination{align-items:flex-start;flex-direction:column}.pagination>div{width:100%;justify-content:space-between}.table-wrap{overflow-x:auto}}
  `]
})
export class SocietyPaymentsComponent {
  readonly Math = Math;
  apartments = signal<Apartment[]>([]);
  payments = signal<Payment[]>([]);
  report = signal<PaymentCollectionReport | null>(null);
  loading = signal(false);
  error = signal('');
  page = signal(0);
  totalPages = signal(1);
  totalElements = signal(0);
  fromDate: Date | null = null;
  toDate: Date | null = null;
  apartmentId: number | null = null;
  status = 'ALL';
  search = '';

  constructor(private api: ApiService, private context: SocietyContextService) {
    effect(() => {
      const societyId = this.context.selectedSocietyId();
      this.payments.set([]); this.report.set(null); this.apartments.set([]);
      this.page.set(0); this.error.set('');
      if (!societyId) return;
      this.api.apartments(societyId).subscribe({
        next: list => this.apartments.set(list || []),
        error: e => this.error.set(e?.error?.message || 'Could not load apartments.')
      });
      this.refresh();
    });
  }

  refresh(): void {
    const societyId = this.context.selectedSocietyId();
    if (!societyId) return;
    this.loading.set(true); this.error.set('');
    this.api.societyPaymentReport(societyId, this.toApiDate(this.fromDate), this.toApiDate(this.toDate)).subscribe({
      next: report => this.report.set(report),
      error: e => this.error.set(e?.error?.message || 'Could not load collection report.')
    });
    this.loadPayments();
  }

  loadPayments(): void {
    const societyId = this.context.selectedSocietyId();
    if (!societyId) return;
    this.loading.set(true);
    this.api.societyPayments(societyId, {
      page: this.page(), size: 20, status: this.status, apartmentId: this.apartmentId,
      fromDate: this.toApiDate(this.fromDate), toDate: this.toApiDate(this.toDate), search: this.search
    }).subscribe({
      next: result => {
        this.payments.set(result.content || []);
        this.totalPages.set(result.totalPages || 1);
        this.totalElements.set(result.totalElements || 0);
        this.loading.set(false);
      },
      error: e => { this.error.set(e?.error?.message || 'Could not load society payment history.'); this.loading.set(false); }
    });
  }

  applyFilters(): void { this.page.set(0); this.refresh(); }
  clearDates(): void { this.fromDate = null; this.toDate = null; this.applyFilters(); }

  private toApiDate(value: Date | null): string | undefined {
    if (!value) return undefined;
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  changePage(delta: number): void {
    const next = this.page() + delta;
    if (next < 0 || next >= this.totalPages()) return;
    this.page.set(next); this.loadPayments();
  }

  exportCsv(): void {
    const headers = ['Payment ID','Description','Apartment','Billing period','Amount','Due date','Paid at','Status'];
    const rows = this.payments().map(p => [p.id,p.description,p.apartmentNumber,p.billingPeriod || '',p.amount,p.dueDate,p.paidAt || '',p.status]);
    const csv = [headers, ...rows].map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'society-payment-history.csv'; link.click();
    URL.revokeObjectURL(url);
  }
}
