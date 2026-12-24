import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, X } from 'lucide-react';
import { InBillRow, Category, Product, GeographyNode } from '../../types';
import { InBillService } from '../../services/InBillService';
import { SearchableSelect, SelectOption } from '../common/SearchableSelect';
import { MultiSelect } from '../common/MultiSelect';
import { GeographyScopePicker } from '../common/GeographyScopePicker';

type InBillDisplayMode = 'overall' | 'date-wise';

type InBillDraftBenefits = {
  percentage?: string | number;
  periods?: Array<string | number>;
};

type InBillDraftRow = Omit<Partial<InBillRow>, 'benefits'> & {
  benefits?: InBillDraftBenefits;
  scopeIds?: string[];
};

interface Props {
  instanceId: string;
  rows: InBillRow[];
  title?: string;
  mode?: InBillDisplayMode;
  categories: Category[];
  allProducts: Product[];
  geographyData: GeographyNode[];
  onUpdate: (rows: InBillRow[]) => void;
  onConfigChange?: (config: { mode?: InBillDisplayMode }) => void;
  isEditing?: boolean;
  scopeView?: string;
  scopeOptions?: string[];
}

const PERIOD_LABELS = ['1-9th', '10-20th', '21-30th'];

const EMPTY_ROW: InBillDraftRow = {
  categoryId: '',
  subtype: '',
  productIds: [],
  benefits: { percentage: '' },
  applicability: ['all-zone'],
};

const getZoneOptions = (geographyData: GeographyNode[]): SelectOption[] => {
  const root = geographyData.find(g => g.id === 'all-zone');
  const zones = root?.children || geographyData.filter(g => g.type === 'zone' && g.id !== 'all-zone');
  return [
    { value: 'all-zone', label: 'All' },
    ...zones.map(zone => ({ value: zone.id, label: zone.name })),
  ];
};

export const InBillTable: React.FC<Props> = ({
  rows, title, mode = 'overall', categories, allProducts, geographyData,
  onUpdate, onConfigChange, isEditing = true,
  scopeView = 'master', scopeOptions = [],
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [newRow, setNewRow] = useState<InBillDraftRow>(EMPTY_ROW);
  const stopBubble = (e: React.SyntheticEvent) => e.stopPropagation();
  const isDateWise = mode === 'date-wise';
  const defaultRowScopeIds = () => (scopeView !== 'master' ? [scopeView] : ['ALL']);
  const getScopeLabel = (scopeId: string) => {
    if (scopeId === 'ALL') return 'All Regions';
    const labels = new Map<string, string>();
    const walk = (nodes: GeographyNode[]) => {
      nodes.forEach(node => {
        labels.set(node.id, node.name);
        if (node.code) labels.set(node.code, node.name);
        if (node.children?.length) walk(node.children);
      });
    };
    walk(geographyData);
    return labels.get(scopeId) || scopeId;
  };
  const renderScopeBadges = (scopeIds?: string[]) => {
    const ids = scopeIds && scopeIds.length > 0 ? scopeIds : ['ALL'];
    return (
      <div className="flex flex-wrap gap-1">
        {ids.map(scopeId => (
          <span
            key={scopeId}
            className={`inline-flex max-w-full truncate rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ${
              scopeId === 'ALL'
                ? 'border-zinc-800 bg-zinc-900 text-white'
                : 'border-slate-200 bg-zinc-100 text-zinc-600'
            }`}
          >
            {getScopeLabel(scopeId)}
          </span>
        ))}
      </div>
    );
  };

  // ── Scope filtering ─────────────────────────────────────────────────────────
  const isRowVisible = (row: InBillRow) => {
    if (scopeView === 'master') return true;
    const scopeIds: string[] = (row as any).scopeIds || [];
    if (scopeIds.length === 0) return false;
    return scopeIds.includes('ALL') || scopeIds.includes(scopeView);
  };

  const groupedRows = useMemo(() => {
    const categoryOrder = new Map(categories.map((cat, index) => [cat.id, index]));
    const grouped = new Map<string, { category: Category; rows: InBillRow[] }>();

    rows.filter(isRowVisible).forEach((row) => {
      const category = categories.find(cat => cat.id === row.categoryId);
      if (!category) return;
      if (!grouped.has(category.id)) grouped.set(category.id, { category, rows: [] });
      grouped.get(category.id)!.rows.push(row);
    });

    return [...grouped.values()]
      .sort((a, b) => (categoryOrder.get(a.category.id) ?? Number.MAX_SAFE_INTEGER) - (categoryOrder.get(b.category.id) ?? Number.MAX_SAFE_INTEGER))
      .map(group => ({ ...group, rows: [...group.rows] }));
  }, [categories, rows, scopeView]);

  const getBrand = (name: string) => {
    const brands = ['AllDry', 'Allwood', 'Calista', 'One', 'Style'];
    return brands.find(b => name.toLowerCase().includes(b.toLowerCase())) || 'General';
  };

  const categoryOptions: SelectOption[] = useMemo(() => 
    categories.map(c => ({ 
      value: c.id, 
      label: c.name,
      group: getBrand(c.name)
    })), [categories]);

  const productOptions: SelectOption[] = useMemo(() => {
    const filtered = allProducts.filter(p => !newRow.categoryId || p.categoryId === newRow.categoryId);
    const selected = allProducts.filter(p => (newRow.productIds || []).includes(p.id) || (newRow.productIds || []).includes(p.description));
    
    // Combine and deduplicate
    const combined = [...new Map([...filtered, ...selected].map(p => [p.id, p])).values()];
    
    return combined.map(p => ({ 
      value: p.id, 
      label: `${p.description} (${p.productCode})`,
      group: getBrand(p.description)
    }));
  }, [allProducts, newRow.categoryId, newRow.productIds]);

  const geoOptions: SelectOption[] = getZoneOptions(geographyData);

  const subtypeOptions: SelectOption[] = [
    { value: 'Interior',      label: 'Interior',      group: 'Application' },
    { value: 'Exterior',      label: 'Exterior',      group: 'Application' },
    { value: 'Stainers',      label: 'Stainers',      group: 'Additives' },
    { value: 'Enamels',       label: 'Enamels',       group: 'Finish' },
    { value: 'Wood Finish',   label: 'Wood Finish',   group: 'Finish' },
    { value: 'Waterproofing', label: 'Waterproofing', group: 'Specialty' },
  ];

  const createEmptyDraft = () =>
    isDateWise ? { ...EMPTY_ROW, benefits: { periods: ['', '', ''] } } : EMPTY_ROW;

  const closeModal = () => {
    setShowModal(false);
    setEditingRowId(null);
    setNewRow(EMPTY_ROW);
  };

  const getDraftPeriods = (benefits?: InBillDraftBenefits) => {
    const periods = benefits?.periods;
    if (Array.isArray(periods)) return [periods[0] ?? '', periods[1] ?? '', periods[2] ?? ''];
    const percentage = benefits?.percentage ?? '';
    return [percentage, percentage, percentage];
  };

  const openAddModal = () => {
    setEditingRowId(null);
    const draft = createEmptyDraft();
    (draft as any).scopeIds = defaultRowScopeIds();
    setNewRow(draft);
    setShowModal(true);
  };

  const openEditModal = (row: InBillRow) => {
    setEditingRowId(row.id);
    const draftPeriods = getDraftPeriods(row.benefits as InBillDraftBenefits);
    const fallbackPercentage = (row.benefits as InBillDraftBenefits)?.percentage ?? draftPeriods.find(value => String(value ?? '').trim() !== '') ?? '';
    const baseBenefits: InBillDraftBenefits = isDateWise
      ? { periods: draftPeriods }
      : { percentage: fallbackPercentage };
    setNewRow({
      categoryId: row.categoryId,
      subtype: row.subtype || '',
      productIds: [...row.productIds],
      benefits: baseBenefits,
      applicability: [...(row.applicability || ['all-zone'])],
      scopeIds: [...((row as any).scopeIds || [])],
    } as any);
    setShowModal(true);
  };

  const buildBenefits = (): InBillRow['benefits'] => {
    if (isDateWise) return { periods: getDraftPeriods(newRow.benefits) };
    return { percentage: newRow.benefits?.percentage ?? '' };
  };

  const handleSubmit = () => {
    if (!newRow.categoryId || (newRow.productIds?.length ?? 0) === 0) return;
    if (isDateWise) {
      const periods = getDraftPeriods(newRow.benefits);
      if (periods.some(value => String(value ?? '').trim() === '')) return;
    } else if (String(newRow.benefits?.percentage ?? '').trim() === '') {
      return;
    }

    const rowScopeIds = ((newRow as any).scopeIds?.length ? [...((newRow as any).scopeIds || [])] : defaultRowScopeIds());

    if (editingRowId) {
      const updated = rows.map(r =>
        r.id === editingRowId
          ? {
              ...r,
              categoryId:    newRow.categoryId!,
              subtype:       newRow.subtype || '',
              productIds:    newRow.productIds!,
              benefits:      buildBenefits(),
              applicability: newRow.applicability || ['all-zone'],
              scopeIds:      rowScopeIds,
            }
          : r
      );
      onUpdate(updated);
      closeModal();
    } else {
      const updated = InBillService.addProductToRow(
        rows,
        newRow.categoryId!,
        newRow.productIds!,
        newRow.subtype || '',
        buildBenefits(),
        newRow.applicability || ['all-zone']
      );
      // Attach scopeIds to the newly added row
      const lastRow = updated[updated.length - 1];
      if (lastRow) (lastRow as any).scopeIds = rowScopeIds;
      onUpdate(updated);
      // Keep modal open for bulk adds, but reset form
      setEditingRowId(null);
      const resetDraft = createEmptyDraft();
      (resetDraft as any).scopeIds = defaultRowScopeIds();
      setNewRow(resetDraft);
    }
  };

  const removeRow = (rowId: string) => onUpdate(rows.filter(r => r.id !== rowId));

  const getProductName = (id: string) => {
    const prod = allProducts.find(p => p.id === id) || 
                 allProducts.find(p => p.description.toLowerCase() === id?.toLowerCase()) ||
                 allProducts.find(p => p.description.toLowerCase().startsWith(id?.toLowerCase() || ''));
    return prod ? prod.description : id;
  };

  const isFormValid = !!newRow.categoryId && (newRow.productIds?.length ?? 0) > 0 && (
    isDateWise
      ? getDraftPeriods(newRow.benefits).every(value => String(value ?? '').trim() !== '')
      : String(newRow.benefits?.percentage ?? '').trim() !== ''
  );

  const renderBenefitCell = (row: InBillRow, index: number) => {
    const periods = Array.isArray((row.benefits as InBillDraftBenefits)?.periods)
      ? (row.benefits as InBillDraftBenefits).periods!
      : [];
    const rawValue = isDateWise
      ? (periods[index] ?? row.benefits?.percentage ?? '')
      : (row.benefits?.percentage ?? periods.find(value => String(value ?? '').trim() !== '') ?? '');
    if (rawValue === '' || rawValue == null) return '—';
    const numeric = Number(rawValue);
    return Number.isFinite(numeric) ? `${numeric.toFixed(1)}%` : `${rawValue}%`;
  };

  const handleModeChange = (nextMode: InBillDisplayMode) => {
    onConfigChange?.({ mode: nextMode });
    if (showModal) closeModal();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-in" onPointerDown={stopBubble} onMouseDown={stopBubble} onClick={stopBubble}>

      {/* ── Add / Edit Modal ── */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 backdrop-blur-md px-4 py-6"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-[2rem] bg-white shadow-2xl border border-zinc-200 flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between gap-4 border-b border-zinc-100 px-6 py-4">
              <div>
                <h3 className="text-sm font-black uppercase tracking-[0.22em] text-slate-800">
                  {editingRowId ? 'Edit Row' : 'Add New Row'}
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {title || 'In-Bill Offers'} — {isDateWise ? 'Date-wise' : 'Overall'}
                </p>
              </div>
              <button type="button" onClick={closeModal}
                className="rounded-full border border-slate-200 p-2 text-slate-400 hover:text-zinc-900 hover:bg-zinc-50 transition-colors">
                <X size={16} />
              </button>
            </div>

            {/* Modal body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 custom-scrollbar">
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Category</label>
                  <SearchableSelect
                    options={categoryOptions}
                    value={newRow.categoryId || ''}
                    onChange={(val) => setNewRow({ ...newRow, categoryId: val, productIds: [] })}
                    placeholder="Search category..."
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Subtype / Prefix</label>
                  <SearchableSelect
                    options={subtypeOptions}
                    value={newRow.subtype || ''}
                    onChange={(val) => setNewRow({ ...newRow, subtype: val })}
                    placeholder="Select Subtype..."
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">
                  Products (merged into 1 row)
                </label>
                <MultiSelect
                  options={productOptions}
                  values={newRow.productIds || []}
                  onChange={(vals) => setNewRow({ ...newRow, productIds: vals })}
                  placeholder={newRow.categoryId ? 'Search and add products...' : 'Select a category first'}
                  disabled={!newRow.categoryId}
                />
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Applicability (Geography)</label>
                  <MultiSelect
                    options={geoOptions}
                    values={newRow.applicability || []}
                    onChange={(vals) => setNewRow({ ...newRow, applicability: vals })}
                    placeholder="Select geography..."
                  />
                </div>
                <div>
                  {isDateWise ? (
                    <div className="grid grid-cols-3 gap-2">
                      {PERIOD_LABELS.map((label, index) => (
                        <div key={label}>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">{label}</label>
                          <div className="relative">
                            <input
                              type="number" className="input-field pr-8" placeholder="e.g. 15"
                              value={getDraftPeriods(newRow.benefits)[index] || ''}
                              onChange={(e) => {
                                const periods = getDraftPeriods(newRow.benefits);
                                periods[index] = e.target.value;
                                setNewRow({ ...newRow, benefits: { ...(newRow.benefits || {}), periods } });
                              }}
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Benefit (In-Bill %)</label>
                      <div className="relative">
                        <input
                          type="number" className="input-field pr-8" placeholder="e.g. 15"
                          value={newRow.benefits?.percentage || ''}
                          onChange={(e) => setNewRow({ ...newRow, benefits: { ...(newRow.benefits || {}), percentage: e.target.value } })}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">%</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Scope selector */}
              {scopeOptions.length > 0 && (
                <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4">
                  <div className="mb-3 text-[9px] font-black uppercase tracking-[0.24em] text-zinc-600">Scope</div>
                  {geographyData.length > 0 ? (
                    <GeographyScopePicker
                      data={geographyData}
                      selectedIds={(newRow as any).scopeIds || []}
                      onChange={(vals) => setNewRow({ ...newRow, scopeIds: vals } as any)}
                      availableIds={scopeOptions}
                      className="bg-zinc-50"
                    />
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-2">
                        <button type="button"
                          onClick={() => setNewRow({ ...newRow, scopeIds: ['ALL'] } as any)}
                          className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-wider transition-colors ${
                            ((newRow as any).scopeIds?.includes('ALL'))
                              ? 'border-zinc-900 bg-zinc-900 text-white'
                              : 'border-slate-200 text-slate-400 hover:border-zinc-400 hover:text-zinc-900'
                          }`}>All Regions</button>
                        {scopeOptions.map(scope => {
                          const active = (newRow as any).scopeIds?.includes(scope);
                          return (
                            <button key={scope} type="button"
                              onClick={() => {
                                const cur = ((newRow as any).scopeIds || []).filter((s: string) => s !== 'ALL');
                                const next = cur.includes(scope) ? cur.filter((s: string) => s !== scope) : [...cur, scope];
                                setNewRow({ ...newRow, scopeIds: next } as any);
                              }}
                              className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-wider transition-colors ${
                                active ? 'border-zinc-800 bg-zinc-800 text-white' : 'border-slate-200 text-slate-400 hover:border-zinc-400 hover:text-zinc-900'
                              }`}>{scope}</button>
                          );
                        })}
                      </div>
                      <p className="mt-2 text-[10px] text-slate-400">
                        Scope tags control where this row appears.
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Modal footer */}
            <div className="border-t border-zinc-100 px-6 py-4 flex items-center justify-between gap-3">
              <button type="button" onClick={closeModal}
                className="rounded-full border border-slate-200 px-4 py-2 text-[10px] font-black uppercase tracking-wider text-slate-500 hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button type="button" onClick={handleSubmit} disabled={!isFormValid}
                className="rounded-full bg-zinc-950 px-5 py-2 text-[10px] font-black uppercase tracking-wider text-white hover:bg-zinc-800 transition-colors shadow-lg shadow-zinc-900/20 disabled:opacity-40 disabled:cursor-not-allowed">
                {editingRowId ? 'Update Row' : 'Add Row'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Table header ── */}
      <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
        <div>
          <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest text-[14px]">{title || 'In-Bill Offers'}</h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 italic">
            {isDateWise ? 'Date-wise benefits grouped by category' : 'Applicable on select products'}
            {scopeView !== 'master' && <span className="ml-2 text-zinc-600 not-italic">· {scopeView}</span>}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isEditing && (
            <div className="flex items-center gap-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">View</label>
              <select
                value={mode}
                onChange={(e) => handleModeChange(e.target.value as InBillDisplayMode)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-zinc-400 transition-all"
              >
                <option value="overall">Altogether</option>
                <option value="date-wise">Date-wise</option>
              </select>
            </div>
          )}
          {isEditing && (
            <button type="button" onClick={openAddModal} className="btn-primary flex items-center gap-2 py-2">
              <Plus size={16} /> Add Row
            </button>
          )}
        </div>
      </div>

      {/* ── Table ── */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-left border-collapse table-auto">
          <thead>
            {isDateWise ? (
              <tr className="bg-slate-50 text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">
                <th className="px-5 py-4 border-b border-slate-200 w-[20%]">Category</th>
                <th className="px-5 py-4 border-b border-slate-200 w-[52%]">Products / Brands</th>
                {PERIOD_LABELS.map(label => (
                  <th key={label} className="px-5 py-4 border-b border-slate-200 w-[9%] text-center">{label}</th>
                ))}
                {isEditing && <th className="px-5 py-4 border-b border-slate-200 w-[10%]"></th>}
              </tr>
            ) : (
              <tr className="bg-slate-50 text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">
                <th className="px-5 py-4 border-b border-slate-200 w-[14%]">Category</th>
                <th className="px-5 py-4 border-b border-slate-200 w-[12%]">Subtype</th>
                <th className="px-5 py-4 border-b border-slate-200 w-[38%]">Products / Brands</th>
                <th className="px-5 py-4 border-b border-slate-200 w-[13%] text-center">In-Bill %</th>
                <th className="px-3 py-4 border-b border-slate-200 w-[13%]">Scope</th>
                {isEditing && <th className="px-2 py-4 border-b border-slate-200 w-[10%]"></th>}
              </tr>
            )}
          </thead>
          <tbody>
            {groupedRows.map(({ category, rows: catRows }) => (
              catRows.map((row, rowIndex) => (
                <tr key={row.id} className="group hover:bg-slate-50/50 transition-colors border-b border-slate-100 last:border-0">
                  {rowIndex === 0 ? (
                    <td rowSpan={catRows.length} className="px-5 py-4 text-center align-middle bg-slate-50/40 border-x border-slate-100">
                      <div className="flex h-full items-center justify-center">
                        <span className="text-[11px] font-black text-slate-700 uppercase tracking-widest leading-tight whitespace-pre-line">
                          {category.name}
                        </span>
                      </div>
                    </td>
                  ) : null}
                  {isDateWise ? (
                    <>
                      <td className="px-5 py-4 align-middle">
                        <div className="flex flex-wrap gap-x-2 gap-y-1">
                          {row.productIds.map((pid, i) => (
                            <span key={pid} className="text-sm font-bold text-slate-600">
                              {getProductName(pid)}{i < row.productIds.length - 1 && <span className="text-slate-300">,</span>}
                            </span>
                          ))}
                        </div>
                      </td>
                      {PERIOD_LABELS.map((label, periodIndex) => (
                        <td key={`${row.id}-${label}`} className="px-5 py-4 text-center align-middle">
                          <span className="text-sm font-black text-slate-900">{renderBenefitCell(row, periodIndex)}</span>
                        </td>
                      ))}
                    </>
                  ) : (
                    <>
                      <td className="px-5 py-4 text-sm font-bold text-slate-400 italic align-middle">{row.subtype || '—'}</td>
                      <td className="px-5 py-4 align-middle">
                        <div className="flex flex-wrap gap-x-2 gap-y-1">
                          {row.productIds.map((pid, i) => (
                            <span key={pid} className="text-sm font-bold text-slate-600">
                              {getProductName(pid)}{i < row.productIds.length - 1 && <span className="text-slate-300">,</span>}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-center align-middle">
                        <span className="text-sm font-black text-slate-900">{renderBenefitCell(row, 0)}</span>
                      </td>
                      <td className="px-3 py-4 align-middle overflow-hidden">
                        {renderScopeBadges((row as any).scopeIds)}
                      </td>
                    </>
                  )}
                  {isEditing && (
                    <td className="px-2 py-4 align-middle overflow-hidden">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        <button type="button" onClick={() => openEditModal(row)}
                          className="p-1.5 text-slate-300 hover:text-zinc-900 transition-colors rounded-lg hover:bg-zinc-100"
                          title="Edit row">
                          <Pencil size={14} />
                        </button>
                        <button type="button" onClick={() => removeRow(row.id)}
                          className="p-1.5 text-slate-300 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                          title="Delete row">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ))}

            {groupedRows.length === 0 && (
              <tr>
                <td colSpan={isEditing ? 6 : 5} className="px-6 py-10 text-center text-sm text-slate-300 font-bold">
                  {scopeView !== 'master'
                    ? `No rows for "${scopeView}". Switch to Master to add rows, then tag them to this region.`
                    : 'No rows added yet. Click "Add Row" to begin.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
