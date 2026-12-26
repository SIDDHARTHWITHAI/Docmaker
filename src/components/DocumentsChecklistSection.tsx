import { useEffect, useState } from 'react';
import { Check, ClipboardCheck, Download, Printer, RotateCcw } from 'lucide-react';
import { RequiredDocumentItem } from '../types';

interface DocumentsChecklistSectionProps {
  documents: RequiredDocumentItem[];
}

const STORAGE_KEY = 'docmaker_checked_docs_v1';

export function DocumentsChecklistSection({ documents }: DocumentsChecklistSectionProps) {
  const activeDocs = documents
    .filter((d) => d.active)
    .sort((a, b) => a.order - b.order);

  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // ignore storage errors
    }
  }, [checkedIds]);

  const checkedSet = new Set(checkedIds);
  const completedCount = activeDocs.filter((d) => checkedSet.has(d.id)).length;
  const totalCount = activeDocs.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  function toggleDoc(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleDownloadTxt() {
    const lines = [
      'DOCMAKER - PROPERTY HUB BY SIDDHARTH (Kalaburagi, Karnataka)',
      'Required Documents Checklist',
      `Status: ${completedCount} of ${totalCount} ready (${progressPct}%)`,
      '------------------------------------------------------------',
      ...activeDocs.map(
        (doc, idx) =>
          `${checkedSet.has(doc.id) ? '[x]' : '[ ]'} ${String(idx + 1).padStart(2, '0')}. ${doc.title}${
            doc.note ? `\n    - ${doc.note}` : ''
          }`
      ),
      '',
      'Note: Requirements may vary depending on property history and Khata type.',
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'DocMaker-Required-Documents-Checklist.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <section id="documents" className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="print-only hidden mb-6 border-b border-slate-300 pb-4">
          <h1 className="text-2xl font-bold text-slate-900">
            DocMaker - Property Hub By Siddharth
          </h1>
          <p className="text-sm text-slate-600">
            Kalaburagi, Karnataka · Required Documents Checklist
          </p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-gold-600 mb-2">
              <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Client Preparation Guide</span>
            </div>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900"
              style={{ textWrap: 'balance' }}
            >
              Required Documents
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Tick off the documents you already have ready. Your progress stays saved on this browser for your visit or appointment.
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Download Checklist</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Print Checklist</span>
            </button>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={() => setCheckedIds([])}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-slate-600 hover:text-navy-900 rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Readiness Progress Strip */}
        <div className="mb-8 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Checklist readiness</span>
            <span className="font-mono-tabular text-navy-900 font-semibold">
              {completedCount} of {totalCount} ready ({progressPct}%)
            </span>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gold-500 transition-[width] duration-200 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Checklist Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {activeDocs.map((item, idx) => {
            const isChecked = checkedSet.has(item.id);
            return (
              <label
                key={item.id}
                className={`group flex items-start gap-4 p-4 sm:p-5 rounded-xl border transition-colors duration-150 cursor-pointer select-none ${
                  isChecked
                    ? 'bg-amber-50/60 border-gold-400/60'
                    : 'bg-slate-50/70 border-slate-200 hover:border-navy-700/40'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleDoc(item.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors duration-150 ${
                    isChecked
                      ? 'bg-navy-900 border-navy-900 text-gold-300'
                      : 'bg-white border-slate-300 group-hover:border-navy-700'
                  }`}
                >
                  {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-tabular text-xs text-slate-400 shrink-0">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span
                      className={`text-sm sm:text-base font-semibold leading-snug ${
                        isChecked ? 'text-navy-900 line-through decoration-gold-500/70' : 'text-navy-900'
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>
                  {item.note && (
                    <p className="text-xs text-slate-600 mt-1 pl-6 leading-relaxed">
                      {item.note}
                    </p>
                  )}
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </section>
  );
}
