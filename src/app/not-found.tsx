import Link from "next/link";

export const metadata = { title: "Page Not Found | BookNook" };

export default function NotFound() {
  return <main className="library text-center">
    <p className="mb-4 text-6xl font-bold text-secondary">404</p>
    <h1>We couldn’t find this page</h1>
    <Link href="/" className="btn btn-primary">Back to Home</Link>
  </main>;
}
