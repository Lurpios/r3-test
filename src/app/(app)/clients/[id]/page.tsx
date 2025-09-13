"use client";

import * as React from 'react';
import { useData } from '@/contexts/data-provider';
import { useParams, notFound, useRouter } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const statusVariantMap: { [key: string]: "default" | "secondary" | "destructive" } = {
  Confirmed: "default",
  Pending: "secondary",
  Cancelled: "destructive",
};

export default function ClientHistoryPage() {
    const { id } = useParams();
    const { clients, bookings } = useData();
    const router = useRouter();

    const client = clients.find(c => c.id === id);
    const clientBookings = bookings.filter(b => b.client.id === id);

    if (!client) {
        notFound();
    }

    return (
        <>
            <PageHeader
                title={client.name}
                description={`Booking history and details for ${client.name}`}
                className='mb-2'
            >
                <Button variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Clients
                </Button>
            </PageHeader>
            <div className="grid gap-6 md:grid-cols-3 mb-6">
                <Card className="md:col-span-1">
                    <CardHeader className="flex flex-row items-center gap-4">
                         <Avatar className="h-16 w-16">
                            <AvatarImage src={client.avatarUrl} alt={client.name} />
                            <AvatarFallback>{client.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <CardTitle className="text-xl">{client.name}</CardTitle>
                            <CardDescription>{client.email}</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div>
                                <h4 className="font-semibold text-sm">Category</h4>
                                <div className="flex gap-1 mt-1">
                                    {client.categories.map(category => (
                                        <Badge key={category} variant={category === 'VIP' ? 'default' : 'secondary'}>{category}</Badge>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h4 className="font-semibold text-sm">Contact Numbers</h4>
                                <ul className="text-sm text-muted-foreground mt-1">
                                    {client.contactNumbers.map((cn, i) => (
                                        <li key={i}><strong>{cn.label}:</strong> {cn.number}</li>
                                    ))}
                                </ul>
                            </div>
                             <div>
                                <h4 className="font-semibold text-sm">Preferences & Notes</h4>
                                <p className="text-sm text-muted-foreground mt-1">{client.preferencesNotes || 'N/A'}</p>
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
                                    <TableHead>Venue</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Value</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {clientBookings.length > 0 ? (
                                    clientBookings.map(booking => (
                                        <TableRow key={booking.id}>
                                            <TableCell>
                                                <Link href={`/suppliers/${booking.supplier.id}`} className="font-medium hover:underline">
                                                    {booking.supplier.name}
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
                                            No bookings found for this client.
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
