import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { InvoiceInput } from "@workspace/api-client-react";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function numberValue(value: string | undefined | null) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function money(value: number) {
  return `Rs ${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function calculateInvoice(invoice: Partial<InvoiceInput>) {
  const hiringAmount =
    numberValue(invoice.hiringCharge) * numberValue(invoice.daysInMonth);
  const overTimeAmount = numberValue(invoice.overTimeHours) * numberValue(invoice.overTimeRate);
  
  const fuelConsumptionVal = numberValue(invoice.fuelConsumption);
  const fuelConsumed = invoice.totalKm && fuelConsumptionVal > 0
    ? numberValue(invoice.totalKm) / fuelConsumptionVal
    : 0;
    
  const fuelPrice = fuelConsumed * numberValue(invoice.fuelRate);
  const oilAmount = numberValue(invoice.engineOilConsumed) * numberValue(invoice.engineOilRate);
  const bs6DefConsumed = numberValue(invoice.totalKm) / 500;
  const bs6DefAmount = bs6DefConsumed * numberValue(invoice.bs6DefRate);
  
  const net = hiringAmount + overTimeAmount + fuelPrice + oilAmount + bs6DefAmount;

  return {
    hiringAmount,
    overTimeAmount,
    fuelConsumed,
    fuelPrice,
    oilAmount,
    bs6DefConsumed,
    bs6DefAmount,
    net,
  };
}

export const blankInvoice: InvoiceInput = {
  ownerName: 'Arindam Mondal',
  ownerAddress: 'SUJAPUR, BACHRA, SAKTIPUR, MURSHIDABAD, 742163',
  pan: 'BCPPM0790M',
  mobile: '9748408651',
  reference: '',
  date: '',
  recipient: 'THE JOINT SECRETARY\nCHIEF MINISTER’S OFFICE\nESTABLISHMENT CELL,\nSEVA BHAWAN, HOWRAH-711102.',
  vehicleNo: 'WB 39H-8864',
  vehicleOwner: 'Arindam Mondal',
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
  bs6DefRate: '200',
  accountHolderName: '',
  accountNumber: '',
  ifsc: '',
  bankName: '',
  includeSignature: false,
};
