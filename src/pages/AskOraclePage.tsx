import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight, Building2, Check, CircleAlert, Clock3, Download, LoaderCircle, MapPinned, Pencil, Scale, Send, Shield, WalletCards, Waves } from 'lucide-react';
import { AppHeader } from '../components/layout/AppHeader';
import { Sidebar } from '../components/layout/Sidebar';
import { SpecialistAnalysisModal } from '../components/oracle/SpecialistAnalysisModal';
import { authService } from '../services/auth';
import { queryApi } from '../services/api/queryApi';
import { useSettings } from '../context/SettingsContext';
import type { QuerySummary, SpecialistAgentId } from '../types/query';

const specialists = [
  { id: 'risk', name: 'Flood Risk', description: 'Reviews hazards, exposure, and vulnerable areas.', color: 'blue', icon: Waves },
  { id: 'infrastructure', name: 'Infrastructure', description: 'Assesses critical assets and possible interventions.', color: 'cyan', icon: Building2 },
  { id: 'budget', name: 'Resources', description: 'Considers costs, funding, and resource constraints.', color: 'indigo', icon: WalletCards },
  { id: 'policy', name: 'Policy & Planning', description: 'Checks applicable plans, standards, and constraints.', color: 'sky', icon: Scale },
  { id: 'mitigation', name: 'Preparedness', description: 'Considers mitigation and emergency readiness.', color: 'teal', icon: Shield },
] satisfies { id: SpecialistAgentId; name: string; description: string; color: string; icon: typeof Waves }[];

const specialistStyles: Record<string, string> = {
  blue: 'bg-blue-50 text-blue-700',
  cyan: 'bg-cyan-50 text-cyan-800',
  indigo: 'bg-indigo-50 text-indigo-700',
  sky: 'bg-sky-50 text-sky-700',
  teal: 'bg-teal-50 text-teal-700',
};

const statusLabels: Record<QuerySummary['status'], string> = {
  verified: 'Verified',
  partially_verified: 'Partially verified',
  conflicting_evidence: 'Conflicting evidence',
  insufficient_evidence: 'Insufficient evidence',
};

const statusStyles: Record<QuerySummary['status'], string> = {
  verified: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  partially_verified: 'border-amber-200 bg-amber-50 text-amber-800',
  conflicting_evidence: 'border-rose-200 bg-rose-50 text-rose-800',
  insufficient_evidence: 'border-slate-200 bg-slate-100 text-slate-700',
};

function MediatorFlow({ result, onOpenAnalysis }: { result: QuerySummary | null; onOpenAnalysis: (id: SpecialistAgentId) => void }) {
  return (
    <section aria-labelledby="agent-analysis-heading" className="mt-7">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="agent-analysis-heading" className="text-base font-bold text-slate-900">Agent Analysis</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Five specialist perspectives contribute independently to the final recommendation.</p>
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-slate-600 dark:text-slate-300">Step 2 — 5 Specialist Agents</p>
      </div>

      <div className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 xl:grid-cols-5">
        {specialists.map((specialist, index) => {
          const analysis = result?.specialistAnalyses?.find((item) => item.id === specialist.id);
          const StatusIcon = analysis?.status === 'completed' ? Check : analysis?.status === 'processing' ? LoaderCircle : analysis?.status === 'unavailable' ? CircleAlert : Clock3;
          const statusText = analysis?.status === 'completed' ? 'Analysis complete'
            : analysis?.status === 'processing' ? 'Analysis in progress'
              : analysis?.status === 'unavailable' ? 'Unavailable'
                : result ? 'Awaiting agent results' : 'Awaiting question';
          return (
            <article key={specialist.id} className="flex min-h-[224px] flex-col rounded-xl border border-blue-200 bg-[#eff6ff] p-4 shadow-[0_10px_24px_-12px_rgba(15,23,42,0.24),0_3px_8px_-4px_rgba(15,23,42,0.12)] transition-shadow hover:shadow-[0_14px_28px_-12px_rgba(15,23,42,0.28),0_5px_10px_-5px_rgba(15,23,42,0.14)] dark:border-[#31506f] dark:bg-[#112944] sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${specialistStyles[specialist.color]}`}><specialist.icon size={17} /></span>
                <span className="text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">Agent {String(index + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="mt-3 text-sm font-bold leading-5 text-slate-900 dark:text-slate-100">{specialist.name}</h3>
              <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">{analysis?.summary || specialist.description}</p>
              <div className="mt-3 flex items-center gap-2 border-t border-blue-100 pt-2.5 dark:border-slate-700">
                <StatusIcon size={14} className={`${analysis?.status === 'completed' ? 'text-emerald-700' : analysis?.status === 'unavailable' ? 'text-rose-700' : 'text-slate-600 dark:text-slate-300'} ${analysis?.status === 'processing' ? 'animate-spin' : ''}`} />
                <span className={`text-[11px] font-semibold ${analysis?.status === 'completed' ? 'text-emerald-800 dark:text-emerald-300' : analysis?.status === 'unavailable' ? 'text-rose-800 dark:text-rose-300' : 'text-slate-700 dark:text-slate-300'}`}>{statusText}</span>
              </div>
              <button type="button" onClick={() => onOpenAnalysis(specialist.id)} className="mt-2 inline-flex w-fit items-center gap-1 text-xs font-bold text-blue-800 transition-colors hover:text-blue-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-sky-300 dark:hover:text-sky-200">
                View analysis <ArrowUpRight size={14} />
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default function AskOraclePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<QuerySummary | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<SpecialistAgentId | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { settings } = useSettings();
  const user = authService.getCurrentUser();
  if (!user) return null;
  const previewMode = authService.isMockAuthEnabled();

  const submitQuestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);
    try {
      const query = await queryApi.submitQuery({ question: trimmedQuestion });
      setResult(query);
      setQuestion(query.question);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to submit your question.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const editQuestion = () => {
    setQuestion(result?.question ?? question);
    setResult(null);
    setError(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const exportSummary = () => {
    if (!result?.recommendation) return;
    const lines = [
      'Project Oracle — Decision Summary',
      '',
      `Question: ${result.question}`,
      `Status: ${statusLabels[result.status]}`,
      `Request ID: ${result.id}`,
      result.specialistInputCount !== undefined ? `Specialist inputs: ${result.specialistInputCount}` : '',
      result.confidenceScore !== undefined ? `Confidence: ${result.confidenceScore}%` : '',
      result.processingTimeSeconds !== undefined ? `Processing time: ${result.processingTimeSeconds}s` : '',
      '',
      'ORACLE SYNTHESIS',
      result.synthesis || 'No synthesis was returned.',
      '',
      'FINAL RECOMMENDATION',
      result.recommendation,
    ].filter((line) => line !== '');
    const file = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `oracle-summary-${result.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 lg:flex">
      <Sidebar user={user} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <AppHeader user={user} onMenuClick={() => setSidebarOpen(true)} section="Ask Oracle" showLogout={false} />
        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-9">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-600 dark:text-blue-200">Project Oracle <span className="px-1 text-slate-400 dark:text-blue-400">/</span> Workspace</p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#102a48] dark:text-white sm:text-[30px]">Ask Oracle</h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">Explore flood-resilience questions through specialist analysis, evidence, and a clear decision recommendation.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold shadow-sm ${previewMode ? 'border-amber-200 bg-amber-50 text-amber-950' : 'border-blue-200 bg-blue-50 text-blue-900 dark:border-[#365575] dark:bg-[#102943] dark:text-blue-200'}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${previewMode ? 'bg-amber-500' : 'bg-blue-600'}`} />
                {previewMode ? 'Preview mode · backend not connected' : 'Backend mode · connection checked on submit'}
              </span>
            </div>
          </div>

          {previewMode && <div role="status" className="mb-5 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950 shadow-sm dark:border-amber-800 dark:bg-[#382d16] dark:text-amber-100">
            <CircleAlert size={16} className="mt-0.5 shrink-0 text-amber-700" />
            <p><strong>Preview authentication is active.</strong> Question analysis is disabled until the Oracle backend is configured. Set <code className="rounded bg-amber-100 px-1 py-0.5 dark:bg-amber-950 dark:text-amber-100">VITE_USE_MOCK_AUTH=false</code> and your backend URL in <code className="rounded bg-amber-100 px-1 py-0.5 dark:bg-amber-950 dark:text-amber-100">.env.local</code>.</p>
          </div>}

          <section aria-labelledby="question-heading" className="rounded-2xl border border-white/20 bg-gradient-to-br from-[#0c1e37] via-[#12365b] to-[#0c5270] p-5 text-white shadow-[0_18px_36px_-12px_rgba(12,30,55,0.5),0_6px_14px_-6px_rgba(12,30,55,0.22)] sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-sky-200">Step 1 · User question</p><h2 id="question-heading" className="mt-1 text-lg font-bold text-white">What would you like to understand?</h2></div>
              {result && <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyles[result.status]}`}><Check size={14} />{statusLabels[result.status]}</span>}
            </div>

            {result && <div className="mb-4 flex flex-col gap-3 rounded-xl border border-white/20 bg-white/10 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1"><p className="text-[11px] font-bold uppercase tracking-wide text-sky-200">Submitted question</p><p className="mt-1 text-sm font-semibold leading-relaxed text-white">{result.question}</p><p className="mt-1 text-xs text-blue-100">Request ID: {result.id}{result.submittedAt ? ` · ${result.submittedAt}` : ''}</p></div>
              <button type="button" onClick={editQuestion} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"><Pencil size={14} /> Edit question</button>
            </div>}

            <form onSubmit={submitQuestion}>
              <label htmlFor="oracle-question" className="mb-2 block text-sm font-semibold text-blue-50">{result ? 'Ask a follow-up or a new question' : 'Your question'}</label>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <textarea
                  id="oracle-question"
                  ref={inputRef}
                  rows={3}
                  maxLength={4000}
                  required
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder="For example: Which flood mitigation measures should be prioritized in high-risk areas?"
                  className="min-h-[112px] min-w-0 flex-1 resize-y rounded-xl border border-blue-100 bg-[#f8fbff] px-4 py-3 text-base leading-relaxed text-slate-900 outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-200 placeholder:text-slate-600 dark:border-slate-600 dark:bg-[#0c2037] dark:text-slate-100 dark:focus:border-blue-400 dark:focus:bg-[#142d49] dark:placeholder:text-slate-400"
                />
                <button type="submit" disabled={isSubmitting || !question.trim() || previewMode} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-800 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50">
                  {isSubmitting ? <LoaderCircle size={15} className="animate-spin" /> : <Send size={14} />}
                  {isSubmitting ? 'Submitting…' : previewMode ? 'Backend required' : result ? 'Submit question' : 'Ask Oracle'}
                </button>
              </div>
              <div className="mt-2 flex justify-between gap-3 text-xs text-blue-100"><span>{previewMode ? 'Backend analysis is unavailable in preview mode.' : 'Question will be submitted to the configured Oracle backend.'}</span><span>{question.length}/4000</span></div>
              {error && <div role="alert" className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800"><CircleAlert size={15} className="mt-0.5 shrink-0" />Could not submit the question. {error}</div>}
            </form>
            {!result && <div className="mt-5 border-t border-white/20 pt-4">
              <p className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-blue-50"><MapPinned size={15} className="text-sky-200" />Example flood-resilience questions</p>
              <div className="flex flex-wrap gap-2">
                {[
                  'Which flood mitigation measures should be prioritized in high-risk areas?',
                  'How should limited resources be allocated across vulnerable infrastructure?',
                  'What evidence supports the proposed flood preparedness plan?',
                ].map((prompt) => <button key={prompt} type="button" onClick={() => { setQuestion(prompt); inputRef.current?.focus(); }} className="rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-left text-xs font-medium leading-relaxed text-white transition hover:border-white/40 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">{prompt}</button>)}
              </div>
            </div>}
          </section>

          {settings.analysis.showAgentFindings && (
            <MediatorFlow result={result} onOpenAnalysis={setSelectedAgent} />
          )}

          <section aria-label="Synthesis and recommendation" className="mt-5 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
            <article aria-labelledby="synthesis-heading" className="flex min-h-[260px] flex-col rounded-2xl border border-blue-200 bg-[#f5f9ff] p-5 shadow-[0_12px_28px_-10px_rgba(15,23,42,0.24),0_4px_10px_-6px_rgba(15,23,42,0.14)] dark:border-[#31506f] dark:bg-[#102943] sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-blue-800 dark:text-sky-300">Step 3 — Oracle Synthesis</p>
                <span className="shrink-0 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-900 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200">
                  {result?.specialistInputCount !== undefined ? `Synthesized from ${result.specialistInputCount} inputs` : 'Awaiting specialist inputs'}
                </span>
              </div>
              <h2 id="synthesis-heading" className="mt-4 text-lg font-bold text-slate-950 dark:text-white">Multi-Agent Consensus</h2>
              <p className="mt-3 flex-1 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {result?.synthesis || 'The Decision Mediator synthesis will appear here when returned by the backend.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-blue-100 pt-3 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300">
                <span>Confidence score: <strong className="text-slate-900 dark:text-slate-100">{result?.confidenceScore !== undefined ? `${result.confidenceScore}%` : 'Not provided'}</strong></span>
                <span>Processing time: <strong className="text-slate-900 dark:text-slate-100">{result?.processingTimeSeconds !== undefined ? `${result.processingTimeSeconds}s` : 'Not provided'}</strong></span>
              </div>
            </article>

            <article aria-labelledby="recommendation-heading" className="flex min-h-[260px] flex-col rounded-2xl border border-white/20 bg-gradient-to-br from-[#0c1e37] via-[#12365b] to-[#0c5270] p-5 text-white shadow-[0_18px_36px_-12px_rgba(12,30,55,0.5),0_6px_14px_-6px_rgba(12,30,55,0.22)] sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-sky-200">Step 4 — Final Recommendation</p>
                <span className="shrink-0 rounded-md border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-sky-50">
                  {result?.recommendation ? 'Actionable Decision' : 'Awaiting analysis'}
                </span>
              </div>
              <h2 id="recommendation-heading" className="mt-4 text-lg font-bold text-white">Prioritized Action Plan</h2>
              <p className="mt-3 flex-1 whitespace-pre-line text-sm leading-relaxed text-blue-50">
                {result?.recommendation || 'The final recommendation will appear here when returned by the backend.'}
              </p>
              {result && <p className="mt-3 text-xs text-blue-100">Backend status: {statusLabels[result.status]}</p>}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-3">
                <span className="text-xs text-blue-100">{result?.recommendation ? 'Ready for executive review & export' : 'Available after backend analysis'}</span>
                <button type="button" onClick={exportSummary} disabled={!result?.recommendation} className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-[#395574] disabled:text-blue-100">
                  <Download size={14} /> Export Summary
                </button>
              </div>
            </article>
          </section>
          <footer className="mt-8 border-t border-slate-200/80 py-5 text-center text-xs leading-relaxed text-slate-600 dark:border-slate-700 dark:text-slate-400">Oracle provides evidence-grounded decision support; final decisions remain with authorized people.</footer>
        </main>
      </div>
      {selectedAgent && <SpecialistAnalysisModal
        agentName={specialists.find((specialist) => specialist.id === selectedAgent)?.name ?? 'Specialist agent'}
        analysis={result?.specialistAnalyses?.find((analysis) => analysis.id === selectedAgent)}
        onClose={() => setSelectedAgent(null)}
      />}
    </div>
  );
}
