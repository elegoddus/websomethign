"use client";

import { useState } from "react";
import { Calendar, MapPin, Users, Copy, Share2, LogIn, LogOut, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function RoomClientView({ 
  room, 
  participants, 
  user, 
  amIJoined,
  onStatusChange
}: { 
  room: any, 
  participants: any[], 
  user: any, 
  amIJoined: boolean,
  onStatusChange?: () => void
}) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleCopyLink = () => {
    const url = new URL(window.location.href);
    url.pathname = "/hangouts";
    url.searchParams.set("roomId", room.id);
    navigator.clipboard.writeText(url.toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleJoin = async () => {
    if (!user) {
      alert("Vui lòng đăng nhập ở màn hình chính trước khi tham gia!");
      return;
    }
    setLoading(true);
    try {
      // Check if user previously cancelled
      const existing = participants.find(p => p.user_id === user.id);
      
      let error;
      if (existing) {
        // Re-join
        const { error: updateErr } = await supabase
          .from('room_participants')
          .update({ status: 'joined' })
          .eq('room_id', room.id)
          .eq('user_id', user.id);
        error = updateErr;
      } else {
        // Fresh join
        const { error: insertErr } = await supabase
          .from('room_participants')
          .insert({ room_id: room.id, user_id: user.id, status: 'joined' });
        error = insertErr;
      }

      if (error) throw error;
      if (onStatusChange) onStatusChange();
      else router.refresh();
    } catch (err: any) {
      alert("Lỗi khi tham gia phòng: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLeave = async () => {
    if (!confirm("Bạn thực sự muốn nghỉ sao, hãy suy nghĩ lại!")) return;
    setLoading(true);
    try {
      const { error } = await supabase
        .from('room_participants')
        .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
        .eq('room_id', room.id)
        .eq('user_id', user.id);

      if (error) throw error;
      if (onStatusChange) onStatusChange();
      else router.refresh();
    } catch (err: any) {
      alert("Lỗi khi rời phòng: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Logic tàng hình: Phòng đã hủy nhưng chưa tới giờ báo tử -> giả vờ như vẫn active
  const now = new Date();
  const isCancelled = room.status === 'cancelled' || 
    (room.status === 'stealth_cancelled' && room.announce_cancel_time && new Date(room.announce_cancel_time) <= now);
  const isPast = new Date(room.scheduled_time) < now;

  const activeParticipants = participants.filter(p => p.status === 'joined');
  const cancelledParticipants = participants.filter(p => p.status === 'cancelled');

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="glass border border-foreground/10 rounded-3xl p-8 relative overflow-hidden">
        {isCancelled && (
          <div className="absolute top-0 left-0 right-0 bg-red-500/20 text-red-400 py-2 text-center text-sm font-medium border-b border-red-500/30">
            <AlertCircle className="w-4 h-4 inline-block mr-2" /> Kèo này đã toang!
          </div>
        )}
        {isPast && !isCancelled && (
          <div className="absolute top-0 left-0 right-0 bg-blue-500/20 text-blue-400 py-2 text-center text-sm font-medium border-b border-blue-500/30">
            <CheckCircle2 className="w-4 h-4 inline-block mr-2" /> Kèo đã hoàn tất
          </div>
        )}

        <div className={`flex flex-col md:flex-row justify-between gap-6 ${(isCancelled || isPast) ? 'mt-8' : ''}`}>
          <div>
            <div className="inline-block px-3 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full text-xs font-medium mb-4">
              {room.services?.title || "Dịch Vụ"}
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-4">
              Phòng của {participants.find(p => p.user_id === room.creator_id)?.profiles?.full_name || "Khách"}
            </h1>
            
            <div className="space-y-3 text-foreground/70">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-blue-400" />
                <span className="text-lg">{format(new Date(room.scheduled_time), "HH:mm - EEEE, dd/MM/yyyy", { locale: vi })}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-rose-400" />
                <span className="text-lg">{room.location}</span>
              </div>
              {room.notes && (
                <div className="mt-4 p-4 bg-foreground/5 rounded-xl border border-foreground/5 text-sm italic">
                  "{room.notes}"
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 min-w-[200px]">
            {!isCancelled && !isPast && (
              <>
                {amIJoined ? (
                  <button
                    onClick={handleLeave}
                    disabled={loading}
                    className="w-full py-3 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-foreground border border-red-500/20 hover:border-red-500 rounded-xl font-medium transition-all flex justify-center items-center gap-2 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><LogOut className="w-5 h-5" /> Hủy kèo</>}
                  </button>
                ) : (
                  <button
                    onClick={handleJoin}
                    disabled={loading}
                    className="w-full py-3 bg-gradient-to-r from-blue-500 to-violet-500 hover:from-blue-600 hover:to-violet-600 text-foreground rounded-xl font-medium transition-all shadow-lg flex justify-center items-center gap-2 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><LogIn className="w-5 h-5" /> Lên kèo</>}
                  </button>
                )}

                <div className="h-px w-full bg-foreground/10 my-2"></div>

                <button
                  onClick={handleCopyLink}
                  className="w-full py-3 bg-foreground/5 hover:bg-foreground/10 text-foreground border border-foreground/10 rounded-xl font-medium transition-all flex justify-center items-center gap-2"
                >
                  {copied ? <CheckCircle2 className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                  {copied ? "Đã copy link!" : "Mời thêm bạn bè"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Participants List */}
      <div className="glass border border-foreground/10 rounded-3xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-400" />
            Danh sách người tham gia
          </h2>
          <span className="px-3 py-1 bg-foreground/10 rounded-full text-sm font-medium text-foreground/70">
            {activeParticipants.length} người
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {activeParticipants.map((p, i) => (
            <div key={i} className="flex items-center gap-3 p-3 bg-foreground/5 rounded-xl border border-foreground/5">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-violet-500 flex items-center justify-center text-foreground font-bold">
                {p.profiles?.full_name?.[0] || "?"}
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">{p.profiles?.full_name || "Khách"}</div>
                {p.user_id === room.creator_id && (
                  <div className="text-xs text-blue-400">Chủ phòng</div>
                )}
              </div>
            </div>
          ))}
        </div>

        {cancelledParticipants.length > 0 && (
           <div className="mt-8 pt-8 border-t border-foreground/10">
             <h3 className="text-sm font-medium text-foreground/50 mb-4">Những người đã rút lui (Ẩn danh)</h3>
             <div className="flex flex-wrap gap-2">
               {cancelledParticipants.map((_, i) => (
                 <div key={i} className="w-8 h-8 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500/50 text-xs">
                   ?
                 </div>
               ))}
             </div>
           </div>
        )}
      </div>
    </div>
  );
}
