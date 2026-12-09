"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";

type AdminSidebarProps = {
  adminName: string;
  adminEmail: string;
};

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin" },
  { label: "Products", href: "/admin/products" },
  { label: "Orders", href: "/admin/orders" },
  { label: "Users", href: "/admin/users" },
  { label: "Reviews", href: "/admin/reviews" },
];

export default function AdminSidebar({
  adminName,
  adminEmail,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/admin") {
      return pathname === "/admin";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-slate-900 p-5 text-slate-100">
      <div>
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link href="/admin" className="text-xl font-bold tracking-tight">
              Admin Panel
            </Link>
            <p className="text-xs text-slate-400">E-Commerce Management</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded border border-slate-700 px-2 py-1 text-xs text-slate-300 md:hidden"
          >
            Close
          </button>
        </div>

        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-800 pt-4">
        <div className="mb-3">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold">{adminName || "Admin"}</p>
            <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300">
              ADMIN
            </span>
          </div>
          <p className="truncate text-xs text-slate-400">{adminEmail}</p>
        </div>
        <LogoutButton />
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <header className="flex items-center justify-between border-b bg-slate-900 px-4 py-3 text-white md:hidden">
        <div>
          <Link href="/admin" className="text-lg font-bold">
            Admin Panel
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded border border-slate-700 px-3 py-1.5 text-sm"
        >
          Menu
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="w-64 shrink-0">{navContent}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 md:block">{navContent}</aside>
    </>
  );
}
