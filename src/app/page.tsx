"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/firebase/auth-context";
import { LoadingScreen } from "@/components/LoadingScreen";

export default function HomePage() {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") router.replace("/call");
    else if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  return <LoadingScreen label="Preparing VMOTO Voice…" />;
}
