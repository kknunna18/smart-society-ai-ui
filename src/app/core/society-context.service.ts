import { Injectable, signal } from '@angular/core';
import { Society } from './models';

@Injectable({ providedIn: 'root' })
export class SocietyContextService {
  readonly selectedSocietyId = signal<number | null>(this.readId());
  readonly selectedSociety = signal<Society | null>(null);

  select(society: Society | null): void {
    this.selectedSociety.set(society);
    this.selectedSocietyId.set(society?.id ?? null);
    if (society) sessionStorage.setItem('ss_selected_society', String(society.id));
    else sessionStorage.removeItem('ss_selected_society');
  }

  private readId(): number | null {
    const raw = sessionStorage.getItem('ss_selected_society');
    return raw && Number.isFinite(Number(raw)) ? Number(raw) : null;
  }
}
