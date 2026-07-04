'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { EMPTY_FORM_STATE, type FormState } from '@/lib/forms';
import { ALL_STAGES, CLIENT_TYPE_LABELS, STAGE_LABELS } from '@/lib/domain';
import type { Client, Opportunity } from '@/lib/types';

const INPUT_CLASS =
  'w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none';

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-zinc-700">
        {label}
      </label>
      {children}
    </div>
  );
}

export function OpportunityForm({
  clients,
  action,
  initial,
  submitLabel,
}: {
  clients: Client[];
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  initial?: Opportunity;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, EMPTY_FORM_STATE);

  return (
    <form action={formAction} className="space-y-5">
      {state.errors.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3">
          <ul className="list-inside list-disc space-y-0.5 text-sm text-red-700">
            {state.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      <Field label="Titre" htmlFor="title">
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={initial?.title}
          placeholder="Ex. Renouvellement licence"
          className={INPUT_CLASS}
        />
      </Field>

      <Field label="Client" htmlFor="clientId">
        <select
          id="clientId"
          name="clientId"
          required
          defaultValue={initial?.clientId ?? ''}
          className={INPUT_CLASS}
        >
          <option value="" disabled>
            Sélectionner un client…
          </option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.displayName} — {CLIENT_TYPE_LABELS[client.type]}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Montant (€)" htmlFor="amount">
          <input
            id="amount"
            name="amount"
            type="number"
            min="0"
            step="0.01"
            required
            defaultValue={initial?.amount}
            placeholder="0.00"
            className={INPUT_CLASS}
          />
        </Field>

        <Field label="Étape" htmlFor="stage">
          <select
            id="stage"
            name="stage"
            defaultValue={initial?.stage ?? 'NEW'}
            className={INPUT_CLASS}
          >
            {ALL_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {STAGE_LABELS[stage]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Date de signature prévue" htmlFor="expectedCloseDate">
        <input
          id="expectedCloseDate"
          name="expectedCloseDate"
          type="date"
          required
          defaultValue={initial?.expectedCloseDate}
          className={INPUT_CLASS}
        />
      </Field>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-zinc-700 disabled:opacity-50"
        >
          {pending ? 'Enregistrement…' : submitLabel}
        </button>
        <Link
          href={initial ? `/opportunities/${initial.id}` : '/opportunities'}
          className="text-sm font-medium text-zinc-500 hover:text-zinc-800"
        >
          Annuler
        </Link>
      </div>
    </form>
  );
}
