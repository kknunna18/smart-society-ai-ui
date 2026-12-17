export interface LoginRequest { email: string; password: string; }
export interface LoginResponse { accessToken: string; tokenType: string; userId: number; fullName: string; email: string; }
export interface Society { id: number; code: string; name: string; address?: string | null; createdAt?: string | null; }
export interface Apartment { id: number; apartmentNumber: string; floorNumber: number; societyId: number; }
export interface Resident { id: number; firstName: string; lastName: string; email?: string | null; phone?: string | null; apartmentId: number; }
export interface Payment { id: number; apartmentId: number; apartmentNumber: string; societyName: string; amount: number; description: string; status: 'PENDING'|'OVERDUE'|'PAID'|'CANCELLED'|string; dueDate: string; paidAt?: string | null; createdAt?: string | null; billingPeriod?: string; }
export interface PaymentCollectionReport { totalBilled: number; totalCollected: number; outstandingAmount: number; overdueAmount: number; paymentCount: number; paidCount: number; pendingCount: number; overdueCount: number; collectionRate: number; }
export interface PageResult<T> { content: T[]; totalElements: number; totalPages: number; number: number; size: number; }
export interface SearchEnvelope<T> { responseData?: T[] | PageResult<T> | unknown; status?: string; responseMsg?: {code?: string;message?: string}[]; }
export interface UploadResponse { documentId: number; documentName: string; status: string; message: string; }
export interface RagResponse { answer: string; sourceDocuments: string[]; }
export interface PendingPaymentActionSummary {
  actionId: string;
  societyId: number;
  societyName: string;
  apartmentNumber: string;
  amount: number;
  description: string;
  dueDate: string;
  billingPeriod: string;
  status: 'AWAITING_CONFIRMATION' | 'COMPLETED' | 'EXPIRED' | string;
  expiresAt: string;
  paymentId?: number | null;
}
export interface ChatResponse { conversationId: string; answer: string; pendingPaymentAction?: PendingPaymentActionSummary | null; }
export interface AuditRecord { [key: string]: unknown; }

export interface AiConversationSummary {
  conversationId: string;
  societyId: number;
  title: string;
  lastMessage: string;
  createdAt: string;
  updatedAt: string;
}
export interface AiConversationMessageResponse {
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}
