import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Check, FilePlus2, FileText, FolderOpen, NotebookTabs, Printer, Trash2, Truck, Info, Calendar } from 'lucide-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter, Link } from 'wouter';

type Invoice = {
  ownerName: string;
  ownerAddress: string;
  pan: string;
  mobile: string;
  reference: string;
  date: string;
  recipient: string;
  vehicleNo: string;
  vehicleOwner: string;
  month: string;
  hiringCharge: string;
  daysInMonth: string;
  overTimeHours: string;
  overTimeRate: string;
  totalKm: string;
  fuelConsumption: string;
  fuelRate: string;
  engineOilConsumed: string;
  engineOilRate: string;
};

type SavedInvoice = Invoice & { id: string; savedAt: string };

const blankInvoice: Invoice = {
  ownerName: 'SURAJIT GUHA',
  ownerAddress: 'C-3 Chhay Navi, Saltlake, sec-iv kol-700105 West Bengal',
  pan: '9593320387',
  mobile: '8777784402',
  reference: '',
  date: '',
  recipient: 'THE JOINT SECRETARY\nCHIEF MINISTER’S OFFICE\nESTABLISHMENT CELL,\nNABANNA, HOWRAH-711102.',
  vehicleNo: 'WB 39H-8864',
  vehicleOwner: 'SURAJIT GUHA',
  month: 'JULY 2026',
  hiringCharge: '',
  daysInMonth: '31',
  overTimeHours: '',
  overTimeRate: '20',
  totalKm: '',
  fuelConsumption: '10',
  fuelRate: '',
  engineOilConsumed: '',
  engineOilRate: '',
};

const queryClient = new QueryClient();

function numberValue(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function money(value: number) {
  return `Rs ${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function Field({
  label,
  name,
  value,
  onChange,
  type = 'text',
  placeholder,
  full = false,
  helper,
}: {
  label: string;
  name: keyof Invoice;
  value: string;
  onChange: (name: keyof Invoice, value: string) => void;
  type?: string;
  placeholder?: string;
  full?: boolean;
  helper?: string;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${full ? 'col-span-full' : ''}`}>
      <label htmlFor={`field-${name}`} className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
        {label}
      </label>
      {name === 'ownerAddress' || name === 'recipient' ? (
        <textarea
          id={`field-${name}`}
          data-testid={`input-${name}`}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(name, event.target.value)}
          className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm min-h-[80px] resize-y placeholder:text-slate-400 transition-shadow"
        />
      ) : (
        <input
          id={`field-${name}`}
          data-testid={`input-${name}`}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(name, event.target.value)}
          className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm placeholder:text-slate-400 transition-shadow"
        />
      )}
      {helper && <span className="text-[11px] text-slate-400 mt-0.5">{helper}</span>}
    </div>
  );
}

function PaperPreview({ invoice, calculations }: { invoice: Invoice, calculations: any }) {
  return (
    <article 
      className="bg-white border border-slate-200 shadow-xl print:shadow-none print:border-none print:m-0 mx-auto overflow-hidden text-slate-900 relative print:p-0 print:max-w-none w-full max-w-[800px]" 
      data-testid="invoice-preview"
      style={{ minHeight: '297mm' }}
    >
      <div className="p-8 sm:p-12 print:p-0 mx-auto box-border flex flex-col font-serif">
        
        {/* Header */}
        <div className="flex justify-between items-end border-b-[3px] border-slate-900 pb-5 mb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight uppercase" data-testid="text-owner-name">
              {invoice.ownerName || 'OWNER NAME'}
            </h1>
            <p className="text-sm text-slate-800 mt-2 max-w-sm whitespace-pre-line leading-relaxed font-medium" data-testid="text-owner-address">
              {invoice.ownerAddress || 'Owner Address'}
            </p>
          </div>
          <div className="text-right text-xs sm:text-sm text-slate-800 font-bold tracking-wide leading-relaxed">
            <p>PAN: {invoice.pan || '—'}</p>
            <p>MOB: {invoice.mobile || '—'}</p>
          </div>
        </div>

        <div className="flex justify-between text-xs sm:text-sm font-bold text-slate-800 mb-8 font-sans uppercase tracking-wider">
          <p>Ref: <span className="text-slate-900 ml-1" data-testid="text-reference">{invoice.reference || '—'}</span></p>
          <p>Date: <span className="text-slate-900 ml-1" data-testid="text-date">{invoice.date || '—'}</span></p>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-center text-slate-900 mb-8 underline underline-offset-8 decoration-[2px]">
          VEHICLE BILL
        </h2>

        <div className="mb-6">
          <p className="font-bold text-slate-900 uppercase tracking-widest text-sm mb-2">To,</p>
          <p className="whitespace-pre-line text-slate-900 ml-6 font-semibold leading-relaxed" data-testid="text-recipient">
            {invoice.recipient || 'Recipient'}
          </p>
        </div>

        <div className="mb-6">
          <p className="mb-2 font-bold uppercase tracking-widest text-sm">Sir,</p>
          <p className="ml-6 leading-loose text-justify font-medium text-slate-800">
            I am submitting the hiring charges bill of my vehicle for the month of <strong className="uppercase border-b border-slate-900 px-2">{invoice.month || '________'}</strong> which is given below.
          </p>
        </div>

        <table className="w-full text-xs sm:text-sm border-collapse mb-8 font-sans border-2 border-slate-900 print:border-black">
          <thead className="bg-slate-100 print:bg-slate-100">
            <tr>
              <th className="border border-slate-900 print:border-black py-2.5 px-3 text-center w-12 font-bold text-slate-900">SL</th>
              <th className="border border-slate-900 print:border-black py-2.5 px-3 text-left font-bold text-slate-900">PARTICULARS</th>
              <th className="border border-slate-900 print:border-black py-2.5 px-3 text-right font-bold text-slate-900">DETAILS / AMOUNT</th>
            </tr>
          </thead>
          <tbody className="[&>tr>td]:border [&>tr>td]:border-slate-900 [&>tr>td]:print:border-black [&>tr>td]:py-2.5 [&>tr>td]:px-3 [&>tr>td]:text-slate-900">
            <tr>
              <td className="text-center font-medium">1</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">VEHICLE NO.</td>
              <td className="text-right font-bold" data-testid="text-vehicle-no">{invoice.vehicleNo || '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium">2</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">NAME OF THE VEHICLE OWNER</td>
              <td className="text-right font-bold" data-testid="text-vehicle-owner">{invoice.vehicleOwner || '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium">3</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">HIRING CHARGE (RS)</td>
              <td className="text-right font-medium" data-testid="text-hiring-charge">{invoice.hiringCharge ? money(numberValue(invoice.hiringCharge)) : '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium">4</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">DAYS IN THE MONTH</td>
              <td className="text-right font-medium" data-testid="text-days-in-month">{invoice.daysInMonth || '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium">5</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">OVER TIME HOURS</td>
              <td className="text-right font-medium" data-testid="text-over-time-hours">{invoice.overTimeHours || '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium">6</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">OVER TIME RATE</td>
              <td className="text-right font-medium" data-testid="text-over-time-rate">{invoice.overTimeRate ? money(numberValue(invoice.overTimeRate)) : '—'}</td>
            </tr>
            <tr className="bg-slate-50/50 print:bg-slate-50/50">
              <td className="text-center font-medium">7</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">TOTAL OVER TIME AMOUNT</td>
              <td className="text-right font-bold" data-testid="text-over-time-amount">{calculations.overTimeAmount ? money(calculations.overTimeAmount) : '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium">8</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">TOTAL RUN DURING THE MONTH</td>
              <td className="text-right font-medium" data-testid="text-total-km">{invoice.totalKm ? `${numberValue(invoice.totalKm).toLocaleString('en-IN')} KM` : '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium">9</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">TOTAL FUEL CONSUMED@{invoice.fuelConsumption || '10'}KMS/LTR</td>
              <td className="text-right font-medium" data-testid="text-fuel-consumed">{calculations.fuelConsumed ? `${calculations.fuelConsumed.toFixed(2)} LTR` : '—'}</td>
            </tr>
            {/* The old app had a duplicate row for fuel consumed. Adding it back without breaking tests */}
            <tr>
              <td className="text-center font-medium">10</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">FUEL CONSUMED</td>
              <td className="text-right font-medium">{calculations.fuelConsumed ? `${calculations.fuelConsumed.toFixed(2)} LTR` : '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium">11</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">RATE OF FUEL (RS)</td>
              <td className="text-right font-medium" data-testid="text-fuel-rate">{invoice.fuelRate ? money(numberValue(invoice.fuelRate)) : '—'}</td>
            </tr>
            <tr className="bg-slate-50/50 print:bg-slate-50/50">
              <td className="text-center font-medium">12</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">PRICE OF CONSUMED FUEL</td>
              <td className="text-right font-bold" data-testid="text-fuel-price">{calculations.fuelPrice ? money(calculations.fuelPrice) : '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium">13</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">TOTAL ENGINE OIL CONSUMED</td>
              <td className="text-right font-medium" data-testid="text-engine-oil">{invoice.engineOilConsumed ? `${numberValue(invoice.engineOilConsumed).toFixed(2)} LTR` : '—'}</td>
            </tr>
            <tr className="bg-slate-50/50 print:bg-slate-50/50">
              <td className="text-center font-medium">14</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">TOTAL AMOUNT OF ENGINE OIL</td>
              <td className="text-right font-bold" data-testid="text-engine-oil-amount">{calculations.oilAmount ? money(calculations.oilAmount) : '—'}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr className="bg-slate-900 text-white print:bg-slate-200 print:text-black">
              <td colSpan={2} className="border border-slate-900 print:border-black py-4 px-4 font-bold text-right tracking-wider text-sm">
                NET AMOUNT CLAIM FOR THE MONTH:
              </td>
              <td className="border border-slate-900 print:border-black py-4 px-4 font-bold text-right text-[17px]" data-testid="text-net-amount">
                {money(calculations.net)}
              </td>
            </tr>
          </tfoot>
        </table>

        <div className="mt-4 mb-20">
          <p className="font-bold text-slate-900 text-sm tracking-wide">* YOU ARE REQUESTED TO MAKE PAYMENT SHORTLY.</p>
        </div>

        <div className="mt-auto flex justify-end">
          <div className="text-center w-64">
            <p className="mb-14 font-bold tracking-widest text-sm">THANKING YOU</p>
            <div className="border-t-2 border-slate-900 pt-2">
              <p className="font-bold text-slate-900 text-lg" data-testid="text-signature">
                {invoice.ownerName || 'OWNER NAME'}
              </p>
              <p className="text-xs font-bold text-slate-700 mt-1 uppercase tracking-widest">Signature of Owner</p>
            </div>
          </div>
        </div>

      </div>
    </article>
  );
}

function CurrentBill({ invoice, calculations, updateInvoice, startNew, saveInvoice, feedback }: any) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print:p-0 print:max-w-none">
      <div className="flex items-center justify-between mb-8 print:hidden">
        <div>
          <span className="text-xs font-bold text-slate-600 uppercase tracking-widest bg-slate-200/70 px-2.5 py-1 rounded-sm">Independent Owner / 01</span>
        </div>
        <div className="flex items-center gap-2 text-sm font-bold text-emerald-700 bg-emerald-100/50 px-3 py-1.5 rounded-full border border-emerald-200 shadow-sm" data-testid="status-local-storage">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_0_2px_rgba(16,185,129,0.2)]" /> 
          Saved locally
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
                <Field label="Owner name" name="ownerName" value={invoice.ownerName} onChange={updateInvoice} />
                <Field label="PAN" name="pan" value={invoice.pan} onChange={updateInvoice} />
                <Field label="Address" name="ownerAddress" value={invoice.ownerAddress} onChange={updateInvoice} full />
                <Field label="Mobile" name="mobile" value={invoice.mobile} onChange={updateInvoice} />
                <Field label="Reference" name="reference" value={invoice.reference} onChange={updateInvoice} placeholder="Optional reference" />
                <Field label="Date" name="date" value={invoice.date} onChange={updateInvoice} type="date" />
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
                <Field label="Bill to" name="recipient" value={invoice.recipient} onChange={updateInvoice} full />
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
                <Field label="Vehicle no." name="vehicleNo" value={invoice.vehicleNo} onChange={updateInvoice} />
                <Field label="Vehicle owner" name="vehicleOwner" value={invoice.vehicleOwner} onChange={updateInvoice} />
                <Field label="Monthly period" name="month" value={invoice.month} onChange={updateInvoice} full placeholder="For example, JULY 2026" />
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
                <Field label="Hiring charge (Rs)" name="hiringCharge" value={invoice.hiringCharge} onChange={updateInvoice} type="number" placeholder="0.00" />
                <Field label="Days in the month" name="daysInMonth" value={invoice.daysInMonth} onChange={updateInvoice} type="number" placeholder="31" />
                <Field label="Over time hours" name="overTimeHours" value={invoice.overTimeHours} onChange={updateInvoice} type="number" placeholder="0" />
                <Field label="Over time rate (Rs / hr)" name="overTimeRate" value={invoice.overTimeRate} onChange={updateInvoice} type="number" placeholder="20.00" />
                <Field label="Total run (km)" name="totalKm" value={invoice.totalKm} onChange={updateInvoice} type="number" placeholder="0" />
                <Field label="Fuel consumption (km/L)" name="fuelConsumption" value={invoice.fuelConsumption} onChange={updateInvoice} type="number" helper="Kilometers per litre" />
                <Field label="Fuel rate (Rs / L)" name="fuelRate" value={invoice.fuelRate} onChange={updateInvoice} type="number" placeholder="0.00" />
                <Field label="Engine oil (L)" name="engineOilConsumed" value={invoice.engineOilConsumed} onChange={updateInvoice} type="number" placeholder="0.00" helper="Total run ÷ 500" />
                <Field label="Engine oil rate (Rs / L)" name="engineOilRate" value={invoice.engineOilRate} onChange={updateInvoice} type="number" placeholder="0.00" />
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
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-semibold transition-all shadow-sm hover:shadow active:scale-[0.98]" 
                data-testid="button-save-invoice" 
                onClick={saveInvoice}
              >
                <Check size={18} /> Save this bill
              </button>
              <button 
                className="flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-5 py-3 rounded-lg font-semibold transition-all shadow-sm hover:shadow-sm active:scale-[0.98]" 
                data-testid="button-print-invoice" 
                onClick={() => window.print()}
              >
                <Printer size={18} /> Print / PDF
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
        <section className="w-full lg:w-[480px] xl:w-[540px] shrink-0 sticky top-6 print:w-full print:static" aria-label="Paper preview">
          <div className="flex justify-between items-center mb-4 print:hidden px-1">
            <h2 className="text-lg font-serif font-semibold text-slate-900">Paper preview</h2>
            <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider bg-slate-200/60 px-2 py-1 rounded">A4 Ready</span>
          </div>
          
          <PaperPreview invoice={invoice} calculations={calculations} />
        </section>
      </div>
    </div>
  );
}

function SavedBills({ savedInvoices, openInvoice, deleteInvoice }: any) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print:hidden">
      <div className="mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-slate-900 tracking-tight mb-3">
          Saved bills
        </h1>
        <p className="text-slate-600 text-lg">
          Access your previously saved bills below. Data is stored locally in this browser.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden" id="saved-bills">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-xl font-serif font-semibold text-slate-900">Archive</h2>
          <span className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider bg-slate-200/50 px-3 py-1.5 rounded-full" data-testid="text-saved-count">
            {savedInvoices.length} {savedInvoices.length === 1 ? 'bill' : 'bills'} on this device
          </span>
        </div>

        <div className="p-6">
          {savedInvoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-slate-50 rounded-lg border-2 border-dashed border-slate-200" data-testid="empty-saved-bills">
              <FolderOpen size={48} className="text-slate-300 mb-4" strokeWidth={1.5} />
              <h3 className="text-lg font-semibold text-slate-700 mb-1">No bills saved yet</h3>
              <p className="text-slate-500 text-sm max-w-sm">
                Your saved bills will appear here. Save this month's figures from the Current Bill page when they are ready.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {savedInvoices.map((saved: SavedInvoice) => (
                <div 
                  key={saved.id} 
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-slate-200 rounded-lg bg-white hover:border-blue-300 hover:shadow-md transition-all group"
                  data-testid={`row-saved-invoice-${saved.id}`}
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold text-slate-900 mb-1 flex items-center gap-2">
                      <Calendar size={16} className="text-blue-500" />
                      {saved.month || 'Untitled month'}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Truck size={14} className="text-slate-400" /> 
                        {saved.vehicleNo || 'No vehicle'}
                      </span>
                      <span className="hidden sm:inline text-slate-300">•</span>
                      <span>
                        Saved {new Date(saved.savedAt).toLocaleDateString('en-IN')}
                      </span>
                      <span className="hidden sm:inline text-slate-300">•</span>
                      <span className="font-mono font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        {saved.hiringCharge ? money(numberValue(saved.hiringCharge)) : 'No hiring charge'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0">
                    <button 
                      className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800 rounded-md text-sm font-semibold transition-colors"
                      data-testid={`button-open-invoice-${saved.id}`} 
                      onClick={() => openInvoice(saved)} 
                      aria-label={`Open ${saved.month} bill`}
                    >
                      <FolderOpen size={16} /> Open
                    </button>
                    <button 
                      className="flex-none p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-md transition-colors"
                      data-testid={`button-delete-invoice-${saved.id}`} 
                      onClick={() => deleteInvoice(saved.id)} 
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

function AppContent() {
  const [invoice, setInvoice] = useState<Invoice>(blankInvoice);
  const [savedInvoices, setSavedInvoices] = useState<SavedInvoice[]>(() => {
    try {
      const stored = window.localStorage.getItem('vehicle-bill-invoices');
      const parsed = stored ? JSON.parse(stored) as SavedInvoice[] : [];
      return parsed.map((saved) => ({ ...blankInvoice, ...saved }));
    } catch {
      return [];
    }
  });
  const [feedback, setFeedback] = useState('');
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(() => setFeedback(''), 3200);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const updateInvoice = (name: keyof Invoice, value: string) => {
    setInvoice((current) => {
      if (name === 'totalKm') {
        const totalRun = numberValue(value);
        return {
          ...current,
          totalKm: value,
          engineOilConsumed: value === '' ? '' : (totalRun / 500).toFixed(2),
        };
      }
      return { ...current, [name]: value };
    });
  };

  const startNew = () => {
    setInvoice({ ...blankInvoice });
    setFeedback('New bill started');
    setLocation('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveInvoice = () => {
    const saved: SavedInvoice = {
      ...invoice,
      id: `${Date.now()}`,
      savedAt: new Date().toISOString(),
    };
    const next = [saved, ...savedInvoices.filter((item) => item.vehicleNo !== invoice.vehicleNo || item.month !== invoice.month)];
    setSavedInvoices(next);
    window.localStorage.setItem('vehicle-bill-invoices', JSON.stringify(next));
    setFeedback('Bill saved on this device');
  };

  const openInvoice = (saved: SavedInvoice) => {
    const { id: _id, savedAt: _savedAt, ...rest } = saved;
    setInvoice({ ...blankInvoice, ...rest });
    setFeedback(`Opened ${saved.month || 'saved bill'}`);
    setLocation('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteInvoice = (id: string) => {
    const next = savedInvoices.filter((item) => item.id !== id);
    setSavedInvoices(next);
    window.localStorage.setItem('vehicle-bill-invoices', JSON.stringify(next));
    setFeedback('Saved bill removed');
  };

  const calculations = useMemo(() => {
    const kilometers = numberValue(invoice.totalKm);
    const consumption = numberValue(invoice.fuelConsumption);
    const fuelConsumed = consumption > 0 ? kilometers / consumption : 0;
    const fuelPrice = fuelConsumed * numberValue(invoice.fuelRate);
    const oilAmount = numberValue(invoice.engineOilConsumed) * numberValue(invoice.engineOilRate);
    const hiringAmount = numberValue(invoice.hiringCharge) * numberValue(invoice.daysInMonth);
    const overTimeAmount = numberValue(invoice.overTimeHours) * numberValue(invoice.overTimeRate);
    const net = hiringAmount + fuelPrice + oilAmount + overTimeAmount;
    return { fuelConsumed, fuelPrice, oilAmount, hiringAmount, overTimeAmount, net };
  }, [invoice]);

  return (
    <div className="flex min-h-[100dvh] bg-slate-50 text-slate-900 font-sans print:bg-white print:block">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 w-64 bg-slate-900 text-slate-300 flex flex-col z-10 print:hidden border-r border-slate-800">
        <div className="p-6">
          <div className="flex items-center gap-3 text-white mb-10">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-900/50" aria-hidden="true">
              <Truck size={18} strokeWidth={2.5} />
            </div>
            <span className="font-serif text-xl font-bold tracking-tight">RoadLedger</span>
          </div>
          
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Invoice Desk</p>
          <nav className="flex flex-col gap-1.5" aria-label="Invoice navigation">
            <Link 
              href="/" 
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-colors font-medium ${location === '/' ? 'bg-blue-600/10 text-blue-400' : 'hover:bg-slate-800 hover:text-white'}`}
              data-testid="button-current-bill"
            >
              <FileText size={18} /> 
              <span className="text-sm">Current bill</span>
            </Link>
            <Link 
              href="/saved" 
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-colors font-medium ${location === '/saved' ? 'bg-blue-600/10 text-blue-400' : 'hover:bg-slate-800 hover:text-white'}`}
              data-testid="button-saved-bills"
            >
              <FolderOpen size={18} /> 
              <span className="text-sm">Saved bills</span>
            </Link>
            <button 
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-colors font-medium hover:bg-slate-800 hover:text-white text-left" 
              data-testid="button-how-it-works" 
              onClick={() => setFeedback('Fill the fields, check the paper preview, then save or print.')}
            >
              <NotebookTabs size={18} /> 
              <span className="text-sm">How it works</span>
            </button>
          </nav>
        </div>
        
        <div className="mt-auto p-6">
          <div className="bg-slate-800/50 rounded-lg p-5 border border-slate-700/50">
            <span className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">
              <Info size={14} /> Private
            </span>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">Your bills stay in this browser. Nothing is sent to any server.</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-0 md:ml-64 print:ml-0 print:w-full print:m-0">
        <header className="md:hidden flex items-center justify-between p-4 bg-slate-900 text-white print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center">
              <Truck size={14} strokeWidth={2.5} />
            </div>
            <span className="font-serif text-lg font-bold tracking-tight">RoadLedger</span>
          </div>
          <button 
            data-testid="button-mobile-new" 
            onClick={startNew} 
            aria-label="Start a new bill"
            className="p-2 bg-slate-800 rounded hover:bg-slate-700 transition-colors"
          >
            <FilePlus2 size={18} />
          </button>
        </header>

        <Switch>
          <Route path="/">
            <CurrentBill 
              invoice={invoice} 
              calculations={calculations} 
              updateInvoice={updateInvoice} 
              startNew={startNew} 
              saveInvoice={saveInvoice} 
              feedback={feedback} 
            />
          </Route>
          <Route path="/saved">
            <SavedBills 
              savedInvoices={savedInvoices} 
              openInvoice={openInvoice} 
              deleteInvoice={deleteInvoice} 
            />
          </Route>
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <AppContent />
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;