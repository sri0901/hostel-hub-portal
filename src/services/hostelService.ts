import { api } from './apiClient';

export type HostelResource =
  | 'rooms'
  | 'residents'
  | 'bookings'
  | 'invoices'
  | 'payments'
  | 'documents';

export const hostelService = {
  list: async <T,>(resource: HostelResource): Promise<T[]> => {
    const response = await api.get<T[]>(`/api/${resource}`);
    return response.data;
  },

  create: async <T,>(resource: HostelResource, values: Partial<T>): Promise<T> => {
    const response = await api.post<T>(`/api/${resource}`, values);
    return response.data;
  },

  update: async <T,>(
    resource: HostelResource,
    id: string,
    values: Partial<T>
  ): Promise<T> => {
    const response = await api.put<T>(`/api/${resource}/${id}`, values);
    return response.data;
  },

  remove: async (resource: HostelResource, id: string): Promise<void> => {
    await api.delete(`/api/${resource}/${id}`);
  },
};
