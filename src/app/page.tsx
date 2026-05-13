"use client";

import { motion } from "framer-motion";
import { ArrowRight, Beaker, Calendar, Sparkles } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/i18n/I18nProvider";
import { TypewriterStory } from "@/components/TypewriterStory";
import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

export default function Home() {
  const { t } = useI18n();
  const supabase = createClient();
  const [recentRooms, setRecentRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRooms = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('room_participants')
        .select(`
          status,
          rooms (
            id,
            scheduled_time,
            location,
            status,
            announce_cancel_time,
            services ( title )
          )
        `)
        .eq('user_id', user.id)
        .order('joined_at', { ascending: false })
        .limit(3);

      if (data) {
        setRecentRooms(data.map(p => ({
          ...p.rooms,
          my_status: p.status
        })));
      }
      setLoading(false);
    };

    fetchRooms();
  }, [supabase.auth]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center p-6 relative overflow-hidden bg-transparent">
      
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="absolute top-6 right-6 z-50 inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm font-medium border-white/10 text-foreground/80"
      >
        <Sparkles className="w-4 h-4 text-[var(--color-brand-accent)]" />
        <span>{t("home.badge")}</span>
      </motion.div>

      <div className="z-10 w-full max-w-5xl flex flex-col items-center text-center gap-8 mt-10">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
          className="atomic-target text-5xl md:text-7xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-foreground to-foreground/40 mb-4"
          data-value={`${t("home.title.1")} ${t("home.title.2")}`}
        >
          {t("home.title.1")} <br className="hidden md:block" />
          {t("home.title.2")}
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="w-full"
        >
          <TypewriterStory />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          className="flex flex-col sm:flex-row gap-4 mt-8"
        >
          <Link
            href="/lab"
            className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-semibold text-white bg-white/10 rounded-full overflow-hidden transition-all hover:bg-white/20 glass border border-white/10"
          >
            <span className="relative z-10 flex items-center gap-2">
              <Beaker className="w-4 h-4" />
              {t("home.enter_lab")}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[var(--color-brand-primary)] to-[var(--color-brand-secondary)] opacity-0 group-hover:opacity-20 transition-opacity" />
          </Link>

          <Link
            href="/services"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-medium text-foreground/70 hover:text-foreground transition-colors glass border border-foreground/10 rounded-full hover:bg-foreground/5"
          >
            <Calendar className="w-4 h-4 text-blue-400" />
            {t("services.title") || "Tính Năng Web"}
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
