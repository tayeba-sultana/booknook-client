import Link from "next/link";
import { FaBookOpen } from "react-icons/fa";
import {
  FaFacebookF,
  FaInstagram,
  FaXTwitter,
} from "react-icons/fa6";
import { MdEmail, MdLocationOn, MdPhone } from "react-icons/md";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/books", label: "All Books" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
];

export default function Footer() {
  return (
    // BookNook theme colors: primary = #24483D, primary-content = #FAF7F0, secondary = #D4A373
    <footer className="footer mt-auto grid-cols-1 gap-8 bg-primary px-4 py-12 text-primary-content md:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
      {/* Brand and description */}
      <div>
        <Link
          href="/"
          className="flex items-center gap-2 text-primary-content hover:opacity-80"
        >
          <FaBookOpen className="h-6 w-6 text-secondary" aria-hidden="true" />
          <span className="font-heading text-xl font-bold sm:text-2xl">
            BookNook
          </span>
        </Link>
        <p className="mt-4 text-sm leading-relaxed text-primary-content/80">
          Your Next Chapter Starts Here. BookNook is a cozy place to discover
          great reads, save your favorites, and make time for every story.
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
                className="text-primary-content/80 hover:text-secondary"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Contact information (placeholders) */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-secondary">
          Contact
        </h2>
        <ul className="mt-4 flex flex-col gap-3 text-sm text-primary-content/80">
          <li className="flex items-start gap-2">
            <MdEmail className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
            <span>hello@booknook.example (placeholder)</span>
          </li>
          <li className="flex items-start gap-2">
            <MdPhone className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
            <span>+1 (555) 010-0000 (placeholder)</span>
          </li>
          <li className="flex items-start gap-2">
            <MdLocationOn className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
            <span>123 Book Lane, Cozy Town, ST 00000 (placeholder)</span>
          </li>
        </ul>
      </div>

      {/* Social links */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-secondary">
          Follow Us
        </h2>
        <p className="mt-4 text-sm text-primary-content/80">
          Stay connected for book picks and reading inspiration.
        </p>
        <div className="mt-4 flex gap-2">
          <a
            href="#"
            aria-label="Facebook (placeholder)"
            className="btn btn-ghost btn-square btn-sm text-primary-content hover:text-secondary"
          >
            <FaFacebookF className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href="#"
            aria-label="Instagram (placeholder)"
            className="btn btn-ghost btn-square btn-sm text-primary-content hover:text-secondary"
          >
            <FaInstagram className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href="#"
            aria-label="X (placeholder)"
            className="btn btn-ghost btn-square btn-sm text-primary-content hover:text-secondary"
          >
            <FaXTwitter className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-primary-content/20 pt-6 text-center text-xs text-primary-content/70 md:col-span-2 lg:col-span-4">
        &copy; {new Date().getFullYear()} BookNook. All rights reserved.
      </div>
    </footer>
  );
}
