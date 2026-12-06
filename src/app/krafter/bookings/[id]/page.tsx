"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import DirectRequestDetailModal from "@/components/shared/DirectRequestDetailModal";
import MarketplaceNegotiationModal, {
  type MarketplaceNegotiationFormValues,
} from "@/components/shared/MarketplaceNegotiationModal";
import {
  declineArtisanBooking,
  getArtisanBookings,
  getDirectArtisanBookings,
  type DirectArtisanBookingRequest,
} from "@/lib/api/bookings";
import { isDirectRequestPendingPayment } from "@/lib/directRequestStatus";
import { useAuthStore } from "@/store/useAuthStore";
import { useBookingsStore } from "@/store/useBookingsStore";
import type { Booking } from "@/types";
import toast from "react-hot-toast";

function bookingToDirectRequest(b: Booking): DirectArtisanBookingRequest {
  const loose = b as Booking & Record<string, unknown>;
  const mediaRaw = loose.mediaUrls;
  return {
    id: b.id,
    customerId: String(loose.customerId ?? loose.customer_id ?? ""),
    artisanId: b.artisanId != null ? String(b.artisanId) : null,
    serviceListingId:
      loose.serviceListingId != null
        ? String(loose.serviceListingId)
        : loose.service_listing_id != null
          ? String(loose.service_listing_id)
          : null,
    serviceCategoryId: String(b.serviceCategoryId ?? b.serviceCategory?.id ?? ""),
    jobTitle: b.jobTitle ?? b.service?.title ?? "Booking",
    jobDescription: b.jobDescription ?? "",
    mediaUrls: Array.isArray(mediaRaw)
      ? mediaRaw.filter((u): u is string => typeof u === "string")
      : null,
    consentAcknowledged: true,
    address: b.address ?? "",
    latitude: b.latitude != null ? String(b.latitude) : "",
    longitude: b.longitude != null ? String(b.longitude) : "",
    preferredDate: b.preferredDate ?? "",
    preferredTime: b.preferredTime ?? "",
    proposedPrice: b.proposedPrice != null ? String(b.proposedPrice) : null,
    status: String(b.status ?? "PENDING"),
    createdAt: b.createdAt ?? "",
    updatedAt: String(loose.updatedAt ?? loose.updated_at ?? ""),
    conversationId:
      typeof loose.conversationId === "string" ? loose.conversationId : null,
    distanceKm:
      typeof loose.distanceKm === "number"
        ? loose.distanceKm
        : typeof b.distanceKm === "number"
          ? b.distanceKm
          : null,
    distanceLabel:
      typeof loose.distanceLabel === "string" ? loose.distanceLabel : null,
  };
}

function statusKey(status: string | null | undefined): string {
  return String(status ?? "")
    .toUpperCase()
    .replace(/-/g, "_");
}

function canAcceptStatus(status: string | null | undefined): boolean {
  const s = statusKey(status);
  if (!s) return true;
  if (isDirectRequestPendingPayment(s)) return false;
  return ![
    "CONFIRMED",
    "IN_PROGRESS",
    "COMPLETION_SUBMITTED",
    "COMPLETED",
    "CANCELLED",
    "DECLINED",
    "EXPIRED",
    "DISPUTED",
    "PAYMENT_PENDING",
  ].includes(s);
}

function KrafterBookingDeepLinkContent() {
  const params = useParams();
  const router = useRouter();
  const bookingId = typeof params.id === "string" ? params.id.trim() : "";

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authReady = useAuthStore((s) => !s.isLoading);
  const isTasker = useAuthStore((s) => s.isTasker);

  const respondToBooking = useBookingsStore((s) => s.respondToBooking);

  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [request, setRequest] = useState<DirectArtisanBookingRequest | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showCounter, setShowCounter] = useState(false);

  const redirectLogin = useCallback(() => {
    const next = encodeURIComponent(`/krafter/bookings/${bookingId}`);
    router.replace(`/tasker/login?redirect=${next}`);
  }, [bookingId, router]);

  const load = useCallback(async () => {
    if (!bookingId) {
      setErrorMessage("Missing booking id.");
      setPhase("error");
      return;
    }

    setPhase("loading");
    setErrorMessage(null);

    try {
      const [direct, assigned] = await Promise.all([
        getDirectArtisanBookings().catch(() => [] as DirectArtisanBookingRequest[]),
        getArtisanBookings().catch(() => [] as Booking[]),
      ]);

      const fromDirect = direct.find((r) => r.id === bookingId) ?? null;
      const fromAssigned = assigned.find((b) => b.id === bookingId) ?? null;

      if (fromDirect) {
        const s = statusKey(fromDirect.status);
        if (s === "CONFIRMED" || s === "IN_PROGRESS") {
          router.replace(`/tasker/schedule?openJob=${encodeURIComponent(bookingId)}`);
          return;
        }
        if (isDirectRequestPendingPayment(fromDirect.status)) {
          toast("You already accepted this request. Waiting for customer payment.");
          router.replace("/tasker/requests");
          return;
        }
        setRequest(fromDirect);
        setPhase("ready");
        return;
      }

      if (fromAssigned) {
        const s = statusKey(fromAssigned.status);
        if (s === "CONFIRMED" || s === "IN_PROGRESS" || s === "COMPLETION_SUBMITTED") {
          router.replace(`/tasker/schedule?openJob=${encodeURIComponent(bookingId)}`);
          return;
        }
        if (isDirectRequestPendingPayment(fromAssigned.status)) {
          toast("You already accepted this request. Waiting for customer payment.");
          router.replace("/tasker/requests");
          return;
        }
        if (canAcceptStatus(fromAssigned.status)) {
          setRequest(bookingToDirectRequest(fromAssigned));
          setPhase("ready");
          return;
        }
        router.replace("/tasker/requests");
        return;
      }

      setErrorMessage(
        "This booking was not found on your Krafter account. Sign in with the account that received the request, or open Requests in the app.",
      );
      setPhase("error");
    } catch (err: unknown) {
      const ax = err as { response?: { status?: number; data?: { message?: string } } };
      if (ax.response?.status === 401) {
        redirectLogin();
        return;
      }
      setErrorMessage(
        ax.response?.data?.message ??
          "Could not load this booking. Try opening Requests in the app.",
      );
      setPhase("error");
    }
  }, [bookingId, redirectLogin, router]);

  useEffect(() => {
    if (!authReady) return;
    if (!isAuthenticated) {
      redirectLogin();
      return;
    }
    if (!isTasker()) {
      setErrorMessage("Sign in with your Krafter account to confirm this booking.");
      setPhase("error");
      return;
    }
    void load();
  }, [authReady, isAuthenticated, isTasker, load, redirectLogin]);

  const handleAccept = async (id: string) => {
    const row = request;
    if (row && isDirectRequestPendingPayment(row.status)) {
      toast.error("This request is already waiting for the customer to pay.");
      return;
    }
    setSubmitting(true);
    try {
      await respondToBooking(id, { action: "ACCEPT" });
      toast.success("Booking accepted!");
      router.replace("/tasker/requests");
    } catch {
      toast.error("Could not accept booking. Try again from Requests.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecline = async (id: string) => {
    setSubmitting(true);
    try {
      await declineArtisanBooking(id);
      toast.success("Booking declined.");
      router.replace("/tasker/requests");
    } catch {
      toast.error("Could not decline booking. Try again from Requests.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCounter = async (values: MarketplaceNegotiationFormValues) => {
    if (!request) return;
    const price = parseFloat(values.amount);
    if (!price || price <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }
    setSubmitting(true);
    try {
      await respondToBooking(request.id, {
        action: "COUNTER",
        counterPrice: price,
        message: values.message.trim() || undefined,
      });
      toast.success("Counter offer sent!");
      setShowCounter(false);
      router.replace("/tasker/requests");
    } catch {
      toast.error("Could not send counter offer.");
    } finally {
      setSubmitting(false);
    }
  };

  if (phase === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (phase === "error") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white px-6 text-center gap-3">
        <p className="text-[15px] font-poppins text-gray-700">{errorMessage}</p>
        <button
          type="button"
          onClick={() => router.push("/tasker/requests")}
          className="px-5 py-3 bg-brand-orange text-white rounded-xl font-poppins font-semibold text-[14px]"
        >
          Open Requests
        </button>
        <button
          type="button"
          onClick={redirectLogin}
          className="text-[13px] font-poppins text-brand-orange font-semibold"
        >
          Sign in as Krafter
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-white" />
      <DirectRequestDetailModal
        request={request}
        open={Boolean(request)}
        onClose={() => router.push("/tasker/requests")}
        onAccept={(id) => void handleAccept(id)}
        onDecline={(id) => void handleDecline(id)}
        onRenegotiate={() => setShowCounter(true)}
        isSubmitting={submitting}
      />
      <MarketplaceNegotiationModal
        open={showCounter}
        mode="counter"
        onClose={() => setShowCounter(false)}
        isSubmitting={submitting}
        onSubmit={(values) => void handleCounter(values)}
      />
    </>
  );
}

export default function KrafterBookingDeepLinkPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      <KrafterBookingDeepLinkContent />
    </Suspense>
  );
}
