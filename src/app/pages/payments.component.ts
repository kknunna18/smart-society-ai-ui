import { Component, computed, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { ApiService } from '../core/api.service';
import { Apartment, Payment } from '../core/models';
import { SocietyContextService } from '../core/society-context.service';

@Component({
  selector: 'ss-payments',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule, MatSelectModule],
  template: `
  <div class="page">
    <div class="page-head">
      <div><div class="eyebrow">FINANCE & COLLECTIONS</div><h1>Maintenance payments</h1><p>Review dues, record payments and keep the community up to date.</p></div>
      <button mat-flat-button color="primary" (click)="toggleForm()" [disabled]="!selectedApartment()"><mat-icon>add</mat-icon> Create payment</button>
    </div>

    <div class="payment-stats">
      <article class="stat-card"><span class="stat-icon total"><mat-icon>receipt_long</mat-icon></span><small>Payments on this page</small><strong>{{items().length}}</strong></article>
      <article class="stat-card"><span class="stat-icon pending"><mat-icon>schedule</mat-icon></span><small>Pending / overdue</small><strong>{{unpaidCount()}}</strong></article>
      <article class="stat-card"><span class="stat-icon paid"><mat-icon>check_circle</mat-icon></span><small>Paid</small><strong>{{paidCount()}}</strong></article>
      <article class="stat-card"><span class="stat-icon value"><mat-icon>currency_rupee</mat-icon></span><small>Amount on this page</small><strong>{{pageAmount() | currency:'INR':'symbol':'1.0-0'}}</strong></article>
    </div>

    <section class="surface surface-pad">
      <div class="toolbar filters">
        <mat-form-field appearance="outline" class="apartment-select">
          <mat-label>Apartment</mat-label>
          <mat-select [value]="selectedApartment()" (selectionChange)="selectApartment($event.value)">
            <mat-option *ngFor="let a of apartments()" [value]="a.id">{{a.apartmentNumber}}</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="status-select">
          <mat-label>Payment status</mat-label>
          <mat-select [value]="statusFilter()" (selectionChange)="statusFilter.set($event.value)">
            <mat-option value="ALL">All statuses</mat-option><mat-option value="PENDING">Pending</mat-option><mat-option value="OVERDUE">Overdue</mat-option><mat-option value="PAID">Paid</mat-option><mat-option value="CANCELLED">Cancelled</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Search payments</mat-label><mat-icon matPrefix>search</mat-icon>
          <input matInput [value]="searchTerm()" (input)="searchTerm.set($any($event.target).value)" placeholder="Description or payment ID">
          <button *ngIf="searchTerm()" mat-icon-button matSuffix type="button" aria-label="Clear search" (click)="searchTerm.set('')"><mat-icon>close</mat-icon></button>
        </mat-form-field>
        <span class="grow"></span>
        <button mat-stroked-button type="button" (click)="load()" [disabled]="loading() || !selectedApartment()"><mat-icon>refresh</mat-icon> Refresh</button>
      </div>

      <div *ngIf="formVisible()" class="edit-panel">
        <div class="form-heading"><div><h2>Create maintenance payment</h2><p>Create a due for the selected apartment.</p></div><button mat-icon-button type="button" aria-label="Close form" (click)="formVisible.set(false)"><mat-icon>close</mat-icon></button></div>
        <form [formGroup]="form" (ngSubmit)="create()" class="form-grid">
          <mat-form-field appearance="outline"><mat-label>Amount (₹)</mat-label><input matInput type="number" min="0.01" step="0.01" formControlName="amount"><mat-error *ngIf="form.controls.amount.hasError('min')">Amount must be greater than zero.</mat-error><mat-error *ngIf="form.controls.amount.hasError('required')">Amount is required.</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Description</mat-label><input matInput formControlName="description" placeholder="Monthly maintenance"><mat-error *ngIf="form.controls.description.invalid">Description is required.</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Due date</mat-label><input matInput type="date" formControlName="dueDate"><mat-error *ngIf="form.controls.dueDate.invalid">Due date is required.</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Billing period</mat-label><input matInput type="month" formControlName="billingPeriod"><mat-error *ngIf="form.controls.billingPeriod.invalid">Billing period is required.</mat-error></mat-form-field>
          <div class="form-actions"><button mat-button type="button" (click)="formVisible.set(false)">Cancel</button><button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || busy()">{{busy()?'Creating…':'Create payment'}}</button></div>
        </form>
      </div>

      <div class="feedback success-message" *ngIf="success()"><mat-icon>check_circle</mat-icon>{{success()}}<button mat-icon-button aria-label="Dismiss message" (click)="success.set('')"><mat-icon>close</mat-icon></button></div>
      <div class="feedback error-message" *ngIf="error()"><mat-icon>error_outline</mat-icon>{{error()}}<button mat-icon-button aria-label="Dismiss error" (click)="error.set('')"><mat-icon>close</mat-icon></button></div>
      <div class="loading-state" *ngIf="loading()"><span class="loader"></span>Loading payments…</div>

      <div class="table-wrap" *ngIf="!loading()">
        <table class="data-table">
          <thead><tr><th>Payment</th><th>Apartment</th><th>Amount</th><th>Due date</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let p of filteredItems()">
              <td><strong>{{p.description}}</strong><small class="sub-id">Payment #{{p.id}}</small></td>
              <td>{{p.apartmentNumber}}</td><td class="amount">{{p.amount | currency:'INR':'symbol':'1.2-2'}}</td>
              <td>{{p.dueDate | date:'mediumDate'}}</td>
              <td><span class="pill" [class.success]="p.status==='PAID'" [class.warning]="p.status==='PENDING'||p.status==='OVERDUE'" [class.danger]="p.status==='CANCELLED'">{{p.status}}</span></td>
              <td><button *ngIf="p.status==='PENDING'||p.status==='OVERDUE'" mat-stroked-button color="primary" (click)="markPaid(p)" [disabled]="busyPaymentId()!==null">{{busyPaymentId()===p.id?'Updating…':'Mark paid'}}</button><span *ngIf="p.status==='PAID'" class="paid-label"><mat-icon>done</mat-icon> Recorded</span><span *ngIf="p.status==='CANCELLED'" class="muted">—</span></td>
            </tr>
            <tr *ngIf="!filteredItems().length"><td colspan="6" class="empty">{{items().length?'No payments match your search or status filter.':selectedApartment()?'No payments found for this apartment.':'Select an apartment to view payments.'}}</td></tr>
          </tbody>
        </table>
      </div>
      <div class="table-footer"><span class="muted">Showing {{filteredItems().length}} of {{items().length}} records on this page · {{totalPages()}} page(s) total</span><div class="pagination"><button mat-button (click)="changePage(-1)" [disabled]="page()===0 || loading()">Previous</button><span>Page {{page()+1}}</span><button mat-button (click)="changePage(1)" [disabled]="page()+1>=totalPages() || loading()">Next</button></div></div>
    </section>
  </div>`,
  styles: [`
    .payment-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:0 0 18px}.stat-card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:15px 17px;min-width:0;box-shadow:0 5px 18px rgba(24,55,39,.035)}.stat-card small{display:block;color:var(--muted);font-size:11px;margin:10px 0 4px}.stat-card>strong{font:800 22px Manrope;color:var(--navy);overflow-wrap:anywhere}.stat-icon{width:32px;height:32px;border-radius:10px;display:grid;place-items:center}.stat-icon mat-icon{font-size:18px}.stat-icon.total{background:#eaf4ee;color:#39815e}.stat-icon.pending{background:#fff4df;color:#a66a16}.stat-icon.paid{background:#e8f6ed;color:#25804c}.stat-icon.value{background:#edf2fa;color:#4c75a8}
    .filters{align-items:center;gap:12px;flex-wrap:wrap}.apartment-select{width:190px}.status-select{width:170px}.search-field{width:240px}.edit-panel{padding:18px 0 22px;border-top:1px solid var(--line);margin:8px 0 18px}.form-heading{display:flex;justify-content:space-between;align-items:flex-start}.form-heading h2{font:800 17px Manrope;color:var(--navy);margin:0}.form-heading p{font-size:11px;color:var(--muted);margin:5px 0 0}.form-actions{grid-column:1/-1;display:flex;justify-content:flex-end;gap:10px}.amount{font-weight:700;color:var(--navy)}.sub-id{display:block;font-size:10px;color:#91a4b5;margin-top:4px}.table-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:12px}.pagination{display:flex;align-items:center;justify-content:flex-end;gap:10px;font-size:12px;color:var(--muted)}.feedback{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:9px;margin:8px 0 14px;font-size:12px}.feedback button{margin-left:auto}.success-message{background:#edf8f0;color:#28764a}.error-message{background:#fff1ef;color:#a33d32}.loading-state{display:flex;align-items:center;gap:10px;padding:28px;color:var(--muted);font-size:12px}.loader{width:17px;height:17px;border:2px solid #d9e7de;border-top-color:#39815e;border-radius:50%;animation:spin .7s linear infinite}.paid-label{display:inline-flex;align-items:center;gap:4px;color:#39815e;font-size:11px}.paid-label mat-icon{font-size:15px;width:15px;height:15px}
    @keyframes spin{to{transform:rotate(360deg)}}@media(max-width:900px){.payment-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.search-field{flex:1 1 220px;width:auto}}@media(max-width:600px){.payment-stats{gap:8px}.stat-card{padding:12px}.stat-card>strong{font-size:19px}.filters>*{width:100%;flex:1 1 100%}.filters .grow{display:none}.filters button{width:100%}.table-footer{align-items:flex-start;flex-direction:column}.pagination{width:100%;justify-content:space-between}.form-actions{flex-wrap:wrap}.form-actions button{flex:1}.table-wrap{overflow-x:auto}}
  `]
})
export class PaymentsComponent {
  apartments = signal<Apartment[]>([]);
  items = signal<Payment[]>([]);
  selectedApartment = signal<number | null>(null);
  page = signal(0);
  totalPages = signal(1);
  formVisible = signal(false);
  busy = signal(false);
  loading = signal(false);
  busyPaymentId = signal<number | null>(null);
  error = signal('');
  success = signal('');
  searchTerm = signal('');
  statusFilter = signal('ALL');

  filteredItems = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    return this.items().filter(payment => {
      const matchesStatus = this.statusFilter() === 'ALL' || payment.status === this.statusFilter();
      const matchesQuery = !query || payment.description.toLowerCase().includes(query) || String(payment.id).includes(query) || payment.apartmentNumber.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  });
  unpaidCount = computed(() => this.items().filter(p => p.status === 'PENDING' || p.status === 'OVERDUE').length);
  paidCount = computed(() => this.items().filter(p => p.status === 'PAID').length);
  pageAmount = computed(() => this.items().reduce((sum, p) => sum + Number(p.amount || 0), 0));

  form = this.fb.nonNullable.group({
    amount: [0, [Validators.required, Validators.min(.01)]],
    description: ['Monthly maintenance', [Validators.required, Validators.maxLength(180)]],
    dueDate: ['', [Validators.required]],
    billingPeriod: ['', [Validators.required]]
  });

  constructor(private api: ApiService, private fb: FormBuilder, private context: SocietyContextService) {
    effect(() => {
      const societyId = this.context.selectedSocietyId();
      this.error.set('');
      this.success.set('');
      this.items.set([]);
      this.selectedApartment.set(null);
      this.page.set(0);
      if (societyId) {
        this.api.apartments(societyId).subscribe({
          next: apartments => {
            this.apartments.set(apartments || []);
            if (apartments?.length) this.selectApartment(apartments[0].id);
          },
          error: e => this.error.set(e?.error?.message || 'Could not load apartments.')
        });
      } else {
        this.apartments.set([]);
      }
    });
  }

  toggleForm(): void {
    this.formVisible.update(value => !value);
    this.error.set('');
  }

  selectApartment(id: number): void {
    this.selectedApartment.set(id);
    this.page.set(0);
    this.searchTerm.set('');
    this.statusFilter.set('ALL');
    this.load();
  }

  load(): void {
    const id = this.selectedApartment();
    if (!id) return;
    this.loading.set(true);
    this.error.set('');
    this.api.payments(id, this.page()).subscribe({
      next: response => {
        this.items.set(response.content || []);
        this.totalPages.set(response.totalPages || 1);
        this.loading.set(false);
      },
      error: e => {
        this.error.set(e?.error?.message || 'Could not load payments.');
        this.loading.set(false);
      }
    });
  }

  create(): void {
    const apartmentId = this.selectedApartment();
    if (!apartmentId || this.form.invalid || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.success.set('');
    const value = this.form.getRawValue();
    this.api.createPayment({
      apartmentId,
      amount: value.amount,
      description: value.description.trim(),
      dueDate: value.dueDate,
      billingPeriod: value.billingPeriod
    }).subscribe({
      next: payment => {
        this.formVisible.set(false);
        this.form.reset({ amount: 0, description: 'Monthly maintenance', dueDate: '', billingPeriod: '' });
        this.success.set(`Payment #${payment.id} was created successfully.`);
        this.page.set(0);
        this.load();
        this.busy.set(false);
      },
      error: e => {
        this.error.set(e?.error?.message || 'Unable to create payment.');
        this.busy.set(false);
      }
    });
  }

  markPaid(payment: Payment): void {
    if (this.busyPaymentId() !== null) return;
    if (!confirm(`Mark payment #${payment.id} as paid?`)) return;
    this.busyPaymentId.set(payment.id);
    this.error.set('');
    this.success.set('');
    this.api.markPaid(payment.id).subscribe({
      next: () => {
        this.success.set(`Payment #${payment.id} marked as paid.`);
        this.busyPaymentId.set(null);
        this.load();
      },
      error: e => {
        this.error.set(e?.error?.message || 'Unable to update payment.');
        this.busyPaymentId.set(null);
      }
    });
  }

  changePage(delta: number): void {
    const nextPage = this.page() + delta;
    if (nextPage < 0 || nextPage >= this.totalPages()) return;
    this.page.set(nextPage);
    this.load();
  }
}
