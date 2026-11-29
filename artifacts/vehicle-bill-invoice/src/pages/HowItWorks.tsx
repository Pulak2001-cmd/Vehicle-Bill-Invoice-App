import { CheckCircle, FileText, Download, Save, RefreshCw, Smartphone } from "lucide-react";
import { Link } from "wouter";

export default function HowItWorks() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 print:hidden pb-24">
      <div className="mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-slate-900 tracking-tight mb-4">
          How to use Billora
        </h1>
        <p className="text-slate-600 text-lg max-w-2xl">
          A dependable way to generate, save, and download your monthly vehicle hiring claims. 
          Follow these simple steps to prepare your bill for government submission.
        </p>
      </div>

      <div className="space-y-16">
        
        {/* Step 1 */}
        <section className="relative">
          <div className="absolute top-0 left-8 bottom-[-4rem] w-px bg-blue-100 hidden md:block"></div>
          
          <div className="flex flex-col md:flex-row gap-8 relative z-10">
            <div className="hidden md:flex flex-shrink-0 w-16 h-16 rounded-full bg-blue-50 border-4 border-white items-center justify-center text-blue-600 shadow-sm">
              <FileText size={24} />
            </div>
            
            <div className="flex-1 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-3 md:block">
                <span className="md:hidden w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-sm">1</span>
                Fill in the details
              </h2>
              <p className="text-slate-600 mb-6">
                Navigate to the <Link href="/" className="text-blue-600 font-semibold hover:underline">Current Bill</Link> page. 
                Enter the owner information, vehicle details, and the monthly usage figures.
              </p>
              
              <div className="bg-slate-50 border border-slate-100 rounded-lg p-5">
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-4">Automatic Calculations</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex gap-3">
                    <CheckCircle className="text-emerald-500 shrink-0" size={18} />
                    <p className="text-sm text-slate-600"><strong>Fuel Consumed:</strong> Automatically calculated by dividing Total Run by Fuel Consumption (km/L).</p>
                  </div>
                  <div className="flex gap-3">
                    <CheckCircle className="text-emerald-500 shrink-0" size={18} />
                    <p className="text-sm text-slate-600"><strong>Fuel Price:</strong> Fuel Consumed multiplied by the Fuel Rate.</p>
                  </div>
                  <div className="flex gap-3">
                    <CheckCircle className="text-emerald-500 shrink-0" size={18} />
                    <p className="text-sm text-slate-600"><strong>Engine Oil:</strong> You enter the quantity directly, and we multiply it by the rate.</p>
                    <p className="text-sm text-slate-600"><strong>BS6 engine oil (DEF):</strong> Quantity is calculated as total distance ÷ 500 km and multiplied by the rate (default Rs 200/L).</p>
                  </div>
                  <div className="flex gap-3">
                    <CheckCircle className="text-emerald-500 shrink-0" size={18} />
                    <p className="text-sm text-slate-600"><strong>Net Amount:</strong> The sum of Hiring Charge, Overtime, Fuel, Engine Oil, and BS6 DEF.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Step 2 */}
        <section className="relative">
          <div className="absolute top-0 left-8 bottom-[-4rem] w-px bg-blue-100 hidden md:block"></div>
          
          <div className="flex flex-col md:flex-row gap-8 relative z-10">
            <div className="hidden md:flex flex-shrink-0 w-16 h-16 rounded-full bg-blue-50 border-4 border-white items-center justify-center text-blue-600 shadow-sm">
              <Save size={24} />
            </div>
            
            <div className="flex-1 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-3 md:block">
                <span className="md:hidden w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-sm">2</span>
                Save to the Cloud
              </h2>
              <p className="text-slate-600 mb-6">
                When your details are correct, click <strong>Save this bill</strong>. Your invoice will be securely stored in the cloud and available across all your devices.
              </p>
              
              <div className="flex items-center gap-4 bg-emerald-50 text-emerald-800 p-4 rounded-lg border border-emerald-100">
                <RefreshCw className="shrink-0" size={24} />
                <p className="text-sm">
                  You can always update a saved bill. Just change the numbers and click <strong>Update bill</strong>.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Step 3 */}
        <section className="relative">
          <div className="flex flex-col md:flex-row gap-8 relative z-10">
            <div className="hidden md:flex flex-shrink-0 w-16 h-16 rounded-full bg-blue-50 border-4 border-white items-center justify-center text-blue-600 shadow-sm">
              <Download size={24} />
            </div>
            
            <div className="flex-1 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-3 md:block">
                <span className="md:hidden w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-sm">3</span>
                Download official PDF
              </h2>
              <p className="text-slate-600 mb-6">
                Ready to submit? Click <strong>Download PDF</strong> on the Current Bill page, or right from the row in your <Link href="/saved" className="text-blue-600 font-semibold hover:underline">Saved Bills</Link>.
              </p>

              <div className="bg-slate-900 text-white rounded-lg p-6 relative overflow-hidden">
                <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div>
                    <h3 className="font-serif font-bold text-lg mb-1">A4 Standard Format</h3>
                    <p className="text-slate-300 text-sm max-w-sm">
                      Our PDF generator automatically strips away buttons and menus, scaling your invoice perfectly to fit on a single A4 page for printing.
                    </p>
                  </div>
                  <div className="shrink-0 bg-white/10 p-3 rounded-lg border border-white/20 flex flex-col items-center gap-2">
                    <Smartphone size={24} className="text-blue-300" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Mobile Ready</span>
                  </div>
                </div>
                
                {/* Decorative background shape */}
                <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"></div>
              </div>
            </div>
          </div>
        </section>

      </div>
      
      <div className="mt-16 text-center">
        <Link 
          href="/"
          className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-sm hover:shadow"
        >
          <FileText size={18} /> Start your first bill
        </Link>
      </div>
    </div>
  );
}
