
export default function ProfilePage() {
  return (
    <main className="mx-auto max-w-lg p-6">
      <div className="rounded-lg border p-6">
        <h1 className="mb-6 text-2xl font-bold">
          My Profile
        </h1>

        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-500">Full Name</p>
            <p className="font-semibold">Pritesh</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Email Address</p>
            <p className="font-semibold">Pritesh@gmail.com</p>
          </div>

          <button
            className="w-full rounded bg-red-600 p-3 text-white"
          >
            Logout
          </button>
        </div>
      </div>
    </main>
  );
}
