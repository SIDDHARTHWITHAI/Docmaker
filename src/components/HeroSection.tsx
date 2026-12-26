import { useState, useEffect } from 'react';
import { ArrowRight, Megaphone, MessageCircle, User } from 'lucide-react';
import { SiteSettings } from '../types';
import { DEFAULT_HERO_PHOTO_URL, formatDisplayPhone, getTodayDateLabel } from '../data/defaults';
import { WhatsAppButton } from './WhatsAppButton';

interface HeroSectionProps {
  settings: SiteSettings;
  onBookConsultation: () => void;
}

export function HeroSection({ settings, onBookConsultation }: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [todayDate, setTodayDate] = useState(() => getTodayDateLabel());

  useEffect(() => {
    setImgFailed(false);
  }, [settings.heroPhotoUrl]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = getTodayDateLabel();
      setTodayDate((prev) => (prev === next ? prev : next));
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const photoSrc = settings.heroPhotoUrl || DEFAULT_HERO_PHOTO_URL;

  return (
    <section
      id="hero"
      className="relative bg-navy-900 text-white overflow-hidden"
    >
      {/* Subtle architectural hairline grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ebc668 1px, transparent 1px), linear-gradient(to bottom, #ebc668 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Brand, Tagline, Daily Notice Board, CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-wide text-gold-300">
                <span>Kalaburagi, Karnataka</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <a
                  href={`tel:+${settings.whatsappNumber || '919590391136'}`}
                  className="font-mono-tabular text-white hover:text-gold-300 transition-colors"
                >
                  {formatDisplayPhone(settings.whatsappNumber)}
                </a>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>10+ Years Experience</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>{settings.officeHours}</span>
              </div>

              <div className="space-y-4">
                <h1
                  className="font-display font-bold tracking-tight text-white leading-[1.08]"
                  style={{
                    fontSize: 'clamp(2.2rem, 4.1vw, 3.6rem)',
                    textWrap: 'balance',
                  }}
                >
                  Property Hub{' '}
                  <span className="block sm:inline text-gold-300 font-semibold">
                    By Siddharth
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                  Your Trusted Partner for Property Documentation, Tax Calculation &amp; E-Khata Consultancy.
                </p>
              </div>

              {/* Daily Latest Updates / Notice Board (Admin Editable) */}
              {settings.noticeVisible && settings.noticeText.trim().length > 0 && (
                <div
                  role="region"
                  aria-label="Daily Latest Updates and Notice Board"
                  className="bg-navy-800/90 border border-gold-400/30 rounded-xl p-4 sm:p-5 max-w-2xl"
                >
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mb-2 text-xs font-semibold text-gold-300">
                    <Megaphone className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Daily Latest Update</span>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span className="font-mono-tabular text-slate-300 font-medium">
                      {todayDate}
                    </span>
                  </div>
                  <p className="text-sm text-slate-100 leading-relaxed">
                    {settings.noticeText}
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <WhatsAppButton
                  whatsappNumber={settings.whatsappNumber}
                  message="Hello Siddharth, I would like to book a consultation for property documentation, E-Khata, or property tax."
                  label="WhatsApp Chat"
                  size="lg"
                  onFallbackClick={onBookConsultation}
                />

                <a
                  href="#property-details"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-navy-950 bg-gold-400 hover:bg-gold-300 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Send Property ID</span>
                </a>

                <a
                  href="#services"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-navy-800 hover:bg-navy-700 border border-white/15 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900"
                >
                  <span>Explore Services</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-4 max-w-xl text-xs">
                <div>
                  <div className="font-display font-semibold text-white text-sm">A &amp; B Khata</div>
                  <div className="text-slate-400 mt-0.5">E-Khata filings</div>
                </div>
                <div>
                  <div className="font-display font-semibold text-white text-sm">Tax Checks</div>
                  <div className="text-slate-400 mt-0.5">Property ID check</div>
                </div>
                <div>
                  <div className="font-display font-semibold text-white text-sm">Mutation</div>
                  <div className="text-slate-400 mt-0.5">Name transfers</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Siddharth's Hero Photo Frame */}
          <div className="lg:col-span-5 flex items-stretch">
            <figure className="relative w-full min-h-[380px] sm:min-h-[450px] lg:min-h-0 rounded-2xl overflow-hidden border border-gold-400/40 bg-navy-800 flex flex-col">
              {!imgFailed ? (
                <img
                  src={photoSrc}
                  alt="Siddharth — Property Tax and Documentation Consultant at Property Hub, Kalaburagi"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover object-center flex-1"
                />
              ) : (
                <div className="w-full h-full flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-navy-800 to-navy-950 p-8 text-center">
                  <div className="w-20 h-20 rounded-full border border-gold-400/40 bg-navy-900 flex items-center justify-center mb-4">
                    <User className="w-10 h-10 text-gold-300" aria-hidden="true" />
                  </div>
                  <p className="font-display text-lg font-semibold text-white">
                    Siddharth&apos;s Hero Photo
                  </p>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs">
                    Update or restore this portrait anytime from the Admin Panel.
                  </p>
                </div>
              )}

              {/* Contrast scrim caption plate */}
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/95 via-navy-950/75 to-transparent pt-14 pb-5 px-5">
                <div className="font-display text-lg font-bold text-white leading-snug">
                  Siddharth
                </div>
                <div className="text-xs text-gold-300 font-medium mt-0.5">
                  Property Tax &amp; Documentation Consultant · 10 Years Experience
                </div>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
