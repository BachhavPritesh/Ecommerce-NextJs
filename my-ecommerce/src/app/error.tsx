"use client";

import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-3 text-gray-600">
        {error.message || "An unexpected error occurred."}
      </p>
      <div className="mt-6 flex gap-4">
        <button
          onClick={() => reset()}
          className="rounded bg-black px-5 py-2.5 text-white transition hover:bg-gray-800"
        >
          Try Again
        </button>
        <Link
          href="/home"
          className="rounded border px-5 py-2.5 text-gray-700 transition hover:bg-gray-100"
        >
          Go to Home
        </Link>
      </div>
    </main>
  );
}
