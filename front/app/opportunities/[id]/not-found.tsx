import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center">
      <h2 className="text-lg font-semibold text-zinc-800">
        Opportunité introuvable
      </h2>
      <p className="mt-1 text-sm text-zinc-500">
        Cette opportunité n’existe pas ou a été supprimée.
      </p>
      <Link
        href="/opportunities"
        className="mt-4 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
      >
        Retour à la liste
      </Link>
    </div>
  );
}
