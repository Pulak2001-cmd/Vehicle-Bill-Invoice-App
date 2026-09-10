import { useEffect, useMemo, useState } from 'react';
import { Check, FilePlus2, FileText, FolderOpen, NotebookTabs, Printer, Trash2, Truck } from 'lucide-react';
import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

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

function AppIcon({ children }: { children: ReactNode }) {
  return <span className="brand-square" aria-hidden="true">{children}</span>;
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
    <div className={`field${full ? ' full' : ''}`}>
      <label htmlFor={`field-${name}`}>{label}</label>
      {name === 'ownerAddress' || name === 'recipient' ? (
        <textarea
          id={`field-${name}`}
          data-testid={`input-${name}`}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(name, event.target.value)}
        />
      ) : (
        <input
          id={`field-${name}`}
          data-testid={`input-${name}`}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(name, event.target.value)}
        />
      )}
      {helper && <span className="helper">{helper}</span>}
    </div>
  );
}

function Home() {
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteInvoice = (id: string) => {
    const next = savedInvoices.filter((item) => item.id !== id);
    setSavedInvoices(next);
    window.localStorage.setItem('vehicle-bill-invoices', JSON.stringify(next));
    setFeedback('Saved bill removed');
  };

  const scrollToSaved = () => document.getElementById('saved-bills')?.scrollIntoView({ behavior: 'smooth' });
  const scrollToForm = () => document.getElementById('bill-form')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="app-shell">
      <aside className="side-rail" data-testid="navigation-rail">
        <div className="brand-mark">
          <AppIcon><Truck size={18} strokeWidth={2.2} /></AppIcon>
          <span className="brand-name">RoadLedger</span>
        </div>
        <p className="rail-kicker">Invoice desk</p>
        <nav className="rail-nav" aria-label="Invoice navigation">
          <button className="rail-button active" data-testid="button-current-bill" onClick={scrollToForm}>
            <FileText /> <span>Current bill</span>
          </button>
          <button className="rail-button" data-testid="button-saved-bills" onClick={scrollToSaved}>
            <FolderOpen /> <span>Saved bills</span>
          </button>
          <button className="rail-button" data-testid="button-how-it-works" onClick={() => setFeedback('Fill the fields, check the paper preview, then save or print.')}>
            <NotebookTabs /> <span>How it works</span>
          </button>
        </nav>
        <div className="rail-note">
          <span>Private by design</span>
          <p>Your bills stay in this browser. Nothing is sent anywhere.</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="mobile-header">
          <div className="brand-mark"><AppIcon><Truck size={16} /></AppIcon><span className="brand-name">RoadLedger</span></div>
          <button className="icon-button" data-testid="button-mobile-new" onClick={startNew} aria-label="Start a new bill"><FilePlus2 size={16} /></button>
        </header>
        <div className="topbar">
          <span className="topbar-label">Independent vehicle owner / 01</span>
          <span className="status-pill" data-testid="status-local-storage"><span className="status-dot" /> Saved locally</span>
        </div>
        <div className="workspace">
          <section className="intro">
            <div>
              <p className="eyebrow">A credible bill, in a few minutes</p>
              <h1>Make the month<br />official.</h1>
            </div>
            <p className="intro-copy">Turn hiring, distance and fuel figures into a clean paper bill that is ready to hand over.</p>
          </section>

          <div className="workspace-grid">
            <section className="panel form-panel" id="bill-form">
              <div className="panel-heading">
                <div>
                  <h2 className="panel-title">Bill details</h2>
                  <p className="panel-subtitle">Edit the source details on the left. The paper updates as you type.</p>
                </div>
                <button className="icon-button" data-testid="button-new-invoice" onClick={startNew} aria-label="Start new invoice"><FilePlus2 size={16} /></button>
              </div>

              <div className="section-heading"><span className="section-index">01</span><h2>Owner header</h2><span className="section-rule" /></div>
              <div className="field-grid">
                <Field label="Owner name" name="ownerName" value={invoice.ownerName} onChange={updateInvoice} />
                <Field label="PAN" name="pan" value={invoice.pan} onChange={updateInvoice} />
                <Field label="Address" name="ownerAddress" value={invoice.ownerAddress} onChange={updateInvoice} full />
                <Field label="Mobile" name="mobile" value={invoice.mobile} onChange={updateInvoice} />
                <Field label="Reference" name="reference" value={invoice.reference} onChange={updateInvoice} placeholder="Optional reference" />
                <Field label="Date" name="date" value={invoice.date} onChange={updateInvoice} type="date" />
              </div>

              <div className="section-heading"><span className="section-index">02</span><h2>Recipient</h2><span className="section-rule" /></div>
              <div className="field-grid">
                <Field label="Bill to" name="recipient" value={invoice.recipient} onChange={updateInvoice} full />
              </div>

              <div className="section-heading"><span className="section-index">03</span><h2>Vehicle & period</h2><span className="section-rule" /></div>
              <div className="field-grid">
                <Field label="Vehicle no." name="vehicleNo" value={invoice.vehicleNo} onChange={updateInvoice} />
                <Field label="Vehicle owner" name="vehicleOwner" value={invoice.vehicleOwner} onChange={updateInvoice} />
                <Field label="Monthly period" name="month" value={invoice.month} onChange={updateInvoice} full placeholder="For example, JULY 2026" />
              </div>

              <div className="section-heading"><span className="section-index">04</span><h2>Charges & usage</h2><span className="section-rule" /></div>
              <div className="field-grid">
                <Field label="Hiring charge (Rs)" name="hiringCharge" value={invoice.hiringCharge} onChange={updateInvoice} type="number" placeholder="0.00" />
                <Field label="Days in the month" name="daysInMonth" value={invoice.daysInMonth} onChange={updateInvoice} type="number" placeholder="31" />
                <Field label="Over time hours" name="overTimeHours" value={invoice.overTimeHours} onChange={updateInvoice} type="number" placeholder="0" />
                <Field label="Over time rate (Rs / hour)" name="overTimeRate" value={invoice.overTimeRate} onChange={updateInvoice} type="number" placeholder="20.00" />
                <Field label="Total run (km)" name="totalKm" value={invoice.totalKm} onChange={updateInvoice} type="number" placeholder="0" />
                <Field label="Fuel consumption" name="fuelConsumption" value={invoice.fuelConsumption} onChange={updateInvoice} type="number" helper="Kilometers per litre" />
                <Field label="Fuel rate (Rs / litre)" name="fuelRate" value={invoice.fuelRate} onChange={updateInvoice} type="number" placeholder="0.00" />
                <Field label="Engine oil consumed (litres)" name="engineOilConsumed" value={invoice.engineOilConsumed} onChange={updateInvoice} type="number" placeholder="0.00" helper="Auto-calculated as total run ÷ 500; you can modify it" />
                <Field label="Engine oil rate (Rs / litre)" name="engineOilRate" value={invoice.engineOilRate} onChange={updateInvoice} type="number" placeholder="0.00" />
              </div>
              <div className="calculation-strip" aria-label="Live calculations">
                <div className="calc-cell"><span className="calc-label">Fuel consumed</span><span className="calc-value" data-testid="value-fuel-consumed">{calculations.fuelConsumed.toFixed(2)} L</span></div>
                <div className="calc-cell"><span className="calc-label">Fuel price</span><span className="calc-value" data-testid="value-fuel-price">{money(calculations.fuelPrice)}</span></div>
                <div className="calc-cell"><span className="calc-label">Hiring total</span><span className="calc-value" data-testid="value-hiring-total">{money(calculations.hiringAmount)}</span></div>
                <div className="calc-cell"><span className="calc-label">Overtime total</span><span className="calc-value" data-testid="value-overtime-total">{money(calculations.overTimeAmount)}</span></div>
                <div className="calc-cell"><span className="calc-label">Net claimed</span><span className="calc-value" data-testid="value-net-amount">{money(calculations.net)}</span></div>
              </div>
              <div className="form-actions">
                <button className="primary-button" data-testid="button-save-invoice" onClick={saveInvoice}><Check size={16} /> Save this bill</button>
                <button className="secondary-button" data-testid="button-print-invoice" onClick={() => window.print()}><Printer size={16} /> Print / PDF</button>
              </div>
              <div className="saved-feedback" aria-live="polite" data-testid="status-feedback">
                {feedback && <><Check size={15} /><span>{feedback}</span></>}
              </div>
            </section>

            <section className="preview-wrap" aria-label="Paper preview">
              <div className="preview-head"><h2>Paper preview</h2><span className="preview-meta">A4 / ready to print</span></div>
              <article className="paper" data-testid="invoice-preview">
                <div className="paper-top">
                  <div className="paper-owner"><h3 data-testid="text-owner-name">{invoice.ownerName || 'OWNER NAME'}</h3><p data-testid="text-owner-address">{invoice.ownerAddress || 'Owner address'}</p></div>
                  <div className="paper-contact">Pan: {invoice.pan || '—'}{'\n'}Mob: {invoice.mobile || '—'}</div>
                </div>
                <div className="paper-ref"><span>Ref: <strong data-testid="text-reference">{invoice.reference || '—'}</strong></span><span>Date: <strong data-testid="text-date">{invoice.date || '—'}</strong></span></div>
                <h2 className="document-title">VEHICLE BILL</h2>
                <div className="bill-to"><span className="bill-to-label">To</span><p data-testid="text-recipient">{invoice.recipient || 'Recipient'}</p></div>
                <p className="paper-copy">SIR,<br />&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;I AM SUBMITTING THE HIRING CHARGES BILL OF MY VEHICLE FOR THE MONTH OF {invoice.month || '________'} WHICH IS GIVEN BELOW.</p>
                <div className="paper-lines">
                  <div className="paper-line"><span>*VEHICLE NO:</span><span data-testid="text-vehicle-no">{invoice.vehicleNo || '—'}</span></div>
                  <div className="paper-line"><span>*NAME OF THE VEHICLE OWNER:</span><span data-testid="text-vehicle-owner">{invoice.vehicleOwner || '—'}</span></div>
                  <div className="paper-line"><span>*HIRING CHARGE RS:</span><span data-testid="text-hiring-charge">{invoice.hiringCharge ? money(numberValue(invoice.hiringCharge)) : '—'}</span></div>
                  <div className="paper-line"><span>*DAYS IN THE MONTH:</span><span data-testid="text-days-in-month">{invoice.daysInMonth || '—'}</span></div>
                  <div className="paper-line"><span>*OVER TIME HOURS:</span><span data-testid="text-over-time-hours">{invoice.overTimeHours || '—'}</span></div>
                  <div className="paper-line"><span>*OVER TIME RATE:</span><span data-testid="text-over-time-rate">{invoice.overTimeRate ? money(numberValue(invoice.overTimeRate)) : '—'}</span></div>
                  <div className="paper-line"><span>*TOTAL OVER TIME AMOUNT:</span><span data-testid="text-over-time-amount">{calculations.overTimeAmount ? money(calculations.overTimeAmount) : '—'}</span></div>
                  <div className="paper-line"><span>*TOTAL RUN DURING THE MONTH:</span><span data-testid="text-total-km">{invoice.totalKm ? `${numberValue(invoice.totalKm).toLocaleString('en-IN')} KM` : '—'}</span></div>
                  <div className="paper-line"><span>*TOTAL FUEL CONSUMED@{invoice.fuelConsumption || '10'}KMS/LTR:</span><span data-testid="text-fuel-consumed">{calculations.fuelConsumed ? `${calculations.fuelConsumed.toFixed(2)} LTR` : '—'}</span></div>
                  <div className="paper-line"><span>*FUEL CONSUMED:</span><span>{calculations.fuelConsumed ? `${calculations.fuelConsumed.toFixed(2)} LTR` : '—'}</span></div>
                  <div className="paper-line"><span>*RATE OF FUEL RS:</span><span data-testid="text-fuel-rate">{invoice.fuelRate ? money(numberValue(invoice.fuelRate)) : '—'}</span></div>
                  <div className="paper-line"><span>*PRICE OF CONSUMED FUEL:</span><span data-testid="text-fuel-price">{calculations.fuelPrice ? money(calculations.fuelPrice) : '—'}</span></div>
                  <div className="paper-line"><span>*TOTAL ENGINE OIL CONSUMED:</span><span data-testid="text-engine-oil">{invoice.engineOilConsumed ? `${numberValue(invoice.engineOilConsumed).toFixed(2)} LTR` : '—'}</span></div>
                  <div className="paper-line"><span>*TOTAL AMOUNT OF ENGILE OIL:</span><span data-testid="text-engine-oil-amount">{calculations.oilAmount ? money(calculations.oilAmount) : '—'}</span></div>
                </div>
                <div className="paper-total"><span>*NET AMOUNT CLAIM FOR THE MONTH:</span><span data-testid="text-net-amount">{money(calculations.net)}</span></div>
                <p className="paper-request">*YOU ARE REQUESTED TO MAKE PATMENT SHORTLY.</p>
                <p className="paper-signoff">THANKING YOU</p>
                <p className="paper-signature" data-testid="text-signature">{invoice.ownerName || 'OWNER NAME'}</p>
              </article>
            </section>
          </div>

          <section className="panel saved-panel" id="saved-bills">
            <div className="saved-panel-heading">
              <h2>Saved bills</h2>
              <span className="saved-count" data-testid="text-saved-count">{savedInvoices.length} {savedInvoices.length === 1 ? 'bill' : 'bills'} on this device</span>
            </div>
            {savedInvoices.length === 0 ? (
              <div className="saved-empty" data-testid="empty-saved-bills"><FolderOpen size={17} /><span>Your saved bills will appear here. Save this month’s figures when they are ready.</span></div>
            ) : (
              <div className="saved-list">
                {savedInvoices.map((saved) => (
                  <div className="saved-row" key={saved.id} data-testid={`row-saved-invoice-${saved.id}`}>
                    <div className="saved-row-info"><p className="saved-row-title">{saved.month || 'Untitled month'} · {saved.vehicleNo || 'No vehicle'}</p><p className="saved-row-meta">Saved {new Date(saved.savedAt).toLocaleDateString('en-IN')} · {saved.hiringCharge ? money(numberValue(saved.hiringCharge)) : 'No hiring charge'}</p></div>
                    <div className="saved-row-actions">
                      <button className="icon-button" data-testid={`button-open-invoice-${saved.id}`} onClick={() => openInvoice(saved)} aria-label={`Open ${saved.month} bill`}><FolderOpen size={15} /></button>
                      <button className="icon-button" data-testid={`button-delete-invoice-${saved.id}`} onClick={() => deleteInvoice(saved.id)} aria-label={`Delete ${saved.month} bill`}><Trash2 size={15} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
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