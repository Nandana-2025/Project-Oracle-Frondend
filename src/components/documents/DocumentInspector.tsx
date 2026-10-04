import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Info,
  Landmark,
  Loader2,
  Maximize2,
  PanelLeft,
  Pencil,
  Plus,
  RefreshCw,
  Upload,
  X,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { OracleDocument } from '../../types/documents';
import { DocumentStatusBadge } from './DocumentTable';

export type PreviewTab = 'document' | 'info' | 'extracted' | 'entities' | 'usage';

export function DocumentInspector({
  document,
  onClose,
  onEdit,
  onOpenFullScreen,
  onRetry,
  onReplace,
  onViewDetails,
}: {
  document: OracleDocument | null;
  onClose: () => void;
  onEdit: (doc: OracleDocument) => void;
  onOpenFullScreen?: (doc: OracleDocument) => void;
  onRetry?: (doc: OracleDocument) => void;
  onReplace?: (doc: OracleDocument) => void;
  onViewDetails?: (doc: OracleDocument) => void;
}) {
  const [activeTab, setActiveTab] = useState<PreviewTab>('document');
  const [currentPage, setCurrentPage] = useState(12);
  const [zoomLevel, setZoomLevel] = useState(100);

  if (!document) {
    return (
      <aside className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-2xl border border-blue-200 bg-[#fbfdff] p-8 text-center shadow-[0_12px_28px_-14px_rgba(15,23,42,0.25),0_4px_10px_-6px_rgba(15,23,42,0.14)]">
        <FileText size={32} className="text-slate-300" />
        <h3 className="mt-3 text-sm font-bold text-slate-800">Select a document</h3>
        <p className="mt-1 max-w-xs text-xs text-slate-500">
          Choose a document from the table on the left to preview its content and information.
        </p>
      </aside>
    );
  }

  const totalPages = document.pages || 156;

  return (
    <aside className="flex h-full flex-col">
      {/* Main Container */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-blue-200 bg-[#fbfdff] shadow-[0_12px_28px_-14px_rgba(15,23,42,0.25),0_4px_10px_-6px_rgba(15,23,42,0.14)]">
        {/* Header with Title and Metadata */}
        <div className="border-b border-slate-100 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500 text-white shadow-sm">
                <FileText size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-sm font-bold text-slate-900">
                    {document.title}
                  </h2>
                  <DocumentStatusBadge status={document.status} />
                </div>
                <p className="text-[11px] text-slate-400">
                  {document.fileName ?? `${document.id}.pdf`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close preview"
            >
              <X size={17} />
            </button>
          </div>

          {/* Metadata Row */}
          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500">
            <span className="flex items-center gap-1 font-medium text-slate-700">
              <Landmark size={12} className="text-slate-400" />
              {document.source}
            </span>
            <span className="text-slate-300">|</span>
            <span>{document.type}</span>
            <span className="text-slate-300">|</span>
            <span>{document.uploadedAt}</span>
            <span className="text-slate-300">|</span>
            <span>{document.fileSize ?? '12.4 MB'}</span>
            <span className="text-slate-300">|</span>
            <span>{totalPages} pages</span>
          </div>

          {/* Failure Banner & Action Card */}
          {(document.status === 'failed' || document.status === 'partially_processed') && (
            <div className={`mt-3.5 rounded-xl border p-3.5 text-xs ${document.status === 'partially_processed' ? 'border-amber-200 bg-amber-50/90 text-amber-950' : 'border-rose-200 bg-rose-50/90 text-rose-950'}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {document.status === 'partially_processed' ? (
                    <AlertTriangle size={17} className="text-amber-600 shrink-0" />
                  ) : (
                    <AlertCircle size={17} className="text-rose-600 shrink-0" />
                  )}
                  <h3 className="font-bold text-xs sm:text-sm">
                    {document.status === 'partially_processed' ? 'Document Partially Processed' : 'Document Processing Failed'}
                  </h3>
                </div>
              </div>

              <div className="mt-2.5 space-y-1 text-[11px] leading-relaxed">
                <p><span className="font-bold">Failed during:</span> <span className="underline decoration-2">{document.failureDetails?.failedStageName ?? 'Text Extraction'}</span></p>
                <p><span className="font-bold">Reason:</span> {document.failureDetails?.reason ?? 'Unable to extract readable text from PDF.'}</p>
              </div>

              <div className="mt-2.5 border-t border-slate-200/60 pt-2">
                <span className="font-bold block text-[11px] mb-1">What you can do:</span>
                <ul className="space-y-0.5 text-[11px] opacity-90">
                  <li>• Retry processing pipeline</li>
                  <li>• Replace document with an unlocked or clean PDF</li>
                  <li>• View processing details & stage execution</li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onRetry?.(document)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 shadow-2xs"
                >
                  <RefreshCw size={13} />
                  <span>Retry Processing</span>
                </button>
                <button
                  type="button"
                  onClick={() => onReplace?.(document)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Upload size={13} />
                  <span>Replace Document</span>
                </button>
                <button
                  type="button"
                  onClick={() => onViewDetails?.(document)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Info size={13} />
                  <span>View Details</span>
                </button>
              </div>

              {/* Pipeline Stage Visualizer */}
              {document.stages && document.stages.length > 0 && (
                <div className="mt-3 border-t border-slate-200/60 pt-2.5">
                  <span className="font-bold text-[11px] text-slate-800 block mb-1.5">Processing Pipeline:</span>
                  <div className="space-y-1 font-mono text-[10px]">
                    {document.stages.map((st) => (
                      <div key={st.name} className="flex items-center justify-between py-0.5">
                        <span className="flex items-center gap-1.5">
                          {st.status === 'completed' && <CheckCircle2 size={12} className="text-emerald-600 shrink-0" />}
                          {st.status === 'failed' && <XCircle size={12} className="text-rose-600 shrink-0" />}
                          {st.status === 'current' && <Loader2 size={12} className="animate-spin text-blue-600 shrink-0" />}
                          {st.status === 'skipped' && <span className="text-slate-400 font-bold">⊘</span>}
                          {st.status === 'pending' && <span className="text-slate-300">○</span>}
                          <span className={st.status === 'failed' ? 'font-bold text-rose-700' : 'text-slate-700'}>{st.label}</span>
                        </span>
                        <span className="text-[10px] text-slate-500 capitalize">{st.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tabs */}
          <div className="mt-4 flex items-center gap-5 overflow-x-auto border-b border-slate-100 pb-0.5 text-xs font-semibold">
            {[
              { id: 'document' as const, label: 'Document View' },
              { id: 'info' as const, label: 'Document Information' },
              { id: 'extracted' as const, label: 'Extracted Content' },
              { id: 'entities' as const, label: 'Related Entities' },
              { id: 'usage' as const, label: 'Usage in Analyses' },
            ].map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`shrink-0 border-b-2 pb-2 transition-colors ${
                  activeTab === id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: Document PDF Viewer */}
        {activeTab === 'document' && (
          <div className="flex flex-1 flex-col min-h-0">
            {/* Viewer Top Toolbar */}
            <div className="flex items-center justify-between border-b border-slate-700 bg-[#2b3543] px-3 py-2 text-xs text-white">
              <div className="flex items-center gap-2">
                <button type="button" className="rounded p-1 hover:bg-slate-700" title="Toggle Sidebar">
                  <PanelLeft size={14} />
                </button>
                <button type="button" className="rounded p-1 hover:bg-slate-700" title="Add note">
                  <Plus size={14} />
                </button>
                <span className="text-[11px] text-slate-300">
                  Page {currentPage} / {totalPages}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-slate-300">{zoomLevel}%</span>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(50, z - 10))}
                  className="rounded p-1 hover:bg-slate-700"
                  title="Zoom Out"
                >
                  <ZoomOut size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(200, z + 10))}
                  className="rounded p-1 hover:bg-slate-700"
                  title="Zoom In"
                >
                  <ZoomIn size={14} />
                </button>
                <button type="button" className="rounded p-1 hover:bg-slate-700" title="Download">
                  <Download size={14} />
                </button>
                <button type="button" className="rounded p-1 hover:bg-slate-700" title="Fullscreen">
                  <Maximize2 size={14} />
                </button>
              </div>
            </div>

            {/* Viewer Main Body */}
            <div className="flex flex-1 min-h-[460px] sm:min-h-[500px] bg-[#404c5c]">
              {/* Left Thumbnail Strip */}
              <div className="flex w-20 flex-col items-center gap-2.5 overflow-y-auto border-r border-slate-600 bg-[#323c4a] py-3">
                {[10, 12, 13].map((pageNum) => (
                  <div
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className="flex cursor-pointer flex-col items-center gap-1"
                  >
                    <div
                      className={`h-16 w-12 rounded border bg-white shadow-sm transition ${
                        currentPage === pageNum
                          ? 'border-2 border-blue-500 ring-2 ring-blue-400/40'
                          : 'border-slate-500 hover:border-slate-300'
                      }`}
                    >
                      <div className="p-1 text-[5px] text-slate-400">
                        <div className="mb-1 h-1 w-6 rounded bg-slate-300" />
                        <div className="space-y-0.5">
                          <div className="h-0.5 w-full bg-slate-200" />
                          <div className="h-0.5 w-4/5 bg-slate-200" />
                          <div className="h-0.5 w-3/4 bg-slate-200" />
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-300">{pageNum}</span>
                  </div>
                ))}
              </div>

              {/* Main Document Canvas View */}
              <div className="flex flex-1 items-center justify-center overflow-auto p-4">
                <div
                  className="flex h-full min-h-[420px] max-h-[520px] w-full max-w-[340px] sm:max-w-[400px] flex-col justify-between rounded bg-white p-5 text-center shadow-xl"
                  style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'center center' }}
                >
                  {/* Official Header */}
                  <div>
                    <div className="flex items-center justify-center gap-3">
                      {/* Government Seal & Disaster Seal */}
                      <div className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 bg-slate-50 text-[8px] font-bold text-slate-700">
                        🏛
                      </div>
                      <div className="flex h-7 w-7 items-center justify-center rounded-full border border-amber-400 bg-amber-50 text-[8px] font-bold text-amber-700">
                        🛡
                      </div>
                    </div>
                    <p className="mt-2 text-[7px] font-bold uppercase tracking-wider text-slate-700">
                      GOVERNMENT OF KERALA
                    </p>
                    <p className="text-[6px] font-semibold uppercase tracking-wider text-slate-500">
                      DEPARTMENT OF DISASTER MANAGEMENT
                    </p>

                    <h3 className="mt-3 text-xs font-black uppercase leading-tight text-slate-900">
                      {document.title}
                    </h3>
                  </div>

                  {/* Scenic Bridge / Floodway Illustration */}
                  <div className="my-2 overflow-hidden rounded-md border border-slate-200 bg-slate-100 shadow-inner">
                    <svg className="h-28 w-full" viewBox="0 0 300 120" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#38bdf8" />
                          <stop offset="50%" stopColor="#bae6fd" />
                          <stop offset="100%" stopColor="#f0f9ff" />
                        </linearGradient>
                        <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0284c7" />
                          <stop offset="100%" stopColor="#0369a1" />
                        </linearGradient>
                      </defs>
                      <rect width="300" height="70" fill="url(#skyGrad)" />
                      {/* Hills */}
                      <path d="M0 60 Q 60 30, 130 55 T 260 40 T 300 50 L 300 70 L 0 70 Z" fill="#64748b" opacity="0.6" />
                      <path d="M0 65 Q 90 45, 180 60 T 300 58 L 300 70 L 0 70 Z" fill="#475569" opacity="0.8" />
                      {/* Water */}
                      <rect y="70" width="300" height="50" fill="url(#waterGrad)" />
                      {/* Bridge structure */}
                      <rect x="20" y="66" width="260" height="4" fill="#334155" />
                      {[40, 80, 120, 160, 200, 240].map((x) => (
                        <rect key={x} x={x} y="68" width="6" height="30" fill="#1e293b" />
                      ))}
                      {/* Sun reflection */}
                      <circle cx="230" cy="30" r="10" fill="#fef08a" opacity="0.8" />
                    </svg>
                  </div>

                  <p className="text-[7px] text-slate-400 font-mono">
                    Prepared for District Emergency Operations Centre
                  </p>
                </div>
              </div>
            </div>

            {/* Viewer Bottom Footer Toolbar */}
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-4 py-2.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="rounded p-1 text-slate-500 hover:bg-slate-200"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>
                <span>Page</span>
                <span className="font-bold text-slate-800">{currentPage}</span>
                <span>of {totalPages}</span>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded p-1 text-slate-500 hover:bg-slate-200"
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenFullScreen?.(document)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284c7] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0369a1]"
              >
                <Maximize2 size={13} />
                <span>Open in Full Screen</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Document Information */}
        {activeTab === 'info' && (
          <div className="flex-1 min-h-[460px] sm:min-h-[500px] overflow-y-auto p-5 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <FileText size={15} />
                </span>
                <h3 className="text-sm font-bold text-slate-900">Document Information</h3>
              </div>

              <button
                type="button"
                onClick={() => onEdit(document)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Pencil size={12} />
                <span>Edit</span>
              </button>
            </div>

            {/* Information Grid */}
            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-[120px_1fr] items-center gap-2">
                <span className="font-semibold text-slate-600">Title</span>
                <span className="font-semibold text-slate-950">{document.title}</span>
              </div>

              <div className="grid grid-cols-[120px_1fr] items-center gap-2">
                <span className="font-semibold text-slate-600">File Name</span>
                <span className="font-mono font-medium text-slate-900">{document.fileName ?? `${document.id}.pdf`}</span>
              </div>

              <div className="grid grid-cols-[120px_1fr] items-center gap-2">
                <span className="font-semibold text-slate-600">Category</span>
                <span className="font-semibold text-slate-900">{document.category || 'General'}</span>
              </div>

              <div className="grid grid-cols-[120px_1fr] items-center gap-2">
                <span className="font-semibold text-slate-600">Type</span>
                <span className="font-semibold text-slate-900">{document.type}</span>
              </div>

              <div className="grid grid-cols-[120px_1fr] items-center gap-2">
                <span className="font-semibold text-slate-600">Source</span>
                <span className="font-semibold text-slate-900">{document.source}</span>
              </div>

              {document.department && (
                <div className="grid grid-cols-[120px_1fr] items-center gap-2">
                  <span className="font-semibold text-slate-600">Department</span>
                  <span className="font-semibold text-slate-900">{document.department}</span>
                </div>
              )}

              <div className="grid grid-cols-[120px_1fr] items-center gap-2">
                <span className="font-semibold text-slate-600">Upload Date</span>
                <span className="font-medium text-slate-900">{document.uploadedAt}</span>
              </div>

              <div className="grid grid-cols-[120px_1fr] items-center gap-2">
                <span className="text-slate-500">Status</span>
                <div>
                  <DocumentStatusBadge status={document.status} />
                </div>
              </div>

              <div className="grid grid-cols-[120px_1fr] items-center gap-2">
                <span className="font-semibold text-slate-600">Total Pages</span>
                <span className="font-medium text-slate-900">{totalPages}</span>
              </div>

              <div className="grid grid-cols-[120px_1fr] items-center gap-2">
                <span className="font-semibold text-slate-600">File Size</span>
                <span className="font-medium text-slate-900">{document.fileSize ?? '12.4 MB'}</span>
              </div>

              {document.tags && document.tags.length > 0 && (
                <div className="grid grid-cols-[120px_1fr] items-start gap-2 pt-1">
                  <span className="text-slate-500">Tags</span>
                  <div className="flex flex-wrap gap-1">
                    {document.tags.map((tag) => (
                      <span key={tag} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {document.summary && (
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-700">Summary</span>
                  <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-[13px] leading-5 text-slate-800">
                    {document.summary}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Extracted Content */}
        {activeTab === 'extracted' && (
          <div className="flex-1 min-h-[460px] sm:min-h-[500px] overflow-y-auto p-4 text-[13px] leading-5 text-slate-700">
            <h4 className="font-bold tracking-tight text-slate-950">Extracted Text Content (Page {currentPage}):</h4>
            <p className="mt-2 whitespace-pre-line rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-5 text-slate-800">
              {document.summary || 'Summary and extracted civic information for this report.'}
            </p>
          </div>
        )}

        {/* Tab 4: Related Entities */}
        {activeTab === 'entities' && (
          <div className="flex-1 min-h-[460px] sm:min-h-[500px] overflow-y-auto p-4">
            <p className="text-xs text-slate-500">
              Identified entities in this document ({document.entitiesCount || 342} total):
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {['Periyar River Basin', 'Aluva Municipality', 'KWA Sluice Gates', 'NH 544 Bridge', 'Kochi Corp', 'Kerala SDMA', 'Relief Shelters', 'Mullassery Canal'].map((ent) => (
                <span key={ent} className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                  {ent}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Usage in Analyses */}
        {activeTab === 'usage' && (
          <div className="flex-1 min-h-[460px] sm:min-h-[500px] overflow-y-auto p-4 text-xs text-slate-600">
            <p className="font-semibold text-slate-800">Referenced in 4 Recent Analyses:</p>
            <ul className="mt-2.5 space-y-2">
              <li className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="font-bold text-slate-900">Aluva Inundation Vulnerability Assessment</p>
                <p className="mt-0.5 text-[11px] text-slate-500">Cited 18 evidence points · Dec 2024</p>
              </li>
              <li className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="font-bold text-slate-900">Mullassery Canal Desilting Priority Plan</p>
                <p className="mt-0.5 text-[11px] text-slate-500">Cited 12 evidence points · Nov 2024</p>
              </li>
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
}
