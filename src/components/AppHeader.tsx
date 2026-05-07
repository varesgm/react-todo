"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { storage } from "@/lib/storage";
import { getStoredTheme, THEME_STORAGE_KEY } from "@/lib/theme";

const appLinks = [
  { href: "/tasks", label: "Tasks" },
  { href: "/categories", label: "Categories" },
  { href: "/priorities", label: "Priorities" },
  { href: "/about", label: "About" },
];

export function AppHeader() {
  const { firstName, hydrated, isLoggedIn, lastName, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<"dark" | "light">("dark");
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const nextTheme = getStoredTheme();
    setThemeMode(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
  }, []);

  if (!hydrated) return null;

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    router.push("/login");
  };

  const closeMenu = () => setIsMenuOpen(false);

  const toggleTheme = () => {
    const nextTheme = themeMode === "light" ? "dark" : "light";
    setThemeMode(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    storage.set(THEME_STORAGE_KEY, nextTheme);
  };

  return (
    <nav className="navbar navbar-expand-md fixed-top app-navbar">
      <div className="container-fluid px-4">
        <Link className="navbar-brand" href="/">
          To-Do
        </Link>
        <button
          className="navbar-toggler"
          onClick={() => setIsMenuOpen((open) => !open)}
          type="button"
          aria-controls="navbarMain"
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div
          className={`collapse navbar-collapse${isMenuOpen ? " show" : ""}`}
          id="navbarMain"
        >
          {isLoggedIn ? (
            <>
              <ul className="navbar-nav me-auto mb-2 mb-md-0">
                {appLinks.map((link) => (
                  <li className="nav-item" key={link.href}>
                    <Link
                      className={`nav-link${pathname === link.href ? " active" : ""}`}
                      href={link.href}
                      onClick={closeMenu}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="d-flex align-items-center gap-3 ms-auto">
                <span className="navbar-user">
                  {firstName} {lastName}
                </span>
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={handleLogout}
                  type="button"
                >
                  Logout
                </button>
                <button
                  className="btn btn-outline-secondary btn-sm"
                  aria-label={`Switch to ${themeMode === "light" ? "dark" : "light"} mode`}
                  onClick={toggleTheme}
                  title={`Switch to ${themeMode === "light" ? "dark" : "light"} mode`}
                  type="button"
                >
                  {themeMode === "light" ? "🌙" : "☀️"}
                </button>
              </div>
            </>
          ) : (
            <div className="d-flex gap-2 ms-auto">
              <Link
                className="btn btn-outline-primary btn-sm"
                href="/login"
                onClick={closeMenu}
              >
                Login
              </Link>
              <Link
                className="btn btn-primary btn-sm"
                href="/register"
                onClick={closeMenu}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
