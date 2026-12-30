import type { Metadata } from "next";
import LoginForm from "@/components/auth/LoginForm";
import { getSafeCallbackUrl } from "@/lib/callback-url";

export const metadata: Metadata = {
  title: "Login | BookNook",
  description: "Log in to your BookNook account and continue your reading journey.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  const params = await searchParams;
  const callbackUrl = getSafeCallbackUrl(params.callbackUrl);

  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="card w-full max-w-md border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body p-5 sm:p-8">
          <LoginForm callbackUrl={callbackUrl} />
        </div>
      </div>
    </main>
  );
}
