import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <div className="max-w-md rounded-xl border bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wider text-red-600">
            403 Forbidden
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Access Denied
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            You do not have administrator permissions to view this area.
          </p>
          <Link
            href="/home"
            className="mt-6 inline-block rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Return to Store
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      <AdminSidebar adminName={user.name} adminEmail={user.email} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="hidden items-center justify-between border-b bg-white px-6 py-4 md:flex">
          <h2 className="text-sm font-semibold text-slate-600">
            Store Administration
          </h2>
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <span>Signed in as</span>
            <span className="font-semibold text-slate-900">{user.email}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
