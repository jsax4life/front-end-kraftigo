"use client";

import { BellRing } from "lucide-react";
import Header from "@/components/shared/Header";
import { useNotificationPreferences } from "@/hooks/useNotificationPreferences";
import type { NotificationKey } from "@/lib/notificationPreferences";
import { useTranslations } from "next-intl";

interface ToggleProps {
  label: string;
  description: string;
  enabled: boolean;
  disabled?: boolean;
  onChange: () => void;
}

const NotificationToggle = ({ label, description, enabled, disabled, onChange }: ToggleProps) => (
  <div className="flex items-start justify-between py-6 border-b border-[#F2F4F7] last:border-0 gap-6">
    <div className="flex-1">
      <h3 className="text-[15px] font-poppins font-bold text-[#1D2939] mb-1">{label}</h3>
      <p className="text-[12px] text-[#667085] font-poppins leading-relaxed">{description}</p>
    </div>
    <button
      type="button"
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
        enabled ? "bg-brand-orange" : "bg-gray-200"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
          enabled ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  </div>
);

const TOGGLE_META: {
  key: NotificationKey;
  titleKey: string;
  descKey: string;
  label: string;
  description: string;
}[] = [
  {
    key: "booking",
    titleKey: "bookingInfo",
    descKey: "bookingInfoDesc",
    label: "Booking Info",
    description: "Submit a Kraft request, confirm and cancel bookings.",
  },
  {
    key: "support",
    titleKey: "customerSupport",
    descKey: "customerSupportDesc",
    label: "Customer Support",
    description: "Communication with our customer support team.",
  },
  {
    key: "promo",
    titleKey: "promo",
    descKey: "promoDesc",
    label: "Promotional Notifications",
    description: "Keep up with promotions and exclusive deals.",
  },
  {
    key: "late",
    titleKey: "late",
    descKey: "lateDesc",
    label: "Late Notifications",
    description: "Activate notifications if the artisan is delayed more than 5 mins.",
  },
  {
    key: "news",
    titleKey: "news",
    descKey: "newsDesc",
    label: "Newsletter & Articles",
    description: "Activate to receive news, products and everything happening in Kraft.",
  },
];

const NotificationsPage = () => {
  const { settings, toggle, isLoading, isSaving } = useNotificationPreferences();
  const t = useTranslations("profile.notifications");

  return (
    <main className="min-h-screen bg-[#F9FAFB] flex flex-col">
      <Header title={t("title")} showLogout={false} />

      <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-10">
          <h2 className="text-[32px] font-gerat font-[850] text-[#1D2939] leading-tight">{t("title")}</h2>
          <p className="text-[14px] text-[#667085] font-poppins mt-2">
            {t("desc")}
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-[#F2F4F7] shadow-sm">
          <h3 className="text-[12px] font-poppins font-bold text-[#98A2B3] uppercase tracking-widest mb-2 ml-1">
            {t("preferences")}
          </h3>
          {isLoading && !settings ? (
            <p className="text-[13px] font-poppins text-gray-500 py-4">{t("loadingPreferences")}</p>
          ) : (
            <div className="flex flex-col">
              {TOGGLE_META.map((item) => (
                <NotificationToggle
                  key={item.key}
                  label={t(item.titleKey) || item.label}
                  description={t(item.descKey) || item.description}
                  enabled={settings?.[item.key] ?? false}
                  disabled={isSaving}
                  onChange={() => toggle(item.key)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="mt-12 flex items-center gap-3 p-5 bg-orange-50/50 rounded-2xl border border-orange-100">
          <BellRing className="text-brand-orange shrink-0" size={24} />
          <p className="text-[13px] font-poppins text-[#667085]">
            {t("infoText")}
          </p>
        </div>
      </div>
    </main>
  );
};

export default NotificationsPage;
