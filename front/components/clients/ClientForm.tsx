'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { EMPTY_FORM_STATE, type FormState } from '@/lib/forms';
import { CLIENT_TYPE_LABELS } from '@/lib/domain';
import type { Client, ClientType } from '@/lib/types';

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

export function ClientForm({
  action,
  initial,
  submitLabel,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  initial?: Client;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, EMPTY_FORM_STATE);
  const [type, setType] = useState<ClientType>(initial?.type ?? 'COMPANY');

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

      <Field label="Type de client" htmlFor="type">
        <select
          id="type"
          name="type"
          value={type}
          onChange={(e) => setType(e.target.value as ClientType)}
          className={INPUT_CLASS}
        >
          <option value="COMPANY">{CLIENT_TYPE_LABELS.COMPANY}</option>
          <option value="INDIVIDUAL">{CLIENT_TYPE_LABELS.INDIVIDUAL}</option>
        </select>
      </Field>

      {type === 'COMPANY' ? (
        <>
          <Field label="Raison sociale" htmlFor="companyName">
            <input
              id="companyName"
              name="companyName"
              type="text"
              required
              defaultValue={initial?.companyName ?? ''}
              className={INPUT_CLASS}
            />
          </Field>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="SIRET (14 chiffres)" htmlFor="siret">
              <input
                id="siret"
                name="siret"
                type="text"
                inputMode="numeric"
                required
                defaultValue={initial?.siret ?? ''}
                placeholder="12345678900011"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Secteur" htmlFor="industry">
              <input
                id="industry"
                name="industry"
                type="text"
                defaultValue={initial?.industry ?? ''}
                className={INPUT_CLASS}
              />
            </Field>
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Prénom" htmlFor="firstName">
            <input
              id="firstName"
              name="firstName"
              type="text"
              required
              defaultValue={initial?.firstName ?? ''}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Nom" htmlFor="lastName">
            <input
              id="lastName"
              name="lastName"
              type="text"
              required
              defaultValue={initial?.lastName ?? ''}
              className={INPUT_CLASS}
            />
          </Field>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Email" htmlFor="email">
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={initial?.email ?? ''}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Téléphone" htmlFor="phone">
          <input
            id="phone"
            name="phone"
            type="text"
            defaultValue={initial?.phone ?? ''}
            className={INPUT_CLASS}
          />
        </Field>
      </div>

      <Field label="Notes" htmlFor="notes">
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={initial?.notes ?? ''}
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
          href={initial ? `/clients/${initial.id}` : '/clients'}
          className="text-sm font-medium text-zinc-500 hover:text-zinc-800"
        >
          Annuler
        </Link>
      </div>
    </form>
  );
}
