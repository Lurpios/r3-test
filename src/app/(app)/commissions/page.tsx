import { PageHeader } from "@/components/page-header";

export default function CommissionsPage() {
  return (
    <>
      <PageHeader
        title="Commissions"
        description="Track your commissions."
      />
       <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            You have no commissions yet
          </h3>
          <p className="text-sm text-muted-foreground">
            Commissions from bookings will appear here.
          </p>
        </div>
      </div>
    </>
  );
}
