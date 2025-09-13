"use client";

import * as React from 'react';
import { useData } from '@/contexts/data-provider';
import { useParams, notFound, useRouter } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ArrowLeft, User } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

const statusVariantMap: { [key: string]: "default" | "secondary" | "destructive" } = {
  Confirmed: "default",
  Pending: "secondary",
  Cancelled: "destructive",
};

export default function SupplierHistoryPage() {
    const { id } = useParams();
    const { suppliers, bookings } = useData();
    const router = useRouter();

    const supplier = suppliers.find(s => s.id === id);
    const supplierBookings = bookings.filter(b => b.supplier.id === id);

    if (!supplier) {
        notFound();
    }

    return (
        <>
            <PageHeader
                title={supplier.name}
                description={`Booking history and details for ${supplier.name}`}
                className='mb-2'
            >
                <Button variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Venues
                </Button>
            </PageHeader>
            <div className="grid gap-6 md:grid-cols-3 mb-6">
                <Card className="md:col-span-1">
                     <CardHeader>
                        <CardTitle className="text-xl">Venue Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div>
                                <h4 className="font-semibold text-sm">Contact People</h4>
                                <div className="space-y-2 mt-1">
                                    {supplier.contactPeople.map((person, index) => (
                                        <div key={index} className="text-sm text-muted-foreground flex items-center">
                                            <User className="w-4 h-4 mr-2" />
                                            <div>
                                                <p className="font-medium text-foreground">{person.name} <span className="text-xs">({person.label})</span></p>
                                                <p>{person.number}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h4 className="font-semibold text-sm">Commission Agreement</h4>
                                <p className="text-sm text-muted-foreground mt-1">{supplier.commissionAgreement || 'N/A'}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Booking History</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Client</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Value</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {supplierBookings.length > 0 ? (
                                    supplierBookings.map(booking => (
                                        <TableRow key={booking.id}>
                                            <TableCell>
                                                <Link href={`/clients/${booking.client.id}`} className="font-medium hover:underline">
                                                    {booking.client.name}
                                                </Link>
                                            </TableCell>
                                            <TableCell>{new Date(booking.bookingDate).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                <Badge variant={statusVariantMap[booking.status]}>
                                                    {booking.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">${booking.salePrice.toFixed(2)}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                     <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center">
                                            No bookings found for this venue.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </>
    );

}
