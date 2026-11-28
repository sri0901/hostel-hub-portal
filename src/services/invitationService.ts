import { api } from './apiClient';
import { Invitation } from '@/types';

export interface CreateInvitationRequest {
  email: string;
  role: 'manager' | 'resident';
  residentId?: string;
}

export const invitationService = {
  get: async (token: string): Promise<Invitation> => {
    const response = await api.get<Invitation>(`/api/invitations/${encodeURIComponent(token)}`);
    return response.data;
  },

  list: async (): Promise<Invitation[]> => {
    const response = await api.get<Invitation[]>('/api/invitations');
    return response.data;
  },

  create: async (request: CreateInvitationRequest): Promise<Invitation> => {
    const response = await api.post<Invitation>('/api/invitations', request);
    return response.data;
  },

  revoke: async (id: string): Promise<void> => {
    await api.delete(`/api/invitations/${id}`);
  },
};
