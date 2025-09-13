import { PageHeader } from "@/components/page-header";

export default function ClientsPage() {
  return (
    <>
      <PageHeader
        title="Clients"
        description="Manage your clients."
      />
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            You have no clients yet
          </h3>
          <p className="text-sm text-muted-foreground">
            You can start by adding a new client.
          </p>
        </div>
      </div>
    </>
  );
}
