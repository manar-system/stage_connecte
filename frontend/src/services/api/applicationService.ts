import { Application, ApplicationStatus } from '@/services/types/models';
import { api } from '@/services/http/apiClient';

export interface SubmitApplicationPayload {
  offerId: string;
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
}

export const applicationService = {
  async getAllApplications(): Promise<Application[]> {
    return api.get<Application[]>('/applications/');
  },

  /** Le serveur déduit l'étudiant du jeton (studentId du payload est ignoré). */
  async submitApplication(payload: SubmitApplicationPayload): Promise<Application> {
    return api.post<Application>('/applications/', payload);
  },

  async updateApplicationStatusByHr(
    applicationId: string,
    _companyId: string,
    newStatus: ApplicationStatus,
  ): Promise<Application> {
    return api.patch<Application>(`/applications/${applicationId}/status/`, { status: newStatus });
  },

  async withdrawApplicationByStudent(applicationId: string, _studentId: string): Promise<void> {
    await api.delete(`/applications/${applicationId}/`);
  },
};
