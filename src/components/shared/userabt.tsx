"use client";

import { MapPin, ChevronDown, X } from "lucide-react";
import DomainNotificationBell from "@/components/shared/DomainNotificationBell";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useProfileStore } from "@/store/useProfileStore";
import Button from "@/components/ui/button";
import ImageSelect from "../ui/ImageSelect";
import AddressModal from "./AddressModal";
import { useAddressStore } from "@/store/useAddressStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useAuthPromptStore } from "@/store/useAuthPromptStore";
import { switchLanguage } from "@/lib/googleTranslate";

const Userabt = () => {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { openPrompt } = useAuthPromptStore();
  const { customerProfile, fetchCustomerProfile } = useProfileStore();
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [language, setLanguage] = useState("de");
  // pendingLanguage holds the user's selection before they hit "Done"
  const [pendingLanguage, setPendingLanguage] = useState("de");
  const [currency, setCurrency] = useState("EUR");

  // Sync language state with the lang cookie on mount
  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)lang=([^;]+)/);
    const saved = match ? match[1] : "de";
    setLanguage(saved);
    setPendingLanguage(saved);
  }, []);

  useEffect(() => {
    if (showLanguageModal || showAddressModal) {
      document.body.classList.add("overflow-hidden");

      const preventScroll = (e: Event) => {
        const target = e.target as HTMLElement;
        if (target && target.closest(".modal-scrollable-content")) return;
        e.preventDefault();
      };

      window.addEventListener("wheel", preventScroll, { passive: false });
      window.addEventListener("touchmove", preventScroll, { passive: false });

      return () => {
        document.body.classList.remove("overflow-hidden");
        window.removeEventListener("wheel", preventScroll);
        window.removeEventListener("touchmove", preventScroll);
      };
    } else {
      document.body.classList.remove("overflow-hidden");
    }
  }, [showLanguageModal, showAddressModal]);

  useEffect(() => {
    if (isAuthenticated && !customerProfile) {
      fetchCustomerProfile();
    }
  }, [isAuthenticated, customerProfile, fetchCustomerProfile]);

  // Address store
  const {
    addresses,
    selectedAddressId,
    currentAddress: storeAddress,
    selectAddress,
    addAddress,
    removeAddress,
    getCurrentLocation,
    loadAddresses,
  } = useAddressStore();

  const currentAddress = customerProfile?.serviceAddress
    ? `${customerProfile.serviceAddress.street}, ${customerProfile.serviceAddress.city}`
    : storeAddress;

  // Ensure we have the latest addresses from backend on mount
  useEffect(() => {
    if (isAuthenticated) {
      loadAddresses();
    }
  }, [isAuthenticated, loadAddresses]);

  return (
    <>
      <div className="flex items-center justify-between py-2">
        <div
          className="flex items-center gap-2 text-[13px] sm:text-[14px] font-poppins cursor-pointer flex-1 min-w-0"
          onClick={() => {
            if (!isAuthenticated) openPrompt();
            else setShowAddressModal(true);
          }}
        >
          <MapPin size={16} className="text-gray-600 shrink-0" />
          <span className="text-gray-800 truncate">{currentAddress}</span>
          <ChevronDown size={16} className="text-gray-600 shrink-0" />
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-4">
          <Image
            src={
              language === "de"
                ? "/flag-de.svg"
                : language === "fr"
                  ? "/flag-fr.svg"
                  : "/flag-en.svg"
            }
            alt="flag"
            width={40}
            height={40}
            className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 cursor-pointer object-cover rounded-full"
            onClick={() => setShowLanguageModal(true)}
          />

          {isAuthenticated ? (
            <DomainNotificationBell />
          ) : (
            <Button
              onClick={() => router.push("/user/login")}
              className="!w-auto !min-w-0 !px-4 !py-2 !h-9 sm:!h-10 text-[13px] sm:text-[14px] whitespace-nowrap"
            >
              Get Started
            </Button>
          )}
        </div>
      </div>

      <AddressModal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        savedAddresses={addresses}
        selectedAddressId={selectedAddressId || ""}
        onSelectAddress={(addressId) => {
          void selectAddress(addressId).then(() => {
            setShowAddressModal(false);
          });
        }}
        onAddNewAddress={({ label, address }) => {
          addAddress({ label, address });
          setShowAddressModal(false);
        }}
        onUseCurrentLocation={async () => {
          await getCurrentLocation();
          setShowAddressModal(false);
        }}
        onRemoveAddress={removeAddress}
      />

      {/* Language Modal */}
      {showLanguageModal && (
        <div
          className="fixed inset-0 bg-black/50 z-60 flex items-end sm:items-start sm:justify-center md:pl-100 md:mt-25 pt-5"
          onClick={() => setShowLanguageModal(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-sm mx-auto max-h-[70vh] overflow-y-auto overscroll-contain modal-scrollable-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
              <h2 className="text-[20px] font-gerat font-bold">Preferences</h2>
              <button
                onClick={() => setShowLanguageModal(false)}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={22} className="text-gray-500" />
              </button>
            </div>

            <div className="px-6 pb-13 space-y-1 ">
              <div>
                <h3 className="text-[14px] font-poppins font-semibold text-gray-700 mb-3">
                  Language
                </h3>
                <ImageSelect
                  placeholder="Select Language"
                  value={pendingLanguage}
                  onChange={(val) => {
                    // Only update the pending selection — apply on Done
                    setPendingLanguage(val);
                  }}
                  options={[
                    { value: "en", label: "English", image: "/flag-en.svg" },
                    { value: "de", label: "German", image: "/flag-de.svg" },
                    // { value: "fr", label: "French", image: "/flag-fr.svg" },
                    // { value: "es", label: "Spanish", image: "/flag-en.svg" },
                    // { value: "it", label: "Italian", image: "/flag-en.svg" },
                    // { value: "nl", label: "Dutch", image: "/flag-en.svg" },
                    // { value: "pt", label: "Portuguese", image: "/flag-en.svg" },
                    // { value: "ar", label: "Arabic", image: "/flag-en.svg" },
                    // { value: "tr", label: "Turkish", image: "/flag-en.svg" },
                  ]}
                  required
                />
              </div>

              <div className="pt-4">
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => {
                    setShowLanguageModal(false);

                    // Only apply if language actually changed
                    if (pendingLanguage === language) return;

                    setLanguage(pendingLanguage);

                    // Write lang cookie with explicit attributes so the server
                    // always reads the latest value and never falls back to "en"
                    const maxAge = 60 * 60 * 24 * 365;
                    document.cookie = `lang=${pendingLanguage}; path=/; max-age=${maxAge}; SameSite=Lax`;

                    // Keep googtrans cookie in sync
                    if (pendingLanguage === "en") {
                      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`;
                      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname}`;
                    } else {
                      switchLanguage(pendingLanguage);
                    }

                    // router.refresh() clears the Next.js server-component cache
                    // so the new lang cookie is picked up on the very next render,
                    // then we do a hard reload so the full page re-renders in the
                    // correct locale instead of reverting to the cached "en" version.
                    router.refresh();
                    setTimeout(() => window.location.reload(), 100);
                  }}
                >
                  Done
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Userabt;
