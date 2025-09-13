import { PageHeader } from "@/components/page-header";
import { BookingsByDepartmentChart } from "@/components/reports/bookings-by-department-chart";
import { RevenueProfitChart } from "@/components/reports/revenue-profit-chart";
import { Leaderboard } from "@/components/reports/leaderboard";
import { clients, suppliers } from "@/lib/data";

const topClientsData = clients
    .slice(0, 5)
    .map(c => ({...c, value: Math.random() * 50000 + 5000}))
    .sort((a, b) => b.value - a.value);

const topSuppliersData = suppliers
    .slice(0, 5)
    .map(s => ({...s, value: Math.random() * 100 + 10}))
    .sort((a, b) => b.value - a.value);

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        title="Reports & Analytics"
        description="Visualize your business performance and trends."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueProfitChart />
        <BookingsByDepartmentChart />
        <Leaderboard
          title="Top Clients"
          description="Top 10 clients by total spend."
          data={topClientsData}
          valueLabel="Total Spend"
          formatValue={(value) => `$${value.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`}
        />
        <Leaderboard
          title="Top Venues"
          description="Top 10 suppliers by booking volume."
          data={topSuppliersData}
          valueLabel="Booking Volume"
          formatValue={(value) => value.toString()}
        />
      </div>
    </>
  );
}
