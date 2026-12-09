
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  return (
    <main className="p-8">
      <h1 className="mb-6 text-2xl font-bold">
        My Profile
      </h1>

      <div className="space-y-3 rounded-lg border p-6">
        <p>
          <strong>Name:</strong> {session?.user?.name}
        </p>

        <p>
          <strong>Email:</strong> {session?.user?.email}
        </p>

        <LogoutButton />
      </div>
    </main>
  );
}
