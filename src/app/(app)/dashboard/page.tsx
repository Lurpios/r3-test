import { DollarSign, Users, Calendar, AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { RecentBookings } from "@/components/dashboard/recent-bookings";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Mission Control" description="A real-time overview of your business." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Bookings Today"
          value="12"
          icon={<Calendar className="h-4 w-4 text-muted-foreground" />}
          description="+5 since yesterday"
        />
        <StatCard
          title="Pending Requests"
          value="5"
          icon={<AlertTriangle className="h-4 w-4 text-muted-foreground" />}
          description="Awaiting confirmation"
        />
        <StatCard
          title="Revenue (This Month)"
          value="$24,530"
          icon={<DollarSign className="h-4 w-4 text-muted-foreground" />}
          description="+15.2% from last month"
        />
        <StatCard
          title="Commissions Owed"
          value="$3,120"
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
          description="Across 18 bookings"
        />
      </div>
      <div className="mt-6">
        <RecentBookings />
      </div>
    </>
  );
}
