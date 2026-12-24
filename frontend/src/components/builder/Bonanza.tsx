import React, { useState } from 'react';
import { Plus, Trash2, Calendar, Gift, Pencil, X } from 'lucide-react';

interface Row { id: string; gsrValue: string; benefit: string; scopeIds?: string[]; }

interface Props {
  instanceId: string;
  config: {
    title?: string;
    startDate?: string;
    endDate?: string;
    introText?: string;
    rows: Row[];
  };
  onUpdate: (config: any) => void;
  scopeView?: string;
  scopeOptions?: string[];
}

type RowDraft = { gsrValue: string; benefit: string; scopeIds: string[] };

export const Bonanza: React.FC<Props> = ({
  config, onUpdate, scopeView = 'master', scopeOptions = [],
}) => {
  const rows: Row[] = config.rows || [];
  const set = (patch: any) => onUpdate({ ...config, ...patch });
  const stopBubble = (e: React.SyntheticEvent) => e.stopPropagation();

  const [modal, setModal] = useState<{
    isOpen: boolean; rowId: string | null; draft: RowDraft;
  }>({ isOpen: false, rowId: null, draft: { gsrValue: '', benefit: '', scopeIds: [] } });

  const defaultScopeIds = (): string[] =>
    scopeView !== 'master' ? [scopeView] : ['ALL'];

  const openModal = (row?: Row) => {
    setModal({
      isOpen: true, rowId: row?.id || null,
      draft: {
        gsrValue: row?.gsrValue || '',
        benefit: row?.benefit || '',
        scopeIds: row?.scopeIds ?? defaultScopeIds(),
      },
    });
  };

  const closeModal = () => setModal(m => ({ ...m, isOpen: false }));

  const saveModal = () => {
    const { rowId, draft } = modal;
    const nextRow: Row = {
      id: rowId || `bz-${Date.now()}`,
      gsrValue: draft.gsrValue,
      benefit: draft.benefit,
      scopeIds: draft.scopeIds,
    };
    const nextRows = rowId
      ? rows.map(r => r.id === rowId ? nextRow : r)
      : [...rows, nextRow];
    set({ rows: nextRows });
    closeModal();
  };

  const isRowVisible = (row: Row) => {
    if (scopeView === 'master') return true;
    if (!row.scopeIds || row.scopeIds.length === 0) return false;
    return row.scopeIds.includes(scopeView);
  };

  const removeRow = (id: string) => set({ rows: rows.filter(r => r.id !== id) });

  const visibleRows = rows.filter(isRowVisible);

  return (
    <div className="p-5 space-y-4" onPointerDown={stopBubble} onMouseDown={stopBubble} onClick={stopBubble}>

      {/* ── Modal ── */}
      {modal.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 backdrop-blur-md px-4 py-6"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-2xl border border-zinc-200 flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-zinc-100 px-6 py-4">
              <h3 className="text-sm font-black uppercase tracking-[0.22em] text-slate-800">
                {modal.rowId ? 'Edit Slab' : 'Add Slab'}
              </h3>
              <button type="button" onClick={closeModal}
                className="rounded-full border border-slate-200 p-2 text-slate-400 hover:text-zinc-900 hover:bg-zinc-50 transition-colors">
                <X size={15} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Billing Threshold (GSR)</label>
                <input type="text" className="input-field" placeholder="e.g. ₹5,00,000" autoFocus
                  value={modal.draft.gsrValue}
                  onChange={e => setModal(m => ({ ...m, draft: { ...m.draft, gsrValue: e.target.value } }))}
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Gift / Reward</label>
                <input type="text" className="input-field" placeholder="e.g. Holi Gift Pack"
                  value={modal.draft.benefit}
                  onChange={e => setModal(m => ({ ...m, draft: { ...m.draft, benefit: e.target.value } }))}
                />
              </div>

              {scopeOptions.length > 0 && (
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                  <div className="mb-3 text-[9px] font-black uppercase tracking-[0.24em] text-zinc-600">Applicable Regions</div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button"
                      onClick={() => setModal(m => ({ ...m, draft: { ...m.draft, scopeIds: ['ALL'] } }))}
                      className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-wider transition-colors ${
                        modal.draft.scopeIds.includes('ALL')
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-slate-200 text-slate-400 hover:border-zinc-400 hover:text-zinc-900'
                      }`}>All Regions</button>
                    {scopeOptions.map(scope => (
                      <button key={scope} type="button"
                        onClick={() => {
                          const current = modal.draft.scopeIds.filter(s => s !== 'ALL');
                          const next = current.includes(scope)
                            ? current.filter(s => s !== scope)
                            : [...current, scope];
                          setModal(m => ({ ...m, draft: { ...m.draft, scopeIds: next } }));
                        }}
                        className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-wider transition-colors ${
                          modal.draft.scopeIds.includes(scope)
                            ? 'border-zinc-800 bg-zinc-800 text-white'
                            : 'border-slate-200 text-slate-400 hover:border-zinc-400 hover:text-zinc-900'
                        }`}>{scope}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-zinc-100 px-6 py-4 flex items-center justify-end gap-3">
              <button type="button" onClick={closeModal}
                className="rounded-full border border-slate-200 px-4 py-2 text-[10px] font-black uppercase tracking-wider text-slate-500 hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button type="button" onClick={saveModal}
                disabled={!modal.draft.gsrValue && !modal.draft.benefit}
                className="rounded-full bg-zinc-950 px-5 py-2 text-[10px] font-black uppercase tracking-wider text-white hover:bg-zinc-800 transition-colors shadow-lg shadow-zinc-900/20 disabled:opacity-40 disabled:cursor-not-allowed">
                {modal.rowId ? 'Update Slab' : 'Add Slab'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex-1 min-w-0 space-y-1">
          <input type="text"
            className="w-full text-base font-bold text-slate-800 bg-transparent outline-none border-b border-transparent hover:border-slate-200 focus:border-zinc-400 transition-colors placeholder:text-slate-300"
            value={config.title || ''} onChange={e => set({ title: e.target.value })} placeholder="Bonanza title…" />
          <textarea rows={1}
            className="w-full text-xs text-slate-400 bg-transparent outline-none resize-none placeholder:text-slate-300 leading-relaxed"
            value={config.introText || ''} onChange={e => set({ introText: e.target.value })}
            placeholder="Intro / conditions (optional)…" />
        </div>
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3 py-1.5 shrink-0">
          <Calendar size={13} className="text-slate-400" />
          <input type="date" className="text-xs text-slate-500 bg-transparent outline-none"
            value={config.startDate || ''} onChange={e => set({ startDate: e.target.value })} title="Start date" />
          <span className="text-slate-300 text-xs">–</span>
          <input type="date" className="text-xs text-slate-500 bg-transparent outline-none"
            value={config.endDate || ''} onChange={e => set({ endDate: e.target.value })} title="End date" />
        </div>
      </div>

      {/* ── Slabs table ── */}
      <div className="rounded-xl border border-slate-100 overflow-hidden bg-white shadow-sm">

        {scopeView === 'master' ? (
          <>
            {/* Master: full table with Regions column */}
            <div className="grid grid-cols-[1fr_1fr_1fr_72px] text-[9px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 border-b border-slate-100 px-4 py-2">
              <span>Billing Threshold (GSR)</span>
              <span>Gift / Reward</span>
              <span>Regions</span>
              <span />
            </div>

            {rows.length === 0 && (
              <div className="py-6 text-center text-slate-300 text-xs font-bold">
                No slabs yet — click "Add Slab" below
              </div>
            )}

            {rows.map(row => (
              <div key={row.id}
                className="group/row grid grid-cols-[1fr_1fr_1fr_72px] items-center border-b border-slate-50 last:border-0 hover:bg-slate-50/60 transition-colors px-4">
                <div className="flex items-center gap-2 py-3">
                  <Gift size={12} className="text-slate-300 shrink-0" />
                  <span className="text-sm font-bold text-slate-700 truncate min-w-0">
                    {row.gsrValue || <span className="text-slate-300 italic font-normal">—</span>}
                  </span>
                </div>
                <span className="py-3 text-sm text-zinc-700 font-semibold truncate min-w-0">
                  {row.benefit || '—'}
                </span>
                <div className="py-3 flex flex-wrap gap-1">
                  {(row.scopeIds ?? ['ALL']).map(s => (
                    <span key={s} className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-slate-500">
                      {s === 'ALL' ? 'All' : s}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-end gap-1 opacity-0 group-hover/row:opacity-100 transition-opacity">
                  <button type="button" onClick={() => openModal(row)}
                    className="p-1 text-slate-400 hover:text-zinc-900 rounded hover:bg-zinc-100 transition-colors">
                    <Pencil size={11} />
                  </button>
                  <button type="button" onClick={() => removeRow(row.id)}
                    className="p-1 text-slate-300 hover:text-red-400 rounded hover:bg-red-50 transition-colors">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}

            <button type="button" onClick={() => openModal()}
              className="w-full py-3 flex items-center justify-center gap-2 text-[10px] font-black text-slate-300 hover:text-zinc-900 hover:bg-zinc-50 uppercase tracking-widest transition-all border-t border-slate-50">
              <Plus size={11} /> Add Slab
            </button>
          </>
        ) : (
          <>
            {/* Regional: original layout, read-only */}
            <div className="grid grid-cols-[1fr_1fr_56px] text-[9px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 border-b border-slate-100 px-4 py-2">
              <span>Billing Threshold (GSR)</span>
              <span>Gift / Reward</span>
              <span />
            </div>

            {visibleRows.length === 0 && (
              <div className="py-6 text-center text-slate-300 text-xs font-bold">
                No slabs for this region
              </div>
            )}

            {visibleRows.map(row => (
              <div key={row.id}
                className="grid grid-cols-[1fr_1fr_56px] items-center border-b border-slate-50 last:border-0 px-4">
                <div className="flex items-center gap-2 py-3">
                  <Gift size={12} className="text-slate-300 shrink-0" />
                  <span className="text-sm font-bold text-slate-700 truncate min-w-0">
                    {row.gsrValue || <span className="text-slate-300 italic font-normal">—</span>}
                  </span>
                </div>
                <span className="py-3 text-sm text-zinc-700 font-semibold truncate min-w-0">
                  {row.benefit || '—'}
                </span>
                <span />
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};
