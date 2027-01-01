import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import { Check, FilePlus2, Download, Printer, Info } from "lucide-react";
import { 
  InvoiceInput, 
  useCreateInvoice, 
  useUpdateInvoice,
  useListInvoices,
  getListInvoicesQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

import { blankInvoice, calculateInvoice, money } from "@/lib/utils";
import { Field } from "@/components/Field";
import { ResponsiveInvoicePreview } from "@/components/ResponsiveInvoicePreview";
import { PdfGenerator, PdfGeneratorHandle } from "@/components/PdfGenerator";

export default function Home() {
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const createInvoice = useCreateInvoice();
  const updateInvoiceMutation = useUpdateInvoice();
  const { data: savedInvoices = [] } = useListInvoices();
  const vehicleNumbers = [...new Set(savedInvoices.map((saved) => saved.vehicleNo.trim()).filter(Boolean))].sort();
  
  const pdfRef = useRef<PdfGeneratorHandle>(null);

  const [invoice, setInvoice] = useState<Partial<InvoiceInput> & { id?: number }>(() => {
    try {
      const draft = sessionStorage.getItem("current-draft-invoice");
      if (draft) {
        const parsed = JSON.parse(draft);
        if (!parsed.id) {
          if (!Object.prototype.hasOwnProperty.call(parsed, "bs6DefRate")) {
            parsed.bs6DefRate = blankInvoice.bs6DefRate;
          }
          // Update only previous template defaults, never saved bills or custom values.
          if (parsed.ownerName?.trim().toUpperCase() === "SURAJIT GUHA") {
            parsed.ownerName = blankInvoice.ownerName;
          }
          if (parsed.vehicleOwner?.trim().toUpperCase() === "SURAJIT GUHA") {
            parsed.vehicleOwner = blankInvoice.vehicleOwner;
          }
          if (["9593320387", "AKLPG8900C"].includes(parsed.pan)) {
            parsed.pan = blankInvoice.pan;
          }
          if (parsed.mobile === "8777784402") {
            parsed.mobile = blankInvoice.mobile;
          }
          if ([
            "C-3 Chhay Navi, Saltlake, sec-iv kol-700105 West Bengal",
            "C-3Chhay Navi, Saltlake, sec-iv kol-700105 West Bengal",
          ].includes(parsed.ownerAddress)) {
            parsed.ownerAddress = blankInvoice.ownerAddress;
          }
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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("edit");
    if (id) {
      const editing = sessionStorage.getItem("editing-invoice");
      if (editing) {
        setInvoice(JSON.parse(editing));
        sessionStorage.removeItem("editing-invoice");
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
            queryClient.invalidateQueries({ queryKey: getListInvoicesQueryKey() });
            sessionStorage.removeItem("current-draft-invoice");
            setLocation("/saved");
          },
        }
      );
    }
  };

  const handleDownload = () => {
    if (!invoice.id) return;
    pdfRef.current?.download(invoice);
  };

  const calculations = calculateInvoice(invoice);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print:p-0 print:max-w-none">
      <PdfGenerator ref={pdfRef} />
      
      <div className="flex flex-wrap gap-3 items-center justify-between mb-5 print:hidden">
        <div>
          <span className="text-xs font-bold text-slate-600 uppercase tracking-widest bg-slate-200/70 px-2.5 py-1 rounded-sm">
            Vehicle billing workspace
          </span>
        </div>
        <div 
          className="flex items-center gap-2 text-sm font-bold text-emerald-700 bg-emerald-100/50 px-3 py-1.5 rounded-full border border-emerald-200 shadow-sm" 
          data-testid="status-indicator"
        >
          <div className={`w-2 h-2 rounded-full shadow-[0_0_0_2px_rgba(16,185,129,0.2)] ${invoice.id ? "bg-emerald-500" : "bg-amber-400"}`} /> 
          {invoice.id ? "Saved in cloud" : "Draft (Unsaved)"}
        </div>
      </div>

      <div className="mb-7 rounded-2xl bg-gradient-to-r from-primary to-[#293966] border-l-4 border-[#b08926] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-lg print:hidden">
        <div>
          <p className="text-[10px] font-bold text-[#ebd598] tracking-[0.2em] uppercase mb-2">Your monthly vehicle statement</p>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white tracking-tight mb-2">
            {invoice.id ? "Refine your bill." : "Create your bill."}
          </h1>
          <p className="text-white/75 text-sm max-w-lg leading-relaxed">Enter your details and charges. Review the finished A4 invoice as you go.</p>
        </div>
        <div className="rounded-xl border border-white/20 bg-white/10 px-5 py-4 sm:text-right shrink-0">
          <p className="text-[10px] text-[#ebd598] uppercase tracking-widest font-bold mb-1">Amount claimed</p>
          <p className="text-2xl font-mono font-semibold text-white">{money(calculations.net)}</p>
          <p className="text-xs text-white/65 mt-1">{invoice.month || 'Billing period not set'}</p>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-8 items-start">
        {/* Editor Form */}
        <section className="flex-1 min-w-0 w-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden print:hidden" id="bill-form">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-wrap gap-4 justify-between items-center bg-[#fcfaf4]">
            <div>
              <h2 className="text-xl font-serif font-semibold text-slate-900">Bill details</h2>
              <p className="text-sm text-slate-500 mt-1">Edit the details below. The paper updates instantly.</p>
            </div>
            <button 
              type="button"
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-primary hover:text-white hover:bg-primary rounded-md transition-colors border border-primary/20 bg-white shadow-sm" 
              data-testid="button-new-invoice" 
              onClick={startNew} 
              aria-label="Create a new fresh bill"
              title="Clear the current form and create a fresh bill"
            >
              <FilePlus2 size={18} />
              <span>Create New Bill</span>
            </button>
          </div>

          <div className="p-6 sm:p-8 space-y-10">
            {/* Section 1 */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">1</span>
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
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">2</span>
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
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">3</span>
                <h3 className="text-base font-semibold text-slate-900">Vehicle & period</h3>
                <div className="flex-1 h-px bg-slate-100" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-6">
                <Field label="Vehicle no." name="vehicleNo" value={invoice.vehicleNo || ''} onChange={updateField} suggestions={vehicleNumbers} />
                <Field label="Vehicle owner" name="vehicleOwner" value={invoice.vehicleOwner || ''} onChange={updateField} />
                <Field label="Monthly period" name="month" value={invoice.month || ''} onChange={updateField} full placeholder="For example, JULY 2026" />
              </div>
            </div>

            {/* Section 4 */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">4</span>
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
                <Field label="BS6 engine oil (DEF) rate (Rs / L)" name="bs6DefRate" value={invoice.bs6DefRate || ''} onChange={updateField} type="number" placeholder="200" helper="Default rate: Rs 200 per litre" />
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">BS6 DEF consumed</span>
                  <div className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-md text-sm font-medium text-slate-700" data-testid="text-bs6-def-consumed">
                    {calculations.bs6DefConsumed.toFixed(2)} L
                  </div>
                  <span className="text-[11px] text-slate-400 mt-0.5">Automatically calculated: total run ÷ 500 km</span>
                </div>
              </div>
            </div>
            
            {/* Section 5: Bank Details */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">5</span>
                <h3 className="text-base font-semibold text-slate-900">Bank A/C Details</h3>
                <div className="flex-1 h-px bg-slate-100" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-6">
                <Field label="A/C Holder Name" name="accountHolderName" value={invoice.accountHolderName || ''} onChange={updateField} />
                <Field label="A/C No." name="accountNumber" value={invoice.accountNumber || ''} onChange={updateField} />
                <Field label="IFSC Code" name="ifsc" value={invoice.ifsc || ''} onChange={updateField} />
                <Field label="Bank Name" name="bankName" value={invoice.bankName || ''} onChange={updateField} />
              </div>
            </div>

            {/^arindam\s+mondal$/i.test(invoice.ownerName?.trim() ?? '') && (
              <div className="rounded-lg border border-[#e6d49b] bg-[#fcfaf4] p-4">
                <label className="flex items-start gap-3 cursor-pointer" htmlFor="include-signature">
                  <input
                    id="include-signature"
                    type="checkbox"
                    checked={invoice.includeSignature === true}
                    onChange={(event) => {
                      setInvoice((prev) => ({ ...prev, includeSignature: event.target.checked }));
                      setFeedback("");
                    }}
                    className="mt-1 h-4 w-4 shrink-0 accent-primary"
                    aria-describedby="signature-option-help"
                    data-testid="checkbox-include-signature"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-primary">Include signature</span>
                    <span id="signature-option-help" className="block text-xs text-slate-600 mt-1 leading-relaxed">
                      Add the supplied signature to this invoice. Leave unchecked for a blank space to sign by hand.
                    </span>
                  </span>
                </label>
              </div>
            )}

            {/* Calculation Strip */}
            <div className="bg-slate-900 rounded-lg overflow-hidden flex flex-wrap shadow-inner" aria-label="Live calculations">
              <div className="flex-1 min-w-[120px] p-4 sm:p-5 border-r border-slate-800">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Fuel Used</span>
                <span className="block text-lg font-mono text-white" data-testid="value-fuel-consumed">{calculations.fuelConsumed.toFixed(2)} L</span>
              </div>
              <div className="flex-1 min-w-[120px] p-4 sm:p-5 border-r border-slate-800">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Fuel Price</span>
                <span className="block text-lg font-mono text-emerald-400" data-testid="value-fuel-price">{money(calculations.fuelPrice)}</span>
              </div>
              <div className="flex-1 min-w-[120px] p-4 sm:p-5 border-r border-slate-800">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Hiring Base</span>
                <span className="block text-lg font-mono text-emerald-400" data-testid="value-hiring-total">{money(calculations.hiringAmount)}</span>
              </div>
              <div className="flex-1 min-w-[120px] p-4 sm:p-5 border-r border-slate-800">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Overtime</span>
                <span className="block text-lg font-mono text-emerald-400" data-testid="value-overtime-total">{money(calculations.overTimeAmount)}</span>
              </div>
              <div className="flex-1 min-w-[120px] p-4 sm:p-5 bg-primary">
                <span className="block text-[10px] font-bold text-primary-foreground/70 uppercase tracking-widest mb-1.5">Net Claimed</span>
                <span className="block text-lg font-mono font-bold text-white shadow-sm" data-testid="value-net-amount">{money(calculations.net)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-8 border-t border-slate-100">
              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  className="flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-3 rounded-lg font-semibold transition-all shadow-sm hover:shadow active:scale-[0.98] disabled:opacity-70" 
                  data-testid="button-save-invoice" 
                  onClick={handleSave}
                  disabled={createInvoice.isPending || updateInvoiceMutation.isPending}
                >
                  <Check size={18} /> {invoice.id ? "Update bill" : "Save this bill"}
                </button>
                <button 
                  className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-lg font-semibold transition-all shadow-sm hover:shadow active:scale-[0.98] disabled:opacity-50 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed" 
                  data-testid="button-download-pdf" 
                  onClick={handleDownload}
                  disabled={!invoice.id}
                  title={!invoice.id ? "Please save this bill first to download" : undefined}
                >
                  <Download size={18} /> Download PDF
                </button>
                <button 
                  className="flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-5 py-3 rounded-lg font-semibold transition-all shadow-sm hover:shadow-sm active:scale-[0.98] disabled:opacity-50 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed" 
                  data-testid="button-print-invoice" 
                  onClick={() => invoice.id && window.print()}
                  disabled={!invoice.id}
                  title={!invoice.id ? "Please save this bill first to print" : undefined}
                >
                  <Printer size={18} /> Print
                </button>
              </div>
              
              {!invoice.id && (
                <div className="mt-4 p-4 bg-amber-50/80 border border-amber-200/60 rounded-lg flex gap-3 items-start animate-in fade-in">
                  <Info size={20} className="mt-0.5 shrink-0 text-amber-600" />
                  <p className="text-sm text-amber-800 leading-relaxed">
                    <strong className="font-semibold">Saving required:</strong> You must save this bill to the cloud before you can download it as a PDF or print it. This ensures all official records are securely backed up.
                  </p>
                </div>
              )}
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
        <section className="w-full min-w-0 xl:w-[600px] shrink-0 xl:sticky xl:top-24 print:w-full print:static" aria-label="Paper preview">
          <div className="flex justify-between items-center mb-3 print:hidden px-1 gap-3">
            <div>
              <h2 className="text-lg font-serif font-semibold text-slate-900">Live preview</h2>
              <p className="text-xs text-slate-500 mt-0.5">Scroll inside to review the full invoice.</p>
            </div>
            <span className="text-xs font-mono font-bold text-[#8a6a17] uppercase tracking-wider bg-[#fcf8eb] border border-[#e6d49b] px-2 py-1 rounded">A4 Ready</span>
          </div>
          
          <div
            className="invoice-preview-region min-w-0 max-h-[75dvh] xl:max-h-[calc(100dvh-11rem)] overflow-auto overscroll-contain rounded-xl border border-slate-300 bg-slate-200/60 p-2 sm:p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            tabIndex={0}
            role="region"
            aria-label="Scrollable A4 invoice preview, includes bank details and signature"
            data-testid="region-invoice-preview-scroll"
          >
            <ResponsiveInvoicePreview invoice={invoice} calculations={calculations} />
          </div>
        </section>
      </div>
    </div>
  );
}
