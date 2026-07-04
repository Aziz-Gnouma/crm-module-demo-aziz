'use client';

import Link from 'next/link';

export default function Error({ error }: { error: Error & { digest?: string } }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
      <h2 className="text-lg font-semibold text-red-800">
        Impossible de charger cette opportunité
      </h2>
      <p className="mt-1 text-sm text-red-600">{error.message}</p>
      <Link
        href="/opportunities"
        className="mt-4 inline-block rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
      >
        Retour à la liste
      </Link>
    </div>
  );
}
