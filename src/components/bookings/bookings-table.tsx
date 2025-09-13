"use client";

import * as React from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  ChevronDown,
  MoreHorizontal,
  PlusCircle,
  File,
  ListFilter,
  CalendarIcon,
  Edit,
  Eye,
} from "lucide-react";
import Link from 'next/link';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Booking } from "@/lib/types";
import { users } from "@/lib/data";
import { checkBlacklist } from "@/ai/flows/blacklist-warning";
import { useToast } from "@/hooks/use-toast";
import { PageHeader } from "../page-header";
import { useData } from "@/contexts/data-provider";
import { cn } from "@/lib/utils";
import { useRouter } from 'next/navigation';

const bookingFormSchema = z.object({
  id: z.string().optional(),
  clientId: z.string().min(1, "Client is required."),
  supplierId: z.string().min(1, "Supplier is required."),
  bookingDate: z.date({
    required_error: "A booking date is required.",
  }),
  bookingTime: z.string().min(1, "Booking time is required."),
  pax: z.coerce.number().min(1, "Number of guests must be at least 1."),
  status: z.enum(["Pending", "Confirmed", "Cancelled"]),
  department: z.enum(["F&B", "Accommodation", "Transport", "Experiences"]),
  salePrice: z.coerce.number().min(0, "Sale price must be a positive number."),
  costPrice: z.coerce.number().min(0, "Cost price must be a positive number."),
  notes: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

const statusVariantMap: {
  [key: string]: "default" | "secondary" | "destructive";
} = {
  Confirmed: "default",
  Pending: "secondary",
  Cancelled: "destructive",
};

export function BookingsTable() {
  const { clients, suppliers, bookings, addBooking, updateBooking } = useData();
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [currentBooking, setCurrentBooking] = React.useState<Booking | null>(null);
  const [blacklistWarning, setBlacklistWarning] = React.useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      bookingTime: "12:00",
      pax: 1,
      status: "Pending",
      department: "F&B",
      salePrice: 0,
      costPrice: 0,
      notes: "",
    }
  });

  const selectedClientId = form.watch('clientId');
  const selectedSupplierId = form.watch('supplierId');
  const salePrice = form.watch('salePrice');
  const costPrice = form.watch('costPrice');

  React.useEffect(() => {
    const check = async () => {
      setBlacklistWarning(null);
      if (selectedClientId && selectedSupplierId) {
        try {
          const result = await checkBlacklist({ clientId: selectedClientId, supplierId: selectedSupplierId });
          if (result.isBlacklisted) {
            setBlacklistWarning(result.reason || "This client is blacklisted at this venue.");
          }
        } catch (error) {
          console.error("Blacklist check failed:", error);
        }
      }
    };
    check();
  }, [selectedClientId, selectedSupplierId]);

  const handleOpenDialog = (booking: Booking | null = null) => {
    setCurrentBooking(booking);
    setBlacklistWarning(null);
    if (booking) {
      form.reset({
        ...booking,
        clientId: booking.client.id,
        supplierId: booking.supplier.id,
      });
    } else {
      form.reset({
        id: undefined,
        clientId: "",
        supplierId: "",
        bookingDate: new Date(),
        bookingTime: "12:00",
        pax: 1,
        status: "Pending",
        department: "F&B",
        salePrice: 0,
        costPrice: 0,
        notes: "",
      });
    }
    setDialogOpen(true);
  };


  function onSubmit(values: BookingFormValues) {
    const client = clients.find(c => c.id === values.clientId);
    const supplier = suppliers.find(s => s.id === values.supplierId);

    if (!client || !supplier) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Invalid client or supplier selected.",
      });
      return;
    }
    
    const commissionAmount = values.salePrice - values.costPrice;

    if (currentBooking) {
      const updatedBooking: Booking = {
        ...currentBooking,
        client,
        supplier,
        bookingDate: values.bookingDate,
        bookingTime: values.bookingTime,
        status: values.status,
        department: values.department,
        salePrice: values.salePrice,
        costPrice: values.costPrice,
        commissionAmount: commissionAmount > 0 ? commissionAmount : 0,
        pax: values.pax,
        notes: values.notes || '',
      };
      updateBooking(updatedBooking);
      toast({
        title: "Booking Updated",
        description: "The booking has been successfully updated.",
      });
    } else {
      const newBooking: Booking = {
        id: `booking-${Date.now()}`,
        client,
        supplier,
        requestDate: new Date(),
        bookingDate: values.bookingDate,
        bookingTime: values.bookingTime,
        status: values.status,
        department: values.department,
        salePrice: values.salePrice,
        costPrice: values.costPrice,
        commissionAmount: commissionAmount > 0 ? commissionAmount : 0,
        commissionStatus: 'Owed',
        clientInvoiceStatus: 'Uninvoiced',
        reservedBy: users[0], // Mock current user
        pax: values.pax,
        notes: values.notes || '',
      };
      addBooking(newBooking);
      toast({
        title: "Booking Created",
        description: "The new booking has been successfully created.",
      });
    }
    
    setDialogOpen(false);
    form.reset();
    setBlacklistWarning(null);
  }

  const columns: ColumnDef<Booking>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "clientName",
      accessorKey: "client.name",
      header: "Client",
      cell: ({ row }) => (
          <Link href={`/clients/${row.original.client.id}`} className="hover:underline">
              {row.original.client.name}
          </Link>
      ),
    },
    {
      id: "supplierName",
      accessorKey: "supplier.name",
      header: "Supplier",
      cell: ({ row }) => (
           <Link href={`/suppliers/${row.original.supplier.id}`} className="hover:underline">
              {row.original.supplier.name}
          </Link>
      ),
    },
    {
      accessorKey: "bookingDate",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Booking Date
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => (
        <div>{new Date(row.original.bookingDate).toLocaleDateString()}</div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={statusVariantMap[row.getValue("status") as string]}>
          {row.getValue("status")}
        </Badge>
      ),
    },
    {
      accessorKey: "salePrice",
      header: () => <div className="text-right">Sale Price</div>,
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("salePrice"));
        const formatted = new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(amount);
        return <div className="text-right font-medium">{formatted}</div>;
      },
    },
    {
      id: 'reservedBy',
      accessorKey: "reservedBy.displayName",
      header: "Reserved By",
      cell: ({ row }) => <div>{row.original.reservedBy.displayName}</div>,
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const booking = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => router.push(`/bookings/${booking.id}`)}>
                 <Eye className="mr-2 h-4 w-4" /> View booking details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleOpenDialog(booking)}>
                <Edit className="mr-2 h-4 w-4" /> Edit booking
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">
                Cancel booking
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data: bookings,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  const handleFilterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      table.setGlobalFilter(value);
  }


  return (
    <>
      <PageHeader
        title="Bookings"
        description="Manage and view all client bookings."
      >
        <div className="flex items-center gap-2">
           <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-1">
                  <ListFilter className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Filter
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filter by</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem checked>
                  Active
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button size="sm" variant="outline" className="gap-1">
              <File className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Export
              </span>
            </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1" onClick={() => handleOpenDialog()}>
                <PlusCircle className="h-3.5 w-3.5" />
                 <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  New Booking
                </span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>{currentBooking ? 'Edit Booking' : 'Create New Booking'}</DialogTitle>
                <DialogDescription>
                  {currentBooking ? 'Update the booking details.' : 'Fill in the details for the new booking.'}
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {blacklistWarning && (
                     <Alert variant="destructive" className="md:col-span-2">
                      <Terminal className="h-4 w-4" />
                      <AlertTitle>Blacklist Warning!</AlertTitle>
                      <AlertDescription>
                        {blacklistWarning}
                      </AlertDescription>
                    </Alert>
                  )}
                  <FormField
                    control={form.control}
                    name="clientId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Client</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a client" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {clients.map(client => (
                              <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="supplierId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Supplier (Venue)</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a supplier" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {suppliers.map(supplier => (
                              <SelectItem key={supplier.id} value={supplier.id}>{supplier.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="bookingDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Booking Date</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) =>
                                date < new Date(new Date().setHours(0,0,0,0))
                              }
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="bookingTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Booking Time</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="pax"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Guests (Pax)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Pending">Pending</SelectItem>
                            <SelectItem value="Confirmed">Confirmed</SelectItem>
                            <SelectItem value="Cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="department"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Department</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a department" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="F&B">F&B</SelectItem>
                            <SelectItem value="Accommodation">Accommodation</SelectItem>
                            <SelectItem value="Transport">Transport</SelectItem>
                            <SelectItem value="Experiences">Experiences</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="salePrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sale Price ($)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="costPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cost Price ($)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                         <FormDescription>
                          Commission: ${(salePrice - costPrice > 0 ? salePrice - costPrice : 0).toFixed(2)}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                       <FormItem className="md:col-span-2">
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Add any relevant notes..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter className="md:col-span-2">
                    <Button type="submit">{currentBooking ? 'Save Changes' : 'Create Booking'}</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </PageHeader>
      <div className="w-full">
        <div className="flex items-center py-4 gap-2">
          <Input
            placeholder="Filter bookings..."
            value={(table.getState().globalFilter as string) ?? ""}
            onChange={handleFilterChange}
            className="max-w-sm"
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="ml-auto">
                Columns <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="rounded-md border bg-card">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-end space-x-2 py-4">
          <div className="flex-1 text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} row(s) selected.
          </div>
          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

    