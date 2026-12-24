import React from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Clock, User, GitCompare, CheckCircle2, AlertCircle } from 'lucide-react';
import { useDeltaFull, useMasterDeltaFull } from '../../hooks/useDelta';
import type { DeltaItem } from '../../types/delta.types';

export const kindColors = {
  added:    { bg: 'bg-emerald-50', border: 'border-emerald-100',
              badge: 'bg-emerald-100 text-emerald-700', icon: '+',
              iconColor: 'text-emerald-600' },
  removed:  { bg: 'bg-rose-50',    border: 'border-rose-100',
              badge: 'bg-rose-100 text-rose-700',    icon: '−',
              iconColor: 'text-rose-500' },
  modified: { bg: 'bg-amber-50',   border: 'border-amber-100',
              badge: 'bg-amber-100 text-amber-700',  icon: '~',
              iconColor: 'text-amber-600' },
  new:      { bg: 'bg-blue-50',    border: 'border-blue-100',
              badge: 'bg-blue-100 text-blue-700',    icon: '★',
              iconColor: 'text-blue-600' },
};

export function DeltaChangeCard({ item }: { item: DeltaItem | any }) {
  const c = kindColors[item.kind] || kindColors.modified;
  return (
    <div className={`flex flex-col gap-2 p-3 rounded-2xl border ${c.bg} ${c.border}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`font-black text-sm shrink-0 ${c.iconColor}`}>
            {c.icon}
          </span>
          <span className="text-xs font-black uppercase tracking-wide text-slate-700">
            {item.label}
          </span>
          {item.isUnsaved && (
            <span className="px-1.5 py-0.5 rounded-full text-[8px] font-black bg-violet-100 text-violet-700 border border-violet-200 uppercase tracking-wide">
              unsaved
            </span>
          )}
          {item.changeSource === 'master_propagated' && (
            <span className="px-1.5 py-0.5 rounded-full text-[8px] font-black bg-amber-100 text-amber-700 border border-amber-200 uppercase tracking-wide">
              from master
            </span>
          )}
        </div>
        {!item.isUnsaved && (
          <div className="flex items-center gap-2 text-[9px] text-slate-400 shrink-0">
            <User size={9} />
            <span>{item.changedBy}</span>
            <Clock size={9} />
            <span>
              {new Date(item.changedAt).toLocaleString('en-IN', {
                day: '2-digit', month: 'short',
                hour: '2-digit', minute: '2-digit'
              })}
            </span>
          </div>
        )}
      </div>
      {item.fields && item.fields.length > 0 && (
        <div className="ml-4 space-y-1 border-l-2 border-slate-200 pl-3">
          {item.fields.map((f, fi) => (
            <div key={fi} className="flex items-baseline gap-1 flex-wrap">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest shrink-0">
                {f.field}:
              </span>
              <span className="text-[10px] font-bold text-rose-400 line-through leading-tight">
                {f.from}
              </span>
              <span className="text-[9px] text-slate-300 shrink-0">→</span>
              <span className="text-[10px] font-bold text-emerald-600 leading-tight">
                {f.to}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export const SchemeLetterDelta: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') ?? 'master';
  const rsid = searchParams.get('rsid') ?? null;
  const masterResult = useMasterDeltaFull(type === 'master' ? (id ?? null) : null);
  const regionalResult = useDeltaFull(type === 'regional' ? rsid : null);
  const { data, isLoading, error } = type === 'master' ? masterResult : regionalResult;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-slate-400 font-bold uppercase tracking-widest animate-pulse">
          Loading delta…
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <AlertCircle size={32} className="text-rose-400" strokeWidth={1} />
        <p className="text-sm text-slate-500 font-bold">
          Could not load delta summary
        </p>
      </div>
    );
  }

  const { sections, meta } = data;

  return (
    <div className="max-w-4xl mx-auto py-8 px-6">

      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-700 transition-colors text-sm font-bold"
        >
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <GitCompare size={20} className="text-slate-600" />
            <h1 className="text-xl font-black text-slate-800">
              Delta Summary
            </h1>
            {meta.regionCode && (
              <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-black uppercase tracking-widest">
                {meta.regionCode}
              </span>
            )}
            <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-black uppercase tracking-widest">
              {meta.cycleMonth}
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            {meta.letterNumber} · {meta.totalChanges} change
            {meta.totalChanges !== 1 ? 's' : ''} from previous month
          </p>
        </div>
      </div>

      {/* Meta bar */}
      <div className="flex items-center gap-6 p-4 bg-white border border-slate-100 rounded-2xl shadow-sm mb-6">
        <div className="flex items-center gap-2 text-slate-500">
          <Clock size={13} />
          <span className="text-xs font-bold">Last computed</span>
          <span className="text-xs text-slate-700 font-black">
            {new Date(meta.lastComputedAt).toLocaleString('en-IN', {
              day: '2-digit', month: 'short', year: 'numeric',
              hour: '2-digit', minute: '2-digit'
            })}
          </span>
        </div>
        <div className="w-px h-4 bg-slate-200" />
        <div className="flex items-center gap-2 text-slate-500">
          <span className="text-xs font-bold">Snapshot baseline</span>
          <span className="text-xs text-slate-700 font-black">
            {meta.snapshotFrozenAt
              ? new Date(meta.snapshotFrozenAt).toLocaleString('en-IN', {
                  day: '2-digit', month: 'short', year: 'numeric'
                })
              : '—'}
          </span>
        </div>
        <div className="flex-1" />
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl ${
          meta.totalChanges === 0
            ? 'bg-emerald-50 text-emerald-700'
            : 'bg-amber-50 text-amber-700'
        }`}>
          {meta.totalChanges === 0
            ? <CheckCircle2 size={13} />
            : <GitCompare size={13} />
          }
          <span className="text-xs font-black">
            {meta.totalChanges === 0
              ? 'No changes'
              : `${meta.totalChanges} change${meta.totalChanges !== 1 ? 's' : ''}`
            }
          </span>
        </div>
      </div>

      {/* Empty state */}
      {sections.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-slate-300 gap-4">
          <CheckCircle2 size={48} strokeWidth={1} className="opacity-40" />
          <p className="text-sm font-black uppercase tracking-widest">
            No changes from previous month
          </p>
        </div>
      )}

      {/* Sections */}
      <div className="space-y-6">
        {sections.map((section, si) => (
          <div key={section.blockId || si}
            className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">

            {/* Section header */}
            <div className="flex items-center justify-between px-5 py-3 bg-slate-50 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  {si + 1}
                </span>
                <h3 className="text-sm font-black text-slate-700">
                  {section.blockTitle}
                </h3>
              </div>
              <span className="px-2 py-0.5 bg-slate-200 text-slate-600 text-[10px] font-black rounded-full">
                {section.totalChanges} change
                {section.totalChanges !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Changes */}
            <div className="p-4 space-y-2">
              {section.changes.map((item, ci) => (
                <DeltaChangeCard key={ci} item={item} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
