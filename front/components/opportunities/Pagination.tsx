'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { PaginationMeta } from '@/lib/types';

export function Pagination({ meta }: { meta: PaginationMeta }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(page));
    router.push(`${pathname}?${params.toString()}`);
  };

  const from = meta.total === 0 ? 0 : (meta.page - 1) * meta.pageSize + 1;
  const to = Math.min(meta.page * meta.pageSize, meta.total);

  return (
    <div className="flex items-center justify-between text-sm text-zinc-600">
      <span>
        {from}–{to} sur {meta.total}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={meta.page <= 1}
          onClick={() => goToPage(meta.page - 1)}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium enabled:hover:bg-zinc-100 disabled:opacity-40"
        >
          Précédent
        </button>
        <span className="tabular-nums">
          Page {meta.page} / {meta.totalPages}
        </span>
        <button
          type="button"
          disabled={meta.page >= meta.totalPages}
          onClick={() => goToPage(meta.page + 1)}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium enabled:hover:bg-zinc-100 disabled:opacity-40"
        >
          Suivant
        </button>
      </div>
    </div>
  );
}
