import { jsPDF } from "jspdf";
import type { InvoiceInput } from "@workspace/api-client-react";
import logoUrl from "@/assets/am-logo.png";
import watermarkUrl from "@/assets/am-watermark.png";
import signatureUrl from "@/assets/am-signature.png";
import { calculateInvoice, numberValue } from "@/lib/utils";

const formatMoney = (value: number) =>
  `Rs ${value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const isArindam = (name: string | undefined) =>
  /^arindam\s+mondal$/i.test(name?.trim() ?? "");

const toDataUrl = async (url: string) => {
  if (url.startsWith("data:")) return url;
  const response = await fetch(url);
  if (!response.ok)
    throw new Error("Unable to load invoice letterhead artwork.");
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
};

const valueOrDash = (value: string | undefined) => value?.trim() || "—";

export async function generatePDF(
  invoice: Partial<InvoiceInput>,
  filename: string,
) {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const calculations = calculateInvoice(invoice);
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // Transport Indigo visual system colors
  const primary: [number, number, number] = [23, 37, 84];
  const slate900: [number, number, number] = [15, 23, 42];
  const slate700: [number, number, number] = [51, 65, 85];
  const slate500: [number, number, number] = [100, 116, 139];
  const slate400: [number, number, number] = [148, 163, 184];
  const slate300: [number, number, number] = [203, 213, 225];
  const slate200: [number, number, number] = [226, 232, 240];
  const slate50: [number, number, number] = [248, 250, 252];

  pdf.setProperties({
    title: `Vehicle Bill - ${valueOrDash(invoice.month)}`,
    subject: "Official vehicle hiring charges bill",
    author: valueOrDash(invoice.ownerName),
  });

  const gold: [number, number, number] = [176, 137, 38];
  const branded = isArindam(invoice.ownerName);
  const rightX = pageWidth - margin;
  const labelX = rightX - 35;
  let infoTop: number;

  if (branded) {
    const [logo, mark] = await Promise.all([
      toDataUrl(logoUrl),
      toDataUrl(watermarkUrl),
    ]);
    pdf.addImage(
      mark,
      "PNG",
      (pageWidth - 120) / 2,
      105,
      120,
      120 * 0.97,
      undefined,
      "FAST",
    );
    pdf.addImage(
      logo,
      "PNG",
      (pageWidth - 18) / 2,
      4,
      18,
      18 * 0.97,
      undefined,
      "FAST",
    );
    pdf.setTextColor(...primary);
    pdf.setFont("times", "bold");
    pdf.setFontSize(20);
    pdf.text(
      valueOrDash(invoice.ownerName).toUpperCase(),
      pageWidth / 2,
      28.5,
      { align: "center", charSpace: 0.6 },
    );
    pdf.setTextColor(...gold);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7);
    pdf.setDrawColor(...primary);
    pdf.setLineWidth(0.6);
    pdf.line(margin, 36, rightX, 36);
    pdf.setDrawColor(...gold);
    pdf.setLineWidth(0.3);
    pdf.line(margin, 37.2, rightX, 37.2);
    infoTop = 43;
  } else {
    pdf.setFillColor(...primary);
    pdf.rect(0, 0, pageWidth, 3, "F");
    pdf.setTextColor(...slate900);
    pdf.setFont("times", "bold");
    pdf.setFontSize(20);
    pdf.text(valueOrDash(invoice.ownerName).toUpperCase(), margin, 16);
    pdf.setDrawColor(...primary);
    pdf.setLineWidth(0.6);
    pdf.line(margin, 30, rightX, 30);
    pdf.setDrawColor(...gold);
    pdf.setLineWidth(0.3);
    pdf.line(margin, 31.2, rightX, 31.2);
    infoTop = 37;
  }

  pdf.setTextColor(...slate500);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  const ownerAddress = pdf
    .splitTextToSize(valueOrDash(invoice.ownerAddress), 95)
    .slice(0, 3);
  pdf.text(ownerAddress, margin, infoTop);

  const drawMeta = (label: string, value: string, yPos: number) => {
    pdf.setTextColor(...slate400);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);
    pdf.text(label, labelX, yPos);
    pdf.setTextColor(...slate900);
    pdf.text(value, rightX, yPos, { align: "right" });
  };
  drawMeta("PAN", valueOrDash(invoice.pan), infoTop);
  drawMeta("MOB", valueOrDash(invoice.mobile), infoTop + 4.5);
  const reference = invoice.reference?.trim();
  if (reference) drawMeta("REF", reference, infoTop + 9.5);
  const dateY = infoTop + (reference ? 14 : 9.5);
  drawMeta("DATE", valueOrDash(invoice.date), dateY);

  const titleY = Math.max(dateY, infoTop + (ownerAddress.length - 1) * 4) + 10;
  pdf.setDrawColor(...slate200);
  pdf.setLineWidth(0.3);
  pdf.line(margin, titleY - 1.5, pageWidth / 2 - 22, titleY - 1.5);
  pdf.line(pageWidth / 2 + 22, titleY - 1.5, pageWidth - margin, titleY - 1.5);
  pdf.setTextColor(...primary);
  pdf.setFont("times", "bold");
  pdf.setFontSize(15);
  pdf.text("VEHICLE BILL", pageWidth / 2, titleY, { align: "center" });
  pdf.setTextColor(...gold);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7);
  pdf.text(
    `STATEMENT FOR ${valueOrDash(invoice.month).toUpperCase()}`,
    pageWidth / 2,
    titleY + 4,
    { align: "center" },
  );

  const blockY = titleY + 9;
  const halfWidth = (contentWidth - 10) / 2;
  const recipientLines = pdf
    .splitTextToSize(valueOrDash(invoice.recipient), halfWidth - 10)
    .slice(0, 5);
  const subjectText = `Sir, I am submitting the hiring charges bill of my vehicle for the month of ${valueOrDash(invoice.month).toUpperCase()} which is given below.`;
  const subjectLines = pdf
    .splitTextToSize(subjectText, halfWidth - 15)
    .slice(0, 5);
  const leftH = recipientLines.length * 4 + 14;
  const rightH = subjectLines.length * 4 + 14;
  const blockH = Math.max(leftH, rightH, 24);

  pdf.setFillColor(...slate50);
  pdf.setDrawColor(...slate200);
  pdf.roundedRect(margin, blockY, contentWidth, blockH, 2, 2, "FD");
  pdf.setDrawColor(...gold);
  pdf.setLineWidth(0.7);
  pdf.line(margin, blockY + 2, margin, blockY + blockH - 2);
  pdf.setTextColor(...gold);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7);
  pdf.text("BILL TO", margin + 5, blockY + 6);
  pdf.setTextColor(...slate900);
  pdf.setFontSize(8.5);
  pdf.text(recipientLines, margin + 5, blockY + 11);
  pdf.setDrawColor(...slate200);
  pdf.line(
    margin + halfWidth + 5,
    blockY + 4,
    margin + halfWidth + 5,
    blockY + blockH - 4,
  );
  pdf.setTextColor(...gold);
  pdf.setFontSize(7);
  pdf.text("SUBJECT", margin + halfWidth + 10, blockY + 6);
  pdf.setTextColor(...slate700);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8.5);
  pdf.text(subjectLines, margin + halfWidth + 10, blockY + 11);

  // Table
  let y = blockY + blockH + 6;

  pdf.setDrawColor(...primary);
  pdf.setLineWidth(0.5);
  pdf.setFillColor(...primary);
  pdf.rect(margin, y, contentWidth, 8, "F");
  pdf.line(margin, y, pageWidth - margin, y);
  y += 5.5;

  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7);
  const slWidth = 10;

  pdf.text("#", margin + 2, y);
  pdf.text("PARTICULARS", margin + slWidth, y);
  pdf.text("DETAILS / AMOUNT", pageWidth - margin - 2, y, { align: "right" });

  y += 2.5;
  pdf.line(margin, y, pageWidth - margin, y);
  y += 1.5;

  const rows: Array<{
    sl: string;
    part: string;
    val: string;
    bold?: boolean;
    isTotal?: boolean;
  }> = [
    { sl: "01", part: "Vehicle No.", val: valueOrDash(invoice.vehicleNo) },
    {
      sl: "02",
      part: "Name of the vehicle owner",
      val: valueOrDash(invoice.vehicleOwner),
    },
    {
      sl: "03",
      part: "Hiring charge (Rs)",
      val: invoice.hiringCharge
        ? formatMoney(numberValue(invoice.hiringCharge))
        : "—",
    },
    {
      sl: "04",
      part: "Days in the month",
      val: valueOrDash(invoice.daysInMonth),
    },
    {
      sl: "05",
      part: "Monthly hiring amount (charge x days)",
      val: formatMoney(calculations.hiringAmount),
      bold: true,
      isTotal: true,
    },
    {
      sl: "06",
      part: "Over time hours",
      val: valueOrDash(invoice.overTimeHours),
    },
    {
      sl: "07",
      part: "Over time rate",
      val: invoice.overTimeRate
        ? formatMoney(numberValue(invoice.overTimeRate))
        : "—",
    },
    {
      sl: "08",
      part: "Total Over Time Amount",
      val: formatMoney(calculations.overTimeAmount),
      bold: true,
      isTotal: true,
    },
    {
      sl: "09",
      part: "Total run during the month",
      val: invoice.totalKm
        ? `${numberValue(invoice.totalKm).toLocaleString("en-IN")} KM`
        : "—",
    },
    {
      sl: "10",
      part: `Total fuel consumed @ ${invoice.fuelConsumption || "10"} KMS/LTR`,
      val: `${calculations.fuelConsumed.toFixed(2)} LTR`,
    },
    {
      sl: "11",
      part: "Fuel consumed",
      val: `${calculations.fuelConsumed.toFixed(2)} LTR`,
    },
    {
      sl: "12",
      part: "Rate of fuel (Rs)",
      val: invoice.fuelRate ? formatMoney(numberValue(invoice.fuelRate)) : "—",
    },
    {
      sl: "13",
      part: "Price of consumed fuel",
      val: formatMoney(calculations.fuelPrice),
      bold: true,
      isTotal: true,
    },
    {
      sl: "14",
      part: "Total engine oil consumed",
      val: `${numberValue(invoice.engineOilConsumed).toFixed(2)} LTR`,
    },
    {
      sl: "15",
      part: "Total amount of engine oil",
      val: formatMoney(calculations.oilAmount),
      bold: true,
      isTotal: true,
    },
    {
      sl: "16",
      part: "BS6 engine oil (DEF) consumed",
      val: `${calculations.bs6DefConsumed.toFixed(2)} LTR`,
    },
    {
      sl: "17",
      part: "BS6 engine oil (DEF) rate (Rs/LTR)",
      val: invoice.bs6DefRate
        ? formatMoney(numberValue(invoice.bs6DefRate))
        : "—",
    },
    {
      sl: "18",
      part: "BS6 engine oil (DEF) amount",
      val: formatMoney(calculations.bs6DefAmount),
      bold: true,
      isTotal: true,
    },
  ];

  const rowHeight = 6;
  pdf.setLineWidth(0.1);

  rows.forEach((row, i) => {
    if (row.isTotal) {
      pdf.setFillColor(252, 248, 235);
      pdf.rect(margin, y, contentWidth, rowHeight, "F");
    }

    pdf.setTextColor(...slate400);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.text(row.sl, margin + 2, y + 4.5);

    const labelColor = row.isTotal ? primary : slate700;
    pdf.setTextColor(...labelColor);
    pdf.setFont("helvetica", row.isTotal ? "bold" : "normal");
    pdf.setFontSize(8);
    pdf.text(row.part.toUpperCase(), margin + slWidth, y + 4.5);

    const valueColor = row.isTotal ? primary : slate900;
    pdf.setTextColor(...valueColor);
    pdf.setFont("helvetica", row.bold ? "bold" : "normal");
    pdf.text(row.val, pageWidth - margin - 2, y + 4.5, { align: "right" });

    y += rowHeight;

    if (i < rows.length - 1) {
      pdf.setDrawColor(...slate200);
      pdf.line(margin, y, pageWidth - margin, y);
    }
  });

  // Net Amount Block
  y += 1;
  pdf.setFillColor(...primary);
  pdf.rect(margin, y, contentWidth, 10, "F");
  pdf.setDrawColor(...gold);
  pdf.setLineWidth(0.5);
  pdf.line(margin, y, pageWidth - margin, y);
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8.5);
  pdf.text("NET AMOUNT CLAIM FOR THE MONTH", margin + 4, y + 6.5);
  pdf.setFontSize(11);
  pdf.text(formatMoney(calculations.net), pageWidth - margin - 4, y + 7, {
    align: "right",
  });
  y += 16;

  // Payment note
  pdf.setTextColor(245, 158, 11);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.text("*", margin, y);
  pdf.setTextColor(...slate500);
  pdf.setFontSize(7);
  pdf.text("YOU ARE REQUESTED TO MAKE PAYMENT SHORTLY.", margin + 4, y - 0.5);

  // Footer / Bank details
  const footerY = Math.max(y + 6, 252);

  const bankBoxW = 85;
  pdf.setDrawColor(...slate200);
  pdf.setFillColor(...slate50);
  pdf.roundedRect(margin, footerY, bankBoxW, 26, 2, 2, "FD");

  pdf.setFillColor(...primary);
  pdf.circle(margin + 6, footerY + 5, 0.8, "F");

  pdf.setTextColor(...primary);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7);
  pdf.text("BANK DETAILS FOR RTGS/NEFT", margin + 9, footerY + 6);

  const labelXBank = margin + 5;
  const valXBank = margin + 28;
  let by = footerY + 11.5;
  const lh = 4.5;

  const drawBank = (l: string, v: string) => {
    pdf.setTextColor(...slate500);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.text(l, labelXBank, by);
    pdf.setTextColor(...slate900);
    pdf.setFont("helvetica", "bold");
    pdf.text(v, valXBank, by);
    by += lh;
  };

  drawBank("A/C Name:", valueOrDash(invoice.accountHolderName));
  drawBank("A/C Number:", valueOrDash(invoice.accountNumber));
  drawBank("IFSC Code:", valueOrDash(invoice.ifsc));
  drawBank("Bank Name:", valueOrDash(invoice.bankName));

  // Signature
  pdf.setTextColor(...slate400);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7);
  pdf.text("THANKING YOU", pageWidth - margin - 25, footerY + 3, {
    align: "center",
  });

  if (branded && invoice.includeSignature === true) {
    const signature = await toDataUrl(signatureUrl);
    const signatureWidth = 26;
    pdf.addImage(
      signature,
      "PNG",
      pageWidth - margin - 25 - signatureWidth / 2,
      footerY + 4,
      signatureWidth,
      (signatureWidth * 310) / 640,
      undefined,
      "FAST",
    );
  }

  pdf.setDrawColor(...slate300);
  pdf.line(
    pageWidth - margin - 45,
    footerY + 18,
    pageWidth - margin - 5,
    footerY + 18,
  );

  pdf.setTextColor(...slate900);
  pdf.setFont("times", "bold");
  pdf.setFontSize(10);
  pdf.text(
    valueOrDash(invoice.ownerName).toUpperCase(),
    pageWidth - margin - 25,
    footerY + 22,
    { align: "center" },
  );

  pdf.setTextColor(...slate500);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(6.5);
  pdf.text("SIGNATURE OF OWNER", pageWidth - margin - 25, footerY + 25, {
    align: "center",
  });

  pdf.setDrawColor(...primary);
  pdf.setLineWidth(0.6);
  pdf.line(margin, 283, rightX, 283);
  pdf.setDrawColor(...gold);
  pdf.setLineWidth(0.3);
  pdf.line(margin, 284.2, rightX, 284.2);

  pdf.save(`${filename}.pdf`);
}
