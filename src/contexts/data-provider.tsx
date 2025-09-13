'use client';

import * as React from 'react';
import { Client, Supplier, Booking } from '@/lib/types';
import { clients as initialClients, suppliers as initialSuppliers, bookings as initialBookings } from '@/lib/data';

type DataContextType = {
  clients: Client[];
  suppliers: Supplier[];
  bookings: Booking[];
  addClient: (client: Client) => void;
  updateClient: (client: Client) => void;
  addSupplier: (supplier: Supplier) => void;
  updateSupplier: (supplier: Supplier) => void;
  addBooking: (booking: Booking) => void;
  updateBooking: (booking: Booking) => void;
};

const DataContext = React.createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [clients, setClients] = React.useState<Client[]>(initialClients);
  const [suppliers, setSuppliers] = React.useState<Supplier[]>(initialSuppliers);
  const [bookings, setBookings] = React.useState<Booking[]>(initialBookings);

  const addClient = (client: Client) => {
    setClients((prev) => [...prev, client]);
  };

  const updateClient = (updatedClient: Client) => {
    setClients((prev) =>
      prev.map((client) => (client.id === updatedClient.id ? updatedClient : client))
    );
  };

  const addSupplier = (supplier: Supplier) => {
    setSuppliers((prev) => [...prev, supplier]);
  };
  
  const updateSupplier = (updatedSupplier: Supplier) => {
    setSuppliers((prev) =>
      prev.map((supplier) => (supplier.id === updatedSupplier.id ? updatedSupplier : supplier))
    );
  };

  const addBooking = (booking: Booking) => {
    setBookings((prev) => [booking, ...prev]);
  };

  const updateBooking = (updatedBooking: Booking) => {
    setBookings((prev) => 
        prev.map((booking) => (booking.id === updatedBooking.id ? updatedBooking : booking))
    );
  };

  const value = {
    clients,
    suppliers,
    bookings,
    addClient,
    updateClient,
    addSupplier,
    updateSupplier,
    addBooking,
    updateBooking,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = React.useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
