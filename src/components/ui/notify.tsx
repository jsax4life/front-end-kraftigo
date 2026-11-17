"use client";

import Image from "next/image";
import { useDomainNotificationHistoryStore } from "@/store/useDomainNotificationHistoryStore";

const Notify = () => {
  const items = useDomainNotificationHistoryStore((s) => s.items);
  const latest = items[0];

  if (!latest) {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-center">
        <Image src="/noti.svg" alt="No notifications" width={280} height={200} className="mx-auto" />
      </div>
    );
  }

  return (
    <div className="w-full bg-[#F6F6F6] rounded-xl px-4 py-4 sm:px-5 sm:py-5 border border-[#EAECF0]">
      <p className="font-poppins font-semibold text-[14px] sm:text-[15px] text-gray-900">
        {latest.title}
      </p>
      {latest.body ? (
        <p className="font-poppins text-[13px] sm:text-[14px] text-gray-600 mt-1 line-clamp-2">
          {latest.body}
        </p>
      ) : null}
    </div>
  );
};

export default Notify;
