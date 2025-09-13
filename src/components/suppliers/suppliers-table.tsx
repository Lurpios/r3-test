"use client";

import * as React from "react";
import Link from 'next/link';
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
  Trash2,
  Edit,
  Eye,
} from "lucide-react";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";

import { Supplier } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { PageHeader } from "../page-header";
import { useData } from "@/contexts/data-provider";

const supplierFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  commissionAgreement: z.string().optional(),
  contactPeople: z.array(z.object({
    label: z.string(),
    name: z.string(),
    number: z.string(),
  })).optional(),
});

type SupplierFormValues = z.infer<typeof supplierFormSchema>;


export function SuppliersTable() {
  const { suppliers, addSupplier, updateSupplier } = useData();
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [currentSupplier, setCurrentSupplier] = React.useState<Supplier | null>(null);

  const { toast } = useToast();

  const form = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues: {
      contactPeople: [{ label: 'Primary', name: '', number: '' }]
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "contactPeople",
  });

  const handleOpenDialog = (supplier: Supplier | null = null) => {
    setCurrentSupplier(supplier);
    if (supplier) {
      form.reset(supplier);
    } else {
      form.reset({
        id: undefined,
        name: "",
        commissionAgreement: "",
        contactPeople: [{ label: "Primary", name: "", number: "" }],
      });
    }
    setDialogOpen(true);
  };

  function onSubmit(values: SupplierFormValues) {
    if (currentSupplier) {
      const updatedSupplier: Supplier = {
        ...currentSupplier,
        name: values.name || currentSupplier.name,
        commissionAgreement: values.commissionAgreement || currentSupplier.commissionAgreement,
        contactPeople: values.contactPeople || currentSupplier.contactPeople,
      };
      updateSupplier(updatedSupplier);
      toast({
        title: "Venue Updated",
        description: "The venue has been successfully updated.",
      });
    } else {
      const newSupplier: Supplier = {
          id: `supplier-${Date.now()}`,
          name: values.name || 'Unnamed Venue',
          contactPeople: values.contactPeople || [],
          commissionAgreement: values.commissionAgreement || 'N/A',
      };
      addSupplier(newSupplier);
      toast({
        title: "Venue Created",
        description: "The new venue has been successfully added.",
      });
    }
    setDialogOpen(false);
  }

  const columns: ColumnDef<Supplier>[] = [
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
      accessorKey: "name",
      header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
              Venue Name
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          );
        },
      cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
    },
    {
      accessorKey: "contact",
      header: "Primary Contact",
      cell: ({ row }) => (
        <div>
          <div>{row.original.contactPeople[0]?.name}</div>
          <div className="text-sm text-muted-foreground">{row.original.contactPeople[0]?.number}</div>
        </div>
      ),
    },
    {
      accessorKey: "commissionAgreement",
      header: "Commission",
      cell: ({ row }) => <div>{row.original.commissionAgreement}</div>,
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const supplier = row.original;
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
              <DropdownMenuItem asChild>
                <Link href={`/suppliers/${supplier.id}`}>
                  <Eye className="mr-2 h-4 w-4" />
                  View History
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleOpenDialog(supplier)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit venue
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">
                 <Trash2 className="mr-2 h-4 w-4" />
                Delete venue
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data: suppliers,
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
    table.setGlobalFilter(event.target.value);
  }

  return (
    <>
      <PageHeader
        title="Venues"
        description="Manage your venues and suppliers."
      >
        <Button size="sm" className="gap-1" onClick={() => handleOpenDialog()}>
          <PlusCircle className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
            New Venue
          </span>
        </Button>
      </PageHeader>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{currentSupplier ? "Edit Venue" : "Add New Venue"}</DialogTitle>
            <DialogDescription>
             {currentSupplier ? "Update the venue's details." : "Fill in the details for the new venue/supplier."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Venue Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. The Grand Restaurant" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div>
                <FormLabel>Contact People</FormLabel>
                {fields.map((field, index) => (
                  <div key={field.id} className="flex items-center gap-2 mt-2">
                     <FormField
                      control={form.control}
                      name={`contactPeople.${index}.label`}
                      render={({ field }) => (
                        <FormItem className="w-1/3">
                          <FormControl>
                             <Input placeholder="Label" {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`contactPeople.${index}.name`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input placeholder="Name" {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name={`contactPeople.${index}.number`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input placeholder="Number" {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => append({ label: 'Other', name: '', number: '' })}
                >
                  Add Contact
                </Button>
              </div>

              <FormField
                control={form.control}
                name="commissionAgreement"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Commission Agreement</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g. 10% on F&B" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button type="submit">{currentSupplier ? "Save Changes" : "Add Venue"}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <div className="w-full">
        <div className="flex items-center py-4 gap-2">
          <Input
            placeholder="Filter venues..."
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
                    No venues found.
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

    