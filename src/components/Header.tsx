import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { WhatsAppButton } from './WhatsAppButton';

interface HeaderProps {
  whatsappNumber: string;
  onBookConsultation: () => void;
}

const NAV_LINKS = [
  { href: '#services', label: 'Services' },
  { href: '#property-details', label: 'Property ID' },
  { href: '#ekhata', label: 'E-Khata' },
  { href: '#documents', label: 'Documents' },
  { href: '#contact', label: 'Contact' },
];

export function Header({ whatsappNumber, onBookConsultation }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#hero"
          className="font-display text-lg font-bold tracking-tight text-navy-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 rounded-sm"
        >
          Property Hub
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-navy-900 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-gold-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Highlighted WhatsApp primary action + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:block">
            <WhatsAppButton
              whatsappNumber={whatsappNumber}
              message="Hello Siddharth, I would like to enquire about property documentation, E-Khata, or property tax."
              label="WhatsApp"
              size="sm"
              onFallbackClick={onBookConsultation}
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-navy-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-navy-900 rounded-lg transition-colors"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2">
            <WhatsAppButton
              whatsappNumber={whatsappNumber}
              message="Hello Siddharth, I would like to enquire about property documentation, E-Khata, or property tax."
              label="WhatsApp"
              size="md"
              className="w-full"
              onFallbackClick={() => {
                setMobileOpen(false);
                onBookConsultation();
              }}
            />
          </div>
        </nav>
      )}
    </header>
  );
}
