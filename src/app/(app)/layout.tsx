"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CategoryProvider } from "@/context/CategoryContext";
import { PriorityProvider } from "@/context/PriorityContext";
import { TodoProvider } from "@/context/TodoContext";
import { useAuth } from "@/context/AuthContext";

export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { hydrated, isLoggedIn } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (hydrated && !isLoggedIn) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [hydrated, isLoggedIn, pathname, router]);

  if (!hydrated || !isLoggedIn) return null;

  return (
    <TodoProvider>
      <CategoryProvider>
        <PriorityProvider>
          <div className="container app-content">
            <main className="pb-3" role="main">
              {children}
            </main>
          </div>
        </PriorityProvider>
      </CategoryProvider>
    </TodoProvider>
  );
}
