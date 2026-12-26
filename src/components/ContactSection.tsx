import { useEffect, useMemo, useState } from 'react';
import { Clock, MapPin, MessageCircle, Phone, User } from 'lucide-react';
import { ServiceItem, SiteSettings } from '../types';
import { DEFAULT_HERO_PHOTO_URL, formatDisplayPhone } from '../data/defaults';
import { buildWhatsAppHref } from '../lib/firebase';

interface ContactSectionProps {
  settings: SiteSettings;
  services: ServiceItem[];
}

export function ContactSection({ settings, services }: ContactSectionProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const serviceOptions = useMemo(
    () =>
      Array.from(
        new Set([
          ...services.filter((s) => s.active).map((s) => s.title),
          'General Consultation',
        ])
      ),
    [services]
  );

  const [name, setName] = useState('');
  const [service, setService] = useState(serviceOptions[0] || 'General Consultation');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [settings.heroPhotoUrl]);

  const photoSrc = settings.heroPhotoUrl || DEFAULT_HERO_PHOTO_URL;

  const composedMessage = useMemo(() => {
    const lines = ['Hello Siddharth,'];
    if (name.trim()) {
      lines.push(`Name: ${name.trim()}`);
    }
    lines.push(`Service: ${service}`);
    if (message.trim()) {
      lines.push(`Message: ${message.trim()}`);
    } else {
      lines.push('Please share details and consultation timing.');
    }
    return lines.join('\n');
  }, [name, service, message]);

  const whatsappHref = useMemo(
    () => buildWhatsAppHref(settings.whatsappNumber, composedMessage),
    [settings.whatsappNumber, composedMessage]
  );

  function handleSendClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!message.trim()) {
      e.preventDefault();
      setError('Please write a short message before sending.');
      return;
    }
    setError(null);
  }

  return (
    <section
      id="contact"
      className="py-16 sm:py-24 bg-slate-50 border-t border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Office Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gold-400 bg-navy-900 shrink-0 flex items-center justify-center">
                {!avatarFailed ? (
                  <img
                    src={photoSrc}
                    alt="Siddharth"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <User className="w-7 h-7 text-gold-300" aria-hidden="true" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-gold-600">
                  Direct Message
                </p>
                <h2
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-navy-900"
                  style={{ textWrap: 'balance' }}
                >
                  Speak directly with Siddharth
                </h2>
                <p className="text-xs font-medium text-slate-600 mt-1">
                  10+ years of experience in property documentation &amp; tax consultancy
                </p>
              </div>
            </div>

            <p className="text-base text-slate-600 leading-relaxed">
              Type your message on the right and send it straight to Siddharth on WhatsApp.
            </p>

            <div className="space-y-4 pt-4 border-t border-slate-200">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-gold-600 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-navy-900">
                    Office Location
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Property Hub By Siddharth
                    <br />
                    Kalaburagi, Karnataka
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-gold-600 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-navy-900">
                    Phone / WhatsApp
                  </div>
                  <a
                    href={`tel:+${settings.whatsappNumber || '919590391136'}`}
                    className="font-mono-tabular text-sm font-medium text-navy-900 hover:text-gold-600 transition-colors mt-0.5 inline-block"
                  >
                    {formatDisplayPhone(settings.whatsappNumber)}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-gold-600 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-navy-900">
                    Consultation Hours
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">
                    {settings.officeHours}
                  </p>
                  {!/sun|appointment/i.test(settings.officeHours) && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      Sunday: By Appointment
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Direct Message to WhatsApp Box */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="wa-name"
                  className="block text-sm font-semibold text-navy-900 mb-1.5"
                >
                  Your Name <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  id="wa-name"
                  type="text"
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 text-sm text-navy-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500 focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="wa-service"
                  className="block text-sm font-semibold text-navy-900 mb-1.5"
                >
                  Service
                </label>
                <select
                  id="wa-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm text-navy-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500 focus:bg-white"
                >
                  {serviceOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="wa-message"
                className="block text-sm font-semibold text-navy-900 mb-1.5"
              >
                Your Message <span className="text-gold-600">*</span>
              </label>
              <textarea
                id="wa-message"
                rows={4}
                maxLength={800}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Type your message here — it will open directly in WhatsApp."
                className="w-full px-3.5 py-2.5 text-sm text-navy-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500 focus:bg-white resize-y"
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

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleSendClick}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-sm transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Send Message on WhatsApp</span>
              </a>
            </div>

            {!settings.whatsappNumber && (
              <p className="text-xs text-slate-500">
                Tip: Add your WhatsApp number inside the Admin Panel (Lock icon in footer → Daily Update &amp; Hero) so messages route straight to your exact chat number.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
