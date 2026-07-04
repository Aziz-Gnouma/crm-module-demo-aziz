import { Client, ClientType } from '../../generated/prisma/client';

export interface ClientView {
  id: string;
  type: ClientType;
  displayName: string;
  email: string | null;
  phone: string | null;
  notes: string | null;
  companyName: string | null;
  siret: string | null;
  industry: string | null;
  firstName: string | null;
  lastName: string | null;
  createdAt: string;
  updatedAt: string;
}

export function clientDisplayName(client: Client): string {
  if (client.type === ClientType.COMPANY) {
    return client.companyName ?? 'Entreprise sans nom';
  }
  return (
    [client.firstName, client.lastName].filter(Boolean).join(' ').trim() ||
    'Particulier'
  );
}

export function toClientView(client: Client): ClientView {
  return {
    id: client.id,
    type: client.type,
    displayName: clientDisplayName(client),
    email: client.email,
    phone: client.phone,
    notes: client.notes,
    companyName: client.companyName,
    siret: client.siret,
    industry: client.industry,
    firstName: client.firstName,
    lastName: client.lastName,
    createdAt: client.createdAt.toISOString(),
    updatedAt: client.updatedAt.toISOString(),
  };
}
