'use client';

import * as React from 'react';
import { Client, Supplier } from '@/lib/types';
import { clients as initialClients, suppliers as initialSuppliers } from '@/lib/data';

type DataContextType = {
  clients: Client[];
  suppliers: Supplier[];
  addClient: (client: Client) => void;
  updateClient: (client: Client) => void;
  addSupplier: (supplier: Supplier) => void;
  updateSupplier: (supplier: Supplier) => void;
};

const DataContext = React.createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [clients, setClients] = React.useState<Client[]>(initialClients);
  const [suppliers, setSuppliers] = React.useState<Supplier[]>(initialSuppliers);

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

  const value = {
    clients,
    suppliers,
    addClient,
    updateClient,
    addSupplier,
    updateSupplier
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
