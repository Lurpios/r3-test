
"use client";

import * as React from "react";
import { DollarSign, Users, Calendar, AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { RecentBookings } from "@/components/dashboard/recent-bookings";
import { useData } from "@/contexts/data-provider";
import { add, isThisMonth, isToday, parseISO } from 'date-fns';

export default function DashboardPage() {
  const { bookings } = useData();

  const stats = React.useMemo(() => {
    const today = new Date();
    const yesterday = add(today, { days: -1 });

    const bookingsToday = bookings.filter(b => isToday(b.bookingDate)).length;
    const bookingsYesterday = bookings.filter(b => {
       const bookingDate = b.bookingDate;
       return bookingDate.getDate() === yesterday.getDate() &&
              bookingDate.getMonth() === yesterday.getMonth() &&
              bookingDate.getFullYear() === yesterday.getFullYear();
    }).length;
    
    const pendingRequests = bookings.filter(b => b.status === 'Pending').length;
    
    const revenueThisMonth = bookings
      .filter(b => isThisMonth(b.bookingDate) && b.status === 'Confirmed')
      .reduce((sum, b) => sum + b.salePrice, 0);

    const commissionsOwed = bookings
      .filter(b => b.commissionStatus === 'Owed' && b.status === 'Confirmed')
      .reduce((sum, b) => sum + b.commissionAmount, 0);
      
    const bookingsWithCommissionOwed = bookings.filter(b => b.commissionStatus === 'Owed' && b.status === 'Confirmed').length;


    const diffToday = bookingsToday - bookingsYesterday;

    return {
      bookingsToday,
      pendingRequests,
      revenueThisMonth,
      commissionsOwed,
      bookingsWithCommissionOwed,
      diffToday
    }
  }, [bookings]);

  return (
    <>
      <PageHeader title="Mission Control" description="A real-time overview of your business." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Bookings Today"
          value={stats.bookingsToday.toString()}
          icon={<Calendar className="h-4 w-4 text-muted-foreground" />}
          description={`${stats.diffToday >= 0 ? '+' : ''}${stats.diffToday} since yesterday`}
        />
        <StatCard
          title="Pending Requests"
          value={stats.pendingRequests.toString()}
          icon={<AlertTriangle className="h-4 w-4 text-muted-foreground" />}
          description="Awaiting confirmation"
        />
        <StatCard
          title="Revenue (This Month)"
          value={`$${stats.revenueThisMonth.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`}
          icon={<DollarSign className="h-4 w-4 text-muted-foreground" />}
          description="Based on confirmed bookings"
        />
        <StatCard
          title="Commissions Owed"
          value={`$${stats.commissionsOwed.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`}
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
          description={`Across ${stats.bookingsWithCommissionOwed} bookings`}
        />
      </div>
      <div className="mt-6">
        <RecentBookings />
      </div>
    </>
  );
}
