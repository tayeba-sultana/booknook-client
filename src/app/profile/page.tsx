import type { Metadata } from "next";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import { requireAuth } from "@/lib/require-auth";

export const metadata: Metadata = {
  title: "My Profile | BookNook",
  description: "View your BookNook account information.",
};

export default async function ProfilePage() {
  const { user } = await requireAuth("/profile");
  const displayName = user.name?.trim() || "BookNook Reader";

  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="card w-full max-w-lg border border-base-300 bg-base-100 p-8 text-center shadow-sm sm:p-12">
        <div className="flex justify-center">
          <ProfileAvatar src={user.image} alt={displayName} />
        </div>

        <h1 className="mt-6 font-heading text-3xl font-bold text-primary sm:text-4xl">
          {displayName}
        </h1>

        <dl className="mt-6 space-y-3 border-t border-base-300 pt-6 text-left">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
              Name
            </dt>
            <dd className="mt-1 text-base text-base-content">{displayName}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
              Email
            </dt>
            <dd className="mt-1 break-all text-base text-base-content">
              {user.email}
            </dd>
          </div>
        </dl>
      </div>
    </main>
  );
}
