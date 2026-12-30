import Link from "next/link";
import { FaBookOpen } from "react-icons/fa";
import {
  FaFacebookF,
  FaInstagram,
  FaXTwitter,
} from "react-icons/fa6";


const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/books", label: "All Books" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
];

export default function Footer() {
  return (
    <footer className="footer mt-auto grid-cols-1 gap-8 bg-[#24483d] px-4 py-12 text-cream md:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
      {/* Brand and description */}
      <div>
        <Link
          href="/"
          className="flex items-center gap-2 text-cream hover:opacity-80"
        >
          <FaBookOpen className="h-6 w-6 text-secondary" aria-hidden="true" />
          <span className="font-heading text-xl font-bold sm:text-2xl">
            BookNook
          </span>
        </Link>
        <p className="mt-4 text-sm leading-relaxed text-cream/80">
          Your Next Chapter Starts Here. BookNook is a cozy place to discover
          great reads, share your books, and keep track of what you borrow.
        </p>
      </div>

      {/* Quick links */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-secondary">
          Quick Links
        </h2>
        <ul className="mt-4 flex flex-col gap-2 text-sm">
          {quickLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-cream/80 hover:text-secondary"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-secondary">
          Project on GitHub
        </h2>
        <ul className="mt-4 grid gap-2 text-sm">
          {["client", "server"].map((part) => (
            <li key={part}>
              <a
                href={`https://github.com/tayeba-sultana/booknook-${part}`}
                className="capitalize hover:text-secondary hover:underline"
              >
                {part} repository
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-secondary">
          Social channels
        </h2>
        <p className="mt-4 text-sm text-cream/80">
          BookNook has no listed accounts on Facebook, Instagram or X.
        </p>
        <div className="mt-2 flex gap-4 text-lg" aria-hidden="true">
          <FaFacebookF />
          <FaInstagram />
          <FaXTwitter />
        </div>
      </div>

      {/* Copyright */}
      <div className="w-full border-t border-cream/20 pt-6 text-center text-xs text-cream/70 md:col-span-2 lg:col-span-4">
        &copy; {new Date().getFullYear()} BookNook. All rights reserved.
      </div>
    </footer>
  );
}
