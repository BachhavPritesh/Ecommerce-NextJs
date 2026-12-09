import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-3 text-lg text-gray-600">
        The page or resource you are looking for could not be found.
      </p>
      <Link
        href="/home"
        className="mt-6 rounded bg-black px-6 py-3 text-white transition hover:bg-gray-800"
      >
        Go to Home
      </Link>
    </main>
  );
}
