import { useLocation } from "wouter";
import { FolderOpen, Trash2, Calendar, Truck, Download, Plus } from "lucide-react";
import { 
  useListInvoices, 
  useDeleteInvoice,
  getListInvoicesQueryKey,
  Invoice
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { calculateInvoice, money } from "@/lib/utils";
import { PdfGenerator, PdfGeneratorHandle } from "@/components/PdfGenerator";

export default function Saved() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const { data: savedInvoices, isLoading, isError } = useListInvoices();
  const deleteInvoiceMutation = useDeleteInvoice();
  
  const pdfRef = useRef<PdfGeneratorHandle>(null);
  
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const handleOpen = (invoice: Invoice) => {
    sessionStorage.setItem("editing-invoice", JSON.stringify(invoice));
    setLocation("/?edit=" + invoice.id);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this bill?")) {
      deleteInvoiceMutation.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListInvoicesQueryKey() });
        }
      });
    }
  };

  const handleDownload = async (invoice: Invoice) => {
    setDownloadingId(invoice.id);
    try {
      await pdfRef.current?.download(invoice);
    } finally {
      setDownloadingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-slate-200 rounded w-1/4"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
          <div className="h-64 bg-slate-100 rounded-xl mt-8"></div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-red-600">
        <p>Failed to load saved bills. Please try again later.</p>
      </div>
    );
  }

  const invoices = savedInvoices || [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print:hidden">
      <PdfGenerator ref={pdfRef} />

      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-slate-900 tracking-tight mb-3">
            Saved bills
          </h1>
          <p className="text-slate-600 text-lg">
            Access your previously saved bills below. Data is stored safely in the cloud.
          </p>
        </div>
        <button 
          onClick={() => setLocation("/")}
          className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-2.5 rounded-lg font-semibold transition-all shadow-sm"
          data-testid="button-create-new-saved-page"
        >
          <Plus size={18} /> New Bill
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden" id="saved-bills">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-xl font-serif font-semibold text-slate-900">Archive</h2>
          <span className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider bg-slate-200/50 px-3 py-1.5 rounded-full" data-testid="text-saved-count">
            {invoices.length} {invoices.length === 1 ? 'bill' : 'bills'}
          </span>
        </div>

        <div className="p-6">
          {invoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-slate-50 rounded-lg border-2 border-dashed border-slate-200" data-testid="empty-saved-bills">
              <FolderOpen size={48} className="text-slate-300 mb-4" strokeWidth={1.5} />
              <h3 className="text-lg font-semibold text-slate-700 mb-1">No bills saved yet</h3>
              <p className="text-slate-500 text-sm max-w-sm mb-6">
                Your saved bills will appear here. Save this month's figures from the Current Bill page when they are ready.
              </p>
              <button 
                onClick={() => setLocation("/")}
                className="text-primary font-semibold hover:text-primary/80 hover:underline"
              >
                Go create one
              </button>
            </div>
          ) : (
            <div className="grid gap-4">
              {invoices.map((saved) => (
                <div 
                  key={saved.id} 
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-slate-200 rounded-lg bg-white hover:border-primary/40 hover:shadow-md transition-all group"
                  data-testid={`row-saved-invoice-${saved.id}`}
                >
                  <div className="min-w-0 flex-1 cursor-pointer" onClick={() => handleOpen(saved)}>
                    <h3 className="text-base font-semibold text-slate-900 mb-1 flex items-center gap-2 group-hover:text-primary transition-colors">
                      <Calendar size={16} className="text-primary/70" />
                      {saved.month || 'Untitled month'}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Truck size={14} className="text-slate-400" /> 
                        {saved.vehicleNo || 'No vehicle'}
                      </span>
                      <span className="hidden sm:inline text-slate-300">•</span>
                      <span>
                        Saved {new Date(saved.createdAt).toLocaleDateString('en-IN')}
                      </span>
                      <span className="hidden sm:inline text-slate-300">•</span>
                      <span
                        className="font-mono font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded"
                        title="Final invoice amount"
                        data-testid={`text-final-amount-${saved.id}`}
                      >
                        Final: {money(calculateInvoice(saved).net)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0">
                    <button 
                      className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900 rounded-md text-sm font-semibold transition-colors disabled:opacity-50"
                      data-testid={`button-download-invoice-${saved.id}`} 
                      onClick={() => handleDownload(saved)} 
                      disabled={downloadingId === saved.id}
                      aria-label={`Download PDF for ${saved.month}`}
                      title="Download PDF"
                    >
                      <Download size={16} /> {downloadingId === saved.id ? "..." : "PDF"}
                    </button>
                    <button 
                      className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 bg-primary/5 text-primary hover:bg-primary/10 hover:text-primary/90 rounded-md text-sm font-semibold transition-colors"
                      data-testid={`button-open-invoice-${saved.id}`} 
                      onClick={() => handleOpen(saved)} 
                      aria-label={`Open ${saved.month} bill`}
                    >
                      <FolderOpen size={16} /> Open
                    </button>
                    <button 
                      className="flex-none p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-md transition-colors"
                      data-testid={`button-delete-invoice-${saved.id}`} 
                      onClick={() => handleDelete(saved.id)} 
                      aria-label={`Delete ${saved.month} bill`}
                      title="Delete bill"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
