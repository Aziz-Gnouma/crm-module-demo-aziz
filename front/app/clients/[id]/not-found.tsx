import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center">
      <h2 className="text-lg font-semibold text-zinc-800">Client introuvable</h2>
      <p className="mt-1 text-sm text-zinc-500">
        Ce client n’existe pas ou a été supprimé.
      </p>
      <Link
        href="/clients"
        className="mt-4 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
      >
        Retour à la liste
      </Link>
    </div>
  );
}
