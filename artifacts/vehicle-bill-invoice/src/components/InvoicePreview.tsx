import { InvoiceInput } from '@workspace/api-client-react';
import logoUrl from '@/assets/am-logo.png';
import watermarkUrl from '@/assets/am-watermark.png';
import signatureUrl from '@/assets/am-signature.png';
import { money, numberValue } from '@/lib/utils';

const isArindam = (n?: string) => /^arindam\s+mondal$/i.test(n?.trim() ?? '');

export function InvoicePreview({ 
  invoice, 
  calculations,
  id = "invoice-preview"
}: { 
  invoice: Partial<InvoiceInput>, 
  calculations: any,
  id?: string
}) {
  const branded = isArindam(invoice.ownerName);
  return (
    <article 
      id={id}
      className="bg-white mx-auto relative text-slate-900 invoice-sheet w-full min-w-[540px] max-w-[794px] shadow-xl ring-1 ring-slate-300 print:shadow-none print:m-0 print:p-0 print:border-none print:block font-sans"
      data-testid={id}
    >
      {branded && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img src={watermarkUrl} alt="" className="absolute left-1/2 top-[38%] w-[70%] -translate-x-1/2 select-none opacity-90" />
        </div>
      )}
      
      <div className="relative p-6 sm:p-8 print:p-0 mx-auto box-border flex flex-col">
        
        {/* Header Section */}
        <div className="mb-5 text-center">
          {branded && <img src={logoUrl} alt="AM logo" className="mx-auto h-16 sm:h-20 w-auto mb-1" />}
          <h1 className={`font-serif font-extrabold uppercase text-primary leading-tight break-words ${branded ? 'text-2xl sm:text-3xl tracking-wide' : 'text-2xl sm:text-3xl text-left'}`} data-testid="text-owner-name">
            {invoice.ownerName || 'OWNER NAME'}
          </h1>
          <div className="mt-3 h-[3px] bg-primary" />
          <div className="mt-[2px] h-px" style={{ backgroundColor: '#b08926' }} />
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start mb-5 gap-4">
          <p className="text-xs text-slate-600 whitespace-pre-line break-words leading-relaxed max-w-md text-left flex-1 min-w-0" data-testid="text-owner-address">
            {invoice.ownerAddress || 'Owner Address'}
          </p>
          <div className="flex flex-col gap-1 text-xs w-full sm:w-auto sm:min-w-[175px]">
            <div className="flex justify-between sm:justify-end gap-4">
              <span className="text-slate-400 font-bold tracking-widest text-[10px] uppercase mt-0.5">PAN</span>
              <span className="font-mono font-bold text-slate-900">{invoice.pan || '—'}</span>
            </div>
            <div className="flex justify-between sm:justify-end gap-4">
              <span className="text-slate-400 font-bold tracking-widest text-[10px] uppercase mt-0.5">MOB</span>
              <span className="font-mono font-bold text-slate-900">{invoice.mobile || '—'}</span>
            </div>
            {invoice.reference?.trim() && (
              <div className="flex justify-between sm:justify-end gap-4 mt-1">
                <span className="text-slate-400 font-bold tracking-widest text-[10px] uppercase mt-0.5">REF</span>
                <span className="font-mono font-bold text-slate-900" data-testid="text-reference">{invoice.reference.trim()}</span>
              </div>
            )}
            <div className="flex justify-between sm:justify-end gap-4">
              <span className="text-slate-400 font-bold tracking-widest text-[10px] uppercase mt-0.5">DATE</span>
              <span className="font-mono font-bold text-slate-900" data-testid="text-date">{invoice.date || '—'}</span>
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="flex items-center gap-4 mb-2">
          <div className="flex-1 h-px bg-slate-200 print:bg-slate-300"></div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-primary tracking-widest uppercase px-2 text-center">Vehicle Bill</h2>
          <div className="flex-1 h-px bg-slate-200 print:bg-slate-300"></div>
        </div>
        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a6a17] mb-5">
          Statement for {invoice.month || 'the billing period'}
        </p>

        {/* Bill To & Subject */}
        <div className="bg-slate-50/90 border border-slate-200 border-l-[3px] border-l-[#b08926] rounded-lg p-4 mb-5 flex flex-col sm:flex-row justify-between gap-4 print:bg-slate-50 print:border-slate-200 print:break-inside-avoid">
          <div className="flex-1">
            <h3 className="text-[10px] font-bold text-[#8a6a17] uppercase tracking-widest mb-1.5">Bill To</h3>
            <p className="font-bold text-slate-900 whitespace-pre-line break-words leading-relaxed text-xs" data-testid="text-recipient">
              {invoice.recipient || 'Recipient Details'}
            </p>
          </div>
          <div className="w-px bg-slate-200 hidden sm:block"></div>
          <div className="flex-1">
            <h3 className="text-[10px] font-bold text-[#8a6a17] uppercase tracking-widest mb-1.5">Subject</h3>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              Sir, I am submitting the hiring charges bill of my vehicle for the month of <span className="font-bold text-slate-900 uppercase mx-1">{invoice.month || '________'}</span> which is given below.
            </p>
          </div>
        </div>

        {/* Particulars Table */}
        <div className="mb-6 print:break-inside-avoid">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-primary text-white">
              <tr>
                <th className="py-2 px-2 text-left font-bold tracking-widest text-[10px] uppercase w-10">#</th>
                <th className="py-2 px-2 text-left font-bold tracking-widest text-[10px] uppercase">Particulars</th>
                <th className="py-2 px-2 text-right font-bold tracking-widest text-[10px] uppercase">Details / Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 border-b border-slate-200">
              <TableRow sl="01" part="Vehicle No." val={invoice.vehicleNo} testId="text-vehicle-no" />
              <TableRow sl="02" part="Name of the vehicle owner" val={invoice.vehicleOwner} testId="text-vehicle-owner" />
              <TableRow sl="03" part="Hiring charge (Rs)" val={invoice.hiringCharge ? money(numberValue(invoice.hiringCharge)) : undefined} testId="text-hiring-charge" />
              <TableRow sl="04" part="Days in the month" val={invoice.daysInMonth} testId="text-days-in-month" />
              <TableRow sl="05" part="Monthly hiring amount (charge x days)" val={money(calculations.hiringAmount)} testId="text-hiring-amount" isTotal />
              <TableRow sl="06" part="Over time hours" val={invoice.overTimeHours} testId="text-over-time-hours" />
              <TableRow sl="07" part="Over time rate" val={invoice.overTimeRate ? money(numberValue(invoice.overTimeRate)) : undefined} testId="text-over-time-rate" />
              <TableRow sl="08" part="Total Over Time Amount" val={calculations.overTimeAmount ? money(calculations.overTimeAmount) : undefined} testId="text-over-time-amount" isTotal />
              <TableRow sl="09" part="Total run during the month" val={invoice.totalKm ? `${numberValue(invoice.totalKm).toLocaleString('en-IN')} KM` : undefined} testId="text-total-km" />
              <TableRow sl="10" part={`Total fuel consumed @ ${invoice.fuelConsumption || '10'} KMS/LTR`} val={calculations.fuelConsumed ? `${calculations.fuelConsumed.toFixed(2)} LTR` : undefined} testId="text-fuel-consumed" />
              <TableRow sl="11" part="Fuel consumed" val={calculations.fuelConsumed ? `${calculations.fuelConsumed.toFixed(2)} LTR` : undefined} />
              <TableRow sl="12" part="Rate of fuel (Rs)" val={invoice.fuelRate ? money(numberValue(invoice.fuelRate)) : undefined} testId="text-fuel-rate" />
              <TableRow sl="13" part="Price of consumed fuel" val={calculations.fuelPrice ? money(calculations.fuelPrice) : undefined} testId="text-fuel-price" isTotal />
              <TableRow sl="14" part="Total engine oil consumed" val={invoice.engineOilConsumed ? `${numberValue(invoice.engineOilConsumed).toFixed(2)} LTR` : undefined} testId="text-engine-oil" />
              <TableRow sl="15" part="Total amount of engine oil" val={calculations.oilAmount ? money(calculations.oilAmount) : undefined} testId="text-engine-oil-amount" isTotal />
              <TableRow sl="16" part="BS6 engine oil (DEF) consumed" val={`${calculations.bs6DefConsumed.toFixed(2)} LTR`} testId="text-bs6-def-consumed-invoice" />
              <TableRow sl="17" part="BS6 engine oil (DEF) rate (Rs/LTR)" val={invoice.bs6DefRate ? money(numberValue(invoice.bs6DefRate)) : undefined} testId="text-bs6-def-rate" />
              <TableRow sl="18" part="BS6 engine oil (DEF) amount" val={money(calculations.bs6DefAmount)} testId="text-bs6-def-amount" isTotal />
            </tbody>
          </table>
          
          <div className="bg-primary text-white flex justify-between items-center px-4 py-3 border-t-2 border-[#b08926] print:bg-primary print:text-white print:shadow-none shadow-sm rounded-b-sm mt-1">
            <div className="font-bold tracking-widest text-[10px] sm:text-xs uppercase">Net Amount Claim For The Month</div>
            <div className="font-mono font-bold text-lg sm:text-xl" data-testid="text-net-amount">{money(calculations.net)}</div>
          </div>
        </div>

        <div className="mb-10 print:mb-12">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
            <span className="text-amber-500 text-lg leading-none print:text-slate-500">*</span> 
            You are requested to make payment shortly.
          </p>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row justify-between items-end gap-12 sm:gap-6 mt-auto print:break-inside-avoid">
          
          <div className="w-full sm:w-1/2 p-5 rounded-lg border border-slate-200 bg-slate-50 shadow-sm print:shadow-none print:bg-slate-50 print:border-slate-200">
            <h4 className="text-[10px] font-bold text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-primary print:bg-primary"></div>
              Bank Details for RTGS/NEFT
            </h4>
            <div className="grid grid-cols-[90px_1fr] gap-y-2.5 text-xs sm:text-sm">
              <div className="text-slate-500 font-medium">A/C Name:</div>
              <div className="font-bold text-slate-900">{invoice.accountHolderName || '—'}</div>
              
              <div className="text-slate-500 font-medium">A/C Number:</div>
              <div className="font-mono font-bold text-slate-900">{invoice.accountNumber || '—'}</div>
              
              <div className="text-slate-500 font-medium">IFSC Code:</div>
              <div className="font-mono font-bold text-slate-900">{invoice.ifsc || '—'}</div>
              
              <div className="text-slate-500 font-medium">Bank Name:</div>
              <div className="font-bold text-slate-900">{invoice.bankName || '—'}</div>
            </div>
          </div>

          <div className="w-full sm:w-64 text-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Thanking You</p>
            <div className="h-16 flex items-center justify-center">
              {branded && invoice.includeSignature === true && (
                <img
                  src={signatureUrl}
                  alt="Arindam Mondal's signature"
                  className="h-14 max-w-full object-contain"
                  data-testid="image-owner-signature"
                />
              )}
            </div>
            <div className="border-t border-slate-300 pt-3 px-4 mx-auto w-4/5 sm:w-full">
              <p className="font-serif font-bold text-slate-900 text-base sm:text-lg leading-tight" data-testid="text-signature">
                {invoice.ownerName || 'OWNER NAME'}
              </p>
              <p className="text-[10px] font-bold text-slate-500 mt-1.5 uppercase tracking-widest">Signature of Owner</p>
            </div>
          </div>
          
        </div>

      </div>
    </article>
  );
}

function TableRow({ 
  sl, part, val, testId, isTotal 
}: { 
  sl: string; part: string; val?: string; testId?: string; isTotal?: boolean;
}) {
  return (
    <tr className={`hover:bg-slate-50 transition-colors ${isTotal ? 'bg-[#fcf8eb] print:bg-[#fcf8eb]' : 'even:bg-slate-50/60'}`}>
      <td className="py-1.5 px-2 text-slate-400 font-mono text-[11px] sm:text-xs">{sl}</td>
      <td className={`py-1.5 px-2 text-[11px] sm:text-xs uppercase tracking-wide ${isTotal ? 'font-bold text-primary' : 'font-medium text-slate-700'}`}>
        {part}
      </td>
      <td 
        className={`py-1.5 px-2 text-right font-mono text-[11px] sm:text-xs ${isTotal ? 'font-bold text-primary' : 'font-semibold text-slate-900'}`} 
        data-testid={testId}
      >
        {val || '—'}
      </td>
    </tr>
  );
}
