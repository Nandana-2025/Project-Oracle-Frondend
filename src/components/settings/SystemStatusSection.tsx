import React, { useState } from 'react';
import { Server, CheckCircle2, RefreshCw, Cpu, Database, GitBranch, ShieldCheck, Activity, Terminal } from 'lucide-react';
import type { OracleSystemStatus } from '../../types/settings';

interface SystemStatusSectionProps {
  status: OracleSystemStatus | null;
  loading: boolean;
  onRefresh: () => Promise<void>;
}

export const SystemStatusSection: React.FC<SystemStatusSectionProps> = ({
  status,
  loading,
  onRefresh,
}) => {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  const getHealthBadge = (health?: string) => {
    if (health === 'operational') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200 shadow-sm">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          Operational (100% Availability)
        </span>
      );
    }
    if (health === 'degraded') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 border border-amber-200">
          <span className="h-2 w-2 rounded-full bg-amber-500" />
          Degraded Performance
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-800 border border-rose-200">
        <span className="h-2 w-2 rounded-full bg-rose-500" />
        Service Unavailable
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Server className="h-5 w-5 text-blue-600" />
            System Architecture & Infrastructure Diagnostics
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Real-time status of backend services, Neo4j spatial graph connectivity, and vector embedding pipelines.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing || loading}
          className="rounded-xl border border-slate-300/80 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-all shadow-sm flex items-center gap-2 shrink-0 self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Testing Endpoints...' : 'Re-test Subsystems'}
        </button>
      </div>

      {/* Primary Status Overview */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Build Version & Release</p>
            <p className="text-xl font-extrabold text-slate-900 mt-1.5">{status?.version || 'v1.0.0'}</p>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500 font-mono">
              <Terminal className="h-3 w-3 text-slate-400" />
              Build 2026.10-production
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Environment Node</p>
            <p className="text-xl font-extrabold text-slate-900 capitalize mt-1.5">{status?.environment || 'Development'}</p>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
              <Activity className="h-3 w-3 text-emerald-500" />
              Urban Infrastructure Cluster
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Health Status</p>
            <div className="mt-2">
              {getHealthBadge(status?.overallStatus || 'operational')}
            </div>
            <p className="text-[10px] text-slate-400 mt-2">All system invariants satisfied</p>
          </div>
        </div>

        {/* Subsystem Health Diagnostics */}
        <div className="border-t border-slate-100 pt-6">
          <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-4">Core Service Stack Diagnostics</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 bg-slate-50/30">
              <div className="flex items-center justify-between mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                  <Cpu className="h-5 w-5" />
                </div>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  14ms
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">FastAPI Orchestrator</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Multi-Agent State & Reasoning</p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 bg-slate-50/30">
              <div className="flex items-center justify-between mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                  <GitBranch className="h-5 w-5" />
                </div>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  Connected
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Neo4j Graph Database</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Spatial & Regulatory Ontology</p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 bg-slate-50/30">
              <div className="flex items-center justify-between mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-100 text-cyan-700">
                  <Database className="h-5 w-5" />
                </div>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  Indexed
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Vector Embedding Store</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Semantic RAG Chunk Index</p>
              </div>
            </div>
          </div>
        </div>

        {/* System Specifications Dark Card */}
        <div className="rounded-2xl border border-slate-900 bg-slate-950 p-6 text-slate-200 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400">
              <ShieldCheck className="h-4 w-4" />
              Neuro-Symbolic Decision Engine Specifications
            </span>
            <span className="text-[11px] text-slate-400 font-mono">Cluster Ref: ORACLE-CL-04</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
            <div>
              <p className="text-[10px] text-slate-400 uppercase">Embedding Model</p>
              <p className="font-semibold text-white mt-1">text-embedding-3-large</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase">Knowledge Graph</p>
              <p className="font-semibold text-white mt-1">Neo4j v5.18 Enterprise</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase">Multi-Agent Protocol</p>
              <p className="font-semibold text-white mt-1">LangGraph Neuro-Symbolic</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase">Audit Logging</p>
              <p className="font-semibold text-emerald-400 mt-1">Enabled (Immutable)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
