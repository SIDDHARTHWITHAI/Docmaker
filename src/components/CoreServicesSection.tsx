import { ArrowUpRight, Calculator, FileText, Handshake, Landmark } from 'lucide-react';
import { ServiceItem } from '../types';
import { buildWhatsAppHref } from '../lib/firebase';

interface CoreServicesSectionProps {
  services: ServiceItem[];
  whatsappNumber: string;
  onSelectService: () => void;
}

function getCoreIcon(index: number) {
  const mod = index % 4;
  if (mod === 0) return FileText;
  if (mod === 1) return Calculator;
  if (mod === 2) return Landmark;
  return Handshake;
}

export function CoreServicesSection({
  services,
  whatsappNumber,
  onSelectService,
}: CoreServicesSectionProps) {
  const activeServices = services
    .filter((s) => s.category === 'core' && s.active)
    .sort((a, b) => a.order - b.order);

  return (
    <section id="services" className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold text-gold-600 mb-2">Core Services</p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900"
            style={{ textWrap: 'balance' }}
          >
            End-to-end property advisory built on clear documentation
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Practical, local guidance for homeowners, buyers, and commercial property owners navigating municipal records in Kalaburagi.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          {activeServices.map((service, idx) => {
            const Icon = getCoreIcon(idx);
            const isPrimary = idx === 0 && activeServices.length >= 3;
            const colSpan =
              activeServices.length === 3
                ? isPrimary
                  ? 'md:col-span-6 lg:col-span-5'
                  : idx === 1
                    ? 'md:col-span-6 lg:col-span-3'
                    : 'md:col-span-12 lg:col-span-4'
                : activeServices.length === 4
                  ? 'md:col-span-6 lg:col-span-6'
                  : 'md:col-span-6 lg:col-span-4';

            const href = buildWhatsAppHref(
              whatsappNumber,
              `Hello Siddharth, I would like to enquire about ${service.title}.`
            );

            return (
              <article
                key={service.id}
                className={`${colSpan} flex flex-col justify-between p-6 sm:p-8 rounded-xl border ${
                  isPrimary
                    ? 'bg-navy-900 text-white border-navy-800'
                    : 'bg-slate-50 text-slate-900 border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <span
                      className={`font-mono-tabular text-xs font-semibold ${
                        isPrimary ? 'text-gold-300' : 'text-gold-600'
                      }`}
                    >
                      0{idx + 1}.
                    </span>
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        isPrimary ? 'text-gold-300' : 'text-navy-900'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  <h3
                    className={`font-display text-xl sm:text-2xl font-bold tracking-tight mb-3 ${
                      isPrimary ? 'text-white' : 'text-navy-900'
                    }`}
                  >
                    {service.title}
                  </h3>

                  <p
                    className={`text-sm sm:text-base leading-relaxed ${
                      isPrimary ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {service.description}
                  </p>
                </div>

                <div className="mt-8 pt-5 border-t border-current/10 space-y-4">
                  {service.notice.trim().length > 0 && (
                    <p
                      className={`text-xs leading-relaxed ${
                        isPrimary ? 'text-gold-300' : 'text-slate-600'
                      }`}
                    >
                      {service.notice}
                    </p>
                  )}

                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 rounded-sm ${
                        isPrimary
                          ? 'text-white hover:text-gold-300'
                          : 'text-navy-900 hover:text-gold-600'
                      }`}
                    >
                      <span>Enquire on WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={onSelectService}
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 rounded-sm ${
                        isPrimary
                          ? 'text-white hover:text-gold-300'
                          : 'text-navy-900 hover:text-gold-600'
                      }`}
                    >
                      <span>Enquire on WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
