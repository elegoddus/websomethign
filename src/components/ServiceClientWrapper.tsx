"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Coffee, Code, Gamepad, CalendarPlus, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

import { useI18n } from "@/i18n/I18nProvider";

const getIcon = (iconName: string) => {
  const iconProps = { className: "w-8 h-8" };
  switch (iconName) {
    case 'Coffee': return <Coffee {...iconProps} />;
    case 'Code': return <Code {...iconProps} />;
    case 'Gamepad': return <Gamepad {...iconProps} />;
    default: return <CalendarPlus {...iconProps} />;
  }
};

export default function ServiceClientWrapper({ services }: { services: any[] }) {
  const router = useRouter();
  const { t } = useI18n();

  return (
    <>
      <div className="mb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-foreground to-foreground/40 mb-4">
          {t("services.title") || "Tính Năng Web"}
        </h1>
        <p className="text-lg text-foreground/50 max-w-2xl mx-auto">
          {t("services.desc") || "Ở đây có vài tính năng vớ vẩn mà thằng làm web ngẫu hứng thêm vào, có thể có ích hoặc không, cảm ơn đã ghé qua."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service, idx) => (
          <motion.div
            key={service.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            onClick={() => router.push(`/hangouts?service=${service.id}`)}
            className="cursor-pointer glass border border-white/10 rounded-3xl p-6 flex flex-col hover:bg-white/[0.04] transition-colors group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-violet-500/10 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
            
            <motion.div 
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut", delay: idx * 0.2 }}
              className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-blue-400 mb-6 group-hover:bg-blue-500/20 transition-all"
            >
              {getIcon(service.icon)}
            </motion.div>

            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{service.title}</h3>
            <p className="text-sm text-white/50 mb-6 flex-grow">{service.description}</p>

            <div className="flex items-center justify-end mt-auto pt-4 border-t border-white/5">
              <div className="flex items-center text-sm font-medium text-blue-400 group-hover:text-blue-300 transition-colors">
                Xem cuộc hẹn <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </>
  );
}
