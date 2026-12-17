"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { dashboardPath } from "@/lib/types";
import { useCurrentUser } from "@/hooks/use-shop";
import { LoadingBlock } from "@/components/ui";

export default function DashboardIndex() {
  const router = useRouter();
  const { user, isPending } = useCurrentUser();
  useEffect(() => {
    if (isPending) return;
    router.replace(user ? dashboardPath(user.role) : "/login?callbackUrl=/dashboard");
  }, [isPending, user, router]);
  return <LoadingBlock label="Opening your dashboard…" />;
}
