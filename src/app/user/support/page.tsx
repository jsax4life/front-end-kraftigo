"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import UserNav from "@/components/shared/userNav";
import Navbar from "@/components/shared/Navbar";
import Footer from '@/components/shared/Footer'
import SupportHeader from "@/components/support/SupportHeader";
import KraftStatusCard from "@/components/support/KraftStatusCard";
import HelpBanner from "@/components/support/HelpBanner";
import HelpTopicItem from "@/components/support/HelpTopicItem";
import ChatInterface from "@/components/support/ChatInterface";
import { useChatStore } from "@/store/useChatStore";
import { useBookingsStore } from "@/store/useBookingsStore";
import type { Booking } from "@/types";
import { bookingArtisanName } from "@/lib/bookingDisplay";

// Map API booking status to KraftStatusCard display status
const toDisplayStatus = (
  status: Booking["status"],
): "Completed" | "In Progress" | "Awaiting confirmation" | "Disputed" | "Cancelled" | "Upcoming" => {
  if (status === "COMPLETED") return "Completed";
  if (status === "IN_PROGRESS") return "In Progress";
  if (status === "COMPLETION_SUBMITTED") return "Awaiting confirmation";
  if (status === "DISPUTED") return "Disputed";
  if (status === "EXPIRED" || status === "CANCELLED") return "Cancelled";
  return "Upcoming";
};

import { useTranslations } from "next-intl";

const Page = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { setCurrentConversation, currentConversation, conversations, fetchConversations } = useChatStore();
  const { bookings, fetchMyBookings } = useBookingsStore();
  const t = useTranslations("support");

  const clientFaqKeys = ["q1", "q2", "q3", "q4", "q5"] as const;
  const krafterFaqKeys = ["q1", "q2", "q3", "q4", "q5"] as const;

  useEffect(() => {
    fetchConversations();
    fetchMyBookings();
  }, []);

  // Take the 3 most recent bookings as "recent krafts"
  const recentKrafts = bookings.slice(0, 3).map((b) => ({
    title: b.service?.title ?? "Service",
    artisan: bookingArtisanName(b),
    date: b.scheduled_date
      ? new Date(b.scheduled_date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
      : b.created_at
      ? new Date(b.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
      : "—",
    status: toDisplayStatus(b.status),
  }));

  const handleOpenChat = (conv?: any) => {
    if (conv) {
      setCurrentConversation(conv);
    } else {
      setCurrentConversation({
        conversationId: "support-general",
        otherParticipant: {
          id: "support-agent",
          name: "Support Agent",
          avatar: "/images/pro.jpg",
        },
        isLocked: false,
        unreadCount: 0,
      } as any);
    }
    setIsChatOpen(true);
  };


  return (
    <main className="relative w-full min-h-screen bg-white pb-32 md:pb-0">
      <div className="hidden md:block max-w-4xl mx-auto pt-6 px-4 md:px-0 lg:px-0">
        <Navbar />
      </div>
      <div className="max-w-4xl mx-auto">
        <SupportHeader />

        {/* Need Help Banner */}
        <HelpBanner onSendMessage={() => window.location.href = "mailto:support@kraftigo.com"} />

        {/* Client FAQs */}
        <div className="space-y-2 pb-6 px-4 sm:px-6 lg:px-8">
          <h2 className="text-[14px] text-[#667085] font-poppins mb-1">{t("clientHelpTopics")}</h2>
          <div className="divide-y divide-[#F2F4F7]">
            {clientFaqKeys.map((key, i) => (
              <HelpTopicItem key={i} label={t(`clientFaqs.${key}.question`)} answer={t(`clientFaqs.${key}.answer`)} />
            ))}
          </div>
        </div>

        {/* Krafter FAQs */}
        <div className="space-y-2 pb-8 px-4 sm:px-6 lg:px-8">
          <h2 className="text-[14px] text-[#667085] font-poppins mb-1">{t("krafterHelpTopics")}</h2>
          <div className="divide-y divide-[#F2F4F7]">
            {krafterFaqKeys.map((key, i) => (
              <HelpTopicItem key={i} label={t(`krafterFaqs.${key}.question`)} answer={t(`krafterFaqs.${key}.answer`)} />
            ))}
          </div>
        </div>
      </div>

      <ChatInterface
        isOpen={isChatOpen}
        onClose={() => {
          setIsChatOpen(false);
          setCurrentConversation(null);
        }}
        conversation={currentConversation}
      />
      <UserNav />
       <div className="hidden md:block bottom-0 inset-x-0 mx-auto max-w-4xl w-full px-4 md:px-0 lg:px-0 pt-10">
          <Footer />
        </div>
    </main>
  );
};

export default Page;
