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
      className="bg-white border border-slate-200 shadow-xl print:shadow-none print:border-none print:m-0 mx-auto overflow-hidden text-slate-900 relative print:p-0 print:max-w-none w-full max-w-[800px]" 
      data-testid={id}
      style={{ minHeight: '297mm' }}
    >
      <div className="p-8 sm:p-12 print:p-0 mx-auto box-border flex flex-col font-serif h-full">
        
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
