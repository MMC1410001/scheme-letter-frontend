import React, { useState, useRef, useMemo } from 'react';
import { Plus, Trash2, X, Type, AlignLeft, MessageSquare, Calendar, Image as ImageIcon, ArrowUp, ArrowDown, Grid3X3, Pencil, ChevronLeft } from 'lucide-react';
import { ComponentBlock } from '../../types';
import { InBillTable } from './InBillTable';
import { ValueSlabs } from './ValueSlabs';
import { EarlyBird } from './EarlyBird';
import { Bonanza } from './Bonanza';
import { ImageComponent } from './Image';
import { RichText } from './RichText';
import { GridTable } from './GridTable';
import { SearchableSelect, SelectOption } from '../common/SearchableSelect';
import { MultiSelect } from '../common/MultiSelect';
import { GeographyScopePicker } from '../common/GeographyScopePicker';

interface Props {
  instanceId: string;
  blocks: ComponentBlock[];
  onUpdate: (blocks: ComponentBlock[]) => void;
  categories?: any[];
  products?: any[];
  geography?: any[];
  scopeView?: string;
  scopeOptions?: string[];
}

// ── Block type catalogue (for the "+ Add Block" menu) ─────────────────────────
const ADDABLE_BLOCKS = [
  { type: 'section-title',  label: 'Section Title',  icon: Type,        defaultConfig: { title: '', alignment: 'left' } },
  { type: 'rich-text',      label: 'Rich Text',       icon: AlignLeft,   defaultConfig: { content: '', alignment: 'left' } },
  { type: 'note',           label: 'Note',            icon: MessageSquare, defaultConfig: { prefix: 'Note:', content: '', isItalic: true, isSmall: true } },
  { type: 'date-range',     label: 'Date Range',      icon: Calendar,    defaultConfig: { label: 'Valid', startDate: '', endDate: '' } },
  { type: 'image',          label: 'Image',           icon: ImageIcon,   defaultConfig: { url: '', align: 'center', width: '200px' } },
  // grid-table has special handling in the dropdown (grid picker) — no defaultConfig needed here
];

const GRID_MAX_R = 8;
const GRID_MAX_C = 10;

type TableRow = {
  id: string;
  values: Record<string, any>;
  scopeIds?: string[];
};

type TableModalState = {
  isOpen: boolean;
  blockId: string | null;
  childId?: string | null; // set for horizontal-row child table rows
  rowId: string | null;
  title: string;
  columns: any[];
  draft: TableRow | null;
};

const getZoneOptions = (geography: any[]): SelectOption[] => {
  const root = geography.find((g: any) => g.id === 'all-zone');
  const zones = root?.children || geography.filter((g: any) => g.type === 'zone' && g.id !== 'all-zone');
  return [
    { value: 'all-zone', label: 'All' },
    ...zones.map((zone: any) => ({ value: zone.id, label: zone.name })),
  ];
};

export const CompositePresetRenderer: React.FC<Props> = ({
  blocks, onUpdate, categories = [], products = [], geography = [], scopeView = 'master', scopeOptions = []
}) => {
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [menuView, setMenuView] = useState<'list' | 'grid'>('list');
  const [gridHover, setGridHover] = useState({ r: 0, c: 0 });
  const [expandedTableRows, setExpandedTableRows] = useState<Record<string, string | null>>({});
  const [tableModal, setTableModal] = useState<TableModalState>({
    isOpen: false,
    blockId: null,
    rowId: null,
    title: '',
    columns: [],
    draft: null,
  });
  const bottomRef = useRef<HTMLDivElement>(null);
  const stopBubble = (e: React.SyntheticEvent) => e.stopPropagation();
  const defaultRowScopeIds = () => (scopeView !== 'master' ? [scopeView] : ['ALL']);
  const getScopeLabel = (scopeId: string) => {
    if (scopeId === 'ALL' || scopeId === ALL_ID) return 'All Regions';
    const labels = new Map<string, string>();
    const walk = (nodes: any[]) => {
      nodes.forEach(node => {
        labels.set(node.id, node.name);
        if (node.code) labels.set(node.code, node.name);
        if (node.children?.length) walk(node.children);
      });
    };
    walk(geography);
    return labels.get(scopeId) || scopeId;
  };
  const normalizeRowScopeIds = (scopeIds?: string[]) => {
    if (scopeIds && scopeIds.length > 0) return scopeIds;
    return defaultRowScopeIds();
  };
  const renderScopeBadges = (scopeIds?: string[], compact = false) => {
    const ids = scopeIds && scopeIds.length > 0 ? scopeIds : ['ALL'];
    return (
      <div className={`flex flex-wrap gap-1 ${compact ? 'justify-end' : ''}`}>
        {ids.map(scopeId => (
          <span
            key={scopeId}
            className={`inline-flex max-w-full truncate rounded-full border px-2 py-0.5 font-black uppercase tracking-wide shadow-sm ${
              scopeId === 'ALL'
                ? 'border-zinc-800 bg-zinc-900 text-white'
                : 'border-slate-200 bg-white text-slate-500'
            } ${compact ? 'text-[8px]' : 'text-[10px]'}`}
          >
            {getScopeLabel(scopeId)}
          </span>
        ))}
      </div>
    );
  };

  // ── Mutations ───────────────────────────────────────────────────────────────
  const updateBlock = (blockId: string, newConfig: any) => {
    onUpdate(blocks.map(b => b.id === blockId ? { ...b, config: { ...b.config, ...newConfig } } : b));
  };

  const updateFullBlock = (blockId: string, patch: Partial<ComponentBlock>) => {
    onUpdate(blocks.map(b => b.id === blockId ? { ...b, ...patch } : b));
  };

  const removeBlock = (blockId: string) => {
    onUpdate(blocks.filter(b => b.id !== blockId));
  };

  const moveBlock = (blockId: string, direction: 'up' | 'down') => {
    const idx = blocks.findIndex(b => b.id === blockId);
    if (idx === -1) return;
    const next = [...blocks];
    if (direction === 'up' && idx > 0) {
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
    } else if (direction === 'down' && idx < next.length - 1) {
      [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
    }
    onUpdate(next);
  };

  const addBlock = (type: string, defaultConfig: any) => {
    const newBlock: ComponentBlock = {
      id: `block-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      type: type as any,
      config: JSON.parse(JSON.stringify(defaultConfig)),
    };
    onUpdate([...blocks, newBlock]);
    setShowAddMenu(false);
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  };

  const getBrand = (name: string) => {
    const brands = ['AllDry', 'Allwood', 'Calista', 'One', 'Style'];
    return brands.find(b => name.toLowerCase().includes(b.toLowerCase())) || 'General';
  };

  const getSelectOptions = (dataType: string, row: TableRow, columns: any[] = []): SelectOption[] => {
    switch (dataType) {
      case 'category-selector':
        return categories.map((c: any) => ({ 
          value: c.id, 
          label: c.name,
          group: getBrand(c.name)
        }));
      case 'subtype-selector':
        return [
          { value: 'Interior',      label: 'Interior',      group: 'Application' },
          { value: 'Exterior',      label: 'Exterior',      group: 'Application' },
          { value: 'Stainers',      label: 'Stainers',      group: 'Additives' },
          { value: 'Enamels',       label: 'Enamels',       group: 'Finish' },
          { value: 'Wood Finish',   label: 'Wood Finish',   group: 'Finish' },
          { value: 'Waterproofing', label: 'Waterproofing', group: 'Specialty' },
        ];
      case 'applicability-selector':
        return getZoneOptions(geography);
      case 'product-multi-select': {
        const categoryColId = columns.find((col: any) => col.dataType === 'category-selector')?.id;
        const categoryId = categoryColId ? row.values?.[categoryColId] : (row.values?.category || row.values?.categoryId || '');
        const currentValues = Array.isArray(row.values?.[columns.find(c => c.dataType === 'product-multi-select')?.id || '']) ? row.values[columns.find(c => c.dataType === 'product-multi-select')?.id || ''] : [];
        
        const filtered = products.filter((p: any) => !categoryId || p.categoryId === categoryId);
        const selected = products.filter((p: any) => currentValues.includes(p.id) || currentValues.includes(p.description));
        
        const combined = [...new Map([...filtered, ...selected].map(p => [p.id, p])).values()];

        return combined.map((p: any) => ({
          value: p.id,
          label: `${p.description} (${p.productCode})`,
          group: getBrand(p.description)
        }));
      }
      default:
        return [];
    }
  };

  const ensureTableRows = (block: ComponentBlock): TableRow[] => {
    const rows = Array.isArray((block.config as any).rows) ? (block.config as any).rows : [];
    return rows;
  };

  const updateTableBlock = (blockId: string, rows: TableRow[]) => {
    updateBlock(blockId, { rows });
  };

  const createEmptyTableDraft = (columns: any[], row?: TableRow): TableRow => {
    const values: Record<string, any> = {};
    columns.forEach((col: any) => {
      const existing = row?.values?.[col.id];
      if (existing !== undefined) {
        values[col.id] = existing;
      } else if (col.dataType === 'product-multi-select' || col.dataType === 'applicability-selector') {
        values[col.id] = [];
      } else {
        values[col.id] = '';
      }
    });
    return {
      id: row?.id || `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      values,
      scopeIds: row?.scopeIds ? [...row.scopeIds] : defaultRowScopeIds(),
    };
  };

  const openTableModal = (blockId: string, row?: TableRow) => {
    const block = blocks.find(b => b.id === blockId);
    const columns = block?.config?.columns || [];
    const draft = createEmptyTableDraft(columns, row);
    setTableModal({
      isOpen: true,
      blockId,
      rowId: row?.id || null,
      title: row ? 'Edit Row' : 'Add Row',
      columns,
      draft,
    });
  };

  const closeTableModal = () => {
    setTableModal({
      isOpen: false,
      blockId: null,
      childId: null,
      rowId: null,
      title: '',
      columns: [],
      draft: null,
    });
  };

  const saveTableModal = () => {
    if (!tableModal.blockId || !tableModal.draft) return;
    const nextRow: TableRow = {
      ...tableModal.draft,
      scopeIds: normalizeRowScopeIds(tableModal.draft.scopeIds),
    };

    if (tableModal.childId) {
      // Saving a horizontal-row child table row
      const block = blocks.find(b => b.id === tableModal.blockId);
      const child = (block?.config as any)?.children?.find((c: any) => c.id === tableModal.childId);
      const rows: TableRow[] = getHorizontalRowChildRows(child || {});
      const nextRows = tableModal.rowId
        ? rows.map(r => r.id === tableModal.rowId ? nextRow : r)
        : [...rows, nextRow];
      updateHorizontalRowChild(tableModal.blockId, tableModal.childId, { rows: nextRows });
    } else {
      // Saving a top-level table block row
      const block = blocks.find(b => b.id === tableModal.blockId);
      const rows = ensureTableRows(block || { id: tableModal.blockId, type: 'table', config: {} });
      const nextRows = tableModal.rowId
        ? rows.map(row => row.id === tableModal.rowId ? nextRow : row)
        : [...rows, nextRow];
      updateTableBlock(tableModal.blockId, nextRows);
    }
    closeTableModal();
  };

  const updateHorizontalRowChild = (blockId: string, childId: string, patch: any) => {
    const block = blocks.find(b => b.id === blockId);
    const children = ((block?.config as any)?.children || []).map((child: any) =>
      child.id === childId
        ? { ...child, config: { ...(child.config || {}), ...patch } }
        : child
    );
    updateBlock(blockId, { children });
  };

  const getHorizontalRowChildRows = (child: any): TableRow[] => {
    const rows = Array.isArray(child.config?.rows) ? child.config.rows : [];
    return rows;
  };

  const openHorizontalChildModal = (blockId: string, childId: string, row?: TableRow) => {
    const block = blocks.find(b => b.id === blockId);
    const child = (block?.config as any)?.children?.find((c: any) => c.id === childId);
    const columns = child?.config?.columns || [];
    const draft = createEmptyTableDraft(columns, row);
    setTableModal({
      isOpen: true,
      blockId,
      childId,
      rowId: row?.id || null,
      title: row ? 'Edit Row' : 'Add Row',
      columns,
      draft,
    });
  };


  const removeHorizontalRowChildRow = (blockId: string, childId: string, rowId: string) => {
    const block = blocks.find(b => b.id === blockId);
    const child = (block?.config as any)?.children?.find((c: any) => c.id === childId);
    const rows = getHorizontalRowChildRows(child || {});
    updateHorizontalRowChild(blockId, childId, {
      rows: rows.filter((row: any) => row.id !== rowId),
    });
  };

  const addTableRow = (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    const rows = ensureTableRows(block || { id: blockId, type: 'table', config: {} });
    const newRowId = `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    updateTableBlock(blockId, [...rows, {
      id: newRowId,
      values: {},
      scopeIds: defaultRowScopeIds(),
    }]);
    setExpandedTableRows(prev => ({ ...prev, [blockId]: newRowId }));
  };

  const removeTableRow = (blockId: string, rowId: string) => {
    const block = blocks.find(b => b.id === blockId);
    const rows = ensureTableRows(block || { id: blockId, type: 'table', config: {} });
    const nextRows = rows.filter(r => r.id !== rowId);
    updateTableBlock(blockId, nextRows);
    setExpandedTableRows(prev => {
      if (prev[blockId] !== rowId) return prev;
      return { ...prev, [blockId]: nextRows[0]?.id || null };
    });
  };

  const updateTableCell = (blockId: string, rowId: string, columnId: string, value: any) => {
    const block = blocks.find(b => b.id === blockId);
    const rows = ensureTableRows(block || { id: blockId, type: 'table', config: {} });
    const tableColumns = (block?.config as any)?.columns || [];
    const targetColumn = tableColumns.find((col: any) => col.id === columnId);
    const nextRows = rows.map(r => {
      if (r.id !== rowId) return r;
      const nextValues = { ...r.values, [columnId]: value };
      if (targetColumn?.dataType === 'category-selector') {
        tableColumns
          .filter((col: any) => col.dataType === 'product-multi-select')
          .forEach((col: any) => {
            nextValues[col.id] = [];
          });
      }
      return { ...r, values: nextValues };
    });
    updateTableBlock(blockId, nextRows);
  };

  const updateTableRowScopes = (blockId: string, rowId: string, nextScopeIds: string[]) => {
    const block = blocks.find(b => b.id === blockId);
    const rows = ensureTableRows(block || { id: blockId, type: 'table', config: {} });
    updateTableBlock(blockId, rows.map(row => (
      row.id === rowId
        ? { ...row, scopeIds: nextScopeIds }
        : row
    )));
  };

  const ALL_ID = '00000000-0000-0000-0000-000000000001';

  const isRowVisibleForScope = (row: TableRow) => {
    if (scopeView === 'master') return true;
    if (!row.scopeIds || row.scopeIds.length === 0) return false;
    // ALL sentinel UUID or legacy string 'ALL' means visible everywhere
    if (row.scopeIds.includes(ALL_ID) || row.scopeIds.includes('ALL')) return true;
    return row.scopeIds.includes(scopeView);
  };

  const getSelectedSummary = (col: any, row: TableRow, columns: any[]) => {
    const value = row.values?.[col.id];
    if (!value || (Array.isArray(value) && value.length === 0)) return '';

    if (col.dataType === 'category-selector') {
      const cat = categories.find((c: any) => c.id === value || c.name.toLowerCase() === value?.toLowerCase() || c.name.toLowerCase().startsWith(value?.toLowerCase() || ''));
      return cat ? cat.name : String(value);
    }

    if (col.dataType === 'subtype-selector') {
      return String(value);
    }

    if (col.dataType === 'applicability-selector') {
      const ids = Array.isArray(value) ? value : [value];
      return ids
        .map((id: string) => {
          if (id === 'all-zone') return 'All';
          const opt = getZoneOptions(geography).find(o => o.value === id || o.label.toLowerCase() === id?.toLowerCase() || o.label.toLowerCase().startsWith(id?.toLowerCase() || ''));
          return opt ? opt.label : id;
        })
        .join(', ');
    }

    if (col.dataType === 'product-multi-select') {
      const ids = Array.isArray(value) ? value : [value];
      return ids
        .map((id: string) => {
          const prod = products.find((p: any) => p.id === id || p.description.toLowerCase() === id?.toLowerCase() || p.description.toLowerCase().startsWith(id?.toLowerCase() || ''));
          return prod ? prod.description : id;
        })
        .join(', ');
    }

    return '';
  };

  const renderTableModal = () => {
    if (!tableModal.isOpen || !tableModal.draft) return null;

    const updateDraftValue = (columnId: string, value: any) => {
      setTableModal(prev => {
        if (!prev.draft) return prev;
        return {
          ...prev,
          draft: {
            ...prev.draft,
            values: {
              ...prev.draft.values,
              [columnId]: value,
            },
          },
        };
      });
    };

    const updateDraftScopes = (nextScopeIds: string[]) => {
      setTableModal(prev => {
        if (!prev.draft) return prev;
        return {
          ...prev,
          draft: {
            ...prev.draft,
            scopeIds: nextScopeIds,
          },
        };
      });
    };

    const draft = tableModal.draft;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 backdrop-blur-md px-4 py-6"
        onClick={closeTableModal}
      >
        <div
          className="w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-[2rem] bg-white shadow-2xl border border-zinc-200 flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-4 border-b border-zinc-100 px-6 py-4 bg-white">
            <div>
              <h3 className="text-sm font-black uppercase tracking-[0.22em] text-slate-800">
                {tableModal.title}
              </h3>
              <p className="mt-1 text-[11px] text-slate-400">
                Save the row here and it will be inserted into the table below.
              </p>
            </div>
            <button
              type="button"
              onClick={closeTableModal}
              className="rounded-full border border-slate-200 p-2 text-slate-400 hover:text-zinc-900 hover:bg-zinc-50 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 custom-scrollbar">
            <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
              {tableModal.columns.map((col: any) => {
                const value = draft.values?.[col.id] ?? (col.dataType === 'product-multi-select' || col.dataType === 'applicability-selector' ? [] : '');
                return (
                  <div key={col.id} className="block min-w-0 rounded-[1.4rem] border border-zinc-200 bg-zinc-50 p-4 shadow-sm">
                    <span className="mb-2 block text-[10px] font-black uppercase tracking-[0.22em] text-zinc-500">
                      {col.label}
                      {col.required && <span className="text-brand-purple"> *</span>}
                    </span>
                    {col.dataType === 'category-selector' || col.dataType === 'subtype-selector' ? (
                      <SearchableSelect
                        options={getSelectOptions(col.dataType, draft, tableModal.columns)}
                        value={Array.isArray(value) ? value[0] || '' : value}
                        onChange={(val) => updateDraftValue(col.id, val)}
                        placeholder={`Select ${col.label.toLowerCase()}...`}
                      />
                    ) : col.dataType === 'applicability-selector' ? (
                      <MultiSelect
                        options={getSelectOptions(col.dataType, draft, tableModal.columns)}
                        values={Array.isArray(value) ? value : (value ? [value] : [])}
                        onChange={(vals) => updateDraftValue(col.id, vals)}
                        placeholder="Select zones..."
                      />
                    ) : col.dataType === 'product-multi-select' ? (
                      <MultiSelect
                        options={getSelectOptions(col.dataType, draft, tableModal.columns)}
                        values={Array.isArray(value) ? value : []}
                        onChange={(vals) => updateDraftValue(col.id, vals)}
                        placeholder="Select products..."
                        disabled={!tableModal.columns.some((c: any) => c.dataType === 'category-selector' && draft.values?.[c.id])}
                      />
                    ) : (
                      <input
                        type="text"
                        value={value}
                        onChange={e => updateDraftValue(col.id, e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none transition-colors focus:border-zinc-400"
                        placeholder={col.label}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4 shadow-sm">
              <div className="mb-3 text-[9px] font-black uppercase tracking-[0.24em] text-zinc-600">
                Scope
              </div>
              {geography.length > 0 ? (
                <GeographyScopePicker
                  data={geography}
                  selectedIds={draft.scopeIds || []}
                  onChange={updateDraftScopes}
                  availableIds={scopeOptions}
                  className="bg-zinc-50"
                />
              ) : (
                <>
                  <div className="flex flex-wrap gap-2">
                    {scopeOptions.map(option => {
                      const isActive = draft.scopeIds?.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => {
                            const current = draft.scopeIds || [];
                            const next = isActive
                              ? current.filter(scope => scope !== option)
                              : [...current.filter(scope => scope !== option), option];
                            updateDraftScopes(next);
                          }}
                          className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] transition-colors ${
                            isActive
                              ? 'border-zinc-800 bg-zinc-800 text-white'
                              : 'border-slate-200 text-slate-400 hover:border-zinc-400 hover:text-zinc-900'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[10px] text-slate-400">
                    Scope tags control where this row appears.
                  </p>
                </>
              )}
            </div>
          </div>

            <div className="border-t border-zinc-100 px-6 py-4 flex items-center justify-end gap-3 bg-white">
            <button
              type="button"
              onClick={closeTableModal}
              className="rounded-full border border-slate-200 px-4 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-slate-500 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveTableModal}
              className="rounded-full bg-zinc-950 px-5 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-white hover:bg-zinc-800 transition-colors shadow-lg shadow-zinc-900/20"
            >
              Save Row
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ── Render individual block ─────────────────────────────────────────────────
  const renderBlockContent = (block: ComponentBlock) => {
    switch (block.type as string) {

      case 'section-title':
        return (
          <div className="flex flex-col gap-1 py-1">
            <input
              type="text"
              value={block.config.title || ''}
              onChange={e => updateBlock(block.id, { title: e.target.value })}
              placeholder="Section Title…"
              className="w-full text-base font-black text-slate-800 bg-transparent outline-none border-b border-transparent hover:border-slate-200 focus:border-brand-purple pb-0.5 transition-colors"
              style={{ textAlign: block.config.alignment || 'left' }}
            />
            <div className="flex gap-2">
              {['left', 'center', 'right'].map(a => (
                <button
                  key={a}
                  onClick={() => updateBlock(block.id, { alignment: a })}
                  className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded transition-colors ${
                    (block.config.alignment || 'left') === a
                      ? 'bg-brand-purple text-white'
                      : 'text-slate-300 hover:text-slate-500'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
        );

      case 'rich-text':
        return (
          <RichText
            instanceId={block.id}
            config={block.config}
            onUpdate={cfg => updateFullBlock(block.id, { config: cfg })}
            isEditing={true}
          />
        );

      case 'note':
        {
          const bullets: string[] = Array.isArray(block.config.bullets)
            ? block.config.bullets
            : [];
          const noteText = block.config.bulletMode
            ? bullets.join('\n')
            : block.config.content || block.config.text || '';

          return (
          <div className="flex gap-2 bg-zinc-50 border border-zinc-200 rounded-lg p-3">
            <input
              type="text"
              value={block.config.prefix || 'Note:'}
              onChange={e => updateBlock(block.id, { prefix: e.target.value })}
              className="text-xs font-bold text-zinc-700 bg-transparent outline-none w-16 shrink-0"
              placeholder="Note:"
            />
            <textarea
              value={noteText}
              onChange={e => {
                const value = e.target.value;
                if (block.config.bulletMode) {
                  updateBlock(block.id, {
                    bullets: value.split('\n').map(item => item.trim()).filter(Boolean),
                  });
                } else {
                  updateBlock(block.id, { content: value });
                }
              }}
              placeholder="Note content…"
              rows={Math.max(2, noteText.split('\n').length)}
              className="flex-1 text-xs text-zinc-700 bg-transparent outline-none resize-none italic leading-relaxed"
            />
          </div>
          );
        }

      case 'date-range':
        return (
          <div className="flex items-center gap-3 bg-slate-50 rounded-xl border border-slate-100 px-4 py-2.5">
            <input
              type="text"
              value={block.config.label || 'Valid'}
              onChange={e => updateBlock(block.id, { label: e.target.value })}
              className="text-xs font-bold text-slate-500 uppercase tracking-widest bg-transparent outline-none w-24"
              placeholder="Label"
            />
            <span className="text-slate-300 text-xs">:</span>
            <input
              type="date"
              value={block.config.startDate || ''}
              onChange={e => updateBlock(block.id, { startDate: e.target.value })}
              className="text-sm border border-slate-200 rounded-lg px-2 py-1 outline-none focus:border-brand-purple transition-colors"
            />
            <span className="text-slate-400 text-xs">to</span>
            <input
              type="date"
              value={block.config.endDate || ''}
              onChange={e => updateBlock(block.id, { endDate: e.target.value })}
              className="text-sm border border-slate-200 rounded-lg px-2 py-1 outline-none focus:border-brand-purple transition-colors"
            />
          </div>
        );

      case 'in-bill-table':
        return (
          <InBillTable
            instanceId={block.id}
            rows={block.config.rows || []}
            title={block.config.title}
            mode={block.config.mode || 'overall'}
            categories={categories}
            allProducts={products}
            geographyData={geography}
            onUpdate={rows => updateBlock(block.id, { rows })}
            onConfigChange={patch => updateBlock(block.id, patch)}
            scopeView={scopeView}
            scopeOptions={scopeOptions}
          />
        );

      case 'value-slabs':
        return (
          <ValueSlabs
            instanceId={block.id}
            config={block.config}
            onUpdate={cfg => updateFullBlock(block.id, { config: cfg })}
            scopeView={scopeView}
            scopeOptions={scopeOptions}
          />
        );

      case 'early-bird':
        return (
          <EarlyBird
            instanceId={block.id}
            config={block.config}
            onUpdate={cfg => updateFullBlock(block.id, { config: cfg })}
            scopeView={scopeView}
            scopeOptions={scopeOptions}
          />
        );

      case 'bonanza':
        return (
          <Bonanza
            instanceId={block.id}
            config={block.config}
            onUpdate={cfg => updateFullBlock(block.id, { config: cfg })}
            scopeView={scopeView}
            scopeOptions={scopeOptions}
          />
        );

      case 'image':
        return (
          <ImageComponent
            instanceId={block.id}
            config={block.config}
            onUpdate={cfg => updateFullBlock(block.id, { config: cfg })}
          />
        );

      case 'footer':
        return (
          <div className="pt-6 border-t border-slate-200 mt-2 space-y-2">
            <input
              type="text"
              value={block.config.closingText || ''}
              onChange={e => updateBlock(block.id, { closingText: e.target.value })}
              placeholder="Closing text (e.g. Thanks & Regards,)"
              className="w-full text-sm text-slate-500 bg-transparent outline-none border-b border-transparent hover:border-slate-200 focus:border-brand-purple transition-colors"
            />
            <input
              type="text"
              value={block.config.signOff || ''}
              onChange={e => updateBlock(block.id, { signOff: e.target.value })}
              placeholder="Name / Designation"
              className="w-full text-sm font-bold text-slate-800 bg-transparent outline-none border-b border-transparent hover:border-slate-200 focus:border-brand-purple transition-colors"
            />
          </div>
        );

      case 'table': {
        const columns = block.config.columns || [];
        const tableRows = ensureTableRows(block);
        const visibleRows = tableRows.filter(isRowVisibleForScope);
        const displayCellValue = (col: any, row: TableRow) => {
          const raw = row.values?.[col.id];
          if (raw === undefined || raw === null || raw === '') return '—';
          if (Array.isArray(raw)) {
            const summary = getSelectedSummary(col, row, columns);
            return summary || raw.join(', ');
          }
          if (
            col.dataType === 'category-selector' ||
            col.dataType === 'subtype-selector' ||
            col.dataType === 'applicability-selector' ||
            col.dataType === 'product-multi-select'
          ) {
            return getSelectedSummary(col, row, columns) || '—';
          }
          if (col.dataType === 'percentage') return `${raw}%`;
          if (col.dataType === 'currency') return `₹${raw}`;
          return String(raw);
        };

        return (
            <div className="space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4 pr-2">
                <div className="min-w-0 flex-1">
                <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Table — {columns.length} columns
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Add rows in a modal and they will save directly into this table.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openTableModal(block.id)}
                className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white hover:bg-zinc-800 transition-colors shadow-lg shadow-zinc-900/20"
              >
                <Plus size={12} /> Add Row
              </button>
            </div>

            <div className="w-full overflow-x-auto rounded-2xl border border-zinc-200 bg-white/80 shadow-sm">
              <table className="w-full min-w-[980px] border-collapse text-sm table-auto">
                <thead>
                      <tr className="bg-zinc-50">
                    {columns.map((col: any) => (
                      <th key={col.id} className="border-b border-slate-100 px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">
                        {col.label}
                      </th>
                    ))}
                    <th className="border-b border-slate-100 px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-slate-400 w-[120px]">
                      Scope
                    </th>
                    <th className="border-b border-slate-100 px-4 py-3 text-right text-[10px] font-black uppercase tracking-widest text-slate-400 w-[160px]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.length > 0 ? visibleRows.map((row: TableRow, rowIdx: number) => (
                    <tr key={row.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70">
                      {columns.map((col: any) => (
                        <td key={col.id} className="px-4 py-3 align-top text-[12px] text-slate-700">
                          <div className="font-medium leading-5">
                            {displayCellValue(col, row)}
                          </div>
                        </td>
                      ))}
                      <td className="px-4 py-3 align-top w-[120px] overflow-hidden">
                        {renderScopeBadges(row.scopeIds)}
                      </td>
                      <td className="px-4 py-3 align-top w-[160px] overflow-hidden">
                        <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openTableModal(block.id, row)}
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-500 hover:border-zinc-400 hover:text-zinc-900 hover:bg-zinc-50 transition-colors"
                          >
                            <Pencil size={10} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => removeTableRow(block.id, row.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400 hover:border-rose-200 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 size={10} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={columns.length + 2} className="px-6 py-10 text-center text-sm text-slate-300 font-bold">
                        {scopeView === 'master' ? 'No rows yet. Add one from the modal.' : 'No rows for this region yet.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      }

      case 'grid-table':
        return (
          <GridTable
            instanceId={block.id}
            config={block.config}
            onUpdate={cfg => updateFullBlock(block.id, { config: cfg })}
            scopeView={scopeView}
            scopeOptions={scopeOptions}
          />
        );

      case 'horizontal-row':
        return (
          <div
            className="grid gap-3"
            style={{ gridTemplateColumns: `repeat(${block.config.columns || 2}, minmax(0, 1fr))` }}
          >
            {block.config.children?.map((child: any, idx: number) => {
              const childRows: TableRow[] = getHorizontalRowChildRows(child);
              const visibleChildRows = childRows.filter(isRowVisibleForScope);
              return (
                <div key={child.id || idx} className="border border-zinc-200 rounded-xl bg-zinc-50 overflow-hidden shadow-sm">
                  {child.type === 'table' ? (
                    <div className="p-3 pt-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">
                          {child.config?.title || `Table ${idx + 1}`}
                        </div>
                        {scopeView !== 'master' && (
                          <span className="text-[8px] font-black text-zinc-400 uppercase tracking-wider">
                            {scopeView}
                          </span>
                        )}
                      </div>
                      <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white/80">
                        <table className="w-full text-xs border-collapse table-fixed">
                          <thead>
                            <tr className="bg-zinc-50">
                              {child.config.columns?.map((col: any) => (
                                <th key={col.id} className="px-3 py-2 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-wider text-left">
                                  {col.label}
                                </th>
                              ))}
                              <th className="w-14 border-b border-slate-100" />
                            </tr>
                          </thead>
                          <tbody>
                            {visibleChildRows.length === 0 ? (
                              <tr>
                                <td colSpan={(child.config.columns?.length || 1) + 1}
                                  className="px-3 py-4 text-center text-[10px] text-slate-300 font-bold">
                                  {scopeView !== 'master' ? 'No rows for this region' : 'No rows yet'}
                                </td>
                              </tr>
                            ) : visibleChildRows.map((row: TableRow) => (
                              <tr key={row.id} className="group/row border-b border-slate-50 last:border-0 hover:bg-zinc-50/60">
                                {child.config.columns?.map((col: any) => (
                                  <td key={col.id} className="px-3 py-2 text-[11px] text-slate-700 truncate max-w-0">
                                    {row.values?.[col.id] || <span className="text-slate-300">—</span>}
                                  </td>
                                ))}
                                <td className="w-24 px-1.5 py-1.5">
                                  <div className="mb-1">
                                    {renderScopeBadges(row.scopeIds, true)}
                                  </div>
                                  <div className="flex items-center justify-end gap-1 opacity-0 group-hover/row:opacity-100 transition-opacity">
                                    <button
                                      type="button"
                                      onClick={() => openHorizontalChildModal(block.id, child.id, row)}
                                      className="p-1 text-slate-300 hover:text-zinc-900 rounded hover:bg-zinc-100 transition-colors"
                                      title="Edit row"
                                    >
                                      <Pencil size={10} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => removeHorizontalRowChildRow(block.id, child.id, row.id)}
                                      className="p-1 text-slate-200 hover:text-red-400 rounded hover:bg-red-50 transition-colors"
                                      title="Remove row"
                                    >
                                      <Trash2 size={10} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <button
                        type="button"
                        onClick={() => openHorizontalChildModal(block.id, child.id)}
                        className="w-full flex items-center justify-center gap-1 rounded-lg border border-dashed border-zinc-200 py-2 text-[9px] font-black uppercase tracking-widest text-zinc-400 hover:border-zinc-900 hover:text-zinc-900 hover:bg-white transition-colors"
                      >
                        <Plus size={10} /> Add Row
                      </button>
                    </div>
                  ) : (
                    <div className="p-4 flex items-center justify-center min-h-[80px] text-[10px] font-black text-slate-300 uppercase tracking-widest text-center">
                      [{child.type}]
                    </div>
                  )}
                </div>
              );
            })}
            {(!block.config.children || block.config.children.length === 0) && (
              <div className="col-span-full p-6 border-2 border-dashed border-zinc-200 text-center text-xs text-slate-300 rounded-xl bg-white">
                No children — configure via Properties panel
              </div>
            )}
          </div>
        );

      default:
        return (
          <div className="py-3 text-[10px] font-black text-slate-300 uppercase tracking-widest text-center">
            [{block.type}]
          </div>
        );
    }
  };

  // ─── Main render ────────────────────────────────────────────────────────────
  return (
    <div className="space-y-3 px-4 py-4" onPointerDown={stopBubble} onMouseDown={stopBubble} onClick={stopBubble}>
      {blocks?.map((block, idx) => (
        <div key={block.id} className="relative group/block">
          {/* Per-block controls — appear on hover at top-right */}
          <div className="absolute right-2 top-2 flex items-center gap-0.5 opacity-0 group-hover/block:opacity-100 transition-opacity z-10">
          <button
            type="button"
            onClick={() => moveBlock(block.id, 'up')}
              disabled={idx === 0}
              className="p-1 text-slate-200 hover:text-brand-purple transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
              title="Move up"
            >
              <ArrowUp size={12} />
            </button>
          <button
            type="button"
            onClick={() => moveBlock(block.id, 'down')}
              disabled={idx === blocks.length - 1}
              className="p-1 text-slate-200 hover:text-brand-purple transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
              title="Move down"
            >
              <ArrowDown size={12} />
            </button>
          <button
            type="button"
            onClick={() => removeBlock(block.id)}
              className="p-1 text-slate-200 hover:text-red-400 transition-colors"
              title="Remove block"
            >
              <Trash2 size={12} />
            </button>
          </div>

          {/* Block content */}
          <div className="min-h-[20px]">
            {renderBlockContent(block)}
          </div>
        </div>
      ))}

      {/* Sentinel — scrolled into view after a block is added */}
      <div ref={bottomRef} />

      {/* ── Add Block button ── */}
      <div className="relative pt-1 pb-1">
        <button
          type="button"
          onClick={() => { setShowAddMenu(v => !v); setMenuView('list'); }}
          className="flex items-center gap-2 text-[10px] font-black text-slate-300 hover:text-brand-purple uppercase tracking-widest transition-colors group/add"
        >
          <div className="w-5 h-5 rounded-full border-2 border-current flex items-center justify-center group-hover/add:scale-110 transition-transform">
            <Plus size={10} />
          </div>
          Add Block
        </button>

        {/* Dropdown — opens upward so it's never hidden below the card */}
        {showAddMenu && (
          <div className="absolute left-0 bottom-full mb-2 z-50 bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/60 p-2 w-64">

            {menuView === 'list' ? (
              <>
                <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-100 mb-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Insert Block</span>
                    <button type="button" onClick={() => setShowAddMenu(false)} className="text-slate-300 hover:text-slate-500">
                    <X size={13} />
                  </button>
                </div>
                <div className="space-y-0.5 max-h-60 overflow-y-auto">
                  {ADDABLE_BLOCKS.map(b => {
                    const Icon = b.icon;
                    return (
                      <button
                        type="button"
                        key={b.type}
                        onClick={() => addBlock(b.type, b.defaultConfig)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-brand-purple/5 hover:text-brand-purple text-left transition-all group/item"
                      >
                        <Icon size={14} className="text-slate-400 group-hover/item:text-brand-purple shrink-0" />
                        <span className="text-xs font-bold text-slate-700 group-hover/item:text-brand-purple">{b.label}</span>
                      </button>
                    );
                  })}
                  {/* Grid Table — special entry that opens picker */}
                  <button
                    onClick={() => setMenuView('grid')}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-brand-purple/5 hover:text-brand-purple text-left transition-all group/item"
                  >
                    <Grid3X3 size={14} className="text-slate-400 group-hover/item:text-brand-purple shrink-0" />
                    <span className="text-xs font-bold text-slate-700 group-hover/item:text-brand-purple flex-1">Grid Table</span>
                    <span className="text-[9px] text-slate-300 group-hover/item:text-brand-purple/50">pick size →</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Grid picker view */}
                <div className="flex items-center gap-2 px-2 pb-2 border-b border-slate-100 mb-3">
                  <button type="button" onClick={() => setMenuView('list')} className="text-slate-300 hover:text-slate-600 transition-colors">
                    <ChevronLeft size={14} />
                  </button>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex-1">
                    {gridHover.r > 0 && gridHover.c > 0
                      ? `${gridHover.r} × ${gridHover.c} table`
                      : 'Hover to select size'}
                  </span>
                  <button type="button" onClick={() => setShowAddMenu(false)} className="text-slate-300 hover:text-slate-500">
                    <X size={13} />
                  </button>
                </div>
                <div
                  className="p-1"
                  onMouseLeave={() => setGridHover({ r: 0, c: 0 })}
                >
                  {Array.from({ length: GRID_MAX_R }).map((_, ri) => (
                    <div key={ri} className="flex gap-0.5 mb-0.5">
                      {Array.from({ length: GRID_MAX_C }).map((_, ci) => (
                        <div
                          key={ci}
                          onMouseEnter={() => setGridHover({ r: ri + 1, c: ci + 1 })}
                          onClick={() => {
                            addBlock('grid-table', {
                              title: '',
                              note: '',
                              headers: Array.from({ length: gridHover.c }, (_, i) =>
                                i === 0 ? 'Category' : `Col ${i + 1}`
                              ),
                              rows: Array.from({ length: gridHover.r }, () =>
                                Array(gridHover.c).fill('')
                              ),
                            });
                            setMenuView('list');
                          }}
                          className={`w-5 h-5 rounded-sm border cursor-pointer transition-colors ${
                            ri < gridHover.r && ci < gridHover.c
                              ? 'bg-brand-purple/25 border-brand-purple/50'
                              : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {renderTableModal()}
    </div>
  );
};
