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
  
  const net = hiringAmount + overTimeAmount + fuelPrice + oilAmount;

  return {
    hiringAmount,
    overTimeAmount,
    fuelConsumed,
    fuelPrice,
    oilAmount,
    net,
  };
}

export const blankInvoice: InvoiceInput = {
  ownerName: 'SURAJIT GUHA',
  ownerAddress: 'C-3 Chhay Navi, Saltlake, sec-iv kol-700105 West Bengal',
  pan: 'AKLPG8900C',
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
  accountHolderName: '',
  accountNumber: '',
  ifsc: '',
  bankName: '',
};
