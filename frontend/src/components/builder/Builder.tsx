import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  useDraggable,
  DragOverlay,
  defaultDropAnimationSideEffects,
  DragStartEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Plus, Trash2, GripVertical, Settings2, Layout, Table, Calendar,
  Image as ImageIcon, MessageSquare, AlignLeft,
  Search, ChevronDown, ChevronRight, BookOpen, Layers, Hash, FileText, BarChart2,
  Star, Sparkles, MousePointer, X, AlignJustify, Grid3X3, Activity, CheckCircle2, History, User
} from 'lucide-react';
import { ComponentInstance, ColumnDataType, GeographyNode } from '../../types';
import { useApp } from '../../context/AppContext';
import { RichText } from './RichText';
import { Note } from './Note';
import { InBillTable } from './InBillTable';
import { ValueSlabs } from './ValueSlabs';
import { EarlyBird } from './EarlyBird';
import { Bonanza } from './Bonanza';
import { ImageComponent } from './Image';
import { Footer } from './Footer';
import { MultiColumnLayout } from './MultiColumnLayout';
import { CompositePresetRenderer } from './CompositePresetRenderer';
import { GridTable } from './GridTable';
import { ColumnCreateDialog, ColumnCreateValue } from '../ui/ColumnCreateDialog';
import { clsx } from 'clsx';
import { useDeltaSummary, useDeltaFull } from '../../hooks/useDelta';
import type { DeltaItem as PersistedDeltaItem } from '../../types/delta.types';
import { getSectionUiKey, withUniqueSectionUiKeys } from '../../utils/sectionKeys';

// ─── Live Delta helpers ───────────────────────────────────────────────────────

interface FieldChange { field: string; from: string; to: string; }

interface DeltaItem {
  kind: 'added' | 'removed' | 'modified' | 'new';
  label: string;
  scope: string[];
  fields?: FieldChange[];
  sectionTitle?: string;
}

const buildNodeMap = (geography: GeographyNode[]): Map<string, string> => {
  const map = new Map<string, string>();
  const walk = (nodes: GeographyNode[]) => {
    nodes.forEach(n => { map.set(n.id, n.name); if (n.children?.length) walk(n.children); });
  };
  walk(geography);
  return map;
};

const resolveScopes = (scopeIds: string[], nodeMap: Map<string, string>): string[] => {
  if (!scopeIds || scopeIds.length === 0) return ['ALL'];
  return scopeIds.map(id => (id === 'ALL' || id === 'all-zone' ? 'ALL' : (nodeMap.get(id) || id)));
};

const fmt = (v: any): string => {
  if (v === null || v === undefined || v === '') return '—';
  if (Array.isArray(v)) return v.length === 0 ? '—' : v.join(', ');
  return String(v);
};

const diffRowFields = (
  cur: any, ini: any,
  categories: any[], products: any[], nodeMap: Map<string, string>,
  columns: any[] = []
): FieldChange[] => {
  const fields: FieldChange[] = [];

  const catName = (id: string) => categories.find((c: any) => c.id === id)?.name || id || '—';
  const prodNames = (ids: string[]) =>
    ids.length === 0 ? '—' : ids.map((id: string) => products.find((p: any) => p.id === id)?.description || id).join(', ');
  const zoneNames = (ids: string[]) =>
    ids.length === 0 ? 'All' : ids.map((id: string) => id === 'all-zone' ? 'All' : (nodeMap.get(id) || id)).join(', ');

  // In-bill specific fields
  if ((cur.categoryId || '') !== (ini.categoryId || ''))
    fields.push({ field: 'Category', from: catName(ini.categoryId), to: catName(cur.categoryId) });
  if ((cur.subtype || '') !== (ini.subtype || ''))
    fields.push({ field: 'Subtype', from: fmt(ini.subtype), to: fmt(cur.subtype) });
  if (JSON.stringify(cur.productIds || []) !== JSON.stringify(ini.productIds || []))
    fields.push({ field: 'Products', from: prodNames(ini.productIds || []), to: prodNames(cur.productIds || []) });
  const curPct = cur.benefits?.percentage ?? '';
  const iniPct = ini.benefits?.percentage ?? '';
  if (String(curPct) !== String(iniPct))
    fields.push({ field: 'Benefit %', from: iniPct !== '' ? `${iniPct}%` : '—', to: curPct !== '' ? `${curPct}%` : '—' });
  if (JSON.stringify(cur.benefits?.periods || []) !== JSON.stringify(ini.benefits?.periods || []))
    fields.push({ field: 'Periods', from: fmt(ini.benefits?.periods), to: fmt(cur.benefits?.periods) });
  if (JSON.stringify(cur.applicability || []) !== JSON.stringify(ini.applicability || []))
    fields.push({ field: 'Applicability', from: zoneNames(ini.applicability || []), to: zoneNames(cur.applicability || []) });

  // Value-slab / Early-bird rows
  if ((cur.range || '') !== (ini.range || ''))
    fields.push({ field: 'Range', from: fmt(ini.range), to: fmt(cur.range) });
  if ((cur.benefit || '') !== (ini.benefit || ''))
    fields.push({ field: 'Benefit', from: fmt(ini.benefit), to: fmt(cur.benefit) });

  // Bonanza
  if ((cur.gsrValue || '') !== (ini.gsrValue || ''))
    fields.push({ field: 'GSR Value', from: fmt(ini.gsrValue), to: fmt(cur.gsrValue) });

  // Generic table row `values` object (composite-preset 'table' blocks)
  // Uses column definitions to resolve colId → human label
  if (cur.values || ini.values) {
    const curVals = cur.values || {};
    const iniVals = ini.values || {};
    const allColIds = new Set([...Object.keys(curVals), ...Object.keys(iniVals)]);
    allColIds.forEach(colId => {
      const cv = curVals[colId]; const iv = iniVals[colId];
      if (JSON.stringify(cv) !== JSON.stringify(iv)) {
        const col = columns.find((c: any) => c.id === colId);
        const label = col?.label || colId;
        const fv = (v: any) => Array.isArray(v) ? (v.length === 0 ? '—' : `${v.length} item(s)`) : fmt(v);
        fields.push({ field: label, from: fv(iv), to: fv(cv) });
      }
    });
  }

  return fields;
};

const diffIdRows = (
  curRows: any[], iniRows: any[],
  nodeMap: Map<string, string>, items: DeltaItem[],
  categories: any[], products: any[], prefix = '', columns: any[] = []
) => {
  const sample = curRows[0] ?? iniRows[0];
  if (!sample || typeof sample !== 'object' || !('id' in sample)) return;
  const iniMap = new Map(iniRows.map((r: any) => [r.id, r]));
  const curMap = new Map(curRows.map((r: any) => [r.id, r]));

  curRows.forEach((r: any) => {
    const scope = resolveScopes(r.scopeIds || [], nodeMap);
    if (!iniMap.has(r.id)) {
      const fields = diffRowFields(r, {}, categories, products, nodeMap, columns).filter(f => f.to !== '—');
      items.push({ kind: 'added', label: `${prefix}Row added`, scope, fields });
    } else if (JSON.stringify(r) !== JSON.stringify(iniMap.get(r.id))) {
      const fields = diffRowFields(r, iniMap.get(r.id), categories, products, nodeMap, columns);
      items.push({ kind: 'modified', label: `${prefix}Row modified`, scope, fields });
    }
  });
  iniRows.forEach((r: any) => {
    if (!curMap.has(r.id)) {
      const scope = resolveScopes(r.scopeIds || [], nodeMap);
      const fields = diffRowFields({}, r, categories, products, nodeMap, columns).filter(f => f.from !== '—');
      items.push({ kind: 'removed', label: `${prefix}Row removed`, scope, fields });
    }
  });
};

// Strip HTML tags and truncate for delta display
const stripHtml = (html: string): string => {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > 80 ? text.slice(0, 80) + '…' : text || '—';
};

// Diff a single config block by type and collect FieldChange[]
const diffBlockConfig = (
  btype: string, bc: any, ic: any,
  nodeMap: Map<string, string>, items: DeltaItem[],
  categories: any[], products: any[], prefix = ''
) => {
  const field = (key: string, label: string) => {
    const cv = bc[key] ?? ''; const iv = ic[key] ?? '';
    if (String(cv) !== String(iv)) return { field: label, from: fmt(iv), to: fmt(cv) };
    return null;
  };
  const push = (label: string, fields: FieldChange[]) => {
    if (fields.length > 0) items.push({ kind: 'modified', label: prefix + label, scope: [], fields });
  };

  switch (btype) {
    case 'section-title': {
      const fs = [field('title', 'Title'), field('alignment', 'Alignment'), field('color', 'Color'), field('fontSize', 'Font size'), field('fontWeight', 'Font weight')].filter(Boolean) as FieldChange[];
      push('Section title', fs);
      break;
    }
    case 'rich-text': {
      const fs: FieldChange[] = [];
      if ((bc.content || '') !== (ic.content || '')) fs.push({ field: 'Content', from: stripHtml(ic.content || ''), to: stripHtml(bc.content || '') });
      [field('alignment', 'Alignment'), field('isItalic', 'Italic'), field('isSmall', 'Small text')].forEach(f => f && fs.push(f));
      push('Rich text', fs);
      break;
    }
    case 'note': {
      const fs: FieldChange[] = [];
      if ((bc.content || '') !== (ic.content || '')) fs.push({ field: 'Content', from: stripHtml(ic.content || ''), to: stripHtml(bc.content || '') });
      [field('prefix', 'Prefix'), field('bulletMode', 'Bullet mode'), field('isItalic', 'Italic'), field('isSmall', 'Small text')].forEach(f => f && fs.push(f));
      if (JSON.stringify(bc.bullets || []) !== JSON.stringify(ic.bullets || []))
        fs.push({ field: 'Bullets', from: (ic.bullets || []).join(' · ') || '—', to: (bc.bullets || []).join(' · ') || '—' });
      push('Note', fs);
      break;
    }
    case 'image': {
      const fs: FieldChange[] = [];
      if ((bc.url || '') !== (ic.url || '')) fs.push({ field: 'Image', from: ic.url ? 'Previous image' : '—', to: bc.url ? 'Updated image' : 'Removed' });
      [field('width', 'Width'), field('align', 'Alignment')].forEach(f => f && fs.push(f));
      push('Image', fs);
      break;
    }
    case 'date-range': {
      const fs = [field('label', 'Label'), field('startDate', 'Start Date'), field('endDate', 'End Date')].filter(Boolean) as FieldChange[];
      push('Date range', fs);
      break;
    }
    case 'footer': {
      const fs = [field('closingText', 'Closing text'), field('signOff', 'Sign-off')].filter(Boolean) as FieldChange[];
      push('Footer', fs);
      break;
    }
    case 'table':
    case 'in-bill-table': {
      const cols: any[] = bc.columns || ic.columns || [];
      if (Array.isArray(bc.rows) && Array.isArray(ic.rows))
        diffIdRows(bc.rows, ic.rows, nodeMap, items, categories, products, prefix, cols);
      break;
    }
    case 'horizontal-row': {
      const curChildren: any[] = bc.children || [];
      const iniChildren: any[] = ic.children || [];

      iniChildren.forEach((child: any) => {
        if (!curChildren.find((candidate: any) => candidate.id === child.id)) {
          items.push({
            kind: 'removed',
            label: `${prefix}Block removed: ${String(child.type || 'block').replace(/-/g, ' ')}`,
            scope: [],
          });
        }
      });

      curChildren.forEach((child: any, childIndex: number) => {
        const initialChild = iniChildren.find((candidate: any) => candidate.id === child.id) ?? iniChildren[childIndex];
        const childLabel = child.config?.title || child.config?.label || child.id || child.type;
        const childPrefix = `${prefix}${childLabel} · `;

        if (!initialChild) {
          items.push({
            kind: 'added',
            label: `${prefix}Block added: ${String(child.type || 'block').replace(/-/g, ' ')}`,
            scope: [],
          });
          return;
        }

        if (JSON.stringify(child.config || {}) !== JSON.stringify(initialChild.config || {})) {
          diffBlockConfig(
            child.type,
            child.config || {},
            initialChild.config || {},
            nodeMap,
            items,
            categories,
            products,
            childPrefix,
          );
        }
      });
      break;
    }
    case 'value-slabs':
    case 'early-bird': {
      (bc.tables || []).forEach((tbl: any, ti: number) => {
        const it = (ic.tables || [])[ti]; if (!it) return;
        if (Array.isArray(tbl.rows) && Array.isArray(it.rows))
          diffIdRows(tbl.rows, it.rows, nodeMap, items, categories, products, tbl.title || tbl.label ? `${tbl.title || tbl.label} · ` : prefix);
      });
      break;
    }
    case 'bonanza': {
      if (Array.isArray(bc.rows) && Array.isArray(ic.rows))
        diffIdRows(bc.rows, ic.rows, nodeMap, items, categories, products, prefix);
      break;
    }
    default: {
      const fs: FieldChange[] = [];
      ['title', 'label', 'alignment', 'startDate', 'endDate', 'prefix', 'closingText', 'signOff', 'url', 'width'].forEach(k => {
        const f = field(k, k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, ' $1'));
        if (f) fs.push(f);
      });
      if ((bc.content || '') !== (ic.content || '')) fs.push({ field: 'Content', from: stripHtml(ic.content || ''), to: stripHtml(bc.content || '') });
      if (fs.length > 0) push(btype.replace(/-/g, ' '), fs);
    }
  }
};

const computeSectionDelta = (
  cur: ComponentInstance, ini: ComponentInstance | undefined,
  geography: GeographyNode[], categories: any[], products: any[]
): DeltaItem[] => {
  if (!ini) return [{ kind: 'new', label: 'New section added', scope: [] }];
  if (JSON.stringify(cur.config) === JSON.stringify(ini.config)) return [];

  const nodeMap = buildNodeMap(geography);
  const items: DeltaItem[] = [];
  const c = cur.config;
  const i = ini.config;

  switch (cur.type as string) {
    case 'grid-table': {
      if ((c.title || '') !== (i.title || '')) items.push({ kind: 'modified', label: 'Title', scope: [], fields: [{ field: 'Title', from: fmt(i.title), to: fmt(c.title) }] });
      if ((c.note || '') !== (i.note || '')) items.push({ kind: 'modified', label: 'Note', scope: [], fields: [{ field: 'Note', from: fmt(i.note), to: fmt(c.note) }] });
      if (JSON.stringify(c.headers || []) !== JSON.stringify(i.headers || []))
        items.push({ kind: 'modified', label: 'Column headers', scope: [], fields: [{ field: 'Headers', from: (i.headers || []).join(', ') || '—', to: (c.headers || []).join(', ') || '—' }] });
      if (JSON.stringify(c.columnTypes || []) !== JSON.stringify(i.columnTypes || []))
        items.push({ kind: 'modified', label: 'Column types', scope: [], fields: [{ field: 'Types', from: (i.columnTypes || []).join(', '), to: (c.columnTypes || []).join(', ') }] });
      if (JSON.stringify(c.rows || []) !== JSON.stringify(i.rows || []))
        items.push({ kind: 'modified', label: 'Table cells updated', scope: [], fields: [{ field: 'Cells', from: `${(i.rows || []).length} row(s)`, to: `${(c.rows || []).length} row(s)` }] });
      break;
    }

    case 'composite-preset':
    case 'header': {
      if ((c.title || '') !== (i.title || '')) items.push({ kind: 'modified', label: 'Title', scope: [], fields: [{ field: 'Title', from: fmt(i.title), to: fmt(c.title) }] });
      const curBlocks: any[] = c.blocks || [];
      const iniBlocks: any[] = i.blocks || [];
      // Removed blocks
      iniBlocks.forEach((ib: any) => {
        if (!curBlocks.find((b: any) => b.id === ib.id))
          items.push({ kind: 'removed', label: `Block removed: ${ib.type.replace(/-/g, ' ')}`, scope: [] });
      });
      // Added or changed blocks
      curBlocks.forEach((block: any, bIdx: number) => {
        const ib = iniBlocks[bIdx];
        if (!ib) { items.push({ kind: 'added', label: `Block added: ${block.type.replace(/-/g, ' ')}`, scope: [] }); return; }
        if (JSON.stringify(block.config) !== JSON.stringify(ib.config))
          diffBlockConfig(block.type, block.config, ib.config, nodeMap, items, categories, products, `${block.type.replace(/-/g, ' ')} · `);
      });
      break;
    }

    default:
      // For all other types, delegate to the block-level differ
      diffBlockConfig(cur.type, c, i, nodeMap, items, categories, products);
  }

  if (items.length === 0) items.push({ kind: 'modified', label: 'Configuration changed', scope: [] });
  return items;
};

// ─── Types ───────────────────────────────────────────────────────────────────

interface SortableItemProps {
  id: string;
  item: ComponentInstance;
  onUpdate: (updates: any) => void;
  onRemove: () => void;
  onSelect: () => void;
  isSelected: boolean;
  geography: any;
  categories: any;
  products: any;
  scopeView?: string;
  scopeOptions?: string[];
}

interface BuilderProps {
  initialData: any;
  onChange?: (sections: ComponentInstance[]) => void;
  onSave?: (data: any) => Promise<void>;
  type: 'template' | 'scheme';
  hideSidebars?: boolean;
  hideLeftSidebar?: boolean;
  hideRightSidebar?: boolean;
  scopeView?: string;
  scopeOptions?: string[];
  initialSections?: ComponentInstance[];
  regionalSchemeId?: string;
  onDeltaChange?: (items: PersistedDeltaItem[]) => void;
}

// ─── Component config helpers ─────────────────────────────────────────────────

const BLOCK_DEFAULTS: Record<string, any> = {
  'section-title': { title: 'New Section', alignment: 'left' },
  'rich-text':     { alignment: 'left', isItalic: false, isSmall: false },
  'note':          { prefix: 'Note:', bulletMode: false, isSmall: true, isItalic: true },
  'date-range':    { label: 'Valid From - To', startDate: '', endDate: '' },
  'table':         { columns: [{ id: 'col-1', label: 'New Column', dataType: 'text', required: false }] },
  'image':         { url: '', width: '200px', align: 'center' },
  'footer':        { closingText: 'Thanks & Regards,', signOff: '' },
  'horizontal-row':{ columns: 2, children: [] },
  'header': {
    blocks: [
      { id: 'block-0', type: 'rich-text', config: { alignment: 'right', content: '<p style="font-size:11px;font-weight:bold;">[Letter No]</p>' } },
      { id: 'block-1', type: 'image',     config: { url: '', align: 'center', width: '200px' } },
      { id: 'block-2', type: 'rich-text', config: { alignment: 'right', content: '<p style="font-size:11px;font-weight:bold;font-style:italic;">For [Region] region.</p>' } }
    ]
  },
  // ── Scheme incentive blocks ───────────────────────────────────────────────
  'value-slabs': {
    title: 'Value Slabs',
    tables: [{ title: 'Slab Table 1', rows: [{ id: 'r-1', range: '', benefit: '' }] }],
  },
  'early-bird': {
    title: 'Early Bird Scheme',
    tables: [{ label: 'Window 1', rows: [{ id: 'eb-1', range: '', benefit: '' }] }],
  },
  'bonanza': {
    title: 'Bonanza Offer',
    rows: [{ id: 'bz-1', gsrValue: '', benefit: '' }],
  },
  'in-bill-table': { title: '', rows: [], mode: 'overall' },
  'grid-table': { title: '', note: '', headers: ['Column 1', 'Column 2'], columnTypes: ['text', 'text'], rows: [['', ''], ['', '']] },
};

const typeIcon = (type: string) => {
  switch (type) {
    case 'rich-text':       return AlignLeft;
    case 'in-bill-table':  return Table;
    case 'note':            return MessageSquare;
    case 'value-slabs':    return BarChart2;
    case 'early-bird':     return Calendar;
    case 'bonanza':        return Star;
    case 'image':           return ImageIcon;
    case 'footer':          return AlignJustify;
    case 'section-title':  return Hash;
    case 'table':           return Table;
    case 'date-range':     return Calendar;
    case 'horizontal-row': return Layout;
    case 'grid-table':     return Grid3X3;
    case 'header':          return Layout;
    default:                return Layers;
  }
};

// ─── Sidebar component definitions ───────────────────────────────────────────

const BASIC_BLOCKS = [
  { type: 'header',          name: 'Letter Header',    desc: 'Logo, letter number & date',         icon: Layout,        group: 'structure' },
  { type: 'section-title',   name: 'Section Title',    desc: 'Bold heading to open a section',     icon: Hash,          group: 'structure' },
  { type: 'rich-text',       name: 'Rich Text',        desc: 'Formatted paragraph, HTML editor',   icon: AlignLeft,     group: 'content' },
  { type: 'note',            name: 'Note / Bullets',   desc: 'Footnotes, conditions, bullets',     icon: MessageSquare, group: 'content' },
  { type: 'image',           name: 'Image',            desc: 'Logo, banner or campaign poster',    icon: ImageIcon,     group: 'content' },
  { type: 'date-range',      name: 'Date Range',       desc: 'Validity period block',              icon: Calendar,      group: 'content' },
  { type: 'grid-table',      name: 'Grid Table',       desc: 'Reusable editable table',            icon: Grid3X3,       group: 'layout' },
  { type: 'horizontal-row',  name: 'Side-by-Side',     desc: 'Multi-column layout container',      icon: Layout,        group: 'layout' },
  { type: 'footer',          name: 'Footer / Sign-off',desc: 'Closing text & signature',           icon: AlignJustify,  group: 'layout' },
];

const BLOCK_GROUPS = [
  { key: 'structure', label: 'Structure',         color: 'text-slate-500' },
  { key: 'content',   label: 'Content',           color: 'text-zinc-500' },
  { key: 'scheme',    label: 'Scheme Sections',   color: 'text-zinc-900' },
  { key: 'layout',    label: 'Layout & Tables',   color: 'text-zinc-500' },
];

// ─── Inline Add Button (appears between sections) ─────────────────────────────

const InlineAddButton: React.FC<{ onAdd: (insertAt: number) => void; insertAt: number }> = ({ onAdd, insertAt }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      className="relative flex items-center justify-center py-1 group/add"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={clsx(
        "h-px flex-1 transition-all",
        hovered ? "bg-brand-purple/30" : "bg-transparent"
      )} />
      <button
        onClick={() => onAdd(insertAt)}
        className={clsx(
          "mx-3 flex items-center justify-center w-7 h-7 rounded-full border-2 transition-all duration-150",
          hovered
            ? "bg-brand-purple border-brand-purple text-white scale-110 shadow-lg shadow-brand-purple/30"
            : "bg-white border-slate-200 text-slate-300 hover:border-brand-purple hover:text-brand-purple"
        )}
        title="Add block here"
      >
        <Plus size={14} />
      </button>
      <div className={clsx(
        "h-px flex-1 transition-all",
        hovered ? "bg-brand-purple/30" : "bg-transparent"
      )} />
    </div>
  );
};

// ─── Quick-add popover (shows when inline + is clicked) ──────────────────────

const QuickAddPopover: React.FC<{
  insertAt: number;
  componentDefs: any[];
  onAdd: (def: any, insertAt: number) => void;
  onClose: () => void;
}> = ({ insertAt, componentDefs, onAdd, onClose }) => {
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filteredBasic = BASIC_BLOCKS.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.desc.toLowerCase().includes(search.toLowerCase())
  );
  const filteredPresets = componentDefs.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    (d.description || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div
        className="bg-white rounded-[2rem] shadow-2xl border border-zinc-200 w-[480px] max-h-[70vh] flex flex-col overflow-hidden animate-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-zinc-100 bg-white">
          <Search size={16} className="text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search blocks and presets…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 text-sm font-medium text-slate-700 outline-none placeholder:text-slate-300"
          />
          <button onClick={onClose} className="text-slate-300 hover:text-slate-500 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-4 space-y-5 custom-scrollbar">
          {filteredBasic.length > 0 && (
            <div>
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-3">Basic Blocks</p>
              <div className="grid grid-cols-2 gap-2">
                {filteredBasic.map(block => {
                  const Icon = block.icon;
                  return (
                    <button
                      key={block.type}
                      onClick={() => {
                        const cfg = JSON.parse(JSON.stringify(BLOCK_DEFAULTS[block.type] || {}));
                        onAdd({ type: block.type, name: block.name, defaultConfig: cfg }, insertAt);
                        onClose();
                      }}
                      className="flex items-start gap-3 p-3 text-left rounded-xl border border-zinc-100 bg-white hover:border-zinc-200 hover:bg-zinc-50 transition-all group shadow-sm"
                    >
                      <div className="w-8 h-8 rounded-lg bg-zinc-50 border border-zinc-200 flex items-center justify-center shrink-0 group-hover:border-zinc-300 transition-all">
                        <Icon size={15} className="text-zinc-500 group-hover:text-zinc-900" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 leading-tight">{block.name}</p>
                        <p className="text-[10px] text-slate-400 leading-tight mt-0.5 truncate">{block.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredPresets.length > 0 && (
            <div>
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-3">Saved Presets</p>
              <div className="grid grid-cols-2 gap-2">
                {filteredPresets.map((def: any) => {
                  const Icon = typeIcon(def.type);
                  return (
                    <button
                      key={def.id}
                      onClick={() => {
                        onAdd(def, insertAt);
                        onClose();
                      }}
                      className="flex items-start gap-3 p-3 text-left rounded-xl border border-zinc-100 bg-white hover:border-zinc-200 hover:bg-zinc-50 transition-all group shadow-sm"
                    >
                      <div className="w-8 h-8 rounded-lg bg-zinc-50 border border-zinc-200 flex items-center justify-center shrink-0 group-hover:border-zinc-300 transition-all">
                        <Icon size={15} className="text-zinc-500 group-hover:text-zinc-900" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 leading-tight">{def.name}</p>
                        <p className="text-[10px] text-slate-400 leading-tight mt-0.5 truncate">{def.description || def.type}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredBasic.length === 0 && filteredPresets.length === 0 && (
            <div className="py-12 text-center text-slate-300">
              <Search size={28} strokeWidth={1} className="mx-auto mb-3 opacity-40" />
              <p className="text-xs font-bold">No blocks match "{search}"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Draggable sidebar item ───────────────────────────────────────────────────

const DraggableSidebarItem = ({ type, name, desc, icon: Icon, onClick, isPreset, def }: any) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `sidebar-${isPreset ? 'preset-' + def.id : type}`,
    data: { type: 'sidebar-item', componentType: type, name, isPreset, def }
  });

  return (
    <button
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className={clsx(
        "flex items-center gap-3 w-full p-3 text-left rounded-xl border border-slate-100 hover:border-brand-purple/30 hover:bg-brand-purple/5 transition-all group touch-none",
        isDragging && "opacity-20"
      )}
    >
      {isPreset && !def?.isBase && (
        <div className="w-8 h-8 rounded-lg bg-brand-purple/5 border border-brand-purple/20 flex items-center justify-center shrink-0 group-hover:bg-brand-purple/10 transition-all">
          <Icon size={14} className="text-brand-purple/60 group-hover:text-brand-purple" />
        </div>
      )}
      {(!isPreset || def?.isBase) && (
        <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 group-hover:bg-brand-purple/10 group-hover:border-brand-purple/20 transition-all">
          <Icon size={14} className="text-slate-400 group-hover:text-brand-purple" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-slate-700 group-hover:text-slate-900 leading-tight">{name}</p>
        {desc && <p className="text-[10px] text-slate-400 leading-tight mt-0.5 truncate">{desc}</p>}
      </div>
      <GripVertical size={12} className="text-slate-200 group-hover:text-slate-300 shrink-0" />
    </button>
  );
};

// ─── Section outline item ────────────────────────────────────────────────────

const OutlineItem: React.FC<{
  section: ComponentInstance;
  isSelected: boolean;
  onClick: () => void;
  onRemove: () => void;
  index: number;
}> = ({ section, isSelected, onClick, onRemove, index }) => {
  const Icon = typeIcon(section.type);
  return (
    <div
      onClick={onClick}
      className={clsx(
        "flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer group transition-all",
        isSelected
          ? "bg-brand-purple/10 text-brand-purple"
          : "hover:bg-slate-50 text-slate-600"
      )}
    >
      <span className="text-[10px] font-black text-slate-300 w-4 shrink-0">{index + 1}</span>
      <Icon size={13} className={clsx("shrink-0", isSelected ? "text-brand-purple" : "text-slate-400")} />
      <span className="text-xs font-semibold flex-1 truncate">
        {section.title || section.type.replace(/-/g, ' ')}
      </span>
      <button
        onClick={e => { e.stopPropagation(); onRemove(); }}
        className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 transition-all"
      >
        <Trash2 size={12} />
      </button>
    </div>
  );
};

const isInteractiveElement = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest(
      'input, textarea, select, button, [contenteditable="true"], a, label'
    )
  );
};

// ─── Sortable canvas item ─────────────────────────────────────────────────────

const SortableItem: React.FC<SortableItemProps> = (props) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props.id,
    data: { type: 'canvas-item', item: props.item }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    position: 'relative' as const,
  };

  const renderComponent = () => {
    switch (props.item.type as string) {
      case 'rich-text':
        return <RichText instanceId={props.id} config={props.item.config} onUpdate={props.onUpdate} />;
      case 'note':
        return <Note instanceId={props.id} config={props.item.config} onUpdate={props.onUpdate} />;
      case 'in-bill-table':
        return (
          <InBillTable
            instanceId={props.id}
            rows={props.item.config.rows}
            title={props.item.config.title}
            mode={props.item.config.mode || 'overall'}
            categories={props.categories}
            allProducts={props.products}
            geographyData={props.geography}
            onUpdate={(rows) => props.onUpdate({ ...props.item.config, rows })}
            onConfigChange={(patch) => props.onUpdate({ ...props.item.config, ...patch, rows: props.item.config.rows })}
          />
        );
      case 'value-slabs':
        return <ValueSlabs instanceId={props.id} config={props.item.config} onUpdate={props.onUpdate} />;
      case 'early-bird':
        return <EarlyBird instanceId={props.id} config={props.item.config} onUpdate={props.onUpdate} />;
      case 'bonanza':
        return <Bonanza instanceId={props.id} config={props.item.config} onUpdate={props.onUpdate} scopeView={props.scopeView} scopeOptions={props.scopeOptions} />;
      case 'grid-table':
        return <GridTable instanceId={props.id} config={props.item.config} onUpdate={props.onUpdate} />;
      case 'image':
        return <ImageComponent instanceId={props.id} config={props.item.config} onUpdate={props.onUpdate} />;
      case 'footer':
        return <Footer instanceId={props.id} config={props.item.config} onUpdate={props.onUpdate} />;
      case 'multi-table-layout':
        return (
          <MultiColumnLayout
            instanceId={props.id}
            config={props.item.config}
            onUpdate={props.onUpdate}
            geographyData={props.geography}
            categories={props.categories}
            allProducts={props.products}
          />
        );
      case 'composite-preset':
      case 'header':
        return (
          <CompositePresetRenderer
            instanceId={props.id}
            blocks={props.item.config.blocks || []}
            categories={props.categories}
            products={props.products}
            geography={props.geography}
            scopeView={props.scopeView}
            scopeOptions={props.scopeOptions}
            onUpdate={(blocks) => props.onUpdate({ ...props.item.config, blocks })}
          />
        );
      case 'section-title':
      case 'table':
      case 'horizontal-row':
      case 'date-range':
        return (
          <CompositePresetRenderer
            instanceId={props.id}
            blocks={[{ id: props.id, type: props.item.type as any, config: props.item.config }]}
            categories={props.categories}
            products={props.products}
            geography={props.geography}
            scopeView={props.scopeView}
            scopeOptions={props.scopeOptions}
            onUpdate={(blocks) => props.onUpdate(blocks[0].config)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div ref={setNodeRef} style={style} className={clsx("group relative w-full transition-all", isDragging && "opacity-50 grayscale")}>
      {/* Left gutter controls */}
      <div className={clsx(
        "absolute -left-10 top-0 bottom-0 flex flex-col items-center gap-1 pt-3 opacity-0 group-hover:opacity-100 transition-opacity",
        isDragging && "opacity-0"
      )}>
        <div
          {...attributes}
          {...listeners}
          className="p-1.5 cursor-grab active:cursor-grabbing text-slate-300 hover:text-brand-purple transition-colors rounded-lg hover:bg-brand-purple/5"
          title="Drag to reorder"
        >
          <GripVertical size={16} />
        </div>
        <button
          onClick={props.onRemove}
          className="p-1.5 text-slate-300 hover:text-red-400 transition-colors rounded-lg hover:bg-red-50"
          title="Remove section"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Card */}
      <div
        onClick={(e) => {
          if (isInteractiveElement(e.target)) return;
          props.onSelect();
        }}
        className={clsx(
          "bg-white rounded-2xl border transition-all cursor-pointer",
          "w-full",
          props.isSelected
            ? "border-brand-purple/40 shadow-lg shadow-brand-purple/10 ring-1 ring-brand-purple/20"
            : "border-slate-100 shadow-sm hover:border-slate-200 hover:shadow-md"
        )}
      >
        {/* Section label chip */}
        {props.item.title && (
          <div className={clsx(
            "px-4 py-2 border-b flex items-center gap-2",
            props.isSelected ? "border-brand-purple/10 bg-brand-purple/5" : "border-slate-50 bg-slate-50/50"
          )}>
            {React.createElement(typeIcon(props.item.type), {
              size: 11,
              className: props.isSelected ? "text-brand-purple" : "text-slate-400"
            })}
            <span className={clsx(
              "text-[10px] font-black uppercase tracking-widest",
              props.isSelected ? "text-brand-purple" : "text-slate-400"
            )}>
              {props.item.title}
            </span>
          </div>
        )}
        <div className="text-fade">
          {renderComponent()}
        </div>
      </div>

      {/* Selected indicator */}
      {props.isSelected && (
        <div className="absolute -right-3 top-4 w-6 h-6 bg-brand-purple text-white rounded-full flex items-center justify-center shadow-lg ring-2 ring-white">
          <Settings2 size={11} />
        </div>
      )}
    </div>
  );
};

// ─── Properties panel helpers ─────────────────────────────────────────────────

const renderBlockFields = (
  type: string,
  config: any,
  onUpdate: (updates: any) => void,
  onCreateColumn?: (request: {
    defaultLabel: string;
    defaultDataType: ColumnDataType;
    onConfirm: (value: ColumnCreateValue) => void;
  }) => void
) => {
  switch (type) {
    case 'section-title':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Title</label>
            <input type="text" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-zinc-400 transition-all" value={config.title || ''} onChange={e => onUpdate({ ...config, title: e.target.value })} />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Alignment</label>
            <select className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700" value={config.alignment || 'left'} onChange={e => onUpdate({ ...config, alignment: e.target.value })}>
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>
        </div>
      );
    case 'note':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Prefix text</label>
            <input type="text" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-zinc-400 transition-all" value={config.prefix || ''} onChange={e => onUpdate({ ...config, prefix: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { key: 'bulletMode', label: 'Bullets' },
              { key: 'isSmall',    label: 'Small text' },
              { key: 'isItalic',   label: 'Italic' },
            ].map(opt => (
              <label key={opt.key} className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-zinc-50 transition-colors">
                <input type="checkbox" className="rounded text-zinc-900 border-zinc-300 focus:ring-zinc-500" checked={config[opt.key] ?? false} onChange={e => onUpdate({ ...config, [opt.key]: e.target.checked })} />
                <span className="text-xs font-bold text-slate-700">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>
      );
    case 'date-range':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Date Label</label>
            <input
              type="text"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-brand-purple transition-all"
              value={config.label || ''}
              onChange={e => onUpdate({ ...config, label: e.target.value })}
              placeholder="e.g. Validity"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Start Date</label>
              <input
                type="date"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-brand-purple transition-all"
                value={config.startDate || ''}
                onChange={e => onUpdate({ ...config, startDate: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">End Date</label>
              <input
                type="date"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-brand-purple transition-all"
                value={config.endDate || ''}
                onChange={e => onUpdate({ ...config, endDate: e.target.value })}
              />
            </div>
          </div>
        </div>
      );
    case 'rich-text':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Text Color</label>
            <input type="color" className="w-full h-10 rounded-lg cursor-pointer border border-slate-200 p-1 bg-white" value={config.color || '#1e293b'} onChange={e => onUpdate({ ...config, color: e.target.value })} />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Alignment</label>
            <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700" value={config.alignment || 'left'} onChange={e => onUpdate({ ...config, alignment: e.target.value })}>
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50 transition-colors">
              <input type="checkbox" className="rounded text-brand-purple border-slate-300" checked={config.isSmall || false} onChange={e => onUpdate({ ...config, isSmall: e.target.checked })} />
              <span className="text-xs font-bold text-slate-700">Small Text</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50 transition-colors">
              <input type="checkbox" className="rounded text-brand-purple border-slate-300" checked={config.isItalic || false} onChange={e => onUpdate({ ...config, isItalic: e.target.checked })} />
              <span className="text-xs font-bold text-slate-700">Italic</span>
            </label>
          </div>
        </div>
      );
    case 'footer':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Closing Text</label>
            <input type="text" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-zinc-400 transition-all" value={config.closingText || ''} onChange={e => onUpdate({ ...config, closingText: e.target.value })} />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Sign-Off Name / Designation</label>
            <input type="text" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-zinc-400 transition-all" value={config.signOff || ''} onChange={e => onUpdate({ ...config, signOff: e.target.value })} />
          </div>
          <div className="flex items-center gap-3 bg-zinc-50 border border-zinc-200 p-3 rounded-xl cursor-pointer hover:bg-zinc-100 transition-colors" onClick={() => onUpdate({ ...config, showDivider: !config.showDivider })}>
            <input type="checkbox" className="w-4 h-4 text-zinc-900 rounded border-zinc-200" checked={config.showDivider || false} readOnly />
            <label className="text-xs font-bold text-slate-700 cursor-pointer">Show line divider above footer</label>
          </div>
        </div>
      );
    case 'horizontal-row':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Columns</label>
            <select className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700" value={config.columns || 2} onChange={e => onUpdate({ ...config, columns: Number(e.target.value) })}>
              <option value={2}>2 Columns</option>
              <option value={3}>3 Columns</option>
              <option value={4}>4 Columns</option>
            </select>
          </div>
          <div className="pt-2">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Grid Tables</label>
              <button
                onClick={() => {
                  const children = config.children || [];
                  const nextChildId = `child-${Date.now()}`;
                  const nextColId = `col-${Date.now()}`;
                  onCreateColumn?.({
                    defaultLabel: 'Column 1',
                    defaultDataType: 'text',
                    onConfirm: ({ label, dataType }) => {
                      onUpdate({
                        ...config,
                        children: [
                          ...children,
                          {
                            id: nextChildId,
                            type: 'table',
                            config: {
                              columns: [{ id: nextColId, label, dataType }],
                            },
                          },
                        ],
                      });
                    },
                  });
                }}
                className="text-[10px] font-black text-brand-purple uppercase tracking-widest flex items-center gap-1 hover:underline"
              >
                <Plus size={12} /> Add Grid Table
              </button>
            </div>
            <div className="space-y-4">
              {(config.children || []).map((child: any, childIdx: number) => (
                <div key={child.id} className="p-4 bg-zinc-50 border border-zinc-200 rounded-2xl space-y-3 shadow-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Grid Table {childIdx + 1}</span>
                    <button onClick={() => {
                      const children = [...config.children];
                      children.splice(childIdx, 1);
                      onUpdate({ ...config, children });
                    }} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                  </div>
                  {child.type === 'table' && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <p className="text-[10px] font-bold text-slate-400">Columns</p>
                        <button onClick={() => {
                          const children = [...config.children];
                          const nextColId = `col-${Date.now()}`;
                          onCreateColumn?.({
                            defaultLabel: 'New Col',
                            defaultDataType: 'text',
                            onConfirm: ({ label, dataType }) => {
                              children[childIdx].config.columns = [
                                ...(children[childIdx].config.columns || []),
                                { id: nextColId, label, dataType },
                              ];
                              onUpdate({ ...config, children });
                            },
                          });
                        }} className="text-[9px] font-black text-brand-purple uppercase hover:underline">+ Add</button>
                      </div>
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                        {(child.config.columns || []).map((col: any, colIdx: number) => (
                          <div key={col.id} className="flex gap-2 items-center bg-white p-2 rounded-lg border border-zinc-200 shadow-sm">
                            <input type="text" className="flex-1 text-[10px] font-bold bg-transparent outline-none text-slate-700" value={col.label}
                              onChange={e => {
                                const children = [...config.children];
                                children[childIdx].config.columns[colIdx].label = e.target.value;
                                onUpdate({ ...config, children });
                              }} />
                            <select className="text-[9px] font-bold text-zinc-700 bg-zinc-50 border-none outline-none rounded p-1" value={col.dataType}
                              onChange={e => {
                                const children = [...config.children];
                                children[childIdx].config.columns[colIdx].dataType = e.target.value;
                                onUpdate({ ...config, children });
                              }}>
                              <option value="text">Text</option>
                              <option value="number">Num</option>
                              <option value="currency">₹</option>
                              <option value="percentage">%</option>
                              <option value="range">Range</option>
                              <option value="date">Date</option>
                            </select>
                            <button onClick={() => {
                              const children = [...config.children];
                              children[childIdx].config.columns.splice(colIdx, 1);
                              onUpdate({ ...config, children });
                            }} className="text-slate-300 hover:text-red-400"><Trash2 size={10} /></button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    case 'value-slabs': {
      const slabTables: { title: string; rows: any[] }[] = config.tables || [];
      const setSlabTables = (tables: typeof slabTables) => onUpdate({ ...config, tables });
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Section Title</label>
            <input type="text" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-zinc-400 transition-all" value={config.title || ''} onChange={e => onUpdate({ ...config, title: e.target.value })} />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Description</label>
            <textarea className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 h-16 outline-none focus:border-zinc-400 transition-all resize-none" value={config.description || ''} onChange={e => onUpdate({ ...config, description: e.target.value })} />
          </div>

          {/* Slab Tables management */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Slab Tables</label>
              <button
                type="button"
                onClick={() => setSlabTables([...slabTables, { title: `Slab Table ${slabTables.length + 1}`, rows: [] }])}
                className="flex items-center gap-1 text-[10px] font-black text-zinc-600 hover:text-zinc-900 uppercase tracking-widest transition-colors"
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Add
              </button>
            </div>

            <div className="space-y-1.5">
              {slabTables.length === 0 && (
                <p className="text-[10px] text-slate-300 text-center py-3 border border-dashed border-slate-200 rounded-xl">
                  No tables yet — click Add
                </p>
              )}
              {slabTables.map((tbl, tIdx) => (
                <div key={tIdx} className="flex items-center gap-2 group/tblrow">
                  <span className="text-[10px] font-black text-slate-400 w-5 shrink-0 text-right">{tIdx + 1}.</span>
                  <input
                    type="text"
                    className="flex-1 min-w-0 bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-zinc-400 transition-all"
                    value={tbl.title}
                    onChange={e => setSlabTables(slabTables.map((t, i) => i === tIdx ? { ...t, title: e.target.value } : t))}
                    placeholder={`Slab Table ${tIdx + 1}`}
                  />
                  <button
                    type="button"
                    onClick={() => setSlabTables(slabTables.filter((_, i) => i !== tIdx))}
                    className="shrink-0 text-slate-200 hover:text-red-400 opacity-0 group-hover/tblrow:opacity-100 transition-all"
                    title="Remove table"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                  </button>
                </div>
              ))}
            </div>

            {slabTables.length > 0 && (
              <p className="text-[9px] text-slate-300 mt-2">
                {slabTables.length} table{slabTables.length !== 1 ? 's' : ''} · rows are managed in the canvas
              </p>
            )}
          </div>
        </div>
      );
    }
    case 'early-bird':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Section Title</label>
            <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-brand-purple transition-all" value={config.title || ''} onChange={e => onUpdate({ ...config, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Start Date</label>
              <input type="date" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700" value={config.startDate || ''} onChange={e => onUpdate({ ...config, startDate: e.target.value })} />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">End Date</label>
              <input type="date" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700" value={config.endDate || ''} onChange={e => onUpdate({ ...config, endDate: e.target.value })} />
            </div>
          </div>
        </div>
      );
    case 'bonanza':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Section Title</label>
            <input type="text" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-zinc-400 transition-all" value={config.title || ''} onChange={e => onUpdate({ ...config, title: e.target.value })} />
          </div>
        </div>
      );
    case 'in-bill-table':
      return (
        <div>
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Table Title</label>
          <input type="text" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-zinc-400 transition-all" value={config.title || ''} onChange={e => onUpdate({ ...config, title: e.target.value })} />
        </div>
      );
    case 'image':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Image URL</label>
            <input type="text" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-zinc-400 transition-all" value={config.url || ''} onChange={e => onUpdate({ ...config, url: e.target.value })} placeholder="https://…" />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Caption</label>
            <input type="text" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-zinc-400 transition-all" value={config.caption || ''} onChange={e => onUpdate({ ...config, caption: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Width</label>
              <input type="text" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-zinc-400 transition-all" value={config.width || '100%'} onChange={e => onUpdate({ ...config, width: e.target.value })} placeholder="100% or 400px" />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Alignment</label>
              <select className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700" value={config.align || 'center'} onChange={e => onUpdate({ ...config, align: e.target.value })}>
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>
          </div>
        </div>
      );
    case 'table':
      return (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Table Columns</label>
              <button
                onClick={() => {
                  const cols = config.columns || [];
                  const nextColId = `col-${Date.now()}`;
                  onCreateColumn?.({
                    defaultLabel: 'New Column',
                    defaultDataType: 'text',
                    onConfirm: ({ label, dataType }) => {
                      onUpdate({
                        ...config,
                        columns: [...cols, { id: nextColId, label, dataType }],
                      });
                    },
                  });
                }}
                className="text-[10px] font-black text-brand-purple uppercase tracking-widest flex items-center gap-1 hover:underline"
              >
                <Plus size={12} /> Add
            </button>
          </div>
          <div className="space-y-2">
            {(config.columns || []).map((col: any, idx: number) => (
              <div key={col.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl relative group">
                <button
                  onClick={() => { const cols = [...config.columns]; cols.splice(idx, 1); onUpdate({ ...config, columns: cols }); }}
                  className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                ><Trash2 size={14} /></button>
                <div className="space-y-2 pr-6">
                  <input type="text" className="w-full text-xs font-bold bg-white border border-slate-200 rounded px-2 py-1 outline-none" value={col.label} onChange={e => {
                    const cols = [...config.columns]; cols[idx].label = e.target.value; onUpdate({ ...config, columns: cols });
                  }} placeholder="Column Label" />
                  <select className="w-full text-[10px] font-bold text-slate-600 bg-white border border-slate-200 rounded px-2 py-1 outline-none" value={col.dataType} onChange={e => {
                    const cols = [...config.columns]; cols[idx].dataType = e.target.value; onUpdate({ ...config, columns: cols });
                  }}>
                    <option value="text">Plain Text</option>
                    <option value="number">Number</option>
                    <option value="percentage">Percentage (%)</option>
                    <option value="currency">Currency (₹)</option>
                    <option value="range">Range (min-max)</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    default:
      return null;
  }
};

// ─── Main Builder Component ───────────────────────────────────────────────────

export const Builder: React.FC<BuilderProps> = ({
  initialData,
  onChange,
  onSave,
  type,
  hideSidebars,
  hideLeftSidebar = false,
  hideRightSidebar = false,
  scopeView = 'master',
  scopeOptions = [],
  initialSections,
  regionalSchemeId,
  onDeltaChange,
}) => {
  void onSave;
  void type;
  const { geography, categories, products, componentDefinitions } = useApp();
  const [sections, setSections] = useState<ComponentInstance[]>(() => withUniqueSectionUiKeys(initialData?.sections || []));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sidebarTab, setSidebarTab] = useState<'outline' | 'components'>('components');
  const [rightTab, setRightTab] = useState<'properties' | 'delta'>('properties');
  const [search, setSearch] = useState('');
  const [quickAddAt, setQuickAddAt] = useState<number | null>(null); // index to insert at
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    structure: true, content: true, scheme: true, layout: true, presets: true
  });
  const [columnDialog, setColumnDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    defaultLabel: string;
    defaultDataType: ColumnDataType;
    onConfirm: ((value: ColumnCreateValue) => void) | null;
  }>({
    isOpen: false,
    title: 'Create Column',
    message: 'Choose the column label and data type before adding it.',
    defaultLabel: 'New Column',
    defaultDataType: 'text',
    onConfirm: null,
  });

  const normalizedInitialSections = useMemo(
    () => initialSections ? withUniqueSectionUiKeys(initialSections) : undefined,
    [initialSections],
  );
  const getSectionKey = getSectionUiKey;
  const activeSection = sections.find(s => getSectionKey(s) === selectedId);
  const activeSectionKey = activeSection ? getSectionKey(activeSection) : '';

  const allSectionDeltas = useMemo(() => {
    if (!normalizedInitialSections) return [];
    const result: (DeltaItem & { sectionTitle: string })[] = [];

    sections.forEach(sec => {
      const ini = normalizedInitialSections.find(s => getSectionKey(s) === getSectionKey(sec));
      const delta = computeSectionDelta(sec, ini, geography, categories, products);
      const title = sec.config?.title || sec.title || sec.type.replace(/-/g, ' ');
      delta.forEach(item => result.push({ ...item, sectionTitle: title }));
    });

    // Sections present in saved state but deleted from the draft
    normalizedInitialSections.forEach(ini => {
      if (!sections.find(s => getSectionKey(s) === getSectionKey(ini))) {
        const title = ini.config?.title || ini.title || ini.type.replace(/-/g, ' ');
        result.push({ kind: 'removed', label: 'Section removed', scope: [], sectionTitle: title });
      }
    });

    return result;
  }, [sections, normalizedInitialSections, geography, categories, products]);

  const { data: backendDelta } = useDeltaSummary(regionalSchemeId ?? null);
  const { data: fullHistory, isLoading: isLoadingHistory } = useDeltaFull(regionalSchemeId ?? null);

  const [sessionLog, setSessionLog] = useState<PersistedDeltaItem[]>([]);

  const unsavedDelta = useMemo<PersistedDeltaItem[]>(() => {
    const changedAt = new Date().toISOString();
    return allSectionDeltas.map(item => ({
      kind: item.kind,
      label: item.label,
      scope: item.scope,
      fields: item.fields,
      sectionTitle: item.sectionTitle || '',
      changedBy: 'maker',
      changedAt,
      changeSource: 'regional' as const,
      isUnsaved: true,
    }));
  }, [allSectionDeltas]);

  // Sync unsavedDelta into sessionLog with stack logic
  useEffect(() => {
    if (unsavedDelta.length === 0) return;
    
    setSessionLog(prev => {
      let next = [...prev];
      unsavedDelta.forEach(newItem => {
        // Look for existing item for this section + label
        const existingIdx = next.findIndex(p => p.sectionTitle === newItem.sectionTitle && p.label === newItem.label);
        
        if (existingIdx !== -1) {
          // If fields have changed, move to top and update
          const existing = next[existingIdx];
          const fieldsChanged = JSON.stringify(existing.fields) !== JSON.stringify(newItem.fields);
          if (fieldsChanged) {
            next.splice(existingIdx, 1);
            next.unshift(newItem);
          }
        } else {
          // Brand new change, add to top
          next.unshift(newItem);
        }
      });
      return next;
    });
  }, [unsavedDelta]);

  const sessionLogWithStatus = useMemo(() => {
    return sessionLog.map(item => {
      const isStillUnsaved = unsavedDelta.some(u => 
        u.sectionTitle === item.sectionTitle && 
        u.label === item.label && 
        JSON.stringify(u.fields) === JSON.stringify(item.fields)
      );
      return { ...item, isUnsaved: isStillUnsaved };
    });
  }, [sessionLog, unsavedDelta]);

  const mergedDelta = useMemo(() => {
    const persisted = (backendDelta?.items || []).map(item => ({
      ...item,
      isUnsaved: false,
    }));

    // Filter persisted items if they are already in sessionLog
    const persistedFiltered = persisted.filter(p =>
      !sessionLogWithStatus.some(s =>
        s.sectionTitle === p.sectionTitle && s.label === p.label
      )
    );

    return [...sessionLogWithStatus, ...persistedFiltered];
  }, [backendDelta, sessionLogWithStatus]);

  const changeRef = useRef(onChange);
  useEffect(() => { changeRef.current = onChange; }, [onChange]);
  useEffect(() => {
    changeRef.current?.(sections);
  }, [sections]);

  const deltaChangeRef = useRef(onDeltaChange);
  useEffect(() => { deltaChangeRef.current = onDeltaChange; }, [onDeltaChange]);
  useEffect(() => {
    deltaChangeRef.current?.(sessionLogWithStatus);
  }, [sessionLogWithStatus]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // ── Helpers ─────────────────────────────────────────────────────────────────

  const buildInstance = (def: any): ComponentInstance => {
    const id = `ci-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const config = JSON.parse(JSON.stringify(def.defaultConfig || {}));
    if (def.type === 'composite-preset' && def.blocks) {
      config.blocks = JSON.parse(JSON.stringify(def.blocks));
    }
    return { id, uiKey: id, type: def.type, title: def.name, order: 0, config };
  };

  const addSection = (def: any, insertAt?: number) => {
    const instance = buildInstance(def);
    setSections(prev => {
      const next = [...prev];
      if (insertAt !== undefined && insertAt >= 0 && insertAt <= next.length) {
        next.splice(insertAt, 0, instance);
      } else {
        next.push(instance);
      }
      return next;
    });
    setSelectedId(getSectionKey(instance));
  };

  const updateSection = (key: string, config: any) => {
    setSections(prev => prev.map(s => getSectionKey(s) === key ? { ...s, config } : s));
  };

  const removeSection = (key: string) => {
    setSections(prev => prev.filter(s => getSectionKey(s) !== key));
    if (selectedId === key) setSelectedId(null);
  };

  const scrollToSection = (key: string) => {
    document.getElementById(`section-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setSelectedId(key);
  };

  // ── Drag handlers ────────────────────────────────────────────────────────────

  const handleDragStart = (event: DragStartEvent) => setActiveId(event.active.id as string);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;

    if (active.data.current?.type === 'canvas-item' && active.id !== over.id) {
      setSections(items => {
        const oldIndex = items.findIndex(i => getSectionKey(i) === active.id);
        const newIndex = items.findIndex(i => getSectionKey(i) === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
      return;
    }

    if (active.data.current?.type === 'sidebar-item') {
      const data = active.data.current;
      let def: any;
      if (data.isPreset) {
        def = data.def;
      } else {
        const cfg = JSON.parse(JSON.stringify(BLOCK_DEFAULTS[data.componentType] || {}));
        def = { type: data.componentType, name: data.name, defaultConfig: cfg };
      }
      const instance = buildInstance(def);
      setSections(items => {
        const overIndex = items.findIndex(i => getSectionKey(i) === over.id);
        const next = [...items];
        if (overIndex === -1) next.push(instance);
        else next.splice(overIndex, 0, instance);
        return next;
      });
      setSelectedId(getSectionKey(instance));
    }
  };

  // ── Sidebar content ──────────────────────────────────────────────────────────

  const filteredBasic = BASIC_BLOCKS.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.desc.toLowerCase().includes(search.toLowerCase())
  );
  const filteredPresets = componentDefinitions.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    (d.description || '').toLowerCase().includes(search.toLowerCase())
  );

  const toggleGroup = (key: string) =>
    setExpandedGroups(prev => ({ ...prev, [key]: !prev[key] }));

  const requestColumnCreate = (request: {
    defaultLabel: string;
    defaultDataType: ColumnDataType;
    onConfirm: (value: ColumnCreateValue) => void;
  }) => {
    setColumnDialog({
      isOpen: true,
      title: 'Create Column',
      message: 'Choose the column label and data type before adding it.',
      defaultLabel: request.defaultLabel,
      defaultDataType: request.defaultDataType,
      onConfirm: request.onConfirm,
    });
  };

  const closeColumnDialog = () => {
    setColumnDialog(prev => ({ ...prev, isOpen: false, onConfirm: null }));
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>

      {/* Quick-add popover */}
      {quickAddAt !== null && (
        <QuickAddPopover
          insertAt={quickAddAt}
          componentDefs={componentDefinitions}
          onAdd={(def, at) => addSection(def, at)}
          onClose={() => setQuickAddAt(null)}
        />
      )}

      <ColumnCreateDialog
        isOpen={columnDialog.isOpen}
        title={columnDialog.title}
        message={columnDialog.message}
        defaultLabel={columnDialog.defaultLabel}
        defaultDataType={columnDialog.defaultDataType}
        onConfirm={(value) => {
          columnDialog.onConfirm?.(value);
          closeColumnDialog();
        }}
        onCancel={closeColumnDialog}
      />

      <div className="flex h-full overflow-hidden bg-zinc-50">

        {/* ── Left Sidebar ── */}
        {!hideSidebars && !hideLeftSidebar && (
          <div className="w-72 bg-white border-r border-zinc-100 flex flex-col shrink-0 shadow-sm">

            {/* Tabs */}
            <div className="flex border-b border-zinc-100 shrink-0 bg-white">
              <button
                onClick={() => setSidebarTab('outline')}
                className={clsx(
                  "flex-1 flex items-center justify-center gap-1.5 py-3.5 text-[10px] font-black uppercase tracking-[0.22em] transition-all border-b-2",
                  sidebarTab === 'outline'
                    ? "border-zinc-900 text-zinc-900 bg-zinc-50"
                    : "border-transparent text-slate-400 hover:text-slate-600"
                )}
              >
                <BookOpen size={12} /> Outline
              </button>
              <button
                onClick={() => setSidebarTab('components')}
                className={clsx(
                  "flex-1 flex items-center justify-center gap-1.5 py-3.5 text-[10px] font-black uppercase tracking-[0.22em] transition-all border-b-2",
                  sidebarTab === 'components'
                    ? "border-zinc-900 text-zinc-900 bg-zinc-50"
                    : "border-transparent text-slate-400 hover:text-slate-600"
                )}
              >
                <Layers size={12} /> Blocks
              </button>
            </div>

            {/* Outline tab */}
            {sidebarTab === 'outline' && (
              <div className="flex-1 overflow-y-auto custom-scrollbar p-3">
                {sections.length === 0 ? (
                  <div className="py-16 text-center text-slate-300">
                    <BookOpen size={28} strokeWidth={1} className="mx-auto mb-3 opacity-40" />
                    <p className="text-xs font-bold">No sections yet</p>
                    <p className="text-[10px] mt-1 text-slate-300">Switch to Blocks to add your first section</p>
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    {sections.map((s, i) => {
                      const sectionKey = getSectionKey(s);
                      return (
                      <OutlineItem
                        key={sectionKey}
                        section={s}
                        index={i}
                        isSelected={selectedId === sectionKey}
                        onClick={() => scrollToSection(sectionKey)}
                        onRemove={() => removeSection(sectionKey)}
                      />
                    );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Components/Blocks tab */}
            {sidebarTab === 'components' && (
              <div className="flex flex-col flex-1 overflow-hidden">
                {/* Search */}
                <div className="p-3 border-b border-zinc-100 shrink-0">
                  <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-xl px-3 py-2 focus-within:border-zinc-400 transition-all shadow-sm">
                    <Search size={13} className="text-slate-400 shrink-0" />
                    <input
                      type="text"
                      placeholder="Search blocks…"
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      className="flex-1 text-xs font-medium text-slate-700 bg-transparent outline-none placeholder:text-slate-300"
                    />
                    {search && (
                      <button onClick={() => setSearch('')} className="text-slate-300 hover:text-slate-500"><X size={12} /></button>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-4">
                  {/* Basic blocks grouped */}
                  {BLOCK_GROUPS.map(group => {
                    const items = filteredBasic.filter(b => b.group === group.key);
                    if (items.length === 0) return null;
                    return (
                      <div key={group.key}>
                        <button
                          onClick={() => toggleGroup(group.key)}
                          className="flex items-center justify-between w-full mb-2 group"
                        >
                          <span className={clsx("text-[10px] font-black uppercase tracking-[0.22em]", group.color)}>{group.label}</span>
                          {expandedGroups[group.key]
                            ? <ChevronDown size={11} className="text-slate-300 group-hover:text-slate-500" />
                            : <ChevronRight size={11} className="text-slate-300 group-hover:text-slate-500" />
                          }
                        </button>
                        {expandedGroups[group.key] && (
                          <div className="space-y-1">
                            {items.map(block => (
                              <DraggableSidebarItem
                                key={block.type}
                                type={block.type}
                                name={block.name}
                                desc={block.desc}
                                icon={block.icon}
                                onClick={() => {
                                  const cfg = JSON.parse(JSON.stringify(BLOCK_DEFAULTS[block.type] || {}));
                                  addSection({ type: block.type, name: block.name, defaultConfig: cfg });
                                }}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Saved Presets */}
                  {filteredPresets.length > 0 && (
                    <div>
                      <button
                        onClick={() => toggleGroup('presets')}
                        className="flex items-center justify-between w-full mb-2 group"
                      >
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-900 flex items-center gap-1.5">
                          <Sparkles size={10} /> Saved Presets
                        </span>
                        {expandedGroups['presets']
                          ? <ChevronDown size={11} className="text-slate-300 group-hover:text-slate-500" />
                          : <ChevronRight size={11} className="text-slate-300 group-hover:text-slate-500" />
                        }
                      </button>
                      {expandedGroups['presets'] && (
                        <div className="space-y-1">
                          {filteredPresets.map((def: any) => {
                            const Icon = typeIcon(def.type);
                            return (
                              <DraggableSidebarItem
                                key={def.id}
                                type={def.type}
                                name={def.name}
                                desc={def.description || def.type.replace(/-/g, ' ')}
                                icon={Icon}
                                isPreset
                                def={def}
                                onClick={() => addSection(def)}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {filteredBasic.length === 0 && filteredPresets.length === 0 && (
                    <div className="py-12 text-center text-slate-300">
                      <Search size={24} strokeWidth={1} className="mx-auto mb-3 opacity-40" />
                      <p className="text-xs font-bold">No results for "{search}"</p>
                    </div>
                  )}

                  {/* Drag hint */}
                  {!search && (
                    <div className="mt-4 p-3 bg-zinc-50 rounded-2xl border border-zinc-200">
                      <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                        <MousePointer size={10} className="inline mr-1" />
                        Click to append · Drag to position · Use <strong>+</strong> between sections to insert
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Canvas ── */}
        <div className={`flex-1 min-w-0 overflow-y-auto custom-scrollbar bg-white ${hideLeftSidebar ? 'px-0 py-3' : 'p-8'}`}>
          <div className={`min-h-full w-full pb-20 ${hideLeftSidebar ? 'max-w-none' : 'max-w-[1180px] pl-12 mx-auto'}`}>
            <SortableContext items={sections.map(getSectionKey)} strategy={verticalListSortingStrategy}>
              {sections.length === 0 ? (
                /* Empty state */
                <div className="h-[70vh] flex flex-col items-center justify-center">
                  <div className="w-20 h-20 rounded-[1.75rem] bg-zinc-50 border-2 border-dashed border-zinc-200 flex items-center justify-center mb-6 shadow-sm">
                    <FileText size={32} strokeWidth={1} className="text-zinc-300" />
                  </div>
                  <h3 className="text-base font-black text-slate-700 mb-2">Start building your letter</h3>
                  <p className="text-sm text-slate-400 mb-8 text-center max-w-xs leading-relaxed">
                    Add blocks from the sidebar on the left, or click the <strong>+</strong> button below to insert your first section.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => { setSidebarTab('components'); }}
                      className="flex items-center gap-2 px-5 py-3 bg-zinc-950 text-white rounded-full text-xs font-black uppercase tracking-[0.22em] hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-900/20"
                    >
                      <Layers size={14} /> Browse Blocks
                    </button>
                    <button
                      onClick={() => setQuickAddAt(0)}
                      className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 rounded-full text-xs font-black uppercase tracking-[0.22em] text-slate-600 hover:bg-slate-50 transition-all"
                    >
                      <Plus size={14} /> Quick Add
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Top insert button */}
                  <InlineAddButton onAdd={(at) => setQuickAddAt(at)} insertAt={0} />

                  {sections.map((section, idx) => {
                    const sectionKey = getSectionKey(section);
                    return (
                    <React.Fragment key={sectionKey}>
                      <div id={`section-${sectionKey}`}>
                        <SortableItem
                          id={sectionKey}
                          item={section}
                          isSelected={selectedId === sectionKey}
                          onSelect={() => setSelectedId(sectionKey)}
                          onRemove={() => removeSection(sectionKey)}
                          onUpdate={(cfg) => updateSection(sectionKey, cfg)}
                          geography={geography}
                          categories={categories}
                          products={products}
                          scopeView={scopeView}
                          scopeOptions={scopeOptions}
                        />
                      </div>
                      {/* Insert button after each section */}
                      <InlineAddButton onAdd={(at) => setQuickAddAt(at)} insertAt={idx + 1} />
                    </React.Fragment>
                  );
                  })}
                </>
              )}
            </SortableContext>
          </div>

          <DragOverlay dropAnimation={activeId?.startsWith('sidebar-') ? null : {
            sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: '0.5' } } })
          }}>
            {activeId ? (
              <div className="bg-white border-2 border-zinc-900 shadow-2xl rounded-2xl p-4 w-[260px] opacity-90">
                <p className="text-[10px] font-black text-zinc-900 uppercase tracking-widest mb-1">Inserting Block</p>
                <div className="flex items-center gap-2">
                  <Layers className="text-zinc-900" size={16} />
                  <span className="font-bold text-slate-700 text-sm capitalize">
                    {activeId.replace('sidebar-', '').replace('preset-', '').replace(/-/g, ' ')}
                  </span>
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </div>

        {/* ── Right Panel ── */}
        {!hideSidebars && !hideRightSidebar && (
          <div className="w-80 bg-white border-l border-zinc-100 flex flex-col shrink-0 overflow-hidden shadow-sm">

            {/* Tab bar header */}
            <div className="flex items-center border-b border-zinc-100 shrink-0 bg-white px-3 pt-3 gap-1">
              <button
                onClick={() => setRightTab('properties')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-t-xl text-[10px] font-black uppercase tracking-[0.2em] transition-colors border-b-2 -mb-px ${
                  rightTab === 'properties'
                    ? 'border-zinc-900 text-zinc-900 bg-zinc-50'
                    : 'border-transparent text-slate-400 hover:text-zinc-700'
                }`}
              >
                <Settings2 size={11} />
                Properties
              </button>
              <button
                onClick={() => setRightTab('delta')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-t-xl text-[10px] font-black uppercase tracking-[0.2em] transition-colors border-b-2 -mb-px ${
                  rightTab === 'delta'
                    ? 'border-zinc-900 text-zinc-900 bg-zinc-50'
                    : 'border-transparent text-slate-400 hover:text-zinc-700'
                }`}
              >
                <Activity size={11} />
                Live Delta
                {mergedDelta.length > 0 && (
                  <span className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[8px] font-black ${
                    rightTab === 'delta' ? 'bg-amber-100 text-amber-700' : 'bg-amber-50 text-amber-500'
                  }`}>
                    {mergedDelta.length}
                  </span>
                )}
              </button>
              <div className="flex-1" />
              {selectedId && rightTab === 'properties' && (
                <button
                  onClick={() => setSelectedId(null)}
                  className="mb-1 text-slate-300 hover:text-zinc-900 transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* ── Properties tab ── */}
            {rightTab === 'properties' && (
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                {selectedId && activeSection ? (
                  <div className="p-5 space-y-6 animate-in">
                    {/* Component badge */}
                    <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-2xl border border-zinc-200">
                      {React.createElement(typeIcon(activeSection.type), { size: 16, className: "text-zinc-600 shrink-0" })}
                      <div>
                        <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.22em]">Editing</p>
                        <p className="text-sm font-black text-slate-800 leading-tight">
                          {activeSection.title || activeSection.type.replace(/-/g, ' ')}
                        </p>
                      </div>
                    </div>

                    {/* Section display title */}
                    {(['bonanza', 'value-slabs', 'early-bird', 'composite-preset', 'in-bill-table'].includes(activeSection.type)) && (
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.22em] mb-2">Section Display Title</label>
                        <input
                          type="text"
                          className="w-full bg-white border border-zinc-200 rounded-2xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-zinc-400 transition-all shadow-sm"
                          value={activeSection.config.title || ''}
                          onChange={e => updateSection(activeSectionKey, { ...activeSection.config, title: e.target.value })}
                          placeholder="Enter section title…"
                        />
                      </div>
                    )}

                    {/* Composite preset — sub-block settings */}
                    {activeSection.type === 'composite-preset' && activeSection.config.blocks?.length > 0 && (
                      <div className="space-y-4">
                        <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.22em]">Block Settings</h3>
                        {activeSection.config.blocks.map((block: any, blockIdx: number) => (
                          <div key={block.id} className="p-4 border border-zinc-200 rounded-[1.5rem] bg-zinc-50 space-y-4 shadow-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-lg bg-white border border-zinc-200 flex items-center justify-center shadow-sm">
                                {React.createElement(typeIcon(block.type), { size: 11, className: "text-zinc-500" })}
                              </div>
                              <span className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.22em]">{block.type.replace(/-/g, ' ')}</span>
                            </div>
                            {renderBlockFields(block.type, block.config, (newCfg) => {
                              const newBlocks = [...activeSection.config.blocks];
                              newBlocks[blockIdx] = { ...block, config: newCfg };
                              updateSection(activeSectionKey, { ...activeSection.config, blocks: newBlocks });
                            }, requestColumnCreate)}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Direct block fields (non-composite) */}
                    {activeSection.type !== 'composite-preset' && renderBlockFields(
                      activeSection.type,
                      activeSection.config,
                      (newCfg) => updateSection(activeSectionKey, newCfg),
                      requestColumnCreate
                    )}

                    {/* Danger zone */}
                    <div className="pt-4 border-t border-slate-100">
                      <button
                        onClick={() => removeSection(activeSectionKey)}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-black uppercase tracking-[0.22em] text-rose-500 border border-rose-100 rounded-full hover:bg-rose-50 hover:border-rose-200 transition-all"
                      >
                        <Trash2 size={13} /> Remove Section
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-200 p-8">
                    <MousePointer size={40} strokeWidth={1} className="mb-4 opacity-30 text-zinc-300" />
                    <p className="text-[10px] text-center font-black uppercase tracking-[0.22em] leading-loose text-slate-300">
                      Click any section<br />to edit its properties
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* ── Live Delta tab ── */}
            {rightTab === 'delta' && (
              <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-8 animate-in fade-in duration-300">
                
                {/* Session Changes Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                    <div className="flex items-center gap-2">
                      <Activity size={14} className="text-amber-500" />
                      <h4 className="text-[10px] font-black text-zinc-900 uppercase tracking-widest">Session Changes</h4>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 text-[9px] font-black uppercase">
                      {sessionLogWithStatus.length} in session
                    </span>
                  </div>

                  {sessionLogWithStatus.length === 0 ? (
                    <div className="py-10 px-4 rounded-3xl border border-dashed border-zinc-200 text-center bg-zinc-50/30">
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-loose">
                        No changes made<br/>in this session
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {sessionLogWithStatus.map((item, idx) => (
                        <div key={`session-${idx}`} className={`rounded-2xl border overflow-hidden ${item.isUnsaved ? 'border-amber-200 bg-amber-50/50' : 'border-zinc-200 bg-white shadow-sm'}`}>
                          <div className={`${item.isUnsaved ? 'bg-amber-100/50' : 'bg-zinc-50'} px-3 py-2 flex items-center justify-between border-b ${item.isUnsaved ? 'border-amber-100' : 'border-zinc-100'}`}>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${item.isUnsaved ? 'text-amber-700' : 'text-zinc-500'}`}>{item.sectionTitle}</span>
                            <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase ${item.isUnsaved ? 'bg-amber-200 text-amber-800' : 'bg-zinc-200 text-zinc-600'}`}>
                              {item.isUnsaved ? 'Live' : 'Saved'}
                            </span>
                          </div>
                          <div className="p-3 space-y-2">
                            <p className="text-[10px] font-black text-zinc-900 uppercase tracking-wider">{item.label}</p>
                            {item.fields && item.fields.map((f, fi) => (
                              <div key={fi} className={`pl-3 border-l-2 ${item.isUnsaved ? 'border-amber-200' : 'border-zinc-100'}`}>
                                <p className="text-[9px] font-bold text-zinc-400 uppercase">{f.field}</p>
                                <p className="text-[10px] text-zinc-600">
                                  <span className="line-through text-rose-400/70">{f.from}</span>
                                  <span className="mx-1 text-zinc-300">→</span>
                                  <span className={`font-bold ${item.isUnsaved ? 'text-emerald-600' : 'text-zinc-700'}`}>{f.to}</span>
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* History Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                    <div className="flex items-center gap-2">
                      <History size={14} className="text-zinc-500" />
                      <h4 className="text-[10px] font-black text-zinc-900 uppercase tracking-widest">Saved History</h4>
                    </div>
                    <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Previous Sessions</span>
                  </div>

                  {!regionalSchemeId ? (
                     <div className="py-8 px-4 rounded-3xl border border-zinc-100 text-center bg-zinc-50/30">
                        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">History only available for<br/>regional overrides</p>
                     </div>
                  ) : isLoadingHistory ? (
                    <div className="py-12 text-center animate-pulse">
                      <div className="w-8 h-8 border-2 border-zinc-200 border-t-zinc-500 rounded-full mx-auto mb-3 animate-spin" />
                      <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Loading history...</p>
                    </div>
                  ) : !fullHistory?.sections?.length ? (
                    <div className="py-10 px-4 rounded-3xl border border-zinc-100 text-center bg-zinc-50/30">
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">No previous history found</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {fullHistory.sections.map((section, si) => (
                        <div key={si} className="space-y-3">
                          <div className="flex items-center gap-2 px-1">
                            <div className="h-px flex-1 bg-zinc-100" />
                            <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest truncate max-w-[120px]">
                              {section.blockTitle}
                            </span>
                            <div className="h-px flex-1 bg-zinc-100" />
                          </div>
                          <div className="space-y-3">
                            {section.changes.map((item, ci) => (
                              <div key={`${si}-${ci}`} className="rounded-2xl border border-zinc-200 overflow-hidden bg-white shadow-sm">
                                <div className="bg-zinc-50 px-3 py-2 flex items-center justify-between border-b border-zinc-100">
                                  <div className="flex items-center gap-2">
                                    <User size={10} className="text-zinc-400" />
                                    <span className="text-[9px] font-bold text-zinc-500">{item.changedBy}</span>
                                  </div>
                                  <span className="text-[8px] font-bold text-zinc-400">
                                    {new Date(item.changedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                                  </span>
                                </div>
                                <div className="p-3 space-y-2">
                                  <p className="text-[10px] font-black text-zinc-900 uppercase tracking-wider">{item.label}</p>
                                  {item.fields && item.fields.map((f, fi) => (
                                    <div key={fi} className="pl-3 border-l-2 border-zinc-100">
                                      <p className="text-[9px] font-bold text-zinc-400 uppercase">{f.field}</p>
                                      <p className="text-[10px] text-zinc-600">
                                        <span className="line-through text-rose-300">{f.from}</span>
                                        <span className="mx-1 text-zinc-300">→</span>
                                        <span className="font-bold text-zinc-700">{f.to}</span>
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </DndContext>
  );
};
