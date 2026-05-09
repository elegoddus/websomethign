"use client";

import { useState } from "react";
import { User, Mail, Camera, Loader2, Save, LogOut } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/I18nProvider";

export default function ProfileSettings({ 
  user, 
  profile 
}: { 
  user: any; 
  profile: any; 
}) {
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const supabase = createClient();
  const router = useRouter();
  const { t } = useI18n();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > 5 * 1024 * 1024) {
        alert("File quá lớn! Vui lòng chọn file dưới 5MB.");
        return;
      }

      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      setAvatarUrl(publicUrl);
    } catch (error: any) {
      alert("Lỗi upload ảnh: Bạn cần tạo bucket 'avatars' trong Supabase Storage và cấp quyền Public trước nhé!");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          avatar_url: avatarUrl,
        })
        .eq('id', user.id);

      if (error) throw error;
      alert(t("profile.success") || "Cập nhật hồ sơ thành công!");
      router.refresh();
    } catch (error: any) {
      alert("Lỗi cập nhật: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  const isVideo = avatarUrl && avatarUrl.match(/\.(mp4|webm|ogg)$/i);

  return (
    <>
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-foreground mb-2">{t("profile.title") || "Thông tin cá nhân"}</h1>
        <p className="text-foreground/50">{t("profile.desc") || "Cập nhật ảnh đại diện, tên hiển thị và các cài đặt khác."}</p>
      </div>

      <div className="glass border border-foreground/10 rounded-3xl p-8 max-w-2xl mx-auto">
        <form onSubmit={handleSave} className="space-y-8">
          
          {/* Avatar Section */}
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="relative group w-32 h-32 rounded-full overflow-hidden border-4 border-foreground/10 bg-black/50 flex items-center justify-center">
              {uploading ? (
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              ) : avatarUrl ? (
                isVideo ? (
                  <video src={avatarUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                ) : (
                  <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                )
              ) : (
                <span className="text-4xl font-bold text-foreground/50">{fullName?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}</span>
              )}
              
              <label className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                <Camera className="w-6 h-6 text-foreground mb-1" />
                <span className="text-[10px] text-foreground font-medium text-center px-2">Avatar<br/>(Image/Video {"<"}5MB)</span>
                <input type="file" accept="image/*,video/mp4,video/webm" className="hidden" onChange={handleAvatarUpload} disabled={uploading} />
              </label>
            </div>
            
            <div className="text-center">
              <h3 className="text-xl font-bold text-foreground">{fullName || "Guest"}</h3>
              <p className="text-sm text-foreground/50">{user.email}</p>
            </div>
          </div>

          <div className="h-px w-full bg-foreground/10"></div>

          {/* Info Form */}
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground/70 ml-1">{t("profile.email") || "Email (Chỉ xem)"}</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full pl-10 pr-4 py-3 bg-foreground/5 border border-foreground/10 rounded-xl text-foreground/50 cursor-not-allowed"
                />
              </div>
              <p className="text-[10px] text-foreground/30 ml-1 mt-1">{t("profile.email_desc")}</p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground/70 ml-1">{t("profile.display_name") || "Tên hiển thị"}</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex: John Doe"
                  className="w-full pl-10 pr-4 py-3 bg-foreground/5 border border-foreground/10 rounded-xl text-foreground placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={handleSignOut}
              className="flex-1 py-3 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-foreground border border-red-500/20 hover:border-red-500 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" /> {t("profile.logout") || "Đăng xuất"}
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-violet-500 hover:from-blue-600 hover:to-violet-600 text-foreground rounded-xl font-medium transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> {t("profile.update") || "Cập nhật"}</>}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
