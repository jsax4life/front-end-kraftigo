"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import UserNav from "@/components/shared/userNav";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer"
import { 
  User, 
  Lock, 
  CreditCard, 
  Clock, 
  Bell, 
  Languages, 
  ChevronRight,
  MapPin,
  MessageCircle,
  UserX,
  Gavel,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useProfileStore } from "@/store/useProfileStore";
import { deleteAccount } from "@/lib/api/auth";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ProfileInfoSkeleton } from "@/components/shared/Skeletons";
import DeleteAccountModal from "@/components/shared/DeleteAccountModal";
import KrafterCtaBanner from "@/components/shared/KrafterCtaBanner";
import AddressModal from "@/components/shared/AddressModal";
import { useAddressStore } from "@/store/useAddressStore";
import { isGoogleOnlyAccount } from "@/lib/googleAuth";
import { useTranslations } from "next-intl";

const SettingsItem = ({ icon: Icon, label, onClick, showBorder = true }: { icon: any, label: string, onClick: () => void, showBorder?: boolean }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-between p-[12px] bg-transparent hover:bg-gray-100/50 transition-all ${showBorder ? 'border-b border-[rgba(0,0,0,0.1)]' : ''}`}
  >
    <div className="flex items-center gap-[8px]">
      <Icon size={18} className="text-gray-800" />
      <span className="text-[14px] font-poppins text-[rgba(0,0,0,0.8)]">{label}</span>
    </div>
    <ChevronRight size={18} className="text-gray-800" />
  </button>
);

const SectionHeader = ({ label }: { label: string }) => (
  <h2 className="text-[12px] font-poppins font-bold text-[rgba(0,0,0,0.8)] mb-[8px] mt-[20px] ml-1">
    {label}
  </h2>
);

const Page = () => {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const { customerProfile, fetchCustomerProfile, isLoading } = useProfileStore();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const t = useTranslations("profile");

  const {
    addresses,
    selectedAddressId,
    selectAddress,
    addAddress,
    removeAddress,
    getCurrentLocation,
    loadAddresses,
  } = useAddressStore();

  useEffect(() => {
    if (isAuthenticated) {
      loadAddresses();
    }
  }, [isAuthenticated, loadAddresses]);

  useEffect(() => {
    if (!customerProfile) {
      fetchCustomerProfile();
    }
  }, [customerProfile, fetchCustomerProfile]);

  const displayName = user?.firstName + " " + user?.lastName || "User";
  const email = user?.email || "";
  const avatar = customerProfile?.profilePhotoUrl || user?.avatar;

  const handleDeleteAccount = async (payload: {
    password?: string;
    confirmation?: "DELETE_MY_KRAFTIGO_ACCOUNT";
  }) => {
    try {
      await deleteAccount(payload);
      await useAuthStore.getState().logout();
      toast.success(t("accountClosedSuccess"));
      router.replace("/user/login");
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        t("accountClosedError");
      toast.error(Array.isArray(message) ? message.join(", ") : message);
      throw error;
    }
  };

  return (
    <main className="relative w-full min-h-screen bg-white pb-32 md:pb-0">
      <div className="hidden md:block max-w-4xl mx-auto pt-6 px-4 md:px-0 lg:px-0">
        <Navbar />
      </div>
      
      <div className="px-[20px] pt-[60px] md:pt-8 pb-8 w-full max-w-4xl mx-auto">
        <h1 className="text-[20px] font-gerat font-[850] text-[rgba(0,0,0,0.8)] mb-6 tracking-[-0.03em]">
          {t("title")}
        </h1>

        {/* User Profile Card */}
        {isLoading ? (
          <ProfileInfoSkeleton />
        ) : (
          <div className="flex flex-col p-[12px_10px] gap-[10px] bg-[#F6F6F6] border border-[rgba(0,0,0,0.1)] rounded-[19px] w-full mb-2">
            <div className="flex items-center gap-[20px] px-2 h-[52px]">
               <div className="flex items-center justify-center p-1 w-[52px] h-[52px] border-2 border-dashed border-[#FF6600] rounded-[28px] shrink-0">
                  <div className="relative w-[44px] h-[44px] rounded-full overflow-hidden bg-gray-200">
                     {avatar ? (
                        <Image src={avatar} alt="Profile" fill className="object-cover" />
                     ) : (
                        <User size={24} className="text-gray-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                     )}
                  </div>
               </div>
               <div className="flex flex-col gap-1 overflow-hidden">
                  <h3 className="text-[14px] font-poppins font-bold text-[rgba(0,0,0,0.8)] leading-[21px] truncate whitespace-nowrap">{displayName}</h3>
                  <p className="text-[14px] font-poppins text-[rgba(0,0,0,0.8)] leading-[21px] truncate whitespace-nowrap">{email}</p>
               </div>
            </div>

            <KrafterCtaBanner className="w-full h-[151px]" />
          </div>
        )}

        <SectionHeader label={t("sections.account")} />
        <div className="flex flex-col py-[8px] bg-[#F6F6F6] rounded-[20px]">
           <SettingsItem 
             icon={User} 
             label={t("menu.personalInfo")} 
             onClick={() => router.push("/user/profile/personal-info")}
           />
           <SettingsItem 
             icon={Lock} 
             label={t("menu.security")} 
             onClick={() => router.push("/user/profile/security")}
             showBorder={false}
           />
        </div>

        <SectionHeader label={t("sections.paymentBilling")} />
        <div className="flex flex-col py-[8px] bg-[#F6F6F6] rounded-[20px]">
           <SettingsItem 
             icon={CreditCard} 
             label={t("menu.paymentMethods")} 
             onClick={() => router.push("/user/profile/payment-methods")}
           />
           <SettingsItem 
             icon={Clock} 
             label={t("menu.transactionHistory")} 
             onClick={() => router.push("/user/profile/transactions")}
           />
           <SettingsItem
             icon={Gavel}
             label="Disputes"
             onClick={() => router.push("/user/disputes")}
             showBorder={false}
           />
        </div>

        <SectionHeader label={t("sections.appPreferences")} />
        <div className="flex flex-col py-[8px] bg-[#F6F6F6] rounded-[20px]">
           <SettingsItem 
             icon={MapPin} 
             label={t("menu.savedAddresses")} 
             onClick={() => setShowAddressModal(true)}
           />
           <SettingsItem 
             icon={Bell} 
             label={t("menu.notifications")} 
             onClick={() => router.push("/user/profile/notifications")}
           />
           <SettingsItem 
             icon={Languages} 
             label={t("menu.language")} 
             onClick={() => router.push("/user/profile/language")}
             showBorder={false}
           />
        </div>

        <div className="flex flex-col mt-[20px] py-[8px] bg-[#F6F6F6] rounded-[20px]">
           <SettingsItem 
             icon={MessageCircle} 
             label={t("menu.helpCenter")} 
             onClick={() => {window.location.href = "mailto:support@kraftigo.com"}}
           />
           <SettingsItem
             icon={UserX}
             label={t("menu.closeAccount")}
             onClick={() => setDeleteModalOpen(true)}
             showBorder={false}
           />
        </div>

        {isAuthenticated && (
          <button 
             onClick={async () => {
               try {
                 await useAuthStore.getState().logout();
                 toast.success(t("logoutSuccess"));
                 router.push("/user/login");
               } catch (error) {
                 toast.error(t("logoutFailed"));
               }
             }}
             className="w-full mt-[12px] flex justify-center items-center py-[14px] bg-[rgba(254,41,41,0.1)] rounded-[12px]"
          >
             <span className="text-[14px] font-poppins text-[#FE2929]">{t("logoutButton")}</span>
          </button>
        )}
      </div>

      <UserNav />
      <div className="hidden md:block bottom-0 inset-x-0 mx-auto max-w-4xl w-full px-4 md:px-0 lg:px-0 pt-10">
        <Footer />
      </div>
      
      <DeleteAccountModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteAccount}
        defaultMode={isGoogleOnlyAccount(user?.authProvider) ? "social" : "password"}
      />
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
    </main>
  );
};

export default Page;
