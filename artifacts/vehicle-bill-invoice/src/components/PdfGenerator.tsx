import { InvoiceInput } from '@workspace/api-client-react';
import { forwardRef, useImperativeHandle } from 'react';
import { generatePDF } from '@/lib/pdf';

export interface PdfGeneratorHandle {
  download: (invoice: Partial<InvoiceInput>) => Promise<void>;
}

export const PdfGenerator = forwardRef<PdfGeneratorHandle>((_, ref) => {
  useImperativeHandle(ref, () => ({
    download: async (invoice) => {
      const fileName = `${invoice.vehicleNo?.replace(/\s+/g, '-') || 'bill'}-${invoice.month?.replace(/\s+/g, '-') || 'month'}`;
      await generatePDF(invoice, fileName);
    }
  }));

  return null;
});
