import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import { Check, FilePlus2, Download, Printer } from "lucide-react";
import { 
  InvoiceInput, 
  useCreateInvoice, 
  useUpdateInvoice,
  getListInvoicesQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

import { blankInvoice, calculateInvoice, money } from "@/lib/utils";
import { Field } from "@/components/Field";
import { InvoicePreview } from "@/components/InvoicePreview";
import { PdfGenerator, PdfGeneratorHandle } from "@/components/PdfGenerator";

// We'll use a global variable or location state to pass "editing" invoices
// For simplicity, we can listen to history state if we were using a router that supports it,
// but wouter doesn't have built-in state. We can use sessionStorage temporarily to pass the bill being edited.
// Or we can just use the query string: ?id=xyz
// But since the assignment says "edit a current invoice", maybe we just keep it in localStorage as a draft,
// or we load it from API if an ID is passed.
// Let's implement local draft state so they don't lose work on refresh.

export default function Home() {
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const createInvoice = useCreateInvoice();
  const updateInvoiceMutation = useUpdateInvoice();
  
  const pdfRef = useRef<PdfGeneratorHandle>(null);

  const [invoice, setInvoice] = useState<Partial<InvoiceInput> & { id?: number }>(() => {
    try {
      const draft = sessionStorage.getItem("current-draft-invoice");
      if (draft) {
        const parsed = JSON.parse(draft);
        if (!parsed.id && parsed.pan === "9593320387") {
          parsed.pan = blankInvoice.pan;
        }
        return parsed;
      }
    } catch {}
    return { ...blankInvoice };
  });

  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    sessionStorage.setItem("current-draft-invoice", JSON.stringify(invoice));
  }, [invoice]);

  // Load from API if there is an id in query params (we can parse location if needed)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("edit");
    if (id) {
      // In a real app we'd fetch it. For now, we assume the user navigated from /saved
      // and we stored the edit target in sessionStorage
      const editing = sessionStorage.getItem("editing-invoice");
      if (editing) {
        setInvoice(JSON.parse(editing));
        sessionStorage.removeItem("editing-invoice");
        // Remove query param to clean up URL
        window.history.replaceState({}, "", "/");
      }
    }
  }, []);

  const updateField = (name: keyof InvoiceInput, value: string) => {
    setInvoice((prev) => {
      if (name === "totalKm") {
        const totalRun = Number(value);
        return {
          ...prev,
          totalKm: value,
          engineOilConsumed:
            value === "" || !Number.isFinite(totalRun)
              ? ""
              : (totalRun / 500).toFixed(2),
        };
      }
      return { ...prev, [name]: value };
    });
    setFeedback("");
  };

  const startNew = () => {
    setInvoice({ ...blankInvoice });
    setFeedback("");
    sessionStorage.removeItem("current-draft-invoice");
    window.history.replaceState({}, "", "/");
  };

  const handleSave = () => {
    if (invoice.id) {
      updateInvoiceMutation.mutate(
        { id: invoice.id, data: invoice as InvoiceInput },
        {
          onSuccess: () => {
            setFeedback("Bill updated successfully");
            queryClient.invalidateQueries({ queryKey: getListInvoicesQueryKey() });
          },
        }
      );
    } else {
      createInvoice.mutate(
        { data: invoice as InvoiceInput },
        {
          onSuccess: (saved) => {
            setInvoice({ ...invoice, id: saved.id });
            setFeedback("Bill saved to cloud");
            queryClient.invalidateQueries({ queryKey: getListInvoicesQueryKey() });
          },
        }
      );
    }
  };

  const handleDownload = () => {
    pdfRef.current?.download(invoice);
  };

  const calculations = calculateInvoice(invoice);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print:p-0 print:max-w-none">
      <PdfGenerator ref={pdfRef} />
      
      <div className="flex items-center justify-between mb-8 print:hidden">
        <div>
          <span className="text-xs font-bold text-slate-600 uppercase tracking-widest bg-slate-200/70 px-2.5 py-1 rounded-sm">
            Independent Owner / 01
          </span>
        </div>
        <div 
          className="flex items-center gap-2 text-sm font-bold text-emerald-700 bg-emerald-100/50 px-3 py-1.5 rounded-full border border-emerald-200 shadow-sm" 
          data-testid="status-indicator"
        >
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_0_2px_rgba(16,185,129,0.2)]" /> 
          {invoice.id ? "Saved in cloud" : "Draft (Unsaved)"}
        </div>
      </div>

      <div className="mb-10 print:hidden">
        <p className="text-sm font-bold text-blue-600 tracking-wider uppercase mb-2">A credible bill, in minutes</p>
        <h1 className="text-4xl sm:text-5xl font-bold font-serif text-slate-900 tracking-tight leading-tight mb-4">
          Make the month <br/> <span className="text-blue-700">official.</span>
        </h1>
        <p className="text-slate-600 text-lg max-w-xl">
          Turn hiring, distance, and fuel figures into a clean, formatted paper bill that is ready to hand over.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Editor Form */}
        <section className="flex-1 w-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden print:hidden" id="bill-form">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div>
              <h2 className="text-xl font-serif font-semibold text-slate-900">Bill details</h2>
              <p className="text-sm text-slate-500 mt-1">Edit the details below. The paper updates instantly.</p>
            </div>
            <button 
              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors border border-slate-200 bg-white shadow-sm" 
              data-testid="button-new-invoice" 
              onClick={startNew} 
              aria-label="Start new invoice"
              title="Start a new blank bill"
            >
              <FilePlus2 size={18} />
            </button>
          </div>

          <div className="p-6 sm:p-8 space-y-10">
            {/* Section 1 */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">1</span>
                <h3 className="text-base font-semibold text-slate-900">Owner header</h3>
                <div className="flex-1 h-px bg-slate-100" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-6">
                <Field label="Owner name" name="ownerName" value={invoice.ownerName || ''} onChange={updateField} />
                <Field label="PAN" name="pan" value={invoice.pan || ''} onChange={updateField} />
                <Field label="Address" name="ownerAddress" value={invoice.ownerAddress || ''} onChange={updateField} full />
                <Field label="Mobile" name="mobile" value={invoice.mobile || ''} onChange={updateField} />
                <Field label="Reference" name="reference" value={invoice.reference || ''} onChange={updateField} placeholder="Optional reference" />
                <Field label="Date" name="date" value={invoice.date || ''} onChange={updateField} type="date" />
              </div>
            </div>

            {/* Section 2 */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">2</span>
                <h3 className="text-base font-semibold text-slate-900">Recipient</h3>
                <div className="flex-1 h-px bg-slate-100" />
              </div>
              <div className="grid grid-cols-1 gap-5">
                <Field label="Bill to" name="recipient" value={invoice.recipient || ''} onChange={updateField} full />
              </div>
            </div>

            {/* Section 3 */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">3</span>
                <h3 className="text-base font-semibold text-slate-900">Vehicle & period</h3>
                <div className="flex-1 h-px bg-slate-100" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-6">
                <Field label="Vehicle no." name="vehicleNo" value={invoice.vehicleNo || ''} onChange={updateField} />
                <Field label="Vehicle owner" name="vehicleOwner" value={invoice.vehicleOwner || ''} onChange={updateField} />
                <Field label="Monthly period" name="month" value={invoice.month || ''} onChange={updateField} full placeholder="For example, JULY 2026" />
              </div>
            </div>

            {/* Section 4 */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">4</span>
                <h3 className="text-base font-semibold text-slate-900">Charges & usage</h3>
                <div className="flex-1 h-px bg-slate-100" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-6">
                <Field label="Hiring charge (Rs)" name="hiringCharge" value={invoice.hiringCharge || ''} onChange={updateField} type="number" placeholder="0.00" />
                <Field label="Days in the month" name="daysInMonth" value={invoice.daysInMonth || ''} onChange={updateField} type="number" placeholder="31" />
                <Field label="Over time hours" name="overTimeHours" value={invoice.overTimeHours || ''} onChange={updateField} type="number" placeholder="0" />
                <Field label="Over time rate (Rs / hr)" name="overTimeRate" value={invoice.overTimeRate || ''} onChange={updateField} type="number" placeholder="20.00" />
                <Field label="Total run (km)" name="totalKm" value={invoice.totalKm || ''} onChange={updateField} type="number" placeholder="0" />
                <Field label="Fuel consumption (km/L)" name="fuelConsumption" value={invoice.fuelConsumption || ''} onChange={updateField} type="number" helper="Kilometers per litre" />
                <Field label="Fuel rate (Rs / L)" name="fuelRate" value={invoice.fuelRate || ''} onChange={updateField} type="number" placeholder="0.00" />
                <Field label="Engine oil (L)" name="engineOilConsumed" value={invoice.engineOilConsumed || ''} onChange={updateField} type="number" placeholder="0.00" helper="Total run ÷ 500" />
                <Field label="Engine oil rate (Rs / L)" name="engineOilRate" value={invoice.engineOilRate || ''} onChange={updateField} type="number" placeholder="0.00" />
              </div>
            </div>

            {/* Calculation Strip */}
            <div className="bg-slate-900 rounded-lg overflow-hidden flex flex-wrap shadow-inner" aria-label="Live calculations">
              <div className="flex-1 min-w-[120px] p-4 sm:p-5 border-r border-slate-800">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Fuel Used</span>
                <span className="block text-lg font-mono text-white" data-testid="value-fuel-consumed">{calculations.fuelConsumed.toFixed(2)} L</span>
              </div>
              <div className="flex-1 min-w-[120px] p-4 sm:p-5 border-r border-slate-800">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Fuel Price</span>
                <span className="block text-lg font-mono text-blue-400" data-testid="value-fuel-price">{money(calculations.fuelPrice)}</span>
              </div>
              <div className="flex-1 min-w-[120px] p-4 sm:p-5 border-r border-slate-800">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Hiring Base</span>
                <span className="block text-lg font-mono text-emerald-400" data-testid="value-hiring-total">{money(calculations.hiringAmount)}</span>
              </div>
              <div className="flex-1 min-w-[120px] p-4 sm:p-5 border-r border-slate-800">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Overtime</span>
                <span className="block text-lg font-mono text-purple-400" data-testid="value-overtime-total">{money(calculations.overTimeAmount)}</span>
              </div>
              <div className="flex-1 min-w-[120px] p-4 sm:p-5 bg-blue-600">
                <span className="block text-[10px] font-bold text-blue-200 uppercase tracking-widest mb-1.5">Net Claimed</span>
                <span className="block text-lg font-mono font-bold text-white shadow-sm" data-testid="value-net-amount">{money(calculations.net)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-8 border-t border-slate-100">
              <button 
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-semibold transition-all shadow-sm hover:shadow active:scale-[0.98] disabled:opacity-70" 
                data-testid="button-save-invoice" 
                onClick={handleSave}
                disabled={createInvoice.isPending || updateInvoiceMutation.isPending}
              >
                <Check size={18} /> {invoice.id ? "Update bill" : "Save this bill"}
              </button>
              <button 
                className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-lg font-semibold transition-all shadow-sm hover:shadow active:scale-[0.98]" 
                data-testid="button-download-pdf" 
                onClick={handleDownload}
              >
                <Download size={18} /> Download PDF
              </button>
              <button 
                className="flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-5 py-3 rounded-lg font-semibold transition-all shadow-sm hover:shadow-sm active:scale-[0.98]" 
                data-testid="button-print-invoice" 
                onClick={() => window.print()}
              >
                <Printer size={18} /> Print
              </button>
            </div>
            
            <div className="h-6 flex items-center" aria-live="polite" data-testid="status-feedback">
              {feedback && (
                <div className="flex items-center gap-2 text-sm text-emerald-600 font-semibold animate-in fade-in slide-in-from-bottom-2">
                  <Check size={16} strokeWidth={3} /> <span>{feedback}</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Paper Preview */}
        <section className="w-full lg:w-[480px] xl:w-[540px] shrink-0 sticky top-24 print:w-full print:static" aria-label="Paper preview">
          <div className="flex justify-between items-center mb-4 print:hidden px-1">
            <h2 className="text-lg font-serif font-semibold text-slate-900">Paper preview</h2>
            <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider bg-slate-200/60 px-2 py-1 rounded">A4 Ready</span>
          </div>
          
          <InvoicePreview invoice={invoice} calculations={calculations} />
        </section>
      </div>
    </div>
  );
}
