"use client";

import { Suspense } from "react";
import { Check } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import Button from "@/components/ui/button";
import Image from "next/image";

function FinishOfferContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const serviceTitle =
    searchParams.get("title") || searchParams.get("service") || "Service Offer";
  const clientName =
    searchParams.get("client") || searchParams.get("customer") || "Client";
  const rawBid = searchParams.get("amount") || searchParams.get("bid");
  const formattedBid = rawBid
    ? rawBid.startsWith("€")
      ? rawBid
      : `€${rawBid}`
    : null;

  return (
    <div className="min-h-screen bg-white relative overflow-hidden space-y-3">
      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Icon */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="w-24 h-24 bg-[#0000FF14] rounded-full flex items-center justify-center">
              <div className="w-12 h-12 bg-brand-blue rounded-full flex items-center justify-center">
                <Check size={28} className="text-white" strokeWidth={3} />
              </div>
            </div>
          </div>
        </div>

        {/* Success Message */}
        <div className="text-center mb-8">
          <h1 className="text-[28px] sm:text-[32px] font-gerat font-bold mb-3">
            Offer Sent Successfully!
          </h1>
          <p className="text-[14px] sm:text-[15px] font-poppins text-gray-600">
            Your proposal is now with the client. We’ll notify you if they
            accept or want to negotiate.
          </p>
        </div>

        <div className="bg-[#F9FAFB] border border-[#EAECF0] rounded-2xl p-5 mb-6">
          <p className="font-poppins text-xs uppercase tracking-wider text-gray-500 mb-1">
            Offer Summary
          </p>
          <p className="font-poppins text-lg font-bold text-gray-900">
            {serviceTitle}
          </p>

          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3">
              <div className="bg-[#FF66001A] p-2.5 rounded-full shrink-0">
                <Image
                  src="/pro.svg"
                  alt="icon"
                  width={22}
                  height={22}
                  className="text-brand-orange"
                />
              </div>
              <div>
                <p className="font-semibold text-xs text-gray-500">Client</p>
                <p className="text-sm font-medium text-gray-900">{clientName}</p>
              </div>
            </div>

            {formattedBid ? (
              <div className="flex items-center gap-3">
                <div className="bg-[#FF66001A] p-2.5 rounded-full shrink-0">
                  <Image
                    src="/money.svg"
                    alt="icon"
                    width={22}
                    height={22}
                    className="text-brand-orange"
                  />
                </div>
                <div>
                  <p className="font-semibold text-xs text-gray-500">Your bid</p>
                  <p className="text-sm font-medium text-gray-900">{formattedBid}</p>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="bg-[#FF66001A] border border-[#FF6600] text-[#FF6600] text-sm flex items-start gap-2 p-3 rounded-xl">
          <Image
            src="/warn.svg"
            alt="icon"
            width={22}
            height={22}
            className="text-brand-orange shrink-0 mt-0.5"
          />
          <p>
            Most clients respond within 24 hours. You can manage this offer in
            your dashboard at any time.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          <Button
            variant="primary"
            className="w-full"
            onClick={() => router.push("/tasker/requests")}
          >
            Back to job requests
          </Button>
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => router.push("/tasker/dashboard")}
          >
            Go to home
          </Button>
        </div>
      </div>
    </div>
  );
}

const Page = () => {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <FinishOfferContent />
    </Suspense>
  );
};

export default Page;