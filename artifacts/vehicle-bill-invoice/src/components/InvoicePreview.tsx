import { InvoiceInput } from '@workspace/api-client-react';
import { money, numberValue } from '@/lib/utils';

export function InvoicePreview({ 
  invoice, 
  calculations,
  id = "invoice-preview"
}: { 
  invoice: Partial<InvoiceInput>, 
  calculations: any,
  id?: string
}) {
  return (
    <article 
      id={id}
      className="bg-white border-x-4 border-b-4 border-t-8 border-primary shadow-2xl print:shadow-none print:border-none print:m-0 mx-auto overflow-hidden text-slate-900 relative print:p-0 print:max-w-none w-full max-w-[800px]" 
      data-testid={id}
      style={{ minHeight: '297mm' }}
    >
      <div className="p-8 sm:p-12 print:p-0 mx-auto box-border flex flex-col font-serif h-full">
        
        {/* Header */}
        <div className="flex justify-between items-end border-b-2 border-primary pb-5 mb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-primary tracking-tight uppercase" data-testid="text-owner-name">
              {invoice.ownerName || 'OWNER NAME'}
            </h1>
            <p className="text-sm text-slate-700 mt-2 max-w-sm whitespace-pre-line leading-relaxed font-sans font-medium" data-testid="text-owner-address">
              {invoice.ownerAddress || 'Owner Address'}
            </p>
          </div>
          <div className="text-right text-xs sm:text-sm text-slate-700 font-sans font-bold tracking-wide leading-relaxed">
            <p>PAN: {invoice.pan || '—'}</p>
            <p>MOB: {invoice.mobile || '—'}</p>
          </div>
        </div>

        <div className="flex justify-between text-xs sm:text-sm font-bold text-slate-600 mb-8 font-sans uppercase tracking-wider">
          <p>Ref: <span className="text-slate-900 ml-1" data-testid="text-reference">{invoice.reference || '—'}</span></p>
          <p>Date: <span className="text-slate-900 ml-1" data-testid="text-date">{invoice.date || '—'}</span></p>
        </div>

        <div className="text-center mb-8 relative">
          <h2 className="inline-block text-xl sm:text-2xl font-bold text-primary bg-white px-4 relative z-10">
            VEHICLE BILL
          </h2>
          <div className="absolute top-1/2 left-0 w-full h-px bg-primary/20 -z-0"></div>
        </div>

        <div className="mb-6 bg-slate-50/50 p-4 rounded-md border border-slate-200/60 print:bg-transparent print:border-none print:p-0">
          <p className="font-sans font-bold text-slate-500 uppercase tracking-widest text-xs mb-2">Bill To</p>
          <p className="whitespace-pre-line text-slate-900 font-sans font-bold leading-relaxed" data-testid="text-recipient">
            {invoice.recipient || 'Recipient'}
          </p>
        </div>

        <div className="mb-6 font-sans">
          <p className="ml-1 leading-loose text-justify font-medium text-slate-700">
            Sir, I am submitting the hiring charges bill of my vehicle for the month of <strong className="uppercase border-b border-primary px-2 text-primary">{invoice.month || '________'}</strong> which is given below.
          </p>
        </div>

        <table className="w-full text-xs sm:text-sm border-collapse mb-8 font-sans border-2 border-slate-900 print:border-black">
          <thead className="bg-slate-900 text-white print:bg-slate-100 print:text-black">
            <tr>
              <th className="border border-slate-900 print:border-black py-2.5 px-3 text-center w-12 font-bold uppercase tracking-widest text-[10px]">SL</th>
              <th className="border border-slate-900 print:border-black py-2.5 px-3 text-left font-bold uppercase tracking-widest text-[10px]">PARTICULARS</th>
              <th className="border border-slate-900 print:border-black py-2.5 px-3 text-right font-bold uppercase tracking-widest text-[10px]">DETAILS / AMOUNT</th>
            </tr>
          </thead>
          <tbody className="[&>tr>td]:border [&>tr>td]:border-slate-900 [&>tr>td]:print:border-black [&>tr>td]:py-2.5 [&>tr>td]:px-3 [&>tr>td]:text-slate-900">
            <tr>
              <td className="text-center font-medium font-mono text-slate-500">01</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">VEHICLE NO.</td>
              <td className="text-right font-bold" data-testid="text-vehicle-no">{invoice.vehicleNo || '—'}</td>
            </tr>
            <tr className="bg-slate-50/50 print:bg-transparent">
              <td className="text-center font-medium font-mono text-slate-500">02</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">NAME OF THE VEHICLE OWNER</td>
              <td className="text-right font-bold" data-testid="text-vehicle-owner">{invoice.vehicleOwner || '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium font-mono text-slate-500">03</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">HIRING CHARGE (RS)</td>
              <td className="text-right font-medium font-mono" data-testid="text-hiring-charge">{invoice.hiringCharge ? money(numberValue(invoice.hiringCharge)) : '—'}</td>
            </tr>
            <tr className="bg-slate-50/50 print:bg-transparent">
              <td className="text-center font-medium font-mono text-slate-500">04</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">DAYS IN THE MONTH</td>
              <td className="text-right font-medium font-mono" data-testid="text-days-in-month">{invoice.daysInMonth || '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium font-mono text-slate-500">05</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">OVER TIME HOURS</td>
              <td className="text-right font-medium font-mono" data-testid="text-over-time-hours">{invoice.overTimeHours || '—'}</td>
            </tr>
            <tr className="bg-slate-50/50 print:bg-transparent">
              <td className="text-center font-medium font-mono text-slate-500">06</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">OVER TIME RATE</td>
              <td className="text-right font-medium font-mono" data-testid="text-over-time-rate">{invoice.overTimeRate ? money(numberValue(invoice.overTimeRate)) : '—'}</td>
            </tr>
            <tr className="bg-primary/5 print:bg-slate-50/50">
              <td className="text-center font-medium font-mono text-slate-500">07</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs text-primary">TOTAL OVER TIME AMOUNT</td>
              <td className="text-right font-bold font-mono text-primary" data-testid="text-over-time-amount">{calculations.overTimeAmount ? money(calculations.overTimeAmount) : '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium font-mono text-slate-500">08</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">TOTAL RUN DURING THE MONTH</td>
              <td className="text-right font-medium font-mono" data-testid="text-total-km">{invoice.totalKm ? `${numberValue(invoice.totalKm).toLocaleString('en-IN')} KM` : '—'}</td>
            </tr>
            <tr className="bg-slate-50/50 print:bg-transparent">
              <td className="text-center font-medium font-mono text-slate-500">09</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">TOTAL FUEL CONSUMED@{invoice.fuelConsumption || '10'}KMS/LTR</td>
              <td className="text-right font-medium font-mono" data-testid="text-fuel-consumed">{calculations.fuelConsumed ? `${calculations.fuelConsumed.toFixed(2)} LTR` : '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium font-mono text-slate-500">10</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">FUEL CONSUMED</td>
              <td className="text-right font-medium font-mono">{calculations.fuelConsumed ? `${calculations.fuelConsumed.toFixed(2)} LTR` : '—'}</td>
            </tr>
            <tr className="bg-slate-50/50 print:bg-transparent">
              <td className="text-center font-medium font-mono text-slate-500">11</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">RATE OF FUEL (RS)</td>
              <td className="text-right font-medium font-mono" data-testid="text-fuel-rate">{invoice.fuelRate ? money(numberValue(invoice.fuelRate)) : '—'}</td>
            </tr>
            <tr className="bg-primary/5 print:bg-slate-50/50">
              <td className="text-center font-medium font-mono text-slate-500">12</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs text-primary">PRICE OF CONSUMED FUEL</td>
              <td className="text-right font-bold font-mono text-primary" data-testid="text-fuel-price">{calculations.fuelPrice ? money(calculations.fuelPrice) : '—'}</td>
            </tr>
            <tr>
              <td className="text-center font-medium font-mono text-slate-500">13</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs">TOTAL ENGINE OIL CONSUMED</td>
              <td className="text-right font-medium font-mono" data-testid="text-engine-oil">{invoice.engineOilConsumed ? `${numberValue(invoice.engineOilConsumed).toFixed(2)} LTR` : '—'}</td>
            </tr>
            <tr className="bg-primary/5 print:bg-slate-50/50">
              <td className="text-center font-medium font-mono text-slate-500">14</td>
              <td className="font-bold tracking-wide text-[11px] sm:text-xs text-primary">TOTAL AMOUNT OF ENGINE OIL</td>
              <td className="text-right font-bold font-mono text-primary" data-testid="text-engine-oil-amount">{calculations.oilAmount ? money(calculations.oilAmount) : '—'}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr className="bg-primary text-white print:bg-slate-200 print:text-black">
              <td colSpan={2} className="border border-slate-900 print:border-black py-4 px-4 font-bold text-right tracking-widest text-sm">
                NET AMOUNT CLAIM FOR THE MONTH
              </td>
              <td className="border border-slate-900 print:border-black py-4 px-4 font-bold text-right text-[17px] font-mono" data-testid="text-net-amount">
                {money(calculations.net)}
              </td>
            </tr>
          </tfoot>
        </table>

        <div className="mt-2 mb-12">
          <p className="font-bold font-sans text-slate-600 text-[11px] tracking-widest uppercase">* YOU ARE REQUESTED TO MAKE PAYMENT SHORTLY.</p>
        </div>

        <div className="mt-auto flex flex-col sm:flex-row justify-between items-end gap-12 sm:gap-4">
          
          {/* Bank Details */}
          <div className="w-full sm:w-1/2 p-4 border border-slate-300 rounded-md bg-slate-50 print:bg-transparent print:border-black/50 print:rounded-none">
            <h4 className="font-sans font-bold text-[10px] text-slate-500 uppercase tracking-widest mb-3 border-b border-slate-200 pb-2 print:border-black/20">Bank Details for RTGS/NEFT</h4>
            <div className="space-y-2 font-sans text-xs sm:text-sm">
              <div className="flex gap-2">
                <span className="font-medium text-slate-500 w-24">A/C Name:</span>
                <span className="font-bold text-slate-900">{invoice.accountHolderName || '—'}</span>
              </div>
              <div className="flex gap-2">
                <span className="font-medium text-slate-500 w-24">A/C Number:</span>
                <span className="font-bold text-slate-900 font-mono">{invoice.accountNumber || '—'}</span>
              </div>
              <div className="flex gap-2">
                <span className="font-medium text-slate-500 w-24">IFSC Code:</span>
                <span className="font-bold text-slate-900 font-mono">{invoice.ifsc || '—'}</span>
              </div>
              <div className="flex gap-2">
                <span className="font-medium text-slate-500 w-24">Bank Name:</span>
                <span className="font-bold text-slate-900">{invoice.bankName || '—'}</span>
              </div>
            </div>
          </div>

          <div className="text-center w-64 shrink-0">
            <p className="mb-14 font-sans font-bold tracking-widest text-[11px] uppercase text-slate-500">THANKING YOU</p>
            <div className="border-t-2 border-slate-900 pt-2">
              <p className="font-bold text-slate-900 text-base" data-testid="text-signature">
                {invoice.ownerName || 'OWNER NAME'}
              </p>
              <p className="text-[10px] font-sans font-bold text-slate-500 mt-1 uppercase tracking-widest">Signature of Owner</p>
            </div>
          </div>
        </div>

      </div>
    </article>
  );
}
