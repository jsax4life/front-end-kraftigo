"use client";

import { useState } from "react";
import { X, ShieldCheck } from "lucide-react";
import { LegalModal } from "./LegalModal";
import { PrivacyContent } from "./PrivacyContent";

interface WhyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPrivacy?: () => void;
}

const WhyModal = ({ isOpen, onClose, onOpenPrivacy }: WhyModalProps) => {
  const [internalPrivacyOpen, setInternalPrivacyOpen] = useState(false);

  if (!isOpen) return null;

  const handleOpenPrivacy = () => {
    if (onOpenPrivacy) {
      onClose();
      onOpenPrivacy();
    } else {
      setInternalPrivacyOpen(true);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center sm:justify-center p-0 sm:p-4 animate-in fade-in duration-200"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md max-h-[90vh] overflow-y-auto p-6 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#FF660014] flex items-center justify-center text-brand-orange">
                <ShieldCheck size={20} />
              </div>
              <h2 className="text-[17px] sm:text-[19px] font-poppins font-bold text-gray-900">
                Why do we collect this?
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-3 text-[14px] font-poppins text-gray-600 leading-relaxed mb-6">
            <p>
              We collect your basic details and secure password to protect your account, ensure booking safety, and connect you with verified local Krafters.
            </p>
            <p>
              Your personal information is encrypted, never sold to third parties, and only used to deliver a seamless and reliable experience.
            </p>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[13px] font-poppins text-gray-500">
              Want to learn more?
            </span>
            <button
              type="button"
              onClick={handleOpenPrivacy}
              className="text-[13px] font-poppins font-semibold text-brand-orange hover:underline cursor-pointer"
            >
              Read our Privacy Policy &rarr;
            </button>
          </div>
        </div>
      </div>

      {internalPrivacyOpen && (
        <LegalModal
          isOpen={internalPrivacyOpen}
          onClose={() => setInternalPrivacyOpen(false)}
          title="Privacy Policy"
        >
          <PrivacyContent />
        </LegalModal>
      )}
    </>
  );
};

export default WhyModal;
