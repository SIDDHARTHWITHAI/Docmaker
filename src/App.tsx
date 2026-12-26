import { useCallback, useEffect, useState } from 'react';
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CoreServicesSection } from './components/CoreServicesSection';
import { PropertyWhatsAppSection } from './components/PropertyWhatsAppSection';
import { EKhataSection } from './components/EKhataSection';
import { DocumentsChecklistSection } from './components/DocumentsChecklistSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';
import { WhatsAppButton } from './components/WhatsAppButton';
import {
  DEFAULT_DOCUMENTS,
  DEFAULT_HERO_PHOTO_URL,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from './data/defaults';
import { db, testConnection } from './lib/firebase';
import {
  RequiredDocumentItem,
  ServiceItem,
  SiteSettings,
} from './types';

export default function App() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [documents, setDocuments] = useState<RequiredDocumentItem[]>(DEFAULT_DOCUMENTS);
  const [showAdmin, setShowAdmin] = useState(false);

  const loadPublicContent = useCallback(async () => {
    try {
      const [settingsSnap, servicesSnap, docsSnap] = await Promise.all([
        getDoc(doc(db, 'siteSettings', 'main')),
        getDocs(query(collection(db, 'services'), where('active', '==', true), limit(50))),
        getDocs(
          query(collection(db, 'requiredDocuments'), where('active', '==', true), limit(100))
        ),
      ]);

      if (settingsSnap.exists()) {
        const d = settingsSnap.data();
        const savedPhoto =
          typeof d.heroPhotoUrl === 'string' && d.heroPhotoUrl.trim().length > 0
            ? d.heroPhotoUrl
            : DEFAULT_HERO_PHOTO_URL;
        setSettings({
          noticeText:
            typeof d.noticeText === 'string'
              ? d.noticeText
              : DEFAULT_SITE_SETTINGS.noticeText,
          noticeDate:
            typeof d.noticeDate === 'string'
              ? d.noticeDate
              : DEFAULT_SITE_SETTINGS.noticeDate,
          noticeVisible:
            typeof d.noticeVisible === 'boolean'
              ? d.noticeVisible
              : DEFAULT_SITE_SETTINGS.noticeVisible,
          officeHours:
            typeof d.officeHours === 'string'
              ? d.officeHours
              : DEFAULT_SITE_SETTINGS.officeHours,
          heroPhotoUrl: savedPhoto,
          whatsappNumber:
            typeof d.whatsappNumber === 'string' && d.whatsappNumber.trim().length >= 10
              ? d.whatsappNumber
              : DEFAULT_SITE_SETTINGS.whatsappNumber,
        });
      }

      if (!servicesSnap.empty) {
        const fetchedServices: ServiceItem[] = servicesSnap.docs.map((docItem) => {
          const d = docItem.data();
          return {
            id: docItem.id,
            title: String(d.title ?? ''),
            category: d.category === 'ekhata' ? 'ekhata' : 'core',
            description: String(d.description ?? ''),
            notice: String(d.notice ?? ''),
            order: typeof d.order === 'number' ? d.order : 1,
            active: d.active !== false,
          };
        });
        const hasBuySell = fetchedServices.some(
          (s) =>
            s.id === 'core-property-buy-sell' ||
            s.title.toLowerCase().includes('buy & sell')
        );
        const defaultBuySell = DEFAULT_SERVICES.find(
          (s) => s.id === 'core-property-buy-sell'
        );
        setServices(
          !hasBuySell && defaultBuySell
            ? [...fetchedServices, defaultBuySell]
            : fetchedServices
        );
      }

      if (!docsSnap.empty) {
        setDocuments(
          docsSnap.docs.map((docItem) => {
            const d = docItem.data();
            return {
              id: docItem.id,
              title: String(d.title ?? ''),
              note: String(d.note ?? ''),
              order: typeof d.order === 'number' ? d.order : 1,
              active: d.active !== false,
            };
          })
        );
      }
    } catch {
      // Keep default content visible gracefully when offline or before rules deploy
    }
  }, []);

  useEffect(() => {
    void testConnection();
    void loadPublicContent();
  }, [loadPublicContent]);

  function scrollToPropertyId() {
    const el = document.getElementById('property-details');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <ErrorBoundary>
      {showAdmin ? (
        <AdminPanel
          settings={settings}
          services={services}
          documents={documents}
          onClose={() => setShowAdmin(false)}
          onDataUpdated={loadPublicContent}
        />
      ) : (
        <div className="min-h-screen flex flex-col bg-white text-slate-900">
          <Header
            whatsappNumber={settings.whatsappNumber}
            onBookConsultation={scrollToPropertyId}
          />
          <main className="flex-1">
            <HeroSection
              settings={settings}
              onBookConsultation={scrollToPropertyId}
            />
            <CoreServicesSection
              services={services}
              whatsappNumber={settings.whatsappNumber}
              onSelectService={scrollToPropertyId}
            />
            <PropertyWhatsAppSection whatsappNumber={settings.whatsappNumber} />
            <EKhataSection
              services={services}
              whatsappNumber={settings.whatsappNumber}
              onSelectService={scrollToPropertyId}
            />
            <DocumentsChecklistSection documents={documents} />
            <ContactSection settings={settings} services={services} />
          </main>
          <Footer
            phoneNumber={settings.whatsappNumber}
            onOpenAdmin={() => {
              window.scrollTo({ top: 0 });
              setShowAdmin(true);
            }}
          />

          {/* Compact floating WhatsApp quick action */}
          <div className="no-print fixed bottom-5 right-5 z-40">
            <WhatsAppButton
              whatsappNumber={settings.whatsappNumber}
              message="Hello Siddharth, I visited Property Hub By Siddharth and would like assistance."
              label="WhatsApp"
              size="md"
              onFallbackClick={() => {
                const el = document.getElementById('contact');
                el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="rounded-full shadow-md"
            />
          </div>
        </div>
      )}
    </ErrorBoundary>
  );
}
