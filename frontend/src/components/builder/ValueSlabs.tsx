import React, { useState } from 'react';
import { Plus, Trash2, GripVertical, Pencil, X } from 'lucide-react';

interface Row { id: string; range: string; benefit: string; scopeIds?: string[]; }
interface SlabTable { title: string; rows: Row[]; }

interface Props {
  instanceId: string;
  config: {
    title?: string;
    description?: string;
    tables: SlabTable[];
  };
  onUpdate: (config: any) => void;
  scopeView?: string;
  scopeOptions?: string[];
}

type RowDraft = { range: string; benefit: string; scopeIds: string[] };

const updateTables = (tables: SlabTable[], idx: number, patch: Partial<SlabTable>): SlabTable[] =>
  tables.map((t, i) => (i === idx ? { ...t, ...patch } : t));

export const ValueSlabs: React.FC<Props> = ({
  config, onUpdate, scopeView = 'master', scopeOptions = [],
}) => {
  const tables: SlabTable[] = config.tables || [];
  const set = (patch: any) => onUpdate({ ...config, ...patch });
  const stopBubble = (e: React.SyntheticEvent) => e.stopPropagation();

  const [modal, setModal] = useState<{
    isOpen: boolean; tableIdx: number; rowId: string | null; draft: RowDraft;
  }>({ isOpen: false, tableIdx: 0, rowId: null, draft: { range: '', benefit: '', scopeIds: [] } });

  const defaultScopeIds = (): string[] =>
    scopeView !== 'master' ? [scopeView] : ['ALL'];

  const openModal = (tIdx: number, row?: Row) => {
    setModal({
      isOpen: true, tableIdx: tIdx, rowId: row?.id || null,
      draft: {
        range: row?.range || '',
        benefit: row?.benefit || '',
        scopeIds: row?.scopeIds ?? defaultScopeIds(),
      },
    });
  };

  const closeModal = () => setModal(m => ({ ...m, isOpen: false }));

  const saveModal = () => {
    const { tableIdx, rowId, draft } = modal;
    const table = tables[tableIdx];
    if (!table) return;
    const nextRow: Row = {
      id: rowId || `r-${Date.now()}`,
      range: draft.range,
      benefit: draft.benefit,
      scopeIds: draft.scopeIds,
    };
    const nextRows = rowId
      ? table.rows.map(r => r.id === rowId ? nextRow : r)
      : [...table.rows, nextRow];
    set({ tables: updateTables(tables, tableIdx, { rows: nextRows }) });
    closeModal();
  };

  const isRowVisible = (row: Row) => {
    if (scopeView === 'master') return true;
    if (!row.scopeIds || row.scopeIds.length === 0) return false;
    return row.scopeIds.includes(scopeView);
  };

  const addTable = () =>
    set({ tables: [...tables, { title: `Slab Table ${tables.length + 1}`, rows: [] }] });
  const removeTable = (idx: number) => set({ tables: tables.filter((_, i) => i !== idx) });
  const renameTable = (idx: number, title: string) => set({ tables: updateTables(tables, idx, { title }) });
  const removeRow = (tIdx: number, rowId: string) =>
    set({ tables: updateTables(tables, tIdx, { rows: tables[tIdx].rows.filter(r => r.id !== rowId) }) });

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
              <div>
                <h3 className="text-sm font-black uppercase tracking-[0.22em] text-slate-800">
                  {modal.rowId ? 'Edit Row' : 'Add Row'}
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {tables[modal.tableIdx]?.title || 'Slab Table'}
                </p>
              </div>
              <button
                type="button" onClick={closeModal}
                className="rounded-full border border-slate-200 p-2 text-slate-400 hover:text-zinc-900 hover:bg-zinc-50 transition-colors"
              >
                <X size={15} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">GSR Range</label>
                <input
                  type="text" className="input-field" placeholder="e.g. 50k – 1L" autoFocus
                  value={modal.draft.range}
                  onChange={e => setModal(m => ({ ...m, draft: { ...m.draft, range: e.target.value } }))}
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Benefit</label>
                <input
                  type="text" className="input-field" placeholder="e.g. 2%"
                  value={modal.draft.benefit}
                  onChange={e => setModal(m => ({ ...m, draft: { ...m.draft, benefit: e.target.value } }))}
                />
              </div>

              {scopeOptions.length > 0 && (
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                  <div className="mb-3 text-[9px] font-black uppercase tracking-[0.24em] text-zinc-600">Applicable Regions</div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setModal(m => ({ ...m, draft: { ...m.draft, scopeIds: ['ALL'] } }))}
                      className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-wider transition-colors ${
                        modal.draft.scopeIds.includes('ALL')
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-slate-200 text-slate-400 hover:border-zinc-400 hover:text-zinc-900'
                      }`}
                    >All Regions</button>
                    {scopeOptions.map(scope => (
                      <button
                        key={scope} type="button"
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
                        }`}
                      >{scope}</button>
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
                disabled={!modal.draft.range && !modal.draft.benefit}
                className="rounded-full bg-zinc-950 px-5 py-2 text-[10px] font-black uppercase tracking-wider text-white hover:bg-zinc-800 transition-colors shadow-lg shadow-zinc-900/20 disabled:opacity-40 disabled:cursor-not-allowed">
                {modal.rowId ? 'Update Row' : 'Add Row'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Section meta ── */}
      <div className="space-y-1">
        <input
          type="text"
          className="w-full text-base font-bold text-slate-800 bg-transparent outline-none border-b border-transparent hover:border-slate-200 focus:border-zinc-400 transition-colors placeholder:text-slate-300"
          value={config.title || ''}
          onChange={e => set({ title: e.target.value })}
          placeholder="Section title…"
        />
        <textarea
          rows={1}
          className="w-full text-xs text-slate-400 bg-transparent outline-none resize-none placeholder:text-slate-300"
          value={config.description || ''}
          onChange={e => set({ description: e.target.value })}
          placeholder="Optional description / sub-heading…"
        />
      </div>

      {/* ── Tables ── */}
      <div className="flex flex-wrap gap-3 items-start">
        {tables.map((table, tIdx) => {
          const visibleRows = table.rows.filter(isRowVisible);
          return (
            <div key={tIdx} className="group/tbl flex-1 min-w-[200px] rounded-xl border border-slate-150 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center gap-1.5 bg-slate-50 border-b border-slate-100 px-3 py-2">
                <GripVertical size={12} className="text-slate-200 cursor-grab shrink-0" />
                <input
                  type="text"
                  className="flex-1 text-[11px] font-black text-slate-500 uppercase tracking-wider bg-transparent outline-none min-w-0"
                  value={table.title}
                  onChange={e => renameTable(tIdx, e.target.value)}
                  placeholder="Table name…"
                />
                {tables.length > 1 && (
                  <button type="button" onClick={() => removeTable(tIdx)}
                    className="shrink-0 text-slate-200 hover:text-red-400 transition-colors opacity-0 group-hover/tbl:opacity-100">
                    <Trash2 size={12} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-[1fr_80px_56px] text-[9px] font-black text-slate-400 uppercase tracking-widest px-3 py-1.5 border-b border-slate-50">
                <span>GSR Range</span>
                <span className="text-right">Benefit</span>
                <span />
              </div>

              {visibleRows.length === 0 && (
                <div className="py-5 text-center text-[10px] text-slate-300 font-bold">
                  {scopeView !== 'master' ? 'No rows for this region' : 'No rows yet'}
                </div>
              )}

              {visibleRows.map(row => (
                <div key={row.id}
                  className="group/row grid grid-cols-[1fr_80px_56px] items-center border-b border-slate-50 last:border-0 hover:bg-slate-50/60 transition-colors px-3">
                  <span className="py-2 text-sm text-slate-700 truncate min-w-0">
                    {row.range || <span className="text-slate-300 italic text-xs">—</span>}
                  </span>
                  <span className="py-2 text-sm font-bold text-zinc-800 text-right">
                    {row.benefit || '—'}
                  </span>
                  <div className="flex items-center justify-end gap-1 opacity-0 group-hover/row:opacity-100 transition-opacity">
                    <button type="button" onClick={() => openModal(tIdx, row)}
                      className="p-1 text-slate-400 hover:text-zinc-900 rounded hover:bg-zinc-100 transition-colors">
                      <Pencil size={11} />
                    </button>
                    <button type="button" onClick={() => removeRow(tIdx, row.id)}
                      className="p-1 text-slate-300 hover:text-red-400 rounded hover:bg-red-50 transition-colors">
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
              ))}

              <button type="button" onClick={() => openModal(tIdx)}
                className="w-full py-2 flex items-center justify-center gap-1 text-[10px] font-black text-slate-300 hover:text-zinc-900 hover:bg-zinc-50 uppercase tracking-widest transition-all border-t border-slate-50">
                <Plus size={10} /> Add Row
              </button>
            </div>
          );
        })}

        <button type="button" onClick={addTable}
          className="flex-none w-36 min-h-[120px] rounded-xl border-2 border-dashed border-slate-200 hover:border-zinc-400 hover:bg-zinc-50 transition-all flex flex-col items-center justify-center gap-2 text-slate-300 hover:text-zinc-700 group">
          <div className="w-8 h-8 rounded-full border-2 border-current flex items-center justify-center group-hover:scale-110 transition-transform">
            <Plus size={16} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">Add Table</span>
        </button>
      </div>
    </div>
  );
};
