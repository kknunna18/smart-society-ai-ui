import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { LoginComponent } from './pages/login.component';
import { ShellComponent } from './layout/shell.component';
import { DashboardComponent } from './pages/dashboard.component';
import { SocietiesComponent } from './pages/societies.component';
import { ApartmentsComponent } from './pages/apartments.component';
import { ResidentsComponent } from './pages/residents.component';
import { PaymentsComponent } from './pages/payments.component';
import { SocietyPaymentsComponent } from './pages/society-payments.component';
import { KnowledgeComponent } from './pages/knowledge.component';
import { AssistantComponent } from './pages/assistant.component';
import { VoiceAssistantComponent } from './pages/voice-assistant.component';
import { AuditComponent } from './pages/audit.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'app', component: ShellComponent, canActivate: [authGuard], children: [
    { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    { path: 'dashboard', component: DashboardComponent, title: 'Overview' },
    { path: 'societies', component: SocietiesComponent, title: 'Societies' },
    { path: 'apartments', component: ApartmentsComponent, title: 'Apartments' },
    { path: 'residents', component: ResidentsComponent, title: 'Residents' },
    { path: 'payments', component: PaymentsComponent, title: 'Payments' },
    { path: 'payment-reports', component: SocietyPaymentsComponent, title: 'Payment reports' },
    { path: 'knowledge', component: KnowledgeComponent, title: 'Knowledge base' },
    { path: 'assistant', component: AssistantComponent, title: 'AI Assistant' },
    { path: 'assistant/voice', component: VoiceAssistantComponent, title: 'Voice Assistant' },
    { path: 'audit', component: AuditComponent, title: 'AI Audit' }
  ]},
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'app/dashboard' }
];
