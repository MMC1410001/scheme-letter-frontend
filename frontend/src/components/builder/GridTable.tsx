import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { ColumnDataType } from '../../types';
import { ColumnCreateDialog, ColumnCreateValue } from '../ui/ColumnCreateDialog';

type GridRow = { id: string; values: string[]; scopeIds?: string[] };

type GridTableConfig = {
  title?: string;
  note?: string;
  headers: string[];
  columnTypes?: ColumnDataType[];
  rows: GridRow[] | string[][];
  [key: string]: unknown;
};

interface Props {
  instanceId: string;
  config: GridTableConfig;
  onUpdate: (config: GridTableConfig) => void;
  scopeView?: string;
  scopeOptions?: string[];
}

const migrateRows = (raw: GridRow[] | string[][]): GridRow[] => {
  if (!raw || raw.length === 0) return [];
  if (Array.isArray(raw[0])) {
    return (raw as string[][]).map((values, i) => ({ id: `migrated-${i}`, values, scopeIds: ['ALL'] }));
  }
  return raw as GridRow[];
};

const allowedColumnTypes: ColumnDataType[] = ['text', 'number', 'percentage', 'currency', 'range', 'date'];

export const GridTable: React.FC<Props> = ({
  config, onUpdate, scopeView = 'master', scopeOptions = [],
}) => {
  const headers = config.headers || ['Column 1', 'Column 2'];
  const columnTypes = headers.map((_, idx) => {
    const type = config.columnTypes?.[idx];
    return allowedColumnTypes.includes(type as ColumnDataType) ? (type as ColumnDataType) : 'text';
  });
  const rows: GridRow[] = migrateRows(config.rows as any);

  const setRows = (nextRows: GridRow[]) => onUpdate({ ...config, rows: nextRows as any });
  const stopBubble = (e: React.SyntheticEvent) => e.stopPropagation();

  const [columnDialog, setColumnDialog] = useState<{
    isOpen: boolean;
    defaultLabel: string;
    defaultDataType: ColumnDataType;
    onConfirm: ((value: ColumnCreateValue) => void) | null;
  }>({ isOpen: false, defaultLabel: 'Col 3', defaultDataType: 'text', onConfirm: null });

  const [addModal, setAddModal] = useState<{
    isOpen: boolean;
    draft: { values: string[]; scopeIds: string[] };
  }>({ isOpen: false, draft: { values: [], scopeIds: [] } });

  const defaultScopeIds = (): string[] =>
    scopeView !== 'master' ? [scopeView] : ['ALL'];

  const openAddModal = () => {
    setAddModal({
      isOpen: true,
      draft: { values: Array(headers.length).fill(''), scopeIds: defaultScopeIds() },
    });
  };

  const closeAddModal = () => setAddModal(m => ({ ...m, isOpen: false }));

  const saveAddModal = () => {
    const newRow: GridRow = {
      id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      values: addModal.draft.values,
      scopeIds: addModal.draft.scopeIds,
    };
    setRows([...rows, newRow]);
    closeAddModal();
  };

  const isRowVisible = (row: GridRow) => {
    if (scopeView === 'master') return true;
    if (!row.scopeIds || row.scopeIds.length === 0) return false;
    return row.scopeIds.includes(scopeView);
  };

  const removeRow = (rowId: string) => setRows(rows.filter(r => r.id !== rowId));

  const addColumn = () => {
    const nextHeader = `Col ${headers.length + 1}`;
    setColumnDialog({
      isOpen: true,
      defaultLabel: nextHeader,
      defaultDataType: 'text',
      onConfirm: ({ label, dataType }) => {
        onUpdate({
          ...config,
          headers: [...headers, label],
          columnTypes: [...columnTypes, dataType],
          rows: rows.map(r => ({ ...r, values: [...r.values, ''] })) as any,
        });
      },
    });
  };

  const removeColumn = (ci: number) => {
    if (headers.length <= 1) return;
    onUpdate({
      ...config,
      headers: headers.filter((_, i) => i !== ci),
      columnTypes: columnTypes.filter((_, i) => i !== ci),
      rows: rows.map(r => ({ ...r, values: r.values.filter((_, i) => i !== ci) })) as any,
    });
  };

  const updateHeader = (ci: number, val: string) => {
    const h = [...headers]; h[ci] = val;
    onUpdate({ ...config, headers: h, rows: rows as any });
  };

  const updateColumnType = (ci: number, val: ColumnDataType) => {
    const nextTypes = [...columnTypes]; nextTypes[ci] = val;
    onUpdate({ ...config, columnTypes: nextTypes, rows: rows as any });
  };

  const getInputConfig = (dataType: ColumnDataType) => {
    switch (dataType) {
      case 'number': return { type: 'number' as const, inputMode: 'decimal' as const, placeholder: '0' };
      case 'percentage': return { type: 'number' as const, inputMode: 'decimal' as const, min: 0, max: 100, step: '0.01', placeholder: '0-100' };
      case 'currency': return { type: 'number' as const, inputMode: 'decimal' as const, min: 0, step: '0.01', placeholder: '0.00' };
      case 'date': return { type: 'date' as const, placeholder: '' };
      case 'range': return { type: 'text' as const, placeholder: '10-20' };
      default: return { type: 'text' as const, placeholder: dataType };
    }
  };

  const normalizeValue = (dataType: ColumnDataType, raw: string) => {
    if (raw === '') return '';
    if (dataType === 'number' || dataType === 'currency') return raw.replace(/[^0-9.-]/g, '');
    if (dataType === 'percentage') return raw.replace(/[^0-9.-]/g, '');
    if (dataType === 'range') return raw.replace(/[^\d\s.-]/g, '');
    return raw;
  };

  const finalizeValue = (dataType: ColumnDataType, raw: string) => {
    const normalized = normalizeValue(dataType, raw);
    if (normalized === '') return '';
    if (dataType === 'percentage') {
      const num = Number(normalized);
      if (Number.isNaN(num)) return '';
      return String(Math.min(100, Math.max(0, num)));
    }
    return normalized;
  };

  const updateCell = (rowId: string, ci: number, val: string) => {
    setRows(rows.map(r => r.id === rowId
      ? { ...r, values: r.values.map((v, i) => i === ci ? val : v) }
      : r
    ));
  };

  const visibleRows = rows.filter(isRowVisible);

  return (
    <div className="p-4 space-y-3" onPointerDown={stopBubble} onMouseDown={stopBubble} onClick={stopBubble}>
      <ColumnCreateDialog
        isOpen={columnDialog.isOpen}
        title="Add Grid Column"
        message="Choose the new column label and data type."
        defaultLabel={columnDialog.defaultLabel}
        defaultDataType={columnDialog.defaultDataType}
        onConfirm={(value) => {
          columnDialog.onConfirm?.(value);
          setColumnDialog(prev => ({ ...prev, isOpen: false, onConfirm: null }));
        }}
        onCancel={() => setColumnDialog(prev => ({ ...prev, isOpen: false, onConfirm: null }))}
      />

      {/* ── Add Row Modal ── */}
      {addModal.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 backdrop-blur-md px-4 py-6"
          onClick={closeAddModal}
        >
          <div
            className="w-full max-w-xl max-h-[85vh] overflow-hidden rounded-[2rem] bg-white shadow-2xl border border-zinc-200 flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-zinc-100 px-6 py-4">
              <div>
                <h3 className="text-sm font-black uppercase tracking-[0.22em] text-slate-800">Add Row</h3>
                <p className="mt-0.5 text-[11px] text-slate-400">{config.title || 'Grid Table'}</p>
              </div>
              <button type="button" onClick={closeAddModal}
                className="rounded-full border border-slate-200 p-2 text-slate-400 hover:text-zinc-900 hover:bg-zinc-50 transition-colors">
                <X size={15} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.min(headers.length, 2)}, 1fr)` }}>
                {headers.map((header, ci) => {
                  const dataType = columnTypes[ci] || 'text';
                  const input = getInputConfig(dataType);
                  return (
                    <div key={ci}>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">{header}</label>
                      <input
                        type={input.type}
                        inputMode={(input as any).inputMode}
                        min={(input as any).min}
                        max={(input as any).max}
                        step={(input as any).step}
                        placeholder={input.placeholder || header}
                        value={addModal.draft.values[ci] ?? ''}
                        onChange={e => {
                          const vals = [...addModal.draft.values];
                          vals[ci] = normalizeValue(dataType, e.target.value);
                          setAddModal(m => ({ ...m, draft: { ...m.draft, values: vals } }));
                        }}
                        onBlur={e => {
                          const vals = [...addModal.draft.values];
                          vals[ci] = finalizeValue(dataType, e.target.value);
                          setAddModal(m => ({ ...m, draft: { ...m.draft, values: vals } }));
                        }}
                        className="input-field"
                        autoFocus={ci === 0}
                      />
                    </div>
                  );
                })}
              </div>

              {scopeOptions.length > 0 && (
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                  <div className="mb-3 text-[9px] font-black uppercase tracking-[0.24em] text-zinc-600">Applicable Regions</div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button"
                      onClick={() => setAddModal(m => ({ ...m, draft: { ...m.draft, scopeIds: ['ALL'] } }))}
                      className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-wider transition-colors ${
                        addModal.draft.scopeIds.includes('ALL')
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-slate-200 text-slate-400 hover:border-zinc-400 hover:text-zinc-900'
                      }`}>All Regions</button>
                    {scopeOptions.map(scope => (
                      <button key={scope} type="button"
                        onClick={() => {
                          const current = addModal.draft.scopeIds.filter(s => s !== 'ALL');
                          const next = current.includes(scope)
                            ? current.filter(s => s !== scope)
                            : [...current, scope];
                          setAddModal(m => ({ ...m, draft: { ...m.draft, scopeIds: next } }));
                        }}
                        className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-wider transition-colors ${
                          addModal.draft.scopeIds.includes(scope)
                            ? 'border-zinc-800 bg-zinc-800 text-white'
                            : 'border-slate-200 text-slate-400 hover:border-zinc-400 hover:text-zinc-900'
                        }`}>{scope}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-zinc-100 px-6 py-4 flex items-center justify-end gap-3">
              <button type="button" onClick={closeAddModal}
                className="rounded-full border border-slate-200 px-4 py-2 text-[10px] font-black uppercase tracking-wider text-slate-500 hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button type="button" onClick={saveAddModal}
                className="rounded-full bg-zinc-950 px-5 py-2 text-[10px] font-black uppercase tracking-wider text-white hover:bg-zinc-800 transition-colors shadow-lg shadow-zinc-900/20">
                Add Row
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Title + note ── */}
      <div className="space-y-1">
        <input type="text"
          className="w-full text-sm font-bold text-slate-800 bg-transparent outline-none border-b border-transparent hover:border-slate-200 focus:border-zinc-400 transition-colors placeholder:text-slate-300"
          value={config.title || ''} onChange={e => onUpdate({ ...config, title: e.target.value, rows: rows as any })} placeholder="Table title…" />
        <input type="text"
          className="w-full text-xs text-slate-400 bg-transparent outline-none placeholder:text-slate-300"
          value={config.note || ''} onChange={e => onUpdate({ ...config, note: e.target.value, rows: rows as any })} placeholder="Sub-heading / note…" />
      </div>

      {/* ── Table ── */}
      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="text-sm border-collapse" style={{ minWidth: '100%' }}>
          <thead>
            <tr className="bg-slate-50">
              {headers.map((h, ci) => (
                <th key={ci} className="group/hcell relative border border-slate-200 p-0 min-w-[72px]">
                  <input type="text" value={h} onChange={e => updateHeader(ci, e.target.value)}
                    className="w-full px-2 pt-2 pb-1 text-[11px] font-bold text-slate-700 bg-transparent outline-none text-center block" />
                  <select value={columnTypes[ci] || 'text'} onChange={e => updateColumnType(ci, e.target.value as ColumnDataType)}
                    className="w-full border-t border-slate-100 bg-white px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-slate-500 outline-none">
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="percentage">Percentage</option>
                    <option value="currency">Currency</option>
                    <option value="range">Range</option>
                    <option value="date">Date</option>
                  </select>
                  {headers.length > 1 && (
                    <button type="button" onClick={() => removeColumn(ci)} title="Remove column"
                      className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-red-400 text-white rounded-full hidden group-hover/hcell:flex items-center justify-center z-10">
                      <X size={7} />
                    </button>
                  )}
                </th>
              ))}
              <th className="border border-slate-100 w-8 p-0">
                <button type="button" onClick={addColumn} title="Add column"
                  className="w-full h-full p-2 text-slate-300 hover:text-zinc-900 hover:bg-zinc-50 transition-colors flex items-center justify-center">
                  <Plus size={11} />
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 && (
              <tr>
                <td colSpan={headers.length + 1} className="px-4 py-6 text-center text-[11px] text-slate-300 font-bold">
                  {scopeView !== 'master' ? 'No rows for this region' : 'No rows yet — click "Add Row" below'}
                </td>
              </tr>
            )}
            {visibleRows.map(row => (
              <tr key={row.id} className="group/row hover:bg-zinc-50/60 transition-colors">
                {headers.map((_, ci) => (
                  <td key={ci} className="border border-slate-100 p-0 min-w-[72px]">
                    {(() => {
                      const dataType = columnTypes[ci] || 'text';
                      const input = getInputConfig(dataType);
                      return (
                        <input
                          type={input.type}
                          inputMode={(input as any).inputMode}
                          min={(input as any).min}
                          max={(input as any).max}
                          step={(input as any).step}
                          value={row.values[ci] ?? ''}
                          onChange={e => updateCell(row.id, ci, normalizeValue(dataType, e.target.value))}
                          onBlur={e => updateCell(row.id, ci, finalizeValue(dataType, e.target.value))}
                          className={`w-full px-2 py-2 text-xs bg-transparent outline-none text-center ${ci === 0 ? 'font-semibold text-slate-700' : 'text-slate-600'}`}
                          placeholder={input.placeholder || headers[ci]}
                        />
                      );
                    })()}
                  </td>
                ))}
                <td className="border border-slate-100 w-8 p-0">
                  <button type="button" onClick={() => removeRow(row.id)} title="Remove row"
                    className="w-full p-2 text-slate-200 hover:text-red-400 transition-colors opacity-0 group-hover/row:opacity-100 flex items-center justify-center">
                    <Trash2 size={10} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" onClick={openAddModal}
          className="w-full py-2 text-[10px] font-black text-slate-300 hover:text-zinc-900 hover:bg-zinc-50 uppercase tracking-widest transition-all flex items-center justify-center gap-1 border-t border-slate-100">
          <Plus size={10} /> Add Row
        </button>
      </div>
    </div>
  );
};
