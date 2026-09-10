import jsPDF from 'jspdf';
import type { InvoiceInput } from '@workspace/api-client-react';
import { calculateInvoice, numberValue } from '@/lib/utils';

const formatMoney = (value: number) =>
  `Rs ${value.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const valueOrDash = (value: string | undefined) => value?.trim() || '—';

export async function generatePDF(
  invoice: Partial<InvoiceInput>,
  filename: string,
) {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });
  const calculations = calculateInvoice(invoice);
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  const navy: [number, number, number] = [24, 48, 76];
  const blue: [number, number, number] = [36, 99, 160];
  const paleBlue: [number, number, number] = [236, 242, 248];
  const ink: [number, number, number] = [25, 35, 45];

  pdf.setProperties({
    title: `Vehicle Bill - ${valueOrDash(invoice.month)}`,
    subject: 'Official vehicle hiring charges bill',
    author: valueOrDash(invoice.ownerName),
  });

  pdf.setDrawColor(...navy);
  pdf.setFillColor(...navy);
  pdf.rect(0, 0, pageWidth, 6, 'F');

  pdf.setTextColor(...navy);
  pdf.setFont('times', 'bold');
  pdf.setFontSize(17);
  pdf.text(valueOrDash(invoice.ownerName).toUpperCase(), margin, 18);

  pdf.setTextColor(...ink);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  const ownerAddress = pdf.splitTextToSize(valueOrDash(invoice.ownerAddress), 112);
  pdf.text(ownerAddress, margin, 24);

  pdf.setFont('helvetica', 'bold');
  pdf.text(`PAN: ${valueOrDash(invoice.pan)}`, pageWidth - margin, 18, { align: 'right' });
  pdf.text(`MOB: ${valueOrDash(invoice.mobile)}`, pageWidth - margin, 24, { align: 'right' });

  const headerBottom = Math.max(34, 25 + ownerAddress.length * 3.6);
  pdf.setLineWidth(0.7);
  pdf.line(margin, headerBottom, pageWidth - margin, headerBottom);

  pdf.setFontSize(8.5);
  pdf.setFont('helvetica', 'bold');
  pdf.text(`REF: ${valueOrDash(invoice.reference)}`, margin, headerBottom + 7);
  pdf.text(`DATE: ${valueOrDash(invoice.date)}`, pageWidth - margin, headerBottom + 7, { align: 'right' });

  pdf.setFont('times', 'bold');
  pdf.setFontSize(15);
  pdf.text('VEHICLE BILL', pageWidth / 2, headerBottom + 20, { align: 'center' });
  pdf.setLineWidth(0.35);
  pdf.line(pageWidth / 2 - 24, headerBottom + 22, pageWidth / 2 + 24, headerBottom + 22);

  let y = headerBottom + 31;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.text('BILL TO', margin, y);
  y += 5;
  pdf.setFillColor(...paleBlue);
  pdf.setDrawColor(185, 200, 215);
  const recipientLines = pdf.splitTextToSize(valueOrDash(invoice.recipient).toUpperCase(), 105).slice(0, 5);
  const recipientHeight = Math.max(20, recipientLines.length * 4 + 7);
  pdf.roundedRect(margin, y, contentWidth, recipientHeight, 1.5, 1.5, 'FD');
  pdf.setTextColor(...navy);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.text(recipientLines, margin + 4, y + 6);
  y += recipientHeight + 7;

  pdf.setTextColor(...ink);
  pdf.setFont('times', 'normal');
  pdf.setFontSize(9.5);
  const statement = `Sir, I am submitting the hiring charges bill of my vehicle for the month of ${valueOrDash(invoice.month).toUpperCase()}, as detailed below.`;
  pdf.text(pdf.splitTextToSize(statement, contentWidth), margin, y);
  y += 12;

  const rows: Array<[string, string]> = [
    ['Vehicle number', valueOrDash(invoice.vehicleNo)],
    ['Name of the vehicle owner', valueOrDash(invoice.vehicleOwner)],
    ['Hiring charge per day', invoice.hiringCharge ? formatMoney(numberValue(invoice.hiringCharge)) : '—'],
    ['Days in the month', valueOrDash(invoice.daysInMonth)],
    ['Total hiring charge', formatMoney(calculations.hiringAmount)],
    ['Overtime hours', valueOrDash(invoice.overTimeHours)],
    ['Overtime rate per hour', invoice.overTimeRate ? formatMoney(numberValue(invoice.overTimeRate)) : '—'],
    ['Total overtime amount', formatMoney(calculations.overTimeAmount)],
    ['Total run during the month', invoice.totalKm ? `${numberValue(invoice.totalKm).toLocaleString('en-IN')} KM` : '—'],
    [`Fuel consumed @ ${valueOrDash(invoice.fuelConsumption)} KM/L`, `${calculations.fuelConsumed.toFixed(2)} LTR`],
    ['Fuel rate per litre', invoice.fuelRate ? formatMoney(numberValue(invoice.fuelRate)) : '—'],
    ['Price of consumed fuel', formatMoney(calculations.fuelPrice)],
    ['Engine oil consumed', `${numberValue(invoice.engineOilConsumed).toFixed(2)} LTR`],
    ['Total amount of engine oil', formatMoney(calculations.oilAmount)],
  ];

  const slWidth = 12;
  const detailsWidth = 55;
  const particularsWidth = contentWidth - slWidth - detailsWidth;
  const rowHeight = 7.2;

  pdf.setFillColor(...navy);
  pdf.setDrawColor(...navy);
  pdf.rect(margin, y, contentWidth, 9, 'FD');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.text('SL', margin + slWidth / 2, y + 5.8, { align: 'center' });
  pdf.text('PARTICULARS', margin + slWidth + 3, y + 5.8);
  pdf.text('DETAILS / AMOUNT', pageWidth - margin - 3, y + 5.8, { align: 'right' });
  y += 9;

  rows.forEach(([label, value], index) => {
    if (index % 2 === 1) {
      pdf.setFillColor(246, 248, 250);
      pdf.rect(margin, y, contentWidth, rowHeight, 'F');
    }
    pdf.setDrawColor(165, 175, 185);
    pdf.rect(margin, y, contentWidth, rowHeight);
    pdf.line(margin + slWidth, y, margin + slWidth, y + rowHeight);
    pdf.line(pageWidth - margin - detailsWidth, y, pageWidth - margin - detailsWidth, y + rowHeight);
    pdf.setTextColor(...ink);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.6);
    pdf.text(String(index + 1), margin + slWidth / 2, y + 4.8, { align: 'center' });
    pdf.setFont('helvetica', 'bold');
    pdf.text(label.toUpperCase(), margin + slWidth + 3, y + 4.8);
    pdf.text(value, pageWidth - margin - 3, y + 4.8, { align: 'right' });
    y += rowHeight;
  });

  pdf.setFillColor(...blue);
  pdf.setDrawColor(...blue);
  pdf.rect(margin, y + 2, contentWidth, 11, 'FD');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.text('NET AMOUNT CLAIM FOR THE MONTH', margin + 4, y + 9);
  pdf.setFontSize(12);
  pdf.text(formatMoney(calculations.net), pageWidth - margin - 4, y + 9, { align: 'right' });

  const footerY = 267;
  pdf.setTextColor(...ink);
  pdf.setFont('times', 'normal');
  pdf.setFontSize(9);
  pdf.text('You are requested to make payment at the earliest.', margin, footerY - 12);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.text('THANKING YOU', pageWidth - margin - 29, footerY - 12, { align: 'center' });
  pdf.setDrawColor(...navy);
  pdf.line(pageWidth - margin - 58, footerY, pageWidth - margin, footerY);
  pdf.setTextColor(...navy);
  pdf.text(valueOrDash(invoice.ownerName).toUpperCase(), pageWidth - margin - 29, footerY + 5, { align: 'center' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.text('SIGNATURE OF OWNER', pageWidth - margin - 29, footerY + 9, { align: 'center' });

  pdf.save(`${filename}.pdf`);
}