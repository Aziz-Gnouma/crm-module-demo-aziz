'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError } from '@/lib/api/http';
import {
  createClient,
  deleteClient,
  updateClient,
  type ClientInput,
} from '@/lib/api/clients';
import type { ClientType } from '@/lib/types';
import type { FormState } from '@/lib/forms';

function optional(value: FormDataEntryValue | null): string | undefined {
  const str = String(value ?? '').trim();
  return str === '' ? undefined : str;
}

function readInput(formData: FormData): ClientInput {
  return {
    type: formData.get('type') as ClientType,
    email: optional(formData.get('email')),
    phone: optional(formData.get('phone')),
    notes: optional(formData.get('notes')),
    companyName: optional(formData.get('companyName')),
    siret: optional(formData.get('siret')),
    industry: optional(formData.get('industry')),
    firstName: optional(formData.get('firstName')),
    lastName: optional(formData.get('lastName')),
  };
}

function toErrors(error: unknown): FormState {
  if (error instanceof ApiError) {
    return { errors: error.messages };
  }
  return { errors: ['Une erreur inattendue est survenue.'] };
}

export async function createClientAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  let id: string;
  try {
    const created = await createClient(readInput(formData));
    id = created.id;
  } catch (error) {
    return toErrors(error);
  }
  revalidatePath('/clients');
  redirect(`/clients/${id}`);
}

export async function updateClientAction(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    await updateClient(id, readInput(formData));
  } catch (error) {
    return toErrors(error);
  }
  revalidatePath('/clients');
  revalidatePath(`/clients/${id}`);
  redirect(`/clients/${id}`);
}

export async function deleteClientAction(id: string): Promise<void> {
  await deleteClient(id);
  revalidatePath('/clients');
  redirect('/clients');
}
