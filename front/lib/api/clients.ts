import { http } from './http';
import type { Client, ClientType, Paginated } from '../types';

export interface ClientInput {
  type: ClientType;
  email?: string;
  phone?: string;
  notes?: string;
  companyName?: string;
  siret?: string;
  industry?: string;
  firstName?: string;
  lastName?: string;
}

export function listClients(
  params: { type?: ClientType; page?: number; pageSize?: number } = {},
): Promise<Paginated<Client>> {
  return http.get<Paginated<Client>>('/clients', {
    type: params.type,
    page: params.page,
    pageSize: params.pageSize ?? 100,
  });
}

export function getClient(id: string): Promise<Client> {
  return http.get<Client>(`/clients/${id}`);
}

export function createClient(input: ClientInput): Promise<Client> {
  return http.post<Client>('/clients', input);
}

export function updateClient(
  id: string,
  input: Partial<ClientInput>,
): Promise<Client> {
  return http.patch<Client>(`/clients/${id}`, input);
}

export function deleteClient(id: string): Promise<void> {
  return http.delete<void>(`/clients/${id}`);
}
