"use client"

import * as React from "react"
import { Label, Pie, PieChart, Sector } from "recharts"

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

const chartData = [
  { department: "F&B", bookings: 275, fill: "var(--color-f-and-b)" },
  { department: "Accommodation", bookings: 200, fill: "var(--color-accommodation)" },
  { department: "Transport", bookings: 187, fill: "var(--color-transport)" },
  { department: "Experiences", bookings: 173, fill: "var(--color-experiences)" },
];

const chartConfig = {
  bookings: {
    label: "Bookings",
  },
  "f-and-b": {
    label: "F&B",
    color: "hsl(var(--chart-1))",
  },
  accommodation: {
    label: "Accommodation",
    color: "hsl(var(--chart-2))",
  },
  transport: {
    label: "Transport",
    color: "hsl(var(--chart-3))",
  },
  experiences: {
    label: "Experiences",
    color: "hsl(var(--chart-4))",
  },
} satisfies ChartConfig

export function BookingsByDepartmentChart() {
    const totalBookings = React.useMemo(() => {
        return chartData.reduce((acc, curr) => acc + curr.bookings, 0)
    }, [])

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Bookings by Department</CardTitle>
        <CardDescription>Showing the distribution of all bookings.</CardDescription>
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
