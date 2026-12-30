import type { Metadata } from "next";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Register | BookNook",
  description: "Create your BookNook account to discover and save your next favorite read.",
};

export default function RegisterPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="card w-full max-w-md border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body p-5 sm:p-8">
          <RegisterForm />
        </div>
      </div>
    </main>
  );
}
