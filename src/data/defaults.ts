import { RequiredDocumentItem, ServiceItem, SiteSettings } from '../types';

export const DEFAULT_HERO_PHOTO_URL =
  '/assets/aistudio/WhatsApp_Image_2026-12-25_at_4.58.48_PM__1__1b9c8daf.jpeg';

export const ADMIN_EMAIL = 'KIRANKALGI143@gmail.com';

export function getTodayDateLabel(): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(new Date());
}

export function formatDisplayPhone(rawNumber: string): string {
  const digits = rawNumber.replace(/[^0-9]/g, '');
  const local =
    digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (local.length === 10) {
    return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  }
  return rawNumber || '+91 95903 91136';
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  noticeText:
    'Wish you a Happy New Year 2027! May this year bring peace, prosperity, and success to you and your family. Thank you for trusting Property Hub By Siddharth for your property documentation, tax calculation, and E-Khata needs in Kalaburagi.',
  noticeDate: getTodayDateLabel(),
  noticeVisible: true,
  officeHours: 'Mon–Sat: 10:00 AM–6:30 PM · Sun: By Appointment',
  heroPhotoUrl: DEFAULT_HERO_PHOTO_URL,
  whatsappNumber: '919590391136',
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'core-property-documentation',
    title: 'Property Documentation',
    category: 'core',
    description:
      'Complete drafting, link-document verification, encumbrance review, and end-to-end filing support for residential, commercial, and plot transactions across Kalaburagi.',
    notice: 'Prior appointment recommended for full deed verification.',
    order: 1,
    active: true,
  },
  {
    id: 'core-property-tax-calculation',
    title: 'Property Tax Calculation',
    category: 'core',
    description:
      'Accurate municipal tax assessment based on property classification, built-up area, and occupancy status, including rebate guidance and arrears clearance.',
    notice: 'Early filing rebates apply within the municipal deadline window.',
    order: 2,
    active: true,
  },
  {
    id: 'core-ekhata-consultancy',
    title: 'E-Khata Consultancy',
    category: 'core',
    description:
      'Guided assistance for new digital E-Khata applications, data mismatch corrections, GPS geotagging preparation, and municipal record updates.',
    notice: 'Ensure Aadhaar name matches sale deed records before submission.',
    order: 3,
    active: true,
  },
  {
    id: 'core-property-buy-sell',
    title: 'Property Buy & Sell',
    category: 'core',
    description:
      'End-to-end assistance for buying and selling residential plots, houses, and commercial properties in Kalaburagi with title verification and smooth registration guidance.',
    notice: 'Complete document check recommended before finalizing any deal.',
    order: 4,
    active: true,
  },
  {
    id: 'ekhata-a-khata',
    title: 'A-KHATA',
    category: 'ekhata',
    description:
      'Full consultancy for approved layout and compliant properties seeking official A-Khata issuance, verification, and digital record synchronization.',
    notice: 'Requires approved layout copy, N.A order, and updated EC.',
    order: 1,
    active: true,
  },
  {
    id: 'ekhata-b-khata',
    title: 'B-KHATA',
    category: 'ekhata',
    description:
      'Documentation filing and tax-register maintenance for B-Khata properties, including regular tax assessment and conversion readiness checks.',
    notice: 'Helps streamline tax payments and future regularization filings.',
    order: 2,
    active: true,
  },
  {
    id: 'ekhata-name-transfer',
    title: 'PROPERTY NAME TRANSFER',
    category: 'ekhata',
    description:
      'Smooth Khata and municipal tax-record name transfer after property purchase, gift deed, partition, or inheritance with document vetting.',
    notice: 'Sale deed registration copy and latest paid tax receipt required.',
    order: 3,
    active: true,
  },
  {
    id: 'ekhata-property-mutation',
    title: 'PROPERTY MUTATION',
    category: 'ekhata',
    description:
      'End-to-end mutation extract processing and revenue/city-survey ownership record updates following deed registration or legal succession.',
    notice: 'Includes follow-up on status checks and certified extract collection.',
    order: 4,
    active: true,
  },
];

export const DEFAULT_DOCUMENTS: RequiredDocumentItem[] = [
  {
    id: 'doc-sale-deed-registration',
    title: 'Sale Deed Registration Copy',
    note: 'Complete registered copy with schedule and registration number.',
    order: 1,
    active: true,
  },
  {
    id: 'doc-old-sale-deed',
    title: 'Old Sale Deed / Link Documents',
    note: 'Previous title chain deeds establishing ownership history.',
    order: 2,
    active: true,
  },
  {
    id: 'doc-mutation-copy',
    title: 'Mutation Copy',
    note: 'Latest certified mutation extract reflecting current owner.',
    order: 3,
    active: true,
  },
  {
    id: 'doc-tax-receipt-old-khata',
    title: 'Latest Property Tax Receipt & Old Khata',
    note: 'Most recent paid tax challan along with previous Khata extract.',
    order: 4,
    active: true,
  },
  {
    id: 'doc-approved-layout',
    title: 'Approved Layout Copy',
    note: 'Sanctioned layout plan from the competent planning authority.',
    order: 5,
    active: true,
  },
  {
    id: 'doc-na-order',
    title: 'N.A Order Copy',
    note: 'Non-Agricultural land conversion order (if applicable).',
    order: 6,
    active: true,
  },
  {
    id: 'doc-encumbrance-certificate',
    title: 'Encumbrance Certificate (EC)',
    note: 'Updated Form 15 / Form 16 covering the ownership period.',
    order: 7,
    active: true,
  },
  {
    id: 'doc-aadhaar-card',
    title: 'Aadhaar Card Copy',
    note: 'Clear photocopy of the property owner(s) Aadhaar card.',
    order: 8,
    active: true,
  },
  {
    id: 'doc-city-survey-record',
    title: 'City Survey Record',
    note: 'CTS / city survey extract and property card copy.',
    order: 9,
    active: true,
  },
  {
    id: 'doc-property-gps-photo',
    title: 'Property GPS Photo',
    note: 'Geotagged front elevation photo with visible latitude and longitude.',
    order: 10,
    active: true,
  },
  {
    id: 'doc-construction-permission',
    title: 'Construction Permission Letter & Map Copy',
    note: 'Sanctioned building license and approved floor/site plan.',
    order: 11,
    active: true,
  },
  {
    id: 'doc-electricity-bill',
    title: 'Electricity Bill Copy',
    note: 'Latest paid GESCOM electricity bill showing RR number.',
    order: 12,
    active: true,
  },
  {
    id: 'doc-water-bill',
    title: 'Water Bill Copy',
    note: 'Recent municipal water connection bill (if connected).',
    order: 13,
    active: true,
  },
];

// Validation constants synchronized verbatim with firebase-blueprint.json
export const VALIDATION_LIMITS = {
  noticeText: { min: 1, max: 320 },
  noticeDate: { min: 1, max: 40 },
  officeHours: { min: 1, max: 100 },
  heroPhotoUrl: { min: 1, max: 1000, pattern: /^(https?:\/\/|\/assets\/).+$/ },
  whatsappNumber: { max: 20, pattern: /^$|^[0-9]{10,15}$/ },
  serviceTitle: { min: 2, max: 100 },
  serviceDescription: { min: 5, max: 400 },
  serviceNotice: { max: 200 },
  documentTitle: { min: 2, max: 160 },
  documentNote: { max: 200 },
  inquiryName: { min: 2, max: 100 },
  inquiryPhone: { min: 7, max: 20, pattern: /^[0-9+\-\s()]{7,20}$/ },
  inquiryService: { min: 2, max: 120 },
  inquiryMessage: { max: 1000 },
  inquiryTaxSummary: { max: 300 },
} as const;
