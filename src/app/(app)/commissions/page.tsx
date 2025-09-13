
"use client";

import * as React from 'react';
import { PageHeader } from "@/components/page-header";
import { useData } from "@/contexts/data-provider";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

export default function CommissionsPage() {
    const { bookings } = useData();

    const commissions = React.useMemo(() => {
        const owed = bookings
            .filter(b => b.status === 'Confirmed' && b.commissionStatus === 'Owed')
            .reduce((acc, b) => acc + b.commissionAmount, 0);

        const received = bookings
            .filter(b => b.status === 'Confirmed' && b.commissionStatus === 'Received')
            .reduce((acc, b) => acc + b.commissionAmount, 0);

        const recentOwedBookings = bookings
            .filter(b => b.status === 'Confirmed' && b.commissionStatus === 'Owed')
            .sort((a,b) => b.bookingDate.getTime() - a.bookingDate.getTime())
            .slice(0,10);

        return { owed, received, recentOwedBookings };
    }, [bookings]);

  return (
    <>
      <PageHeader
        title="Commissions"
        description="Track your commissions from suppliers."
      />
       <div className="grid gap-4 md:grid-cols-2 mb-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Owed Commission</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        ${commissions.owed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        From confirmed bookings awaiting payment from suppliers.
                    </p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Received Commission</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        ${commissions.received.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Commission already paid out by suppliers.
                    </p>
                </CardContent>
            </Card>
       </div>

       <Card>
            <CardHeader>
                <CardTitle>Recent Owed Commissions</CardTitle>
            </CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Client</TableHead>
                            <TableHead>Venue</TableHead>
                            <TableHead>Booking Date</TableHead>
                            <TableHead className="text-right">Commission Amount</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {commissions.recentOwedBookings.length > 0 ? (
                            commissions.recentOwedBookings.map(booking => (
                                <TableRow key={booking.id}>
                                    <TableCell>{booking.client.name}</TableCell>
                                    <TableCell>{booking.supplier.name}</TableCell>
                                    <TableCell>{new Date(booking.bookingDate).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right">
                                        ${booking.commissionAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">
                                    No owed commissions.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
       </Card>
      
    </>
  );
}
