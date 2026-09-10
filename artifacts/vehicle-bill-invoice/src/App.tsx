import { useEffect, useRef } from 'react';
import { Route, Switch } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useCreateInvoice, useListInvoices, getListInvoicesQueryKey } from "@workspace/api-client-react";

import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { Navigation } from '@/components/layout/Navigation';

import Home from '@/pages/Home';
import Saved from '@/pages/Saved';
import HowItWorks from '@/pages/HowItWorks';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();

function Migration() {
  const { data: savedInvoices, isSuccess } = useListInvoices();
  const createInvoice = useCreateInvoice();
  const migrated = useRef(false);

  useEffect(() => {
    if (isSuccess && !migrated.current) {
      migrated.current = true;
      const rawLegacy = localStorage.getItem('vehicle-bill-invoices');
      if (rawLegacy) {
        try {
          const legacyInvoices = JSON.parse(rawLegacy);
          if (Array.isArray(legacyInvoices) && legacyInvoices.length > 0) {
            // Sequential migration to preserve order and not overload the API
            const migrateData = async () => {
              for (const inv of legacyInvoices) {
                // remove client-side generated id/savedAt if they conflict
                const { id, savedAt, ...cleanInvoice } = inv;
                await createInvoice.mutateAsync({ data: cleanInvoice });
              }
              localStorage.removeItem('vehicle-bill-invoices');
              queryClient.invalidateQueries({ queryKey: getListInvoicesQueryKey() });
            };
            migrateData().catch(console.error);
          } else {
            localStorage.removeItem('vehicle-bill-invoices');
          }
        } catch (e) {
          localStorage.removeItem('vehicle-bill-invoices');
        }
      }
    }
  }, [isSuccess]);

  return null;
}

function AppContent() {
  return (
    <div className="min-h-[100dvh] flex flex-col font-sans">
      <Navigation />
      <Migration />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/saved" component={Saved} />
          <Route path="/how-it-works" component={HowItWorks} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <AppContent />
        <Toaster />
      </ErrorBoundary>
    </QueryClientProvider>
  );
}
