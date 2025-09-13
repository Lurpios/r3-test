import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { MainNav } from '@/components/main-nav';
import { Header } from '@/components/header';
import { DataProvider } from '@/contexts/data-provider';
import { ThemeProvider } from '@/contexts/theme-provider';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <DataProvider>
        <SidebarProvider>
          <Sidebar variant="inset" collapsible="icon">
            <MainNav />
          </Sidebar>
          <SidebarInset>
            <Header />
            <main className="flex-1 flex flex-col p-4 sm:p-6">
              {children}
            </main>
          </SidebarInset>
        </SidebarProvider>
      </DataProvider>
    </ThemeProvider>
  );
}
