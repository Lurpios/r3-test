"use client";

import * as React from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useData } from "@/contexts/data-provider";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import Link from "next/link";
import { Booking } from "@/lib/types";

const statusVariantMap: {
  [key: string]: "default" | "secondary" | "destructive";
} = {
  Confirmed: "default",
  Pending: "secondary",
  Cancelled: "destructive",
};


export default function CalendarPage() {
  const { bookings } = useData();
  const [currentMonth, setCurrentMonth] = React.useState(new Date());

  const firstDayOfCurrentMonth = startOfMonth(currentMonth);

  const days = eachDayOfInterval({
    start: startOfWeek(firstDayOfCurrentMonth),
    end: endOfWeek(endOfMonth(firstDayOfCurrentMonth)),
  });

  const bookingsByDate = React.useMemo(() => {
    const map = new Map<string, Booking[]>();
    bookings.forEach((booking) => {
      const date = format(booking.bookingDate, "yyyy-MM-dd");
      if (!map.has(date)) {
        map.set(date, []);
      }
      map.get(date)!.push(booking);
    });
    return map;
  }, [bookings]);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  return (
    <>
      <PageHeader
        title={format(currentMonth, "MMMM yyyy")}
        description="A calendar view of your bookings."
      >
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={prevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </PageHeader>
      <div className="grid grid-cols-7 border-t border-l">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="border-b border-r bg-card p-2 text-center font-medium text-sm text-muted-foreground">
            {day}
          </div>
        ))}

        {days.map((day) => {
          const dayKey = format(day, "yyyy-MM-dd");
          const dayBookings = bookingsByDate.get(dayKey) || [];
          return (
            <div
              key={day.toString()}
              className={cn(
                "h-40 border-b border-r p-2 flex flex-col gap-1 overflow-y-auto",
                !isSameMonth(day, firstDayOfCurrentMonth) &&
                  "bg-muted/50 text-muted-foreground",
                isToday(day) && "bg-blue-50 dark:bg-blue-900/20"
              )}
            >
              <time dateTime={dayKey} className="font-semibold">
                {format(day, "d")}
              </time>
               <div className="flex flex-col gap-1">
                {dayBookings.slice(0, 3).map((booking) => (
                    <Popover key={booking.id}>
                        <PopoverTrigger asChild>
                            <div className={cn("rounded-sm px-2 py-1 text-xs cursor-pointer hover:bg-accent", 
                                booking.status === 'Confirmed' && 'bg-green-100 dark:bg-green-900/50',
                                booking.status === 'Pending' && 'bg-yellow-100 dark:bg-yellow-900/50',
                                booking.status === 'Cancelled' && 'bg-red-100 dark:bg-red-900/50',
                            )}>
                                <p className="font-semibold truncate">{booking.client.name}</p>
                                <p className="truncate text-muted-foreground">{booking.supplier.name}</p>
                            </div>
                        </PopoverTrigger>
                         <PopoverContent className="w-80">
                            <div className="grid gap-4">
                            <div className="space-y-2">
                                <h4 className="font-medium leading-none">{booking.client.name}</h4>
                                <p className="text-sm text-muted-foreground">
                                Booking at {booking.supplier.name}
                                </p>
                            </div>
                            <div className="grid gap-2">
                                <div className="grid grid-cols-3 items-center gap-4">
                                    <span className="font-semibold">Status</span>
                                    <Badge variant={statusVariantMap[booking.status]} className="col-span-2 w-fit">{booking.status}</Badge>
                                </div>
                                <div className="grid grid-cols-3 items-center gap-4">
                                    <span className="font-semibold">Time</span>
                                    <span className="col-span-2">{booking.bookingTime}</span>
                                </div>
                                 <div className="grid grid-cols-3 items-center gap-4">
                                    <span className="font-semibold">Guests</span>
                                    <span className="col-span-2">{booking.pax}</span>
                                </div>
                                <div className="grid grid-cols-3 items-center gap-4">
                                    <span className="font-semibold">Value</span>
                                    <span className="col-span-2">${booking.salePrice.toFixed(2)}</span>
                                </div>
                            </div>
                             <Button asChild size="sm">
                                <Link href={`/bookings/${booking.id}`}>View Booking</Link>
                            </Button>
                            </div>
                        </PopoverContent>
                    </Popover>
                ))}
                {dayBookings.length > 3 && (
                    <div className="text-xs text-muted-foreground mt-1">
                        + {dayBookings.length - 3} more
                    </div>
                )}
               </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
