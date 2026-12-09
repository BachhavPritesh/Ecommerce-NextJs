import Link from "next/link";

export default function AccessDeniedPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md rounded-xl border bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wider text-red-600">
          403 Forbidden
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Access Denied
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          You do not have administrator permissions to access this page.
        </p>
        <Link
          href="/home"
          className="mt-6 inline-block rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Return to Store
        </Link>
      </div>
    </div>
  );
}
