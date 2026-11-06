import { Link, useLocation } from "wouter";
import { FileText, FolderOpen, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Current Bill", icon: FileText },
    { href: "/saved", label: "Saved Bills", icon: FolderOpen },
    { href: "/how-it-works", label: "How It Works", icon: Info },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-sm print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between items-center">
          <Link href="/" aria-label="Billora home" className="flex-shrink-0 flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <img src={`${import.meta.env.BASE_URL}billora-logo.svg`} alt="" width={40} height={40} className="h-10 w-10" />
            <div>
              <span className="block text-xl font-bold text-[#0D2444] tracking-tight leading-tight">Billora<span className="text-[#B08428]">.</span></span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500">Vehicle billing, simplified</span>
            </div>
          </Link>
          
          <div className="hidden sm:ml-6 sm:flex sm:space-x-4">
            {navItems.map(({ href, label, icon: Icon }) => {
              const isActive = location === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    isActive
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  )}
                  data-testid={`nav-${label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
      
      {/* Mobile nav (bottom bar or scrollable top bar) */}
      <div className="sm:hidden border-t border-slate-100 bg-slate-50 overflow-x-auto hide-scrollbar">
        <div className="flex px-4 py-2 space-x-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = location === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "inline-flex flex-col items-center gap-1 min-w-[80px] px-2 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap",
                  isActive
                    ? "bg-primary/5 text-primary"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                )}
                data-testid={`nav-mobile-${label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
