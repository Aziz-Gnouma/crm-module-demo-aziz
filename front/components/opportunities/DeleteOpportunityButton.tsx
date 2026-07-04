'use client';

import { useState, useTransition } from 'react';
import { deleteOpportunityAction } from '@/app/opportunities/actions';

export function DeleteOpportunityButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
      >
        Supprimer
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-zinc-600">Confirmer ?</span>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => deleteOpportunityAction(id))}
        className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
      >
        {pending ? 'Suppression…' : 'Oui, supprimer'}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100"
      >
        Annuler
      </button>
    </div>
  );
}
