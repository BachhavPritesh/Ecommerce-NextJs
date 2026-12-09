import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { authOptions } from "@/auth";
import type { UserRole } from "@/types/next-auth";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return null;
  }

  return {
    id: session.user.id ?? "",
    name: session.user.name ?? "",
    email: session.user.email.toLowerCase(),
    role: session.user.role === "ADMIN" ? "ADMIN" : "USER",
  };
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "ADMIN") {
    redirect("/admin/access-denied");
  }
  return user;
}

export async function requireUserApi(): Promise<
  { user: SessionUser; error: null } | { user: null; error: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json({ message: "Unauthorized" }, { status: 401 }),
    };
  }
  return { user, error: null };
}

export async function requireAdminApi(): Promise<
  { user: SessionUser; error: null } | { user: null; error: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json({ message: "Unauthorized" }, { status: 401 }),
    };
  }
  if (user.role !== "ADMIN") {
    return {
      user: null,
      error: NextResponse.json(
        { message: "Forbidden: Admin access required" },
        { status: 403 }
      ),
    };
  }
  return { user, error: null };
}
