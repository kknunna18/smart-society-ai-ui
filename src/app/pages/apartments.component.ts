import { Component, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../core/api.service';
import { Apartment } from '../core/models';
import { SocietyContextService } from '../core/society-context.service';

@Component({selector:'ss-apartments',standalone:true,imports:[CommonModule,ReactiveFormsModule,MatButtonModule,MatFormFieldModule,MatInputModule,MatIconModule],template:`
<div class="page"><div class="page-head"><div><div class="eyebrow">PROPERTY DIRECTORY</div><h1>Apartments</h1><p>Maintain apartment units for the selected society.</p></div><button mat-flat-button color="primary" (click)="formVisible.set(!formVisible())" [disabled]="!societyId()"><mat-icon>add</mat-icon> Add apartment</button></div>
<section class="surface surface-pad" *ngIf="formVisible()"><h2 class="form-title">New apartment</h2><form [formGroup]="form" (ngSubmit)="create()" class="form-grid"><mat-form-field appearance="outline"><mat-label>Apartment number</mat-label><input matInput formControlName="apartmentNumber" placeholder="A-101"></mat-form-field><mat-form-field appearance="outline"><mat-label>Floor number</mat-label><input matInput type="number" formControlName="floorNumber"></mat-form-field><div class="form-actions"><button mat-button type="button" (click)="formVisible.set(false)">Cancel</button><button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || busy()">Save apartment</button></div></form></section>
<div class="surface surface-pad list-surface"><div class="toolbar"><mat-icon class="muted">apartment</mat-icon><strong>{{items().length}} apartments</strong><span class="grow"></span><span class="muted">{{societyName()}}</span></div><div class="unit-grid"><div class="unit-card" *ngFor="let a of items()"><div class="unit-icon"><mat-icon>door_front</mat-icon></div><div><strong>{{a.apartmentNumber}}</strong><small>Floor {{a.floorNumber}}</small></div><span class="unit-id">#{{a.id}}</span></div><div *ngIf="!items().length" class="empty">{{societyId()?'No apartments found. Add the first unit.':'Select a society from the top bar to view apartments.'}}</div></div><div class="inline-error" *ngIf="error()">{{error()}}</div></div></div>`,styles:[`.form-title{font:800 18px Manrope;color:var(--navy);margin:0 0 18px}.form-actions{grid-column:1/-1;display:flex;justify-content:flex-end;gap:10px}.list-surface{margin-top:18px}.unit-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}.unit-card{display:flex;align-items:center;gap:12px;padding:16px;border:1px solid var(--line);border-radius:12px}.unit-icon{width:40px;height:40px;border-radius:12px;background:#edf5fb;color:#4779a6;display:grid;place-items:center}.unit-card strong,.unit-card small{display:block}.unit-card strong{font:700 15px Manrope}.unit-card small{font-size:11px;color:var(--muted);margin-top:4px}.unit-id{margin-left:auto;color:#91a4b5;font-size:11px}`]})
export class ApartmentsComponent implements OnInit {
  items=signal<Apartment[]>([]);formVisible=signal(false);busy=signal(false);error=signal('');societyId=this.context.selectedSocietyId;societyName=signal('');
  form=this.fb.nonNullable.group({apartmentNumber:['',[Validators.required]],floorNumber:[0,[Validators.required,Validators.min(0)]]});
  constructor(private api:ApiService,private fb:FormBuilder,private context:SocietyContextService){effect(()=>{const id=this.context.selectedSocietyId();this.societyName.set(this.context.selectedSociety()?.name||'Selected society');if(id)this.load(id);else this.items.set([]);});}
  ngOnInit():void{}
  load(id:number):void{this.error.set('');this.api.apartments(id).subscribe({next:x=>this.items.set(x||[]),error:e=>this.error.set(e?.error?.message||'Could not load apartments.')});}
  create():void{const id=this.societyId();if(!id||this.form.invalid)return;this.busy.set(true);this.api.createApartment(id,this.form.getRawValue()).subscribe({next:()=>{this.form.reset({apartmentNumber:'',floorNumber:0});this.formVisible.set(false);this.load(id);this.busy.set(false);},error:e=>{this.error.set(e?.error?.message||'Unable to create apartment.');this.busy.set(false);}});}
}
