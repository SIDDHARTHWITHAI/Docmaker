import { useState } from 'react';
import { CheckCircle2, ChevronDown, Home } from 'lucide-react';
import { ServiceItem } from '../types';
import { WhatsAppButton } from './WhatsAppButton';

interface EKhataSectionProps {
  services: ServiceItem[];
  whatsappNumber: string;
  onSelectService: () => void;
}

export function EKhataSection({
  services,
  whatsappNumber,
  onSelectService,
}: EKhataSectionProps) {
  const ekhataServices = services
    .filter((s) => s.category === 'ekhata' && s.active)
    .sort((a, b) => a.order - b.order);

  const [expandedId, setExpandedId] = useState<string | null>(
    ekhataServices[0]?.id ?? null
  );

  return (
    <section id="ekhata" className="py-16 sm:py-24 bg-navy-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-gold-300 mb-3">
              <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Dedicated Consultancy Desk · Kalaburagi</span>
            </div>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              E-KHATA &amp; PROPERTY SERVICES
            </h2>
          </div>
          <p className="text-sm text-slate-300 max-w-md leading-relaxed">
            Select any service below to view filing details or message Siddharth on WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ekhataServices.map((service) => {
            const isExpanded = expandedId === service.id;
            return (
              <div
                key={service.id}
                className={`rounded-xl border transition-colors duration-150 ${
                  isExpanded
                    ? 'bg-navy-800 border-gold-400/60'
                    : 'bg-navy-800/55 border-white/15 hover:border-gold-400/35'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpandedId((curr) => (curr === service.id ? null : service.id))
                  }
                  className="w-full p-6 text-left flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 rounded-xl"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <CheckCircle2
                      className="w-6 h-6 text-gold-300 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-display text-lg sm:text-xl font-bold tracking-wide text-white truncate">
                      {service.title}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-300 shrink-0 transition-transform duration-150 ${
                      isExpanded ? 'rotate-180 text-gold-300' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isExpanded && (
                  <div className="px-6 pb-6 pt-1 space-y-4 border-t border-white/10">
                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed pt-3">
                      {service.description}
                    </p>
                    {service.notice.trim().length > 0 && (
                      <p className="text-xs text-gold-300 leading-relaxed">
                        {service.notice}
                      </p>
                    )}
                    <WhatsAppButton
                      whatsappNumber={whatsappNumber}
                      message={`Hello Siddharth, I need help with ${service.title}.`}
                      label="Send on WhatsApp"
                      size="sm"
                      onFallbackClick={onSelectService}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
