export type UserRole = 'student' | 'hr' | 'admin';

export type AccountStatus = 'active' | 'pending' | 'suspended';

export interface CompanyInfo {
  id: string;
  name: string;
  sector: string;
  address: string;
  city: string;
  website?: string;
  phone: string;
  email: string;
  description: string;
  verified: boolean;
  proofDocumentName?: string;
}

export interface StudentProfile {
  phone: string;
  address: string;
  university: string;
  specialty: string;
  studyLevel: string;
  defaultCvName?: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  status: AccountStatus;
  createdAt: string;
  avatarInitials: string;
  studentProfile?: StudentProfile;
  companyId?: string;
}

export type OfferDomain =
  | 'Design'
  | 'Data'
  | 'Tech'
  | 'Marketing'
  | 'RH'
  | 'Gestion de projet'
  | 'Commerce';

export type WorkMode = 'Hybride' | 'Sur site' | 'Télétravail';

export type OfferStatus =
  | 'draft'
  | 'pending'
  | 'approved'
  | 'refused'
  | 'closed'
  | 'deleted';

export interface Offer {
  id: string;
  title: string;
  companyId: string;
  companyName: string;
  companyVerified: boolean;
  domain: OfferDomain;
  workMode: WorkMode;
  city: string;
  duration: string;
  startDate: string;
  compensation: string;
  about: string;
  missions: string[];
  profileRequired: string;
  skills: string[];
  status: OfferStatus;
  refusalReason?: string;
  refusalDetails?: string;
  reported?: boolean;
  reportReason?: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  createdByHrId: string;
}

export type ModificationRequestStatus = 'pending' | 'approved' | 'refused';

export interface OfferSnapshot {
  title: string;
  domain: OfferDomain;
  workMode: WorkMode;
  city: string;
  duration: string;
  startDate: string;
  compensation: string;
  about: string;
  missions: string[];
  profileRequired: string;
  skills: string[];
}

export interface OfferModificationRequest {
  id: string;
  offerId: string;
  companyId: string;
  companyName: string;
  hrUserId: string;
  hrName: string;
  originalData: OfferSnapshot;
  proposedData: OfferSnapshot;
  status: ModificationRequestStatus;
  refusalReason?: string;
  refusalDetails?: string;
  submittedAt: string;
  reviewedAt?: string;
}

export type ApplicationStatus = 'pending' | 'in_review' | 'accepted' | 'refused';

export interface Application {
  id: string;
  reference: string;
  offerId: string;
  offerTitleSnapshot: string;
  companyId: string;
  companyNameSnapshot: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  studentAddress: string;
  studentUniversity: string;
  studentSpecialty: string;
  studentLevel: string;
  cvFileName: string;
  cvFileSizeLabel: string;
  coverLetterFileName?: string;
  motivationMessage: string;
  status: ApplicationStatus;
  submittedAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  role: UserRole;
  title: string;
  description: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
  targetPath?: string;
}

export interface StageConnectDatabase {
  users: User[];
  companies: CompanyInfo[];
  offers: Offer[];
  modificationRequests: OfferModificationRequest[];
  applications: Application[];
  notifications: AppNotification[];
  favoriteOfferIdsByStudent: Record<string, string[]>;
}
