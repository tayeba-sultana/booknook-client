"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { FaBookOpen, FaUser } from "react-icons/fa";
import { MdClose, MdMenu, MdLightMode, MdDarkMode } from "react-icons/md";
import { authClient } from "@/lib/auth-client";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/books", label: "All Books" },
];

const privateLinks = [
  { href: "/add-book", label: "Add Book" },
  { href: "/my-books", label: "My Books" },
  { href: "/my-borrows", label: "My Borrows" },
];

function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const next = root.dataset.theme === "booknook-dark" ? "booknook" : "booknook-dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("booknook-theme", next);
    } catch {
      // Storage can be blocked. Keep the theme for this visit.
    }
  }

  return (
    <button type="button" className="btn btn-circle btn-ghost text-primary" onClick={toggleTheme}>
      <span className="show-moon">
        <MdDarkMode size={21} aria-hidden="true" />
        <span className="sr-only">Switch to dark theme</span>
      </span>
      <span className="show-sun">
        <MdLightMode size={21} aria-hidden="true" />
        <span className="sr-only">Switch to light theme</span>
      </span>
    </button>
  );
}

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [failedImageUrl, setFailedImageUrl] = useState("");
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const user = session?.user;
  const isAuthenticated = Boolean(user);
  const userImage = user?.image?.trim() || "";
  // If the current image URL failed to load, fall back to the icon avatar.
  const showUserImage = Boolean(userImage) && failedImageUrl !== userImage;

  // Close the profile dropdown when clicking outside of it.
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (!dropdownRef.current) return;
      if (!dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function closeMenus() {
    setIsMenuOpen(false);
    setIsDropdownOpen(false);
  }

  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    try {
      const { error } = await authClient.signOut();

      if (error) {
        toast.error(error.message || "Logout failed. Please try again.");
        return;
      }

      toast.success("Logged out successfully.");
      closeMenus();
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Logout failed. Please check your connection and try again.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  const navLinks = isAuthenticated ? [...publicLinks, ...privateLinks] : publicLinks;
  const userName = user?.name?.trim() || "BookNook Reader";

  return (
    <header className="sticky top-0 z-50 border-b border-base-300 bg-base-100 shadow-sm">
      <div className="navbar mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="navbar-start">
          <Link
            href="/"
            className="flex items-center gap-2 text-primary hover:opacity-80"
            onClick={closeMenus}
          >
            <FaBookOpen className="h-6 w-6 text-secondary" aria-hidden="true" />
            <span className="font-heading text-xl font-bold sm:text-2xl">
              BookNook
            </span>
          </Link>
        </div>

        {/* Desktop navigation links */}
        <nav className="navbar-center hidden lg:flex" aria-label="Main navigation">
          <ul className="menu menu-horizontal gap-1 px-0">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="font-medium text-base-content hover:bg-base-200 hover:text-primary"
                  onClick={() => setIsDropdownOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Desktop auth area */}
        <div className="navbar-end hidden gap-2 lg:flex">
          <ThemeToggle />
          {isPending ? (
            // Placeholder while session loads to avoid flashing guest buttons.
            <div
              className="h-10 w-10 animate-pulse rounded-full bg-base-300"
              aria-label="Loading account"
            />
          ) : isAuthenticated ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                className="btn btn-ghost btn-circle avatar border border-base-300"
                aria-label="Open profile menu"
                aria-haspopup="menu"
                aria-expanded={isDropdownOpen}
                onClick={() => setIsDropdownOpen((open) => !open)}
              >
                <div className="w-10 rounded-full">
                  {showUserImage ? (
                    // Use a plain img so Google/manual photo URLs work without extra Next image config.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={userImage}
                      alt={userName}
                      className="h-10 w-10 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImageUrl(userImage)}
                    />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <FaUser className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
              </button>

              {isDropdownOpen && (
                <div
                  role="menu"
                  aria-label="Profile menu"
                  className="absolute right-0 mt-3 w-56 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg"
                >
                  <div className="border-b border-base-300 px-3 py-2">
                    <p className="truncate text-sm font-semibold text-base-content">
                      {userName}
                    </p>
                    {user?.email && (
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    )}
                  </div>
                  <ul className="menu mt-2 gap-1 p-0">
                    <li>
                      <Link href="/profile" onClick={closeMenus}>
                        My Profile
                      </Link>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="text-error"
                      >
                        {isLoggingOut ? "Logging out..." : "Logout"}
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-primary">
                Login
              </Link>
              <Link href="/register" className="btn btn-primary">
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger button */}
        <div className="navbar-end lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="btn btn-ghost btn-square text-primary"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => {
              setIsMenuOpen((open) => !open);
              setIsDropdownOpen(false);
            }}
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
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-base-300 bg-base-100 px-4 py-4 lg:hidden"
          aria-label="Mobile navigation"
        >
          <ul className="menu gap-1 p-0">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-base-content hover:bg-base-200 hover:text-primary"
                  onClick={closeMenus}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-base-300 pt-4">
            {isPending ? (
              <div className="flex items-center gap-3 px-2">
                <div className="h-10 w-10 animate-pulse rounded-full bg-base-300" />
                <div className="h-4 w-28 animate-pulse rounded bg-base-300" />
              </div>
            ) : isAuthenticated ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-2">
                  <div className="h-10 w-10 overflow-hidden rounded-full border border-base-300 bg-primary/10">
                    {showUserImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={userImage}
                        alt={userName}
                        className="h-10 w-10 object-cover"
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImageUrl(userImage)}
                      />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center text-primary">
                        <FaUser className="h-4 w-4" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-base-content">
                      {userName}
                    </p>
                    {user?.email && (
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    )}
                  </div>
                </div>

                <Link
                  href="/profile"
                  className="btn btn-outline btn-primary w-full"
                  onClick={closeMenus}
                >
                  My Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="btn btn-error btn-outline w-full"
                >
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  href="/login"
                  className="btn btn-outline btn-primary w-full"
                  onClick={closeMenus}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="btn btn-primary w-full"
                  onClick={closeMenus}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
