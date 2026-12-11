"use client";

import { Suspense, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useAuthStore } from "@/store/useAuthStore";

/**
 * Email CTA alias for marketplace “View and Apply”.
 * BE default: `{FRONTEND_URL}/krafter/marketplace/:bookingId`
 * Canonical in-app route: `/tasker/marketplace/:bookingId`
 */
function KrafterMarketplaceRedirect() {
  const router = useRouter();
  const params = useParams();
  const bookingId = typeof params.bookingId === "string" ? params.bookingId.trim() : "";
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authReady = useAuthStore((s) => !s.isLoading);
  const isTasker = useAuthStore((s) => s.isTasker);

  useEffect(() => {
    if (!authReady) return;
    if (!bookingId) {
      router.replace("/tasker/requests");
      return;
    }
    const target = `/tasker/marketplace/${encodeURIComponent(bookingId)}`;
    if (!isAuthenticated || !isTasker()) {
      router.replace(`/tasker/login?redirect=${encodeURIComponent(target)}`);
      return;
    }
    router.replace(target);
  }, [authReady, bookingId, isAuthenticated, isTasker, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <LoadingSpinner size="lg" />
    </div>
  );
}

export default function KrafterMarketplaceDeepLinkPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      <KrafterMarketplaceRedirect />
    </Suspense>
  );
}
