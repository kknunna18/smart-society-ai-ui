import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Apartment, ChatResponse, PageResult, Payment, RagResponse, Resident, SearchEnvelope, Society, UploadResponse, AiConversationSummary, AiConversationMessageResponse, PaymentCollectionReport } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  mySocieties(): Observable<Society[]> { return this.http.get<Society[]>('/api/societies/my'); }
  allSocieties(): Observable<Society[]> { return this.http.get<Society[]>('/api/societies'); }
  society(id: number): Observable<Society> { return this.http.get<Society>(`/api/societies/${id}`); }
  createSociety(body: Partial<Society>): Observable<Society> { return this.http.post<Society>('/api/societies', body); }
  updateSociety(body: Partial<Society>): Observable<Society> { return this.http.put<Society>('/api/societies', body); }
  deleteSociety(id: number): Observable<unknown> { return this.http.delete(`/api/societies/${id}`); }
  searchSocieties(body: Record<string, unknown>): Observable<SearchEnvelope<Society>> { return this.http.post<SearchEnvelope<Society>>('/api/societies/search', body); }
  pendingPaymentCount(societyId: number): Observable<number> { return this.http.get<number>(`/api/societies/${societyId}/payments/pending/count`); }

  apartments(societyId: number): Observable<Apartment[]> { return this.http.get<Apartment[]>(`/api/societies/${societyId}/apartments`); }
  createApartment(societyId: number, body: {apartmentNumber:string;floorNumber:number}): Observable<Apartment> { return this.http.post<Apartment>(`/api/societies/${societyId}/apartments`, body); }

  residents(apartmentId: number): Observable<Resident[]> { return this.http.get<Resident[]>(`/api/apartments/${apartmentId}/residents`); }
  resident(id: number): Observable<Resident> { return this.http.get<Resident>(`/api/residents/${id}`); }
  createResident(apartmentId: number, body: Partial<Resident>): Observable<Resident> { return this.http.post<Resident>(`/api/apartments/${apartmentId}/residents`, body); }
  updateResident(id: number, body: Partial<Resident>): Observable<Resident> { return this.http.put<Resident>(`/api/residents/${id}`, body); }
  deleteResident(id: number): Observable<unknown> { return this.http.delete(`/api/residents/${id}`); }
  searchResidents(body: Record<string, unknown>): Observable<SearchEnvelope<Resident>> { return this.http.post<SearchEnvelope<Resident>>('/api/residents/search', body); }
  residentCount(societyId: number): Observable<number> { return this.http.get<number>(`/api/societies/${societyId}/residents/count`); }

  payments(apartmentId: number, page = 0, size = 10): Observable<PageResult<Payment>> {
    const params = new HttpParams().set('page', page).set('size', size).set('sort', 'dueDate,desc');
    return this.http.get<PageResult<Payment>>(`/api/payments/apartment/${apartmentId}`, { params });
  }
  createPayment(body: {apartmentId:number;amount:number;description:string;dueDate:string;billingPeriod:string}): Observable<Payment> { return this.http.post<Payment>('/api/payments', body); }
  societyPayments(societyId: number, filters: {page?:number;size?:number;status?:string;apartmentId?:number|null;fromDate?:string;toDate?:string;search?:string}): Observable<PageResult<Payment>> {
    let params = new HttpParams().set('page', filters.page ?? 0).set('size', filters.size ?? 20).set('sort', 'dueDate,desc');
    if (filters.status && filters.status !== 'ALL') params = params.set('status', filters.status);
    if (filters.apartmentId) params = params.set('apartmentId', filters.apartmentId);
    if (filters.fromDate) params = params.set('fromDate', filters.fromDate);
    if (filters.toDate) params = params.set('toDate', filters.toDate);
    if (filters.search?.trim()) params = params.set('search', filters.search.trim());
    return this.http.get<PageResult<Payment>>(`/api/payments/society/${societyId}`, { params });
  }
  societyPaymentReport(societyId: number, fromDate?: string, toDate?: string): Observable<PaymentCollectionReport> {
    let params = new HttpParams();
    if (fromDate) params = params.set('fromDate', fromDate);
    if (toDate) params = params.set('toDate', toDate);
    return this.http.get<PaymentCollectionReport>(`/api/payments/society/${societyId}/report`, { params });
  }
  markPaid(paymentId: number): Observable<Payment> { return this.http.patch<Payment>(`/api/payments/${paymentId}/pay`, {}); }
  confirmAiPayment(conversationId: string, actionId: string, societyId: number): Observable<Payment> {
    return this.http.post<Payment>(`/api/ai/conversations/${encodeURIComponent(conversationId)}/payments/${actionId}/confirm`, {}, { params: new HttpParams().set('societyId', societyId) });
  }

  uploadKnowledge(societyId: number, file: File): Observable<UploadResponse> {
    const data = new FormData(); data.append('societyId', String(societyId)); data.append('file', file);
    return this.http.post<UploadResponse>('/api/knowledge/documents/upload', data);
  }
  askKnowledge(body: {conversationId:string;societyId:number;question:string}): Observable<RagResponse> { return this.http.post<RagResponse>('/api/knowledge/ask', body); }
  chat(body: {conversationId:string;societyId:number;message:string}): Observable<ChatResponse> { return this.http.post<ChatResponse>('/api/ai/chat', body); }
  aiConversations(societyId: number): Observable<AiConversationSummary[]> {
    return this.http.get<AiConversationSummary[]>('/api/ai/conversations', { params: new HttpParams().set('societyId', societyId) });
  }
  aiConversationMessages(conversationId: string, societyId: number): Observable<AiConversationMessageResponse[]> {
    return this.http.get<AiConversationMessageResponse[]>(`/api/ai/conversations/${encodeURIComponent(conversationId)}/messages`, { params: new HttpParams().set('societyId', societyId) });
  }
  renameAiConversation(conversationId: string, societyId: number, title: string): Observable<AiConversationSummary> {
    return this.http.patch<AiConversationSummary>(`/api/ai/conversations/${encodeURIComponent(conversationId)}`, { title }, { params: new HttpParams().set('societyId', societyId) });
  }
  deleteAiConversation(conversationId: string, societyId: number): Observable<void> {
    return this.http.delete<void>(`/api/ai/conversations/${encodeURIComponent(conversationId)}`, { params: new HttpParams().set('societyId', societyId) });
  }
  aiAudit(page = 0, size = 20): Observable<PageResult<Record<string, unknown>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResult<Record<string, unknown>>>('/api/admin/ai-audit', { params });
  }
}
