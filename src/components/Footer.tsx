import { Lock } from 'lucide-react';
import { formatDisplayPhone } from '../data/defaults';

interface FooterProps {
  phoneNumber?: string;
  onOpenAdmin: () => void;
}

export function Footer({ phoneNumber = '919590391136', onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="text-center sm:text-left">
          <p className="text-sm font-medium text-white">
            © 2026 Property Hub By Siddharth | Kalaburagi, Karnataka
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Property Documentation · Tax Calculation · E-Khata Consultancy ·{' '}
            <a
              href={`tel:+${phoneNumber}`}
              className="font-mono-tabular text-slate-300 hover:text-gold-300 transition-colors"
            >
              {formatDisplayPhone(phoneNumber)}
            </a>
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium">
          <a href="#services" className="hover:text-gold-300 transition-colors whitespace-nowrap">
            Services
          </a>
          <a href="#property-details" className="hover:text-gold-300 transition-colors whitespace-nowrap">
            Property ID
          </a>
          <a href="#documents" className="hover:text-gold-300 transition-colors whitespace-nowrap">
            Documents
          </a>
          <a href="#contact" className="hover:text-gold-300 transition-colors whitespace-nowrap">
            Contact
          </a>
          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label="Admin Login"
            title="Admin Login"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/15 bg-navy-900 text-slate-300 hover:text-gold-300 hover:border-gold-400/50 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
