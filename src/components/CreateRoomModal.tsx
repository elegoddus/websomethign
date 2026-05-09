"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, MapPin, MessageSquare, Loader2, Users, Bell } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export function CreateRoomModal({ 
  isOpen, 
  onClose, 
  serviceId, 
  serviceTitle 
}: { 
  isOpen: boolean; 
  onClose: () => void;
  serviceId: string;
  serviceTitle: string;
}) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [cancelThreshold, setCancelThreshold] = useState(100);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successRoomId, setSuccessRoomId] = useState<string | null>(null);
  
  const supabase = createClient();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Vui lòng đăng nhập để tạo phòng!");
      if (!date || !time) throw new Error("Vui lòng chọn ngày và giờ!");

      const scheduledTime = new Date(`${date}T${time}:00`).toISOString();

      // 1. Create the room
      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .insert({
          creator_id: user.id,
          service_id: serviceId,
          scheduled_time: scheduledTime,
          location: location || "Chưa xác định",
          notes: notes,
          cancel_threshold_percent: cancelThreshold,
          status: 'active'
        })
        .select()
        .single();

      if (roomError) throw roomError;

      // 2. Add creator as a participant
      const { error: partError } = await supabase
        .from('room_participants')
        .insert({
          room_id: room.id,
          user_id: user.id,
          status: 'joined'
        });

      if (partError) throw partError;
      
      setSuccessRoomId(room.id);

    } catch (err: any) {
      setError(err.message || "Đã xảy ra lỗi khi tạo phòng.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md p-8 my-8 bg-black/80 border border-foreground/10 rounded-3xl shadow-2xl glass"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-foreground/50 hover:text-foreground transition-colors rounded-full hover:bg-foreground/10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Tạo Phòng Mới
            </h2>
            <p className="text-sm text-blue-400 font-medium bg-blue-500/10 inline-block px-3 py-1 rounded-full border border-blue-500/20">
              {serviceTitle}
            </p>
          </div>

          {successRoomId ? (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="py-6 text-center flex flex-col items-center justify-center"
            >
              <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mb-4 border border-green-500/30">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Tạo phòng thành công!</h3>
              <p className="text-foreground/60 text-sm mb-6">Phòng của bạn đã sẵn sàng. Hãy copy link để mời bạn bè nhé.</p>
              
              <div className="flex gap-3 w-full">
                <a 
                  href={`/hangouts?roomId=${successRoomId}`}
                  className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 text-foreground rounded-xl font-medium transition-colors"
                >
                  Vào phòng ngay
                </a>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground/70 ml-1">Ngày hẹn</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full pl-10 pr-4 py-3 bg-foreground/5 border border-foreground/10 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground/70 ml-1">Giờ hẹn</label>
                  <div className="relative">
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      required
                      className="w-full px-4 py-3 bg-foreground/5 border border-foreground/10 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground/70 ml-1">Địa điểm / Nơi gặp</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-foreground/5 border border-foreground/10 rounded-xl text-foreground placeholder-foreground/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                    placeholder="VD: Highlands Coffee, Discord..."
                  />
                </div>
              </div>
              
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground/70 ml-1 flex items-center justify-between">
                  <span>Ngưỡng Hủy Kèo (%)</span>
                  <span className="text-blue-400">{cancelThreshold}%</span>
                </label>
                <div className="relative flex items-center gap-3 px-1">
                  <Users className="w-4 h-4 text-foreground/40" />
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={cancelThreshold}
                    onChange={(e) => setCancelThreshold(parseInt(e.target.value))}
                    className="w-full h-2 bg-foreground/10 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
                <p className="text-[10px] text-foreground/40 mt-1 ml-1 leading-tight">
                  Nếu có {cancelThreshold}% người tham gia bấm Rút lui, phòng sẽ tự động hủy ẩn danh để bảo mật thông tin người hủy cuối cùng.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground/70 ml-1">Lời nhắn gửi (Tùy chọn)</label>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-4 w-4 h-4 text-foreground/40" />
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    className="w-full pl-10 pr-4 py-3 bg-foreground/5 border border-foreground/10 rounded-xl text-foreground placeholder-foreground/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none"
                    placeholder="Mục đích cuộc gặp, game muốn chơi, v.v."
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs text-red-400 text-center">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 mt-4 bg-gradient-to-r from-blue-500 to-violet-500 hover:from-blue-600 hover:to-violet-600 text-foreground font-medium rounded-xl transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Tạo Phòng Ngay
                  </>
                )}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
