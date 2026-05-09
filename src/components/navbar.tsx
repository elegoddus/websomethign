"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/client";
import { AuthModal } from "./AuthModal";
import { UserCircle, LogOut, Loader2, MonitorPlay } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import ThemeToggle from "./ThemeToggle";
import { EngineSettingsModal } from "@/engine/EngineSettingsModal";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [profileName, setProfileName] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isEngineSettingsOpen, setIsEngineSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const { t, language, setLanguage } = useI18n();

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getSession();
      const currentUser = data.session?.user ?? null;
      setUser(currentUser);
      
      if (currentUser) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', currentUser.id)
          .single();
        if (profile?.full_name) {
          setProfileName(profile.full_name);
        }
      }
      
      setLoading(false);
    };

    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        if (currentUser) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', currentUser.id)
            .single();
          if (profile?.full_name) {
            setProfileName(profile.full_name);
          }
        } else {
          setProfileName(null);
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <>
      <nav className="fixed top-0 w-full z-50 glass border-b border-foreground/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-foreground flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-white font-bold shadow-lg shadow-violet-500/20 group-hover:shadow-violet-500/40 transition-shadow">
              E
            </div>
            <span>Elegoddus</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link href="/portfolio" className="text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">
              {t("nav.portfolio") || "Hồ sơ"}
            </Link>
            <Link href="/lab" className="text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">
              {t("nav.lab") || "Sân chơi"}
            </Link>
            <Link href="/services" className="text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">
              {t("nav.features") || "Tính năng"}
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setLanguage(language === 'vi' ? 'en' : 'vi')}
              className="px-3 py-1.5 text-xs font-semibold rounded-full bg-foreground/5 border border-foreground/10 text-foreground/70 hover:text-foreground hover:bg-foreground/10 transition-all uppercase tracking-wider"
            >
              {language === 'vi' ? 'EN' : 'VI'}
            </button>
            
            <button
              onClick={() => setIsEngineSettingsOpen(true)}
              className="p-2 rounded-full hover:bg-foreground/10 text-foreground/70 hover:text-foreground transition-colors"
              title="Video Settings"
            >
              <MonitorPlay className="w-5 h-5" />
            </button>
            
            <ThemeToggle />

            <div className="h-6 w-px bg-foreground/10 mx-2"></div>

            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin text-foreground/50" />
            ) : user ? (
              <div className="flex items-center gap-4">
                <Link 
                  href="/profile" 
                  className="flex items-center gap-2 text-sm font-medium text-foreground/90 hover:text-foreground bg-foreground/5 px-3 py-1.5 rounded-full transition-colors border border-foreground/10"
                >
                  <UserCircle className="w-4 h-4" />
                  <span className="hidden sm:inline">{profileName || user.user_metadata?.full_name || 'Khách'}</span>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="p-1.5 text-foreground/50 hover:text-red-400 transition-colors rounded-full hover:bg-foreground/5"
                  title="Đăng xuất"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="px-4 py-1.5 text-sm font-medium bg-foreground text-background rounded-full hover:opacity-90 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.2)]"
              >
                Đăng nhập
              </button>
            )}
          </div>
        </div>
      </nav>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      <EngineSettingsModal isOpen={isEngineSettingsOpen} onClose={() => setIsEngineSettingsOpen(false)} />
    </>
  );
}
