import { Offer, OfferModificationRequest, OfferStatus } from '@/services/types/models';
import { api } from '@/services/http/apiClient';

export interface SaveOfferPayload {
  title: string;
  domain: Offer['domain'];
  workMode: Offer['workMode'];
  city: string;
  duration: string;
  startDate: string;
  compensation: string;
  about: string;
  missions: string[];
  profileRequired: string;
  skills: string[];
}

/**
 * Les paramètres hrUserId / companyId sont conservés pour ne pas modifier les appelants,
 * mais le serveur les déduit du jeton d'authentification (isolation par entreprise).
 */
export const offerService = {
  async getAllOffers(): Promise<Offer[]> {
    return api.get<Offer[]>('/offers/');
  },

  async getAllModificationRequests(): Promise<OfferModificationRequest[]> {
    return api.get<OfferModificationRequest[]>('/modification-requests/');
  },

  async createOffer(
    payload: SaveOfferPayload,
    _hrUserId: string,
    _companyId: string,
    asDraft: boolean,
  ): Promise<Offer> {
    return api.post<Offer>('/offers/', { ...payload, asDraft });
  },

  async updateUnpublishedOffer(
    offerId: string,
    payload: SaveOfferPayload,
    _companyId: string,
    submitForValidation: boolean,
  ): Promise<Offer> {
    return api.put<Offer>(`/offers/${offerId}/`, { ...payload, submitForValidation });
  },

  async submitOfferModificationRequest(
    offerId: string,
    payload: SaveOfferPayload,
    _hrUserId: string,
    _companyId: string,
  ): Promise<OfferModificationRequest> {
    return api.post<OfferModificationRequest>(`/offers/${offerId}/modification-requests/`, payload);
  },

  async setOfferStatusByHr(
    offerId: string,
    _companyId: string,
    status: Extract<OfferStatus, 'closed' | 'approved' | 'deleted'>,
  ): Promise<void> {
    await api.patch<Offer>(`/offers/${offerId}/status/`, { status });
  },

  async approveOfferByAdmin(offerId: string): Promise<Offer> {
    return api.post<Offer>(`/offers/${offerId}/approve/`);
  },

  async refuseOfferByAdmin(offerId: string, reason: string, details: string): Promise<Offer> {
    return api.post<Offer>(`/offers/${offerId}/refuse/`, { reason, details });
  },

  async deleteOrRemoveOfferByAdmin(offerId: string, reason?: string): Promise<void> {
    await api.post<Offer>(`/offers/${offerId}/remove/`, { reason: reason ?? '' });
  },

  async approveModificationRequest(requestId: string): Promise<OfferModificationRequest> {
    return api.post<OfferModificationRequest>(`/modification-requests/${requestId}/approve/`);
  },

  async refuseModificationRequest(
    requestId: string,
    reason: string,
    details: string,
  ): Promise<OfferModificationRequest> {
    return api.post<OfferModificationRequest>(`/modification-requests/${requestId}/refuse/`, {
      reason,
      details,
    });
  },
};
