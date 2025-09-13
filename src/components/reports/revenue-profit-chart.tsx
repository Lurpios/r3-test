"use client"

import * as React from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { format, getMonth, startOfMonth } from 'date-fns';
import { useData } from "@/contexts/data-provider";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/components/ui/chart"

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "hsl(var(--primary))",
  },
  profit: {
    label: "Profit",
    color: "hsl(var(--accent))",
  },
} satisfies ChartConfig

export function RevenueProfitChart() {
  const { bookings } = useData();

  const chartData = React.useMemo(() => {
    // Initialize data for the last 6 months
    const last6Months = Array.from({ length: 6 }, (_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        return {
            month: format(d, 'MMMM'),
            revenue: 0,
            profit: 0,
        };
    }).reverse();

    bookings.forEach(booking => {
        if (booking.status === 'Confirmed') {
            const monthIndex = getMonth(booking.bookingDate);
            const monthName = format(booking.bookingDate, 'MMMM');
            const targetMonth = last6Months.find(m => m.month === monthName);

            if(targetMonth) {
                targetMonth.revenue += booking.salePrice;
                targetMonth.profit += (booking.salePrice - booking.costPrice);
            }
        }
    });

    return last6Months;
  }, [bookings]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue & Profit Over Time</CardTitle>
        <CardDescription>Last 6 months</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <BarChart accessibilityLayer data={chartData}>
            <CartesianGrid vertical={false} />
             <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `$${value / 1000}k`}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
            <Bar dataKey="profit" fill="var(--color-profit)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
