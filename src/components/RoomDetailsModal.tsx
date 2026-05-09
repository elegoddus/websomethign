"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import RoomClientView from "./RoomClientView";

export function RoomDetailsModal({ 
  isOpen, 
  onClose, 
  roomId 
}: { 
  isOpen: boolean; 
  onClose: () => void;
  roomId: string | null;
}) {
  const [room, setRoom] = useState<any>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    if (!isOpen || !roomId) return;

    let isMounted = true;
    
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (isMounted) setUser(user);

        const { data: roomData, error: roomError } = await supabase
          .from("rooms")
          .select(`*, services ( title, icon )`)
          .eq("id", roomId)
          .single();

        if (roomError) throw roomError;
        if (isMounted) setRoom(roomData);

        const { data: participantsData, error: partError } = await supabase
          .from("room_participants")
          .select(`user_id, status, profiles ( full_name, avatar_url )`)
          .eq("room_id", roomId);

        if (partError) throw partError;
        if (isMounted) setParticipants(participantsData || []);

      } catch (err: any) {
        if (isMounted) setError(err.message || "Không thể tải thông tin phòng");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();

    return () => { isMounted = false; };
  }, [isOpen, roomId, supabase]);

  if (!isOpen) return null;

  const amIJoined = participants.some(p => p.user_id === user?.id && p.status === 'joined');

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl p-6 md:p-8 my-8 bg-black/80 border border-foreground/10 rounded-3xl shadow-2xl glass max-h-[90vh] overflow-y-auto"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-black/50 text-foreground/50 hover:text-foreground transition-colors rounded-full hover:bg-foreground/10"
          >
            <X className="w-5 h-5" />
          </button>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-4" />
              <p className="text-foreground/60">Đang tải thông tin phòng...</p>
            </div>
          ) : error ? (
            <div className="text-center py-10 text-red-400">
              {error}
            </div>
          ) : room ? (
            <div className="mt-4">
              <RoomClientView 
                room={room} 
                participants={participants} 
                user={user} 
                amIJoined={amIJoined} 
                onStatusChange={() => {
                  // Reload participants after status change
                  supabase
                    .from("room_participants")
                    .select(`user_id, status, profiles ( full_name, avatar_url )`)
                    .eq("room_id", roomId)
                    .then(({ data }) => setParticipants(data || []));
                }}
              />
            </div>
          ) : null}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
