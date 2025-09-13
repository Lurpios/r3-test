"use client"

import * as React from "react"
import { Label, Pie, PieChart } from "recharts"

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
  ChartLegend,
  ChartLegendContent,
  ChartConfig
} from "@/components/ui/chart"
import { useData } from "@/contexts/data-provider"
import { Booking } from "@/lib/types"

const departmentConfig = {
  "F&B": { label: "F&B", color: "hsl(var(--chart-1))" },
  "Accommodation": { label: "Accommodation", color: "hsl(var(--chart-2))" },
  "Transport": { label: "Transport", color: "hsl(var(--chart-3))" },
  "Experiences": { label: "Experiences", color: "hsl(var(--chart-4))" },
} as const;

const chartConfig = {
  bookings: {
    label: "Bookings",
  },
  ...departmentConfig
} satisfies ChartConfig


export function BookingsByDepartmentChart() {
    const { bookings } = useData();

    const chartData = React.useMemo(() => {
        const departmentCounts: Record<Booking['department'], number> = {
            "F&B": 0,
            "Accommodation": 0,
            "Transport": 0,
            "Experiences": 0,
        };

        bookings.forEach(b => {
            if (b.status === 'Confirmed') {
                departmentCounts[b.department]++;
            }
        });

        return Object.entries(departmentCounts).map(([department, count]) => ({
            department,
            bookings: count,
            fill: `var(--color-${department.toLowerCase().replace('&', 'and')})`
        }));

    }, [bookings]);

    const totalBookings = React.useMemo(() => {
        return chartData.reduce((acc, curr) => acc + curr.bookings, 0)
    }, [chartData]);

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Bookings by Department</CardTitle>
        <CardDescription>Showing the distribution of all confirmed bookings.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[300px]"
        >
          <PieChart>
            <ChartTooltip
              content={<ChartTooltipContent nameKey="bookings" hideLabel />}
            />
            <Pie
              data={chartData}
              dataKey="bookings"
              nameKey="department"
              innerRadius={60}
              strokeWidth={5}
            >
                <Label
                    content={({ viewBox }) => {
                    if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                        return (
                        <text
                            x={viewBox.cx}
                            y={viewBox.cy}
                            textAnchor="middle"
                            dominantBaseline="middle"
                        >
                            <tspan
                            x={viewBox.cx}
                            y={viewBox.cy}
                            className="fill-foreground text-3xl font-bold"
                            >
                            {totalBookings.toLocaleString()}
                            </tspan>
                            <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy || 0) + 24}
                            className="fill-muted-foreground"
                            >
                            Bookings
                            </tspan>
                        </text>
                        )
                    }
                    }}
                />
            </Pie>
            <ChartLegend
                content={<ChartLegendContent nameKey="department" />}
                className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
            />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
