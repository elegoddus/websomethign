import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import ProfileSettings from "@/components/ProfileSettings";

export default async function ProfilePage() {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  // Fetch profiles
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return (
    <main className="min-h-screen pt-24 pb-12 px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <ProfileSettings user={user} profile={profile} />
      </div>
    </main>
  );
}
