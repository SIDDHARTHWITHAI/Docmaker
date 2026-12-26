import React, { useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Inbox,
  Layers,
  LogOut,
  Megaphone,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldAlert,
  Trash2,
  UserCircle2,
} from 'lucide-react';
import {
  InquiryRecord,
  InquiryStatus,
  RequiredDocumentItem,
  ServiceCategory,
  ServiceItem,
  SiteSettings,
} from '../types';
import {
  ADMIN_EMAIL,
  DEFAULT_DOCUMENTS,
  DEFAULT_HERO_PHOTO_URL,
  DEFAULT_SERVICES,
  VALIDATION_LIMITS,
} from '../data/defaults';
import {
  auth,
  buildWhatsAppHref,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  sanitizeId,
} from '../lib/firebase';

type AdminTab = 'hero' | 'services' | 'documents' | 'inquiries';

interface AdminPanelProps {
  settings: SiteSettings;
  services: ServiceItem[];
  documents: RequiredDocumentItem[];
  onClose: () => void;
  onDataUpdated: () => Promise<void>;
}

function formatDateTime(ts: { seconds: number; nanoseconds: number } | null | undefined): string {
  if (!ts || typeof ts.seconds !== 'number') return 'Just now';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts.seconds * 1000));
  } catch {
    return '—';
  }
}

export function AdminPanel({
  settings,
  services,
  documents,
  onClose,
  onDataUpdated,
}: AdminPanelProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('hero');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Hero & Settings draft state
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);
  const [previewImgError, setPreviewImgError] = useState(false);

  // Services draft state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceForm, setServiceForm] = useState<{
    title: string;
    category: ServiceCategory;
    description: string;
    notice: string;
    order: number;
    active: boolean;
  }>({
    title: '',
    category: 'core',
    description: '',
    notice: '',
    order: 1,
    active: true,
  });
  const [confirmDeleteServiceId, setConfirmDeleteServiceId] = useState<string | null>(null);

  // Documents draft state
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [docForm, setDocForm] = useState<{
    title: string;
    note: string;
    order: number;
    active: boolean;
  }>({
    title: '',
    note: '',
    order: 1,
    active: true,
  });
  const [confirmDeleteDocId, setConfirmDeleteDocId] = useState<string | null>(null);

  // Inquiries state
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [adminServices, setAdminServices] = useState<ServiceItem[]>(services);
  const [adminDocuments, setAdminDocuments] = useState<RequiredDocumentItem[]>(documents);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [confirmDeleteInquiryId, setConfirmDeleteInquiryId] = useState<string | null>(null);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  useEffect(() => {
    setAdminServices(services);
  }, [services]);

  useEffect(() => {
    setAdminDocuments(documents);
  }, [documents]);

  useEffect(() => {
    setPreviewImgError(false);
  }, [draftSettings.heroPhotoUrl]);

  async function fetchAllAdminCatalog() {
    try {
      const [svcSnap, docSnap] = await Promise.all([
        getDocs(query(collection(db, 'services'), limit(100))),
        getDocs(query(collection(db, 'requiredDocuments'), limit(150))),
      ]);
      if (!svcSnap.empty) {
        setAdminServices(
          svcSnap.docs.map((item) => {
            const d = item.data();
            return {
              id: item.id,
              title: String(d.title ?? ''),
              category: d.category === 'ekhata' ? 'ekhata' : 'core',
              description: String(d.description ?? ''),
              notice: String(d.notice ?? ''),
              order: typeof d.order === 'number' ? d.order : 1,
              active: d.active !== false,
            };
          })
        );
      }
      if (!docSnap.empty) {
        setAdminDocuments(
          docSnap.docs.map((item) => {
            const d = item.data();
            return {
              id: item.id,
              title: String(d.title ?? ''),
              note: String(d.note ?? ''),
              order: typeof d.order === 'number' ? d.order : 1,
              active: d.active !== false,
            };
          })
        );
      }
    } catch {
      // keep existing state if offline
    }
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthError(null);
      if (!currentUser) {
        setIsAuthorized(false);
        setAuthReady(true);
        return;
      }

      setCheckingRole(true);
      try {
        const emailMatches =
          currentUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
          currentUser.emailVerified === true;
        if (emailMatches) {
          setIsAuthorized(true);
        } else {
          const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
          setIsAuthorized(adminDoc.exists());
        }
      } catch {
        setIsAuthorized(false);
      } finally {
        setCheckingRole(false);
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  async function fetchInquiries() {
    if (!isAuthorized) return;
    setLoadingInquiries(true);
    try {
      const q = query(
        collection(db, 'inquiries'),
        orderBy('createdAt', 'desc'),
        limit(100)
      );
      const snap = await getDocs(q);
      const items: InquiryRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? ''),
          phone: String(data.phone ?? ''),
          serviceNeeded: String(data.serviceNeeded ?? ''),
          message: String(data.message ?? ''),
          taxEstimateSummary: String(data.taxEstimateSummary ?? ''),
          status: (data.status as InquiryStatus) || 'new',
          createdAt: data.createdAt ?? null,
          updatedAt: data.updatedAt ?? null,
        };
      });
      setInquiries(items);
    } catch (err) {
      showMessage('error', 'Failed to load inquiries from the database.');
      handleFirestoreError(err, OperationType.LIST, 'inquiries');
    } finally {
      setLoadingInquiries(false);
    }
  }

  useEffect(() => {
    if (isAuthorized) {
      void fetchAllAdminCatalog();
    }
    if (isAuthorized && activeTab === 'inquiries') {
      void fetchInquiries();
    }
  }, [isAuthorized, activeTab]);

  function showMessage(type: 'success' | 'error', text: string) {
    setFeedback({ type, text });
    if (type === 'success') {
      window.setTimeout(() => {
        setFeedback((curr) => (curr?.text === text ? null : curr));
      }, 4500);
    }
  }

  async function handleGoogleSignIn() {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error && err.message.includes('popup-closed')
          ? 'Sign-in window was closed. Please try again.'
          : 'Google Sign-In failed. Please try again.'
      );
    }
  }

  async function handleSignOut() {
    try {
      await signOut(auth);
      setIsAuthorized(false);
      setInquiries([]);
    } catch {
      // ignore
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const noticeText = draftSettings.noticeText.trim();
    const noticeDate = draftSettings.noticeDate.trim();
    const officeHours = draftSettings.officeHours.trim();
    const heroPhotoUrl = draftSettings.heroPhotoUrl.trim();
    const whatsappNumber = draftSettings.whatsappNumber.replace(/[^0-9]/g, '');

    if (
      noticeText.length < VALIDATION_LIMITS.noticeText.min ||
      noticeText.length > VALIDATION_LIMITS.noticeText.max
    ) {
      showMessage('error', 'Notice text must be between 1 and 320 characters.');
      return;
    }
    if (
      noticeDate.length < VALIDATION_LIMITS.noticeDate.min ||
      noticeDate.length > VALIDATION_LIMITS.noticeDate.max
    ) {
      showMessage('error', 'Notice date must be between 1 and 40 characters.');
      return;
    }
    if (
      officeHours.length < VALIDATION_LIMITS.officeHours.min ||
      officeHours.length > VALIDATION_LIMITS.officeHours.max
    ) {
      showMessage('error', 'Office hours must be between 1 and 100 characters.');
      return;
    }
    if (
      heroPhotoUrl.length > VALIDATION_LIMITS.heroPhotoUrl.max ||
      !VALIDATION_LIMITS.heroPhotoUrl.pattern.test(heroPhotoUrl)
    ) {
      showMessage(
        'error',
        'Hero Photo URL must start with https://, http://, or /assets/.'
      );
      return;
    }
    if (!VALIDATION_LIMITS.whatsappNumber.pattern.test(whatsappNumber)) {
      showMessage(
        'error',
        'WhatsApp number must be empty or 10 to 15 digits (e.g., 919876543210).'
      );
      return;
    }

    setBusy(true);
    try {
      await setDoc(doc(db, 'siteSettings', 'main'), {
        noticeText,
        noticeDate,
        noticeVisible: Boolean(draftSettings.noticeVisible),
        officeHours,
        heroPhotoUrl,
        whatsappNumber,
        updatedAt: serverTimestamp(),
      });
      await onDataUpdated();
      showMessage('success', 'Daily update and hero settings saved live.');
    } catch (err) {
      showMessage('error', 'Could not save settings. Please check permissions.');
      handleFirestoreError(err, OperationType.WRITE, 'siteSettings/main');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const title = serviceForm.title.trim();
    const description = serviceForm.description.trim();
    const notice = serviceForm.notice.trim();
    const orderNum = Math.max(0, Math.min(999, Math.round(Number(serviceForm.order) || 1)));

    if (
      title.length < VALIDATION_LIMITS.serviceTitle.min ||
      title.length > VALIDATION_LIMITS.serviceTitle.max
    ) {
      showMessage('error', 'Service title must be 2 to 100 characters.');
      return;
    }
    if (
      description.length < VALIDATION_LIMITS.serviceDescription.min ||
      description.length > VALIDATION_LIMITS.serviceDescription.max
    ) {
      showMessage('error', 'Service description must be 5 to 400 characters.');
      return;
    }
    if (notice.length > VALIDATION_LIMITS.serviceNotice.max) {
      showMessage('error', 'Service notice must be 200 characters or fewer.');
      return;
    }

    const docId = editingServiceId || sanitizeId(`${serviceForm.category}-${title}`);
    setBusy(true);
    try {
      await setDoc(doc(db, 'services', docId), {
        title,
        category: serviceForm.category,
        description,
        notice,
        order: orderNum,
        active: Boolean(serviceForm.active),
        updatedAt: serverTimestamp(),
      });
      setEditingServiceId(null);
      setServiceForm({
        title: '',
        category: 'core',
        description: '',
        notice: '',
        order: services.length + 1,
        active: true,
      });
      await onDataUpdated();
      await fetchAllAdminCatalog();
      showMessage('success', editingServiceId ? 'Service updated.' : 'Service added.');
    } catch (err) {
      showMessage('error', 'Could not save service.');
      handleFirestoreError(err, OperationType.WRITE, `services/${docId}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteService(id: string) {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'services', id));
      setConfirmDeleteServiceId(null);
      await onDataUpdated();
      await fetchAllAdminCatalog();
      showMessage('success', 'Service removed.');
    } catch (err) {
      showMessage('error', 'Could not delete service.');
      handleFirestoreError(err, OperationType.DELETE, `services/${id}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleSyncDefaultServices() {
    setBusy(true);
    try {
      const batch = writeBatch(db);
      for (const s of DEFAULT_SERVICES) {
        batch.set(doc(db, 'services', s.id), {
          title: s.title,
          category: s.category,
          description: s.description,
          notice: s.notice,
          order: s.order,
          active: s.active,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await onDataUpdated();
      await fetchAllAdminCatalog();
      showMessage('success', 'Default services synced to Firestore.');
    } catch (err) {
      showMessage('error', 'Could not sync default services.');
      handleFirestoreError(err, OperationType.WRITE, 'services');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveDocument(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const title = docForm.title.trim();
    const note = docForm.note.trim();
    const orderNum = Math.max(0, Math.min(999, Math.round(Number(docForm.order) || 1)));

    if (
      title.length < VALIDATION_LIMITS.documentTitle.min ||
      title.length > VALIDATION_LIMITS.documentTitle.max
    ) {
      showMessage('error', 'Document title must be 2 to 160 characters.');
      return;
    }
    if (note.length > VALIDATION_LIMITS.documentNote.max) {
      showMessage('error', 'Document note must be 200 characters or fewer.');
      return;
    }

    const docId = editingDocId || sanitizeId(`doc-${title}`);
    setBusy(true);
    try {
      await setDoc(doc(db, 'requiredDocuments', docId), {
        title,
        note,
        order: orderNum,
        active: Boolean(docForm.active),
        updatedAt: serverTimestamp(),
      });
      setEditingDocId(null);
      setDocForm({
        title: '',
        note: '',
        order: documents.length + 1,
        active: true,
      });
      await onDataUpdated();
      await fetchAllAdminCatalog();
      showMessage('success', editingDocId ? 'Document item updated.' : 'Document item added.');
    } catch (err) {
      showMessage('error', 'Could not save document item.');
      handleFirestoreError(err, OperationType.WRITE, `requiredDocuments/${docId}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteDocument(id: string) {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'requiredDocuments', id));
      setConfirmDeleteDocId(null);
      await onDataUpdated();
      await fetchAllAdminCatalog();
      showMessage('success', 'Document item deleted.');
    } catch (err) {
      showMessage('error', 'Could not delete document item.');
      handleFirestoreError(err, OperationType.DELETE, `requiredDocuments/${id}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleSyncDefaultDocuments() {
    setBusy(true);
    try {
      const batch = writeBatch(db);
      for (const item of DEFAULT_DOCUMENTS) {
        batch.set(doc(db, 'requiredDocuments', item.id), {
          title: item.title,
          note: item.note,
          order: item.order,
          active: item.active,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await onDataUpdated();
      await fetchAllAdminCatalog();
      showMessage('success', 'Default 13-document checklist synced to Firestore.');
    } catch (err) {
      showMessage('error', 'Could not sync default documents.');
      handleFirestoreError(err, OperationType.WRITE, 'requiredDocuments');
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdateInquiryStatus(id: string, status: InquiryStatus) {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'inquiries', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
      showMessage('success', `Inquiry marked as ${status}.`);
    } catch (err) {
      showMessage('error', 'Could not update inquiry status.');
      handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteInquiry(id: string) {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'inquiries', id));
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteInquiryId(null);
      showMessage('success', 'Inquiry deleted.');
    } catch (err) {
      showMessage('error', 'Could not delete inquiry.');
      handleFirestoreError(err, OperationType.DELETE, `inquiries/${id}`);
    } finally {
      setBusy(false);
    }
  }

  const filteredInquiries =
    statusFilter === 'all'
      ? inquiries
      : inquiries.filter((i) => i.status === statusFilter);

  const sortedServices = [...adminServices].sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return a.order - b.order;
  });
  const sortedDocs = [...adminDocuments].sort((a, b) => a.order - b.order);

  // Loading / Auth Gate Screen
  if (!authReady || checkingRole) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-sm font-medium text-slate-600">
          Verifying admin session...
        </div>
      </div>
    );
  }

  if (!user || !isAuthorized) {
    return (
      <div className="min-h-screen bg-navy-900 flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy-900 mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to website</span>
          </button>

          <h1 className="font-display text-2xl font-bold text-navy-900">
            Admin Panel Login
          </h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Sign in with the authorized Google account to manage daily updates, Siddharth&apos;s hero photo, services, documents, and client inquiries.
          </p>

          {user && !isAuthorized && (
            <div className="mt-5 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs text-amber-900 space-y-2">
                <p>
                  Signed in as <strong>{user.email}</strong>, which does not have admin access for this dashboard.
                </p>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="font-semibold underline hover:text-navy-900 cursor-pointer"
                >
                  Sign out and switch account
                </button>
              </div>
            </div>
          )}

          {authError && (
            <p className="mt-4 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
              {authError}
            </p>
          )}

          {!user && (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="mt-6 w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors cursor-pointer"
            >
              <UserCircle2 className="w-5 h-5 text-gold-300" aria-hidden="true" />
              <span>Sign in with Google</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-30 bg-navy-900 text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-gold-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>View Site</span>
            </button>
            <span className="h-4 w-px bg-white/20 shrink-0" aria-hidden="true" />
            <h1 className="font-display text-base sm:text-lg font-bold truncate">
              DocMaker Admin Panel
            </h1>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-300 truncate max-w-[200px]">
              {user.email}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-navy-800 hover:bg-navy-700 border border-white/15 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Segmented Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-xl w-fit">
          {[
            { id: 'hero' as AdminTab, label: 'Daily Update & Hero', icon: Megaphone },
            { id: 'services' as AdminTab, label: 'Services', icon: Layers },
            { id: 'documents' as AdminTab, label: 'Documents Checklist', icon: ClipboardList },
            { id: 'inquiries' as AdminTab, label: 'Inquiries', icon: Inbox },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setActiveTab(tab.id);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Inline Feedback Message */}
        {feedback && (
          <div
            role="status"
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-medium ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {feedback.type === 'success' && (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* TAB 1: DAILY UPDATES & HERO PHOTO MANAGER */}
        {activeTab === 'hero' && (
          <form
            onSubmit={handleSaveSettings}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-navy-900">
                  Daily Update Notice Board
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Changes appear instantly on the top cover section for all visitors.
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div>
                  <div className="text-sm font-semibold text-navy-900">
                    Show Notice Banner on Cover Page
                  </div>
                  <div className="text-xs text-slate-600">
                    Toggle off to temporarily hide the daily notice.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draftSettings.noticeVisible}
                  onClick={() =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      noticeVisible: !prev.noticeVisible,
                    }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ${
                    draftSettings.noticeVisible ? 'bg-navy-900' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-150 ${
                      draftSettings.noticeVisible ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="admin-notice-date"
                    className="block text-xs font-semibold text-navy-900 mb-1.5"
                  >
                    Notice Date Label
                  </label>
                  <input
                    id="admin-notice-date"
                    type="text"
                    maxLength={VALIDATION_LIMITS.noticeDate.max}
                    value={draftSettings.noticeDate}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({ ...prev, noticeDate: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:bg-white"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Cover banner updates automatically to today&apos;s date (IST) every day.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="admin-office-hours"
                    className="block text-xs font-semibold text-navy-900 mb-1.5"
                  >
                    Office Timings
                  </label>
                  <input
                    id="admin-office-hours"
                    type="text"
                    maxLength={VALIDATION_LIMITS.officeHours.max}
                    value={draftSettings.officeHours}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({ ...prev, officeHours: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="admin-notice-text"
                    className="text-xs font-semibold text-navy-900"
                  >
                    Latest Update / Notice Text
                  </label>
                  <span className="font-mono-tabular text-[11px] text-slate-500">
                    {draftSettings.noticeText.length}/{VALIDATION_LIMITS.noticeText.max}
                  </span>
                </div>
                <textarea
                  id="admin-notice-text"
                  rows={4}
                  maxLength={VALIDATION_LIMITS.noticeText.max}
                  value={draftSettings.noticeText}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({ ...prev, noticeText: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:bg-white resize-y"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-whatsapp"
                  className="block text-xs font-semibold text-navy-900 mb-1.5"
                >
                  WhatsApp Consultation Number (digits with country code, optional)
                </label>
                <input
                  id="admin-whatsapp"
                  type="text"
                  inputMode="numeric"
                  maxLength={20}
                  value={draftSettings.whatsappNumber}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      whatsappNumber: e.target.value.replace(/[^0-9]/g, ''),
                    }))
                  }
                  placeholder="9198XXXXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:bg-white"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  When configured, WhatsApp buttons across the website open a direct pre-filled chat with Siddharth.
                </p>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>{busy ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>

            {/* Hero Photo Manager */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-navy-900">
                  Hero Photo Manager
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Update Siddharth&apos;s cover portrait using any direct HTTPS image URL or restore the original photo.
                </p>
              </div>

              <div className="aspect-[4/5] w-full rounded-xl overflow-hidden border border-slate-200 bg-navy-900 flex items-center justify-center">
                {!previewImgError && draftSettings.heroPhotoUrl ? (
                  <img
                    src={draftSettings.heroPhotoUrl}
                    alt="Hero photo preview"
                    referrerPolicy="no-referrer"
                    onError={() => setPreviewImgError(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="text-center p-6 text-slate-300 text-xs">
                    Preview unavailable. Enter a valid HTTPS image URL or restore the default portrait.
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="admin-hero-url"
                  className="block text-xs font-semibold text-navy-900 mb-1.5"
                >
                  Hero Photo URL
                </label>
                <input
                  id="admin-hero-url"
                  type="text"
                  maxLength={VALIDATION_LIMITS.heroPhotoUrl.max}
                  value={draftSettings.heroPhotoUrl}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      heroPhotoUrl: e.target.value,
                    }))
                  }
                  placeholder="https://example.com/photo.jpg"
                  className="w-full px-3.5 py-2.5 text-xs font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:bg-white"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  setDraftSettings((prev) => ({
                    ...prev,
                    heroPhotoUrl: DEFAULT_HERO_PHOTO_URL,
                  }))
                }
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restore Default Portrait</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: SERVICES MANAGER */}
        {activeTab === 'services' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveService}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-navy-900">
                  {editingServiceId ? 'Edit Service' : 'Add New Service'}
                </h2>
                {editingServiceId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingServiceId(null);
                      setServiceForm({
                        title: '',
                        category: 'core',
                        description: '',
                        notice: '',
                        order: services.length + 1,
                        active: true,
                      });
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-navy-900 cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.serviceTitle.max}
                  value={serviceForm.title}
                  onChange={(e) =>
                    setServiceForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g., E-Khata Verification"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Section
                  </label>
                  <select
                    value={serviceForm.category}
                    onChange={(e) =>
                      setServiceForm((prev) => ({
                        ...prev,
                        category: e.target.value as ServiceCategory,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:bg-white"
                  >
                    <option value="core">Core Services</option>
                    <option value="ekhata">E-Khata Showcase</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={serviceForm.order}
                    onChange={(e) =>
                      setServiceForm((prev) => ({
                        ...prev,
                        order: Number(e.target.value) || 1,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={VALIDATION_LIMITS.serviceDescription.max}
                  value={serviceForm.description}
                  onChange={(e) =>
                    setServiceForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Service Notice / Note (optional)
                </label>
                <input
                  type="text"
                  maxLength={VALIDATION_LIMITS.serviceNotice.max}
                  value={serviceForm.notice}
                  onChange={(e) =>
                    setServiceForm((prev) => ({ ...prev, notice: e.target.value }))
                  }
                  placeholder="e.g., Bring latest tax receipt."
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:bg-white"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-navy-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={serviceForm.active}
                  onChange={(e) =>
                    setServiceForm((prev) => ({ ...prev, active: e.target.checked }))
                  }
                  className="accent-navy-900 w-4 h-4"
                />
                <span>Visible on public website</span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {editingServiceId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editingServiceId ? 'Update Service' : 'Add Service'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Existing Services ({sortedServices.length})
                </h2>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSyncDefaultServices}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sync Defaults to DB</span>
                </button>
              </div>

              <div className="divide-y divide-slate-200">
                {sortedServices.map((s) => (
                  <div key={s.id} className="py-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        <span className="font-semibold text-gold-600">
                          {s.category === 'core' ? 'Core Service' : 'E-Khata Showcase'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">Order {s.order}</span>
                        <span aria-hidden="true">·</span>
                        <span>{s.active ? 'Visible' : 'Hidden'}</span>
                      </div>
                      <h3 className="font-display text-base font-bold text-navy-900 mt-0.5">
                        {s.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {s.description}
                      </p>
                      {s.notice && (
                        <p className="text-xs text-amber-800 mt-1">{s.notice}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingServiceId(s.id);
                          setServiceForm({
                            title: s.title,
                            category: s.category,
                            description: s.description,
                            notice: s.notice,
                            order: s.order,
                            active: s.active,
                          });
                        }}
                        aria-label={`Edit ${s.title}`}
                        className="p-2 text-slate-500 hover:text-navy-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      {confirmDeleteServiceId === s.id ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteService(s.id)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteServiceId(s.id)}
                          aria-label={`Delete ${s.title}`}
                          className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DOCUMENTS CHECKLIST MANAGER */}
        {activeTab === 'documents' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveDocument}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-navy-900">
                  {editingDocId ? 'Edit Document' : 'Add Document Requirement'}
                </h2>
                {editingDocId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDocId(null);
                      setDocForm({
                        title: '',
                        note: '',
                        order: documents.length + 1,
                        active: true,
                      });
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-navy-900 cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Document Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.documentTitle.max}
                  value={docForm.title}
                  onChange={(e) =>
                    setDocForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g., PAN Card Copy"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Helpful Note (optional)
                </label>
                <textarea
                  rows={2}
                  maxLength={VALIDATION_LIMITS.documentNote.max}
                  value={docForm.note}
                  onChange={(e) =>
                    setDocForm((prev) => ({ ...prev, note: e.target.value }))
                  }
                  placeholder="Short instruction for clients."
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={docForm.order}
                  onChange={(e) =>
                    setDocForm((prev) => ({ ...prev, order: Number(e.target.value) || 1 }))
                  }
                  className="w-full px-3.5 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:bg-white"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-navy-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={docForm.active}
                  onChange={(e) =>
                    setDocForm((prev) => ({ ...prev, active: e.target.checked }))
                  }
                  className="accent-navy-900 w-4 h-4"
                />
                <span>Visible on public checklist</span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {editingDocId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editingDocId ? 'Update Document' : 'Add Document'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Required Documents ({sortedDocs.length})
                </h2>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSyncDefaultDocuments}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sync Defaults to DB</span>
                </button>
              </div>

              <div className="divide-y divide-slate-200">
                {sortedDocs.map((item) => (
                  <div key={item.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono-tabular">#{item.order}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.active ? 'Visible' : 'Hidden'}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-navy-900 mt-0.5">
                        {item.title}
                      </h3>
                      {item.note && (
                        <p className="text-xs text-slate-600 mt-0.5">{item.note}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDocId(item.id);
                          setDocForm({
                            title: item.title,
                            note: item.note,
                            order: item.order,
                            active: item.active,
                          });
                        }}
                        aria-label={`Edit ${item.title}`}
                        className="p-2 text-slate-500 hover:text-navy-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      {confirmDeleteDocId === item.id ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteDocument(item.id)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteDocId(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: INQUIRY VIEWER */}
        {activeTab === 'inquiries' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Consultation Inquiries ({filteredInquiries.length})
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Messages submitted from the public contact form.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['all', 'new', 'contacted', 'completed'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                        statusFilter === status
                          ? 'bg-white text-navy-900 shadow-sm'
                          : 'text-slate-600 hover:text-navy-900'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={loadingInquiries}
                  onClick={() => void fetchInquiries()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${loadingInquiries ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {loadingInquiries ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Loading inquiries...
              </div>
            ) : filteredInquiries.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No inquiries found in this view yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Client</th>
                      <th className="py-3 px-4">Service</th>
                      <th className="py-3 px-4">Message / Property Details</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredInquiries.map((inq) => {
                      const replyHref = buildWhatsAppHref(
                        inq.phone,
                        `Hello ${inq.name}, this is Siddharth from DocMaker - Property Hub regarding your enquiry for ${inq.serviceNeeded}.`
                      );
                      return (
                        <tr key={inq.id} className="align-top hover:bg-slate-50/70">
                          <td className="py-4 px-4 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                            {formatDateTime(inq.createdAt)}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">
                            <div className="font-semibold text-navy-900">{inq.name}</div>
                            <a
                              href={`tel:${inq.phone}`}
                              className="font-mono-tabular text-xs text-gold-600 hover:underline"
                            >
                              {inq.phone}
                            </a>
                          </td>
                          <td className="py-4 px-4 text-xs font-medium text-navy-900 max-w-[180px]">
                            {inq.serviceNeeded}
                          </td>
                          <td className="py-4 px-4 text-xs text-slate-700 max-w-sm space-y-1">
                            {inq.taxEstimateSummary && (
                              <div className="font-mono-tabular text-[11px] text-navy-900 bg-amber-50 border border-amber-200 rounded px-2 py-1">
                                {inq.taxEstimateSummary}
                              </div>
                            )}
                            <p className="leading-relaxed whitespace-pre-wrap break-words">
                              {inq.message || '—'}
                            </p>
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">
                            <select
                              aria-label={`Status for ${inq.name}`}
                              value={inq.status}
                              onChange={(e) =>
                                void handleUpdateInquiryStatus(
                                  inq.id,
                                  e.target.value as InquiryStatus
                                )
                              }
                              className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="completed">Completed</option>
                            </select>
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {replyHref && (
                                <a
                                  href={replyHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Message ${inq.name} on WhatsApp`}
                                  className="p-2 text-emerald-700 hover:bg-emerald-50 rounded-lg"
                                >
                                  <MessageCircle className="w-4 h-4" />
                                </a>
                              )}

                              {confirmDeleteInquiryId === inq.id ? (
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteInquiry(inq.id)}
                                  className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteInquiryId(inq.id)}
                                  aria-label={`Delete inquiry from ${inq.name}`}
                                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
