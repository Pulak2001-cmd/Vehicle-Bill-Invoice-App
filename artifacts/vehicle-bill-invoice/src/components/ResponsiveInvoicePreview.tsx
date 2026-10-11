import { useLayoutEffect, useRef, useState } from 'react';
import type { InvoiceInput } from '@workspace/api-client-react';
import { InvoicePreview } from './InvoicePreview';
import { calculateInvoice } from '@/lib/utils';

/** Fit the paper to narrow screens without changing document typography. */
export function ResponsiveInvoicePreview({
  invoice,
  calculations,
}: {
  invoice: Partial<InvoiceInput>;
  calculations: ReturnType<typeof calculateInvoice>;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) {
        setScale(Math.min(1, entry.contentRect.width / 540));
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="w-full min-w-0">
      <div
        className="invoice-preview-fit print:w-full"
        style={scale < 1 ? { width: 540, zoom: scale } : undefined}
      >
        <InvoicePreview invoice={invoice} calculations={calculations} />
      </div>
    </div>
  );
}
