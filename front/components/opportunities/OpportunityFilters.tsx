'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { ALL_STAGES, CLIENT_TYPE_LABELS, STAGE_LABELS } from '@/lib/domain';

const SELECT_CLASS =
  'rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-800 shadow-sm focus:border-zinc-500 focus:outline-none';

export function OpportunityFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete('page');
      router.push(`${pathname}?${params.toString()}`);
    },
    [pathname, router, searchParams],
  );

  const hasFilters = ['stage', 'clientType', 'atRisk'].some((k) =>
    searchParams.has(k),
  );

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        aria-label="Filtrer par étape"
        className={SELECT_CLASS}
        value={searchParams.get('stage') ?? ''}
        onChange={(e) => setParam('stage', e.target.value)}
      >
        <option value="">Toutes les étapes</option>
        {ALL_STAGES.map((stage) => (
          <option key={stage} value={stage}>
            {STAGE_LABELS[stage]}
          </option>
        ))}
      </select>

      <select
        aria-label="Filtrer par type de client"
        className={SELECT_CLASS}
        value={searchParams.get('clientType') ?? ''}
        onChange={(e) => setParam('clientType', e.target.value)}
      >
        <option value="">Tous les clients</option>
        <option value="COMPANY">{CLIENT_TYPE_LABELS.COMPANY}</option>
        <option value="INDIVIDUAL">{CLIENT_TYPE_LABELS.INDIVIDUAL}</option>
      </select>

      <label className="flex items-center gap-2 text-sm text-zinc-700">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-zinc-300"
          checked={searchParams.get('atRisk') === 'true'}
          onChange={(e) => setParam('atRisk', e.target.checked ? 'true' : '')}
        />
        À problème uniquement
      </label>

      {hasFilters && (
        <button
          type="button"
          className="text-sm font-medium text-zinc-500 underline-offset-2 hover:text-zinc-800 hover:underline"
          onClick={() => router.push(pathname)}
        >
          Réinitialiser
        </button>
      )}
    </div>
  );
}
