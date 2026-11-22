"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {LegalModal} from "@/components/ui/LegalModal";
import { PrivacyContent } from "@/components/ui/PrivacyContent";
import { useTranslations } from "next-intl";
import { openCookieSettings } from "@/lib/googleConsent";

const Footer = () => {
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const t = useTranslations("footer");

  return (
    <>
      <div className="border-t border-[#0000001A] py-4 flex items-center justify-between gap-3">
        <ul className="flex flex-wrap text-[12px] items-center gap-x-4 gap-y-2">
          <li>
            <Link href="/" className="hover:text-brand-orange transition-colors">
              {t("home")}
            </Link>
          </li>
          <li>
            <Link href="/user/support" className="hover:text-brand-orange transition-colors">
              {t("aboutUs")}
            </Link>
          </li>
          <li>
            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className="hover:text-brand-orange transition-colors"
            >
              {t("privacyPolicy")}
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => openCookieSettings()}
              className="hover:text-brand-orange transition-colors"
            >
              {t("cookieSettings")}
            </button>
          </li>
          <li>
            <Link href="/user/support" className="hover:text-brand-orange transition-colors">
              {t("contactUs")}
            </Link>
          </li>
        </ul>
        <Image
          src="/craft.svg"
          alt="kraftigö logo"
          width={108}
          height={58}
          priority
          className="w-28 h-auto object-contain"
        />
      </div>

      <LegalModal
        isOpen={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
        title="Privacy Policy"
      >
        <PrivacyContent />
      </LegalModal>
    </>
  );
};

export default Footer;
