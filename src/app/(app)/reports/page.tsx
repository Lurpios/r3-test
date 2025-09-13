
"use client";

import * as React from 'react';
import { PageHeader } from "@/components/page-header";
import { BookingsByDepartmentChart } from "@/components/reports/bookings-by-department-chart";
import { RevenueProfitChart } from "@/components/reports/revenue-profit-chart";
import { Leaderboard } from "@/components/reports/leaderboard";
import { useData } from "@/contexts/data-provider";
import { Client, Supplier } from '@/lib/types';

export default function ReportsPage() {
  const { bookings, clients, suppliers } = useData();

  const leaderboardData = React.useMemo(() => {
    const clientSpend = new Map<string, { client: Client, totalSpend: number }>();
    clients.forEach(c => clientSpend.set(c.id, { client: c, totalSpend: 0 }));

    const supplierBookings = new Map<string, { supplier: Supplier, bookingCount: number }>();
    suppliers.forEach(s => supplierBookings.set(s.id, { supplier: s, bookingCount: 0 }));
    
    bookings.forEach(booking => {
      if (booking.status === 'Confirmed') {
        if(clientSpend.has(booking.client.id)) {
            const current = clientSpend.get(booking.client.id)!;
            current.totalSpend += booking.salePrice;
        }
        if(supplierBookings.has(booking.supplier.id)) {
            const current = supplierBookings.get(booking.supplier.id)!;
            current.bookingCount += 1;
        }
      }
    });

    const topClientsData = Array.from(clientSpend.values())
        .sort((a, b) => b.totalSpend - a.totalSpend)
        .slice(0, 10)
        .map(item => ({
            id: item.client.id,
            name: item.client.name,
            avatarUrl: item.client.avatarUrl,
            value: item.totalSpend
        }));

    const topSuppliersData = Array.from(supplierBookings.values())
        .sort((a, b) => b.bookingCount - a.bookingCount)
        .slice(0, 10)
        .map(item => ({
            id: item.supplier.id,
            name: item.supplier.name,
            value: item.bookingCount
        }));

    return { topClientsData, topSuppliersData };

  }, [bookings, clients, suppliers]);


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
          description="Top 10 clients by total spend on confirmed bookings."
          data={leaderboardData.topClientsData}
          valueLabel="Total Spend"
          formatValue={(value) => `$${value.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`}
        />
        <Leaderboard
          title="Top Venues"
          description="Top 10 suppliers by confirmed booking volume."
          data={leaderboardData.topSuppliersData}
          valueLabel="Booking Volume"
          formatValue={(value) => value.toString()}
        />
      </div>
    </>
  );
}
