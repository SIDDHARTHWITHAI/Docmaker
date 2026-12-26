export interface SiteSettings {
  noticeText: string;
  noticeDate: string;
  noticeVisible: boolean;
  officeHours: string;
  heroPhotoUrl: string;
  whatsappNumber: string;
  updatedAt?: unknown;
}

export type ServiceCategory = 'core' | 'ekhata';

export interface ServiceItem {
  id: string;
  title: string;
  category: ServiceCategory;
  description: string;
  notice: string;
  order: number;
  active: boolean;
  updatedAt?: unknown;
}

export interface RequiredDocumentItem {
  id: string;
  title: string;
  note: string;
  order: number;
  active: boolean;
  updatedAt?: unknown;
}

export type InquiryStatus = 'new' | 'contacted' | 'completed';

export interface InquiryRecord {
  id: string;
  name: string;
  phone: string;
  serviceNeeded: string;
  message: string;
  taxEstimateSummary: string;
  status: InquiryStatus;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}
