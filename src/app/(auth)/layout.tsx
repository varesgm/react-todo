"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { hydrated, isLoggedIn } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (hydrated && isLoggedIn) router.replace("/tasks");
  }, [hydrated, isLoggedIn, router]);

  if (!hydrated || isLoggedIn) return null;

  return <div className="auth-container">{children}</div>;
}
