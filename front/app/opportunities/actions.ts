'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError } from '@/lib/api/http';
import {
  createOpportunity,
  deleteOpportunity,
  updateOpportunity,
  type OpportunityInput,
} from '@/lib/api/opportunities';
import type { PipelineStage } from '@/lib/types';
import type { FormState } from '@/lib/forms';

function readInput(formData: FormData): OpportunityInput {
  const rawAmount = String(formData.get('amount') ?? '').replace(',', '.');
  return {
    title: String(formData.get('title') ?? '').trim(),
    amount: Number(rawAmount),
    stage: (formData.get('stage') as PipelineStage) || undefined,
    expectedCloseDate: String(formData.get('expectedCloseDate') ?? ''),
    clientId: String(formData.get('clientId') ?? ''),
  };
}

function toErrors(error: unknown): FormState {
  if (error instanceof ApiError) {
    return { errors: error.messages };
  }
  return { errors: ['Une erreur inattendue est survenue.'] };
}

export async function createOpportunityAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  let id: string;
  try {
    const created = await createOpportunity(readInput(formData));
    id = created.id;
  } catch (error) {
    return toErrors(error);
  }
  revalidatePath('/opportunities');
  redirect(`/opportunities/${id}`);
}

export async function updateOpportunityAction(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    await updateOpportunity(id, readInput(formData));
  } catch (error) {
    return toErrors(error);
  }
  revalidatePath('/opportunities');
  revalidatePath(`/opportunities/${id}`);
  redirect(`/opportunities/${id}`);
}

export async function deleteOpportunityAction(id: string): Promise<void> {
  await deleteOpportunity(id);
  revalidatePath('/opportunities');
  redirect('/opportunities');
}
