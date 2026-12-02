"use client";

import Image from "next/image";
import { User as UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { useProfileStore } from "@/store/useProfileStore";
import { useEffect, useState } from "react";
import KrafterLevelBadge from "@/components/tasker/KrafterLevelBadge";
import DomainNotificationBell from "@/components/shared/DomainNotificationBell";

const About = () => {
  const router = useRouter();
  const { user, isTasker, isUser } = useAuthStore();
  const [language, setLanguage] = useState("de");

  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)lang=([^;]+)/);
    if (match) setLanguage(match[1]);
  }, []);

  const flagSrc =
    language === "de"
      ? "/flag-de.svg"
      : language === "fr"
        ? "/flag-fr.svg"
        : "/flag-en.svg";
  const {
    personalDetailsStatus,
    fetchKrafterPersonalDetailsStatus,
    artisanProfile,
    fetchArtisanProfile,
    customerProfile,
    fetchCustomerProfile,
  } = useProfileStore();

  useEffect(() => {
    if (isTasker()) {
      if (!personalDetailsStatus) fetchKrafterPersonalDetailsStatus();
      if (!artisanProfile) fetchArtisanProfile();
    } else if (isUser() && !customerProfile) {
      fetchCustomerProfile();
    }
  }, [
    isTasker,
    isUser,
    personalDetailsStatus,
    artisanProfile,
    customerProfile,
    fetchKrafterPersonalDetailsStatus,
    fetchArtisanProfile,
    fetchCustomerProfile,
  ]);

  // Get name: krafters from personalDetailsStatus, customers from auth user
  const fullName = isTasker()
    ? personalDetailsStatus?.personal?.displayName ||
      personalDetailsStatus?.suggestedDisplayName ||
      (user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : null)
    : customerProfile && typeof customerProfile === "object"
      ? `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim()
      : null;

  const displayName = (fullName || user?.firstName || "User").split(" ")[0];

  // Resolve avatar from whichever source has data — avoids role-string mismatches
  const avatar =
    personalDetailsStatus?.personal?.profilePhotoUrl ||
    artisanProfile?.profilePhotoUrl ||
    (customerProfile && typeof customerProfile === "object"
      ? customerProfile.profilePhotoUrl
      : null) ||
    user?.avatar ||
    null;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          {/* Profile Section */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="border-2 border-dashed border-brand-blue-deep rounded-full w-14 h-14 sm:w-16 sm:h-16 lg:w-18 lg:h-18 flex items-center justify-center overflow-hidden">
              {avatar ? (
                <Image
                  src={avatar}
                  alt="propic"
                  width={300}
                  height={300}
                  className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-full object-cover"
                />
              ) : (
                <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                  <UserIcon size={24} className="sm:w-8 sm:h-8" />
                </div>
              )}
            </div>
            <div>
              <p className="font-poppins text-[14px] sm:text-[16px] lg:text-[18px]">
                Hello {displayName}
              </p>
              <span className="flex flex-col items-start gap-1">
                {user?.status !== "ACTIVE" ? (
                  <div className="bg-brand-orange/10 text-brand-orange px-2 py-0.5 rounded text-[10px] font-bold">
                    PENDING APPROVAL
                  </div>
                ) : null}
                <KrafterLevelBadge variant="compact" />
              </span>
            </div>
          </div>

          {/* Icons Section */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Image
              src={flagSrc}
              alt="flag"
              width={40}
              height={40}
              className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 cursor-pointer object-cover rounded-full"
              onClick={() =>
                router.push(isTasker() ? "/tasker/profile/language" : "/user/profile/language")
              }
            />

            <DomainNotificationBell />
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
