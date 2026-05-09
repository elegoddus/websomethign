import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import HangoutsDashboard from "@/components/HangoutsDashboard";

export const revalidate = 0;

export default async function HangoutsPage({
  searchParams,
}: {
  searchParams: { service?: string, roomId?: string };
}) {
  const supabase = await createClient();

  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/");
  }

  // Fetch all services for the Create Room modal
  const { data: services } = await supabase.from("services").select("*").eq("is_active", true);

  // Fetch rooms where user is a participant
  const { data: participations, error } = await supabase
    .from('room_participants')
    .select(`
      status,
      rooms (
        id,
        service_id,
        scheduled_time,
        location,
        status,
        announce_cancel_time,
        services ( title, icon )
      )
    `)
    .eq('user_id', user.id)
    .order('joined_at', { ascending: false });

  const rooms = participations?.map(p => ({
    ...p.rooms,
    my_status: p.status
  })) || [];

  return (
    <main className="min-h-screen pt-24 pb-12 px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <HangoutsDashboard 
          initialRooms={rooms} 
          services={services || []} 
          preSelectedServiceId={searchParams.service} 
          preSelectedRoomId={searchParams.roomId}
        />
      </div>
    </main>
  );
}
