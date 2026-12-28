"use client";

import { useState } from "react";
import Link from "next/link";
import { FaBookOpen } from "react-icons/fa";
import { MdClose, MdMenu } from "react-icons/md";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/books", label: "All Books" },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-base-300 bg-base-100 shadow-sm">
      <div className="navbar mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="navbar-start">
          <Link
            href="/"
            className="flex items-center gap-2 text-primary hover:opacity-80"
            onClick={() => setIsMenuOpen(false)}
          >
            <FaBookOpen className="h-6 w-6 text-secondary" aria-hidden="true" />
            <span className="font-heading text-xl font-bold sm:text-2xl">
              BookNook
            </span>
          </Link>
        </div>

        {/* Desktop navigation links */}
        <nav className="navbar-center hidden md:flex" aria-label="Main navigation">
          <ul className="menu menu-horizontal gap-1 px-0">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="font-medium text-base-content hover:bg-base-200 hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Desktop auth buttons */}
        <div className="navbar-end hidden gap-2 md:flex">
          <Link href="/login" className="btn btn-ghost btn-primary">
            Login
          </Link>
          <Link href="/register" className="btn btn-primary">
            Register
          </Link>
        </div>

        {/* Mobile hamburger button */}
        <div className="navbar-end md:hidden">
          <button
            type="button"
            className="btn btn-ghost btn-square text-primary"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? (
              <MdClose className="h-6 w-6" aria-hidden="true" />
            ) : (
              <MdMenu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <nav
          id="mobile-menu"
          className="border-t border-base-300 bg-base-100 px-4 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          <ul className="menu gap-1 p-0">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-base-content hover:bg-base-200 hover:text-primary"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-col gap-2">
            <Link
              href="/login"
              className="btn btn-outline btn-primary w-full"
              onClick={() => setIsMenuOpen(false)}
            >
              Login
            </Link>
            <Link
              href="/register"
              className="btn btn-primary w-full"
              onClick={() => setIsMenuOpen(false)}
            >
              Register
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
