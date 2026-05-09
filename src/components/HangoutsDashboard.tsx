"use client";

import { useState } from "react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { Calendar, MapPin, XCircle, Users, CheckCircle2, AlertCircle, Plus } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { CreateRoomModal } from "./CreateRoomModal";
import { RoomDetailsModal } from "./RoomDetailsModal";
import { useI18n } from "@/i18n/I18nProvider";

export default function HangoutsDashboard({ 
  initialRooms, 
  services,
  preSelectedServiceId,
  preSelectedRoomId
}: { 
  initialRooms: any[],
  services: any[],
  preSelectedServiceId?: string,
  preSelectedRoomId?: string
}) {
  const [rooms, setRooms] = useState(initialRooms);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  
  // Create Room State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(!!preSelectedServiceId);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(preSelectedServiceId || null);

  // Room Details State
  const [selectedRoomDetailsId, setSelectedRoomDetailsId] = useState<string | null>(preSelectedRoomId || null);

  const supabase = createClient();
  const { t } = useI18n();

  const handleCancel = async (roomId: string) => {
    if (!confirm("Bạn thực sự muốn nghỉ sao, hãy suy nghĩ lại!")) return;
    
    setCancellingId(roomId);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not logged in");

      const { error } = await supabase
        .from('room_participants')
        .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
        .match({ room_id: roomId, user_id: user.id });

      if (error) throw error;

      setRooms(rooms.map(r => 
        r.id === roomId ? { ...r, my_status: 'cancelled' } : r
      ));
    } catch (error) {
      alert("Lỗi khi rút lui khỏi kèo!");
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (room: any) => {
    if (room.my_status === 'cancelled') {
      return <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-gray-500/10 text-gray-400 border border-gray-500/20"><XCircle className="w-3 h-3"/> {t("room.status.cancelled")}</span>;
    }
    const now = new Date();
    const isCancelled = room.status === 'cancelled' || 
      (room.status === 'stealth_cancelled' && room.announce_cancel_time && new Date(room.announce_cancel_time) <= now);

    if (isCancelled) {
      return <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-500 border border-red-500/20"><AlertCircle className="w-3 h-3"/> Kèo đã toang</span>;
    }
    if (new Date(room.scheduled_time) < now) {
      return <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20"><CheckCircle2 className="w-3 h-3"/> {t("room.status.completed")}</span>;
    }
    return <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-500 border border-green-500/20"><Users className="w-3 h-3"/> {t("room.status.active")}</span>;
  };

  return (
    <div className="space-y-6">
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">{t("hangouts.title")}</h1>
        <p className="text-foreground/60">{t("hangouts.desc")}</p>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-foreground/5 border border-foreground/10 rounded-2xl p-4 gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <p className="text-sm text-foreground/50">{rooms.length} cuộc hẹn</p>
        </div>
        
        <button
          onClick={() => {
            if (services.length > 0) setSelectedServiceId(services[0].id);
            setIsCreateModalOpen(true);
          }}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-foreground px-6 py-2 rounded-lg font-medium transition-colors"
        >
          <Plus className="w-5 h-5" />
          {t("hangouts.create_btn")}
        </button>
      </div>

      {rooms.length === 0 ? (
        <div className="text-center py-12 glass border border-foreground/5 rounded-3xl">
          <Calendar className="w-12 h-12 text-foreground/20 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">{t("hangouts.empty_title")}</h3>
          <p className="text-foreground/50 text-sm">{t("hangouts.empty_desc")}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {rooms.map((room) => {
            const isCancelled = room.status === 'cancelled' || 
              (room.status === 'stealth_cancelled' && room.announce_cancel_time && new Date(room.announce_cancel_time) <= new Date());
            const isPast = new Date(room.scheduled_time) < new Date();
            const isActive = room.my_status !== 'cancelled' && !isCancelled && !isPast;

            return (
              <div key={room.id} className="glass border border-foreground/10 rounded-2xl p-6 relative overflow-hidden group">
                <div className="flex flex-col md:flex-row gap-6 justify-between">
                  <div className="space-y-4 flex-grow">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-bold text-foreground hover:text-blue-400 transition-colors">
                        <Link href={`/room/${room.id}`}>
                          {room.services?.title || "Phòng Dịch Vụ"}
                        </Link>
                      </h3>
                      {getStatusBadge(room)}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-foreground/70">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-400" />
                        {format(new Date(room.scheduled_time), "HH:mm - dd/MM/yyyy", { locale: vi })}
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-rose-400" />
                        {room.location}
                      </div>
                    </div>
                  </div>

                  <div className="flex md:flex-col items-center md:items-end justify-center gap-3 md:pl-6 md:border-l border-foreground/10">
                    <button
                      onClick={() => setSelectedRoomDetailsId(room.id)}
                      className="px-4 py-2 text-sm font-medium text-foreground bg-blue-500/20 hover:bg-blue-500 border border-blue-500/30 rounded-lg transition-all"
                    >
                      Chi tiết phòng
                    </button>
                    {isActive && (
                      <button
                        onClick={() => handleCancel(room.id)}
                        disabled={cancellingId === room.id}
                        className="px-4 py-2 text-sm font-medium text-red-400 hover:text-foreground bg-red-500/10 hover:bg-red-500 border border-red-500/20 hover:border-red-500 rounded-lg transition-all disabled:opacity-50"
                      >
                        {cancellingId === room.id ? "Đang hủy..." : "Hủy kèo"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      {selectedServiceId && (
        <CreateRoomModal 
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          serviceId={selectedServiceId}
          serviceTitle={services.find(s => s.id === selectedServiceId)?.title || "Dịch Vụ"}
        />
      )}

      {/* Room Details Modal */}
      <RoomDetailsModal 
        isOpen={!!selectedRoomDetailsId}
        roomId={selectedRoomDetailsId}
        onClose={() => setSelectedRoomDetailsId(null)}
      />
    </div>
  );
}
