import { createClient } from "@/utils/supabase/server";
import { Coffee, Code, Gamepad, CalendarPlus } from "lucide-react";
import ServiceClientWrapper from "@/components/ServiceClientWrapper";

export const revalidate = 0; // Disable cache for real-time services

// Helper icon mapper
const getIcon = (iconName: string) => {
  switch (iconName) {
    case 'Coffee': return <Coffee className="w-8 h-8" />;
    case 'Code': return <Code className="w-8 h-8" />;
    case 'Gamepad': return <Gamepad className="w-8 h-8" />;
    default: return <CalendarPlus className="w-8 h-8" />;
  }
};

export default async function ServicesPage() {
  const supabase = await createClient();
  const { data: services, error } = await supabase
    .from('services')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  return (
    <main className="min-h-screen pt-24 pb-12 px-6">
      <div className="max-w-6xl mx-auto">
        {error ? (
          <div className="text-center text-red-400 p-8 glass rounded-2xl border border-red-500/20">
            Lỗi tải dữ liệu dịch vụ: {error.message}
          </div>
        ) : (
          <ServiceClientWrapper services={services || []} />
        )}
      </div>
    </main>
  );
}
