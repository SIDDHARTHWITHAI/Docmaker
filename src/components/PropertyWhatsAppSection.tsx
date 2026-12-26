import { useMemo, useState } from 'react';
import { Home, MessageCircle } from 'lucide-react';
import { buildWhatsAppHref } from '../lib/firebase';

interface PropertyWhatsAppSectionProps {
  whatsappNumber: string;
}

export function PropertyWhatsAppSection({
  whatsappNumber,
}: PropertyWhatsAppSectionProps) {
  const [propertyId, setPropertyId] = useState('');
  const [houseNumber, setHouseNumber] = useState('');
  const [ownerOrWard, setOwnerOrWard] = useState('');
  const [error, setError] = useState<string | null>(null);

  const formattedMessage = useMemo(() => {
    const pid = propertyId.trim() || 'Not entered yet';
    const house = houseNumber.trim() || 'Not entered yet';
    const extra = ownerOrWard.trim();
    const lines = [
      'Hello Siddharth,',
      'Please check my property details for tax calculation / E-Khata verification:',
      `Property ID: ${pid}`,
      `House Number: ${house}`,
    ];
    if (extra) {
      lines.push(`Name / Ward: ${extra}`);
    }
    return lines.join('\n');
  }, [propertyId, houseNumber, ownerOrWard]);

  const whatsappHref = useMemo(
    () => buildWhatsAppHref(whatsappNumber, formattedMessage),
    [whatsappNumber, formattedMessage]
  );

  function handleWhatsAppClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!propertyId.trim()) {
      e.preventDefault();
      setError('Please enter your Property ID.');
      return;
    }
    if (!houseNumber.trim()) {
      e.preventDefault();
      setError('Please enter your House Number.');
      return;
    }
    setError(null);
  }

  return (
    <section
      id="property-details"
      className="py-16 sm:py-24 bg-slate-50 border-y border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold text-gold-600 mb-2">
            Property Record Check
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900"
            style={{ textWrap: 'balance' }}
          >
            Send Property ID &amp; House Number
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Enter your Property ID and House Number below to send the details directly to Siddharth on WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Input Panel */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="property-id-input"
                  className="block text-sm font-semibold text-navy-900 mb-1.5"
                >
                  Property ID <span className="text-gold-600">*</span>
                </label>
                <input
                  id="property-id-input"
                  type="text"
                  required
                  maxLength={80}
                  value={propertyId}
                  onChange={(e) => {
                    setPropertyId(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter Property ID / PID No."
                  className="w-full px-4 py-3 text-sm font-mono-tabular text-navy-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500 focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="house-number-input"
                  className="block text-sm font-semibold text-navy-900 mb-1.5"
                >
                  House Number <span className="text-gold-600">*</span>
                </label>
                <input
                  id="house-number-input"
                  type="text"
                  required
                  maxLength={80}
                  value={houseNumber}
                  onChange={(e) => {
                    setHouseNumber(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter House / Door / Plot No."
                  className="w-full px-4 py-3 text-sm font-mono-tabular text-navy-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="owner-ward-input"
                className="block text-sm font-semibold text-navy-900 mb-1.5"
              >
                Owner Name / Ward Area{' '}
                <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                id="owner-ward-input"
                type="text"
                maxLength={100}
                value={ownerOrWard}
                onChange={(e) => setOwnerOrWard(e.target.value)}
                placeholder="e.g., Ward 14, Kalaburagi"
                className="w-full px-4 py-3 text-sm text-navy-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500 focus:bg-white"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
              >
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppClick}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-sm transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Send on WhatsApp</span>
              </a>
            </div>

            {!whatsappNumber && (
              <p className="text-xs text-slate-500">
                Tip: Add your WhatsApp number in the Admin Panel (Lock icon in footer → Daily Update &amp; Hero) so details route straight to your exact chat number.
              </p>
            )}
          </div>

          {/* Live Message Preview Panel */}
          <div className="lg:col-span-5 bg-navy-900 text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-gold-300 mb-4">
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>Message Preview</span>
              </div>

              <div className="rounded-xl bg-navy-800 border border-white/10 p-5 text-sm text-slate-100 leading-relaxed whitespace-pre-line font-mono-tabular">
                {formattedMessage}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-300 border-t border-white/10 pt-4">
              Your message opens pre-filled in WhatsApp so you can send it in one tap.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
