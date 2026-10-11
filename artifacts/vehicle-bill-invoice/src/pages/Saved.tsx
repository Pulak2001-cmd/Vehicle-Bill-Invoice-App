import { useLocation } from "wouter";
import { 
  FolderOpen, Trash2, Download, Plus, Search, 
  ChevronDown, ChevronUp, ArrowUpDown, FileText, 
  FilterX, Layers, ChevronLeft, ChevronRight, AlertCircle
} from "lucide-react";
import { 
  useListInvoices, 
  useDeleteInvoice,
  getListInvoicesQueryKey,
  Invoice
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState, useMemo, useEffect } from "react";
import { calculateInvoice, money } from "@/lib/utils";
import { PdfGenerator, PdfGeneratorHandle } from "@/components/PdfGenerator";
import { cn } from "@/lib/utils";

const savedDateFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
});
const savedTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

export default function Saved() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const { data: savedInvoices, isLoading, isError } = useListInvoices();
  const deleteInvoiceMutation = useDeleteInvoice();
  
  const pdfRef = useRef<PdfGeneratorHandle>(null);
  
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  // Table state
  const [searchTerm, setSearchTerm] = useState("");
  const [monthFilter, setMonthFilter] = useState<string>("all");
  const [amountFilter, setAmountFilter] = useState<string>("all");
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // Reset page to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, monthFilter, amountFilter]);

  const handleOpen = (invoice: Invoice) => {
    sessionStorage.setItem("editing-invoice", JSON.stringify(invoice));
    setLocation("/?edit=" + invoice.id);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this official record? This action cannot be undone.")) {
      deleteInvoiceMutation.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListInvoicesQueryKey() });
          setSelectedIds(prev => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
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

  const handleSort = (key: string) => {
    setSortConfig(prev => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  // Processing data
  const invoices = savedInvoices || [];

  const processedInvoices = useMemo(() => {
    return invoices.map(inv => ({
      ...inv,
      finalAmount: calculateInvoice(inv).net
    }));
  }, [invoices]);

  const uniqueMonths = useMemo(() => {
    const months = new Set(processedInvoices.map(i => i.month).filter(Boolean));
    return Array.from(months).sort();
  }, [processedInvoices]);

  const filteredInvoices = useMemo(() => {
    return processedInvoices.filter(inv => {
      // search
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        if (!inv.reference?.toLowerCase().includes(term) &&
            !inv.month?.toLowerCase().includes(term) &&
            !inv.vehicleNo?.toLowerCase().includes(term) &&
            !inv.vehicleOwner?.toLowerCase().includes(term)) {
          return false;
        }
      }
      // month filter
      if (monthFilter !== "all" && inv.month !== monthFilter) {
        return false;
      }
      // amount filter
      if (amountFilter !== "all") {
        if (amountFilter === "<10k" && inv.finalAmount >= 10000) return false;
        if (amountFilter === "10k-30k" && (inv.finalAmount < 10000 || inv.finalAmount > 30000)) return false;
        if (amountFilter === "30k-50k" && (inv.finalAmount < 30000 || inv.finalAmount > 50000)) return false;
        if (amountFilter === ">50k" && inv.finalAmount <= 50000) return false;
      }
      return true;
    });
  }, [processedInvoices, searchTerm, monthFilter, amountFilter]);

  const sortedInvoices = useMemo(() => {
    return [...filteredInvoices].sort((a, b) => {
      let valA, valB;
      switch (sortConfig.key) {
        case 'reference':
          valA = a.reference || a.month || '';
          valB = b.reference || b.month || '';
          break;
        case 'vehicle':
          valA = a.vehicleNo || '';
          valB = b.vehicleNo || '';
          break;
        case 'date':
          valA = new Date(a.createdAt).getTime();
          valB = new Date(b.createdAt).getTime();
          break;
        case 'amount':
          valA = a.finalAmount;
          valB = b.finalAmount;
          break;
        default:
          valA = 0; valB = 0;
      }
      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredInvoices, sortConfig]);

  const paginatedInvoices = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedInvoices.slice(start, start + pageSize);
  }, [sortedInvoices, currentPage, pageSize]);

  const totalPages = Math.max(1, Math.ceil(sortedInvoices.length / pageSize));

  // Selection Logic
  const isAllCurrentPageSelected = paginatedInvoices.length > 0 && paginatedInvoices.every(inv => selectedIds.has(inv.id));
  const isSomeCurrentPageSelected = paginatedInvoices.some(inv => selectedIds.has(inv.id)) && !isAllCurrentPageSelected;

  const toggleSelectAll = () => {
    if (isAllCurrentPageSelected) {
      const newSelected = new Set(selectedIds);
      paginatedInvoices.forEach(inv => newSelected.delete(inv.id));
      setSelectedIds(newSelected);
    } else {
      const newSelected = new Set(selectedIds);
      paginatedInvoices.forEach(inv => newSelected.add(inv.id));
      setSelectedIds(newSelected);
    }
  };

  const toggleSelect = (id: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  // Summaries
  const selectedAmountSum = Array.from(selectedIds).reduce((sum, id) => {
    const inv = processedInvoices.find(i => i.id === id);
    return sum + (inv?.finalAmount || 0);
  }, 0);

  const filteredAmountSum = filteredInvoices.reduce((sum, inv) => sum + inv.finalAmount, 0);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-slate-200 rounded w-1/4"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
          <div className="h-12 bg-slate-100 rounded-md mt-8"></div>
          <div className="h-96 bg-slate-100 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-destructive mb-4" />
        <h3 className="text-xl font-bold text-slate-900 mb-2">System Error</h3>
        <p className="text-slate-600 mb-6">Failed to retrieve transport records from the secure vault.</p>
        <button onClick={() => window.location.reload()} className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium hover:bg-primary/90">
          Retry Connection
        </button>
      </div>
    );
  }

  const RenderSortIcon = ({ column }: { column: string }) => {
    if (sortConfig.key !== column) return <ArrowUpDown size={14} className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity ml-1" />;
    return sortConfig.direction === 'asc' ? <ChevronUp size={14} className="text-accent ml-1" /> : <ChevronDown size={14} className="text-accent ml-1" />;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print:hidden">
      <PdfGenerator ref={pdfRef} />

      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-slate-900 tracking-tight mb-2">
            Records Desk
          </h1>
          <p className="text-slate-600">
            Manage official transport billing submissions and archive records.
          </p>
        </div>
        <button 
          onClick={() => setLocation("/")}
          className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-md font-semibold transition-all shadow-sm"
          data-testid="button-create-new-saved-page"
        >
          <Plus size={18} /> New Bill Entry
        </button>
      </div>

      {/* Controls Bar */}
      <div className="bg-white p-4 rounded-t-xl border border-slate-200 border-b-0 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search reference, vehicle, owner..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-slate-400"
            />
          </div>
          
          <select 
            value={monthFilter}
            onChange={e => setMonthFilter(e.target.value)}
            className="w-full sm:w-40 px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-slate-700"
          >
            <option value="all">All Periods</option>
            {uniqueMonths.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>

          <select 
            value={amountFilter}
            onChange={e => setAmountFilter(e.target.value)}
            className="w-full sm:w-40 px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-slate-700"
          >
            <option value="all">All Amounts</option>
            <option value="<10k">Under ₹10,000</option>
            <option value="10k-30k">₹10,000 - ₹30,000</option>
            <option value="30k-50k">₹30,000 - ₹50,000</option>
            <option value=">50k">Over ₹50,000</option>
          </select>
        </div>

        {(searchTerm || monthFilter !== "all" || amountFilter !== "all") && (
          <button 
            onClick={() => { setSearchTerm(""); setMonthFilter("all"); setAmountFilter("all"); }}
            className="text-sm text-slate-500 hover:text-slate-800 flex items-center gap-1.5 px-3 py-2 shrink-0"
          >
            <FilterX size={14} /> Clear Filters
          </button>
        )}
      </div>

      {/* Summary Bar */}
      <div className={cn(
        "px-4 py-3 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors",
        selectedIds.size > 0 ? "bg-blue-50/60 border-blue-200" : "bg-slate-50"
      )}>
        {selectedIds.size > 0 ? (
          <>
            <div className="flex items-center gap-4 text-primary font-medium">
              <span className="bg-primary text-primary-foreground px-2.5 py-1 rounded text-xs font-semibold shadow-sm">
                {selectedIds.size} selected
              </span>
              <span className="text-sm">
                Combined Amount: <span className="font-mono text-base ml-1">{money(selectedAmountSum)}</span>
              </span>
            </div>
            <button 
              onClick={() => setSelectedIds(new Set())}
              className="text-xs text-primary/80 hover:text-primary font-medium underline underline-offset-2"
            >
              Clear Selection
            </button>
          </>
        ) : (
          <div className="flex items-center gap-6 w-full justify-between text-slate-600">
            <span className="text-sm flex items-center gap-2">
              <Layers size={16} className="text-slate-400" />
              Showing <strong>{filteredInvoices.length}</strong> {filteredInvoices.length === 1 ? 'record' : 'records'}
            </span>
            <span className="text-sm font-medium">
              Sum: <span className="font-mono text-slate-800 ml-1">{money(filteredAmountSum)}</span>
            </span>
          </div>
        )}
      </div>

      {/* Table Container */}
      <div className="bg-white border border-t-0 border-slate-200 rounded-b-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-primary text-primary-foreground uppercase font-semibold text-[11px] tracking-wider">
              <tr>
                <th className="px-4 py-3.5 w-12 border-b border-primary/20">
                  <input 
                    type="checkbox" 
                    checked={isAllCurrentPageSelected && paginatedInvoices.length > 0}
                    ref={input => {
                      if (input) input.indeterminate = isSomeCurrentPageSelected;
                    }}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-slate-400 bg-transparent text-accent focus:ring-accent focus:ring-offset-primary"
                    aria-label="Select all on page"
                  />
                </th>
                <th 
                  className="px-4 py-3.5 cursor-pointer select-none group border-b border-primary/20 hover:bg-primary/90 transition-colors"
                  onClick={() => handleSort('reference')}
                >
                  <div className="flex items-center">
                    Period & Reference <RenderSortIcon column="reference" />
                  </div>
                </th>
                <th 
                  className="px-4 py-3.5 cursor-pointer select-none group border-b border-primary/20 hover:bg-primary/90 transition-colors"
                  onClick={() => handleSort('vehicle')}
                >
                  <div className="flex items-center">
                    Vehicle Details <RenderSortIcon column="vehicle" />
                  </div>
                </th>
                <th 
                  className="px-4 py-3.5 cursor-pointer select-none group border-b border-primary/20 hover:bg-primary/90 transition-colors"
                  onClick={() => handleSort('date')}
                >
                  <div className="flex items-center">
                    Saved Date & Time (IST) <RenderSortIcon column="date" />
                  </div>
                </th>
                <th 
                  className="px-4 py-3.5 cursor-pointer select-none group border-b border-primary/20 hover:bg-primary/90 transition-colors text-right"
                  onClick={() => handleSort('amount')}
                >
                  <div className="flex items-center justify-end">
                    Final Amount <RenderSortIcon column="amount" />
                  </div>
                </th>
                <th className="px-4 py-3.5 border-b border-primary/20 text-center">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center text-slate-500 bg-slate-50/50">
                    <FileText className="mx-auto h-10 w-10 text-slate-300 mb-3" />
                    <p className="text-base font-medium text-slate-700">No records found</p>
                    <p className="text-sm mt-1">Adjust your filters or search term to find what you're looking for.</p>
                  </td>
                </tr>
              ) : (
                paginatedInvoices.map((saved) => {
                  const isSelected = selectedIds.has(saved.id);
                  return (
                    <tr 
                      key={saved.id} 
                      className={cn(
                        "group hover:bg-slate-50 transition-colors",
                        isSelected ? "bg-blue-50/40 hover:bg-blue-50/60" : "bg-white"
                      )}
                      data-testid={`row-saved-invoice-${saved.id}`}
                    >
                      <td className="px-4 py-3">
                        <input 
                          type="checkbox" 
                          checked={isSelected}
                          onChange={() => toggleSelect(saved.id)}
                          className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer"
                          aria-label={`Select bill ${saved.reference || saved.month}`}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">{saved.month || 'Untitled Month'}</div>
                        <div className="text-xs text-slate-500 font-mono mt-0.5">{saved.reference || 'No Ref'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono text-slate-800 font-medium">{saved.vehicleNo || 'No Vehicle'}</div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate max-w-[200px]" title={saved.vehicleOwner}>
                          {saved.vehicleOwner || 'Unknown Owner'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-mono text-sm">
                        <time dateTime={saved.createdAt} data-testid={`text-saved-at-${saved.id}`}>
                          <span className="block">{savedDateFormatter.format(new Date(saved.createdAt))}</span>
                          <span className="block text-xs text-slate-500 mt-0.5">
                            {savedTimeFormatter.format(new Date(saved.createdAt))} IST
                          </span>
                        </time>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span 
                          className="font-mono font-semibold text-primary bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200 shadow-sm"
                          data-testid={`text-final-amount-${saved.id}`}
                        >
                          {money(saved.finalAmount)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                          <button 
                            className="p-1.5 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-md transition-colors disabled:opacity-50"
                            data-testid={`button-download-invoice-${saved.id}`} 
                            onClick={() => handleDownload(saved)} 
                            disabled={downloadingId === saved.id}
                            title="Download PDF"
                          >
                            <Download size={16} />
                          </button>
                          <button 
                            className="p-1.5 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-md transition-colors"
                            data-testid={`button-open-invoice-${saved.id}`} 
                            onClick={() => handleOpen(saved)} 
                            title="Open / Edit Bill"
                          >
                            <FolderOpen size={16} />
                          </button>
                          <button 
                            className="p-1.5 text-slate-400 hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                            data-testid={`button-delete-invoice-${saved.id}`} 
                            onClick={() => handleDelete(saved.id)} 
                            title="Delete Record"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredInvoices.length > 0 && (
          <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <span>Rows per page:</span>
              <select 
                value={pageSize}
                onChange={e => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-white border border-slate-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-600">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
