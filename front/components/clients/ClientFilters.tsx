'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { CLIENT_TYPE_LABELS } from '@/lib/domain';

const SELECT_CLASS =
  'rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-800 shadow-sm focus:border-zinc-500 focus:outline-none';

export function ClientFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setType = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set('type', value);
    } else {
      params.delete('type');
    }
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        aria-label="Filtrer par type"
        className={SELECT_CLASS}
        value={searchParams.get('type') ?? ''}
        onChange={(e) => setType(e.target.value)}
      >
        <option value="">Tous les types</option>
        <option value="COMPANY">{CLIENT_TYPE_LABELS.COMPANY}</option>
        <option value="INDIVIDUAL">{CLIENT_TYPE_LABELS.INDIVIDUAL}</option>
      </select>

      {searchParams.has('type') && (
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
