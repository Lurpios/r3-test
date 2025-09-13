export type User = {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'manager' | 'team-member';
  avatarUrl: string;
};

export type Client = {
  id: string;
  name: string;
  title: string;
  email: string;
  categories: ('VIP' | 'Regular')[];
  preferencesNotes: string;
  blacklistedVenues: string[]; // Array of supplier IDs
  contactNumbers: { label: string; number: string }[];
  avatarUrl: string;
};

export type Supplier = {
  id: string;
  name: string;
  contactPeople: { label: string; name: string; number: string }[];
  commissionAgreement: string;
};

export type Booking = {
  id: string;
  client: Client;
  supplier: Supplier;
  requestDate: Date;
  bookingDate: Date;
  bookingTime: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
  department: 'F&B' | 'Accommodation' | 'Transport' | 'Experiences';
  salePrice: number;
  costPrice: number;
  commissionAmount: number;
  commissionStatus: 'Owed' | 'Received';
  clientInvoiceStatus: 'Uninvoiced' | 'Invoiced' | 'Paid';
  reservedBy: User;
  pax: number;
  notes: string;
};
