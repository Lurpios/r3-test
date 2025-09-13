"use client";

import * as React from 'react';
import { useData } from '@/contexts/data-provider';
import { useParams, notFound, useRouter } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, User, Building, Calendar, Clock, Users, DollarSign, FileText, Gift } from 'lucide-react';
import Link from 'next/link';

const statusVariantMap: { [key: string]: "default" | "secondary" | "destructive" } = {
  Confirmed: "default",
  Pending: "secondary",
  Cancelled: "destructive",
};

const commissionStatusVariantMap: { [key: string]: "default" | "secondary" | "destructive" } = {
  Received: "default",
  Owed: "secondary",
};

const invoiceStatusVariantMap: { [key: string]: "default" | "secondary" | "destructive" } = {
    Paid: "default",
    Invoiced: "secondary",
    Uninvoiced: "destructive",
};

export default function BookingDetailsPage() {
    const { id } = useParams();
    const { bookings } = useData();
    const router = useRouter();

    const booking = bookings.find(b => b.id === id);

    if (!booking) {
        notFound();
    }

    const DetailItem = ({ icon, label, children }: { icon: React.ElementType, label: string, children: React.ReactNode }) => (
        <div className="flex items-start">
            <div className="flex items-center justify-center h-8 w-8 rounded-full bg-muted mr-4">
                {React.createElement(icon, { className: "h-5 w-5 text-muted-foreground"})}
            </div>
            <div>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <div className="text-base font-semibold">{children}</div>
            </div>
        </div>
    );

    return (
        <>
            <PageHeader
                title={`Booking #${booking.id.split('-')[1]}`}
                description={`Details for the booking on ${new Date(booking.bookingDate).toLocaleDateString()}`}
                 className='mb-2'
            >
                <Button variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Bookings
                </Button>
            </PageHeader>
            <div className="grid gap-6 md:grid-cols-3">
                <div className="md:col-span-2">
                     <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Booking Details</CardTitle>
                                <Badge variant={statusVariantMap[booking.status]} className="text-base">{booking.status}</Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="grid gap-6 sm:grid-cols-2">
                             <DetailItem icon={User} label="Client">
                                <Link href={`/clients/${booking.client.id}`} className="hover:underline">{booking.client.name}</Link>
                            </DetailItem>
                             <DetailItem icon={Building} label="Supplier/Venue">
                                <Link href={`/suppliers/${booking.supplier.id}`} className="hover:underline">{booking.supplier.name}</Link>
                            </DetailItem>
                            <DetailItem icon={Calendar} label="Booking Date">
                                {new Date(booking.bookingDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </DetailItem>
                            <DetailItem icon={Clock} label="Booking Time">
                                {booking.bookingTime}
                            </DetailItem>
                            <DetailItem icon={Users} label="Guests (Pax)">
                                {booking.pax}
                            </DetailItem>
                             <DetailItem icon={FileText} label="Department">
                                {booking.department}
                            </DetailItem>
                        </CardContent>
                         <CardContent>
                             <DetailItem icon={FileText} label="Notes">
                                <p className="text-sm font-normal text-muted-foreground mt-1">{booking.notes || 'No notes for this booking.'}</p>
                            </DetailItem>
                         </CardContent>
                    </Card>
                </div>
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Financials</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <DetailItem icon={DollarSign} label="Sale Price">
                                ${booking.salePrice.toFixed(2)}
                            </DetailItem>
                             <DetailItem icon={DollarSign} label="Cost Price">
                                ${booking.costPrice.toFixed(2)}
                            </DetailItem>
                             <DetailItem icon={Gift} label="Commission">
                                <div>
                                    <span className="font-semibold">${booking.commissionAmount.toFixed(2)}</span>
                                    <Badge variant={commissionStatusVariantMap[booking.commissionStatus]} className="ml-2">{booking.commissionStatus}</Badge>
                                </div>
                            </DetailItem>
                             <DetailItem icon={FileText} label="Client Invoice">
                                 <Badge variant={invoiceStatusVariantMap[booking.clientInvoiceStatus]}>{booking.clientInvoiceStatus}</Badge>
                            </DetailItem>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Metadata</CardTitle>
                        </CardHeader>
                         <CardContent className="space-y-4">
                            <DetailItem icon={User} label="Reserved By">
                                {booking.reservedBy.displayName}
                            </DetailItem>
                             <DetailItem icon={Calendar} label="Request Date">
                                {new Date(booking.requestDate).toLocaleDateString()}
                            </DetailItem>
                         </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );

}
