import { InvoiceInput } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

export function Field({
  label,
  name,
  value,
  onChange,
  type = 'text',
  placeholder,
  full = false,
  helper,
  suggestions,
}: {
  label: string;
  name: keyof InvoiceInput;
  value: string;
  onChange: (name: keyof InvoiceInput, value: string) => void;
  type?: string;
  placeholder?: string;
  full?: boolean;
  helper?: string;
  suggestions?: string[];
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", full && "col-span-full")}>
      <label htmlFor={`field-${name}`} className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
        {label}
      </label>
      {name === 'ownerAddress' || name === 'recipient' ? (
        <textarea
          id={`field-${name}`}
          data-testid={`input-${name}`}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(name, event.target.value)}
          className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm min-h-[80px] resize-y placeholder:text-slate-400 transition-shadow"
        />
      ) : (
        <input
          id={`field-${name}`}
          data-testid={`input-${name}`}
          type={type}
          list={suggestions && `suggestions-${name}`}
          autoComplete={suggestions && 'off'}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(name, event.target.value)}
          className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm placeholder:text-slate-400 transition-shadow"
        />
      )}
      {suggestions && (
        <datalist id={`suggestions-${name}`}>
          {suggestions.map((suggestion) => <option key={suggestion} value={suggestion} />)}
        </datalist>
      )}
      {helper && <span className="text-[11px] text-slate-400 mt-0.5">{helper}</span>}
    </div>
  );
}
