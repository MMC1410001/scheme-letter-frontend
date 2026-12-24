import React, { useMemo, useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { ComponentInstance } from '../../types';
import { InBillTable } from './InBillTable';
import { ValueSlabs } from './ValueSlabs';
import { EarlyBird } from './EarlyBird';
import { Bonanza } from './Bonanza';
import { CompositePresetRenderer } from './CompositePresetRenderer';
import { useApp } from '../../context/AppContext';
import { getSectionUiKey, withUniqueSectionUiKeys } from '../../utils/sectionKeys';

interface Props {
  sections: ComponentInstance[];
  onChange: (sections: ComponentInstance[]) => void;
  scopeOptions?: string[];
}

const SECTION_TYPE_LABEL: Record<string, string> = {
  'in-bill-table': 'In-Bill Table',
  'value-slabs': 'Value Slabs',
  'early-bird': 'Early Bird',
  'bonanza': 'Bonanza',
  'composite-preset': 'Composite',
  'header': 'Header',
  'rich-text': 'Rich Text',
  'note': 'Note',
  'image': 'Image',
  'footer': 'Footer',
  'date-range': 'Date Range',
  'section-title': 'Section Title',
  'grid-table': 'Grid Table',
  'horizontal-row': 'Side-by-Side',
};

// Sections that are purely structural/presentational — shown as pills, not editable here
const NON_DATA_TYPES = new Set(['header', 'footer', 'note', 'rich-text', 'section-title', 'date-range', 'image']);

const isNonDataSection = (s: ComponentInstance) => {
  if (!NON_DATA_TYPES.has(s.type)) return false;
  // composite-preset sections always have table data inside, so never treat them as non-data
  return true;
};

const collectTableRows = (sections: ComponentInstance[]) => {
  const rows: any[] = [];

  const visitBlock = (block: any) => {
    if (block?.type === 'table' && Array.isArray(block.config?.rows)) {
      rows.push(...block.config.rows);
    }
    for (const child of block?.config?.children || []) {
      visitBlock(child);
    }
  };

  for (const section of sections) {
    for (const block of section.config?.blocks || []) {
      visitBlock(block);
    }
    if (Array.isArray(section.config?.rows)) {
      rows.push(...section.config.rows);
    }
  }

  return rows;
};

export const MasterDataGrid: React.FC<Props> = ({ sections, onChange, scopeOptions = [] }) => {
  const { geography, categories, products } = useApp();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const viewSections = useMemo(() => withUniqueSectionUiKeys(sections), [sections]);
  const getSectionKey = getSectionUiKey;

  const updateSection = (key: string, config: any) =>
    onChange(viewSections.map(s => getSectionKey(s) === key ? { ...s, config } : s));

  const removeSection = (key: string) =>
    onChange(viewSections.filter(s => getSectionKey(s) !== key));

  const addSection = (type: string) => {
    const id = `ci-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const defaults: Record<string, any> = {
      'in-bill-table': { title: 'New In-Bill Table', rows: [], mode: 'overall' },
      'value-slabs':   { title: 'New Value Slabs', tables: [{ title: 'Slab Table 1', rows: [] }] },
      'early-bird':    { title: 'New Early Bird', tables: [{ label: 'Window 1', rows: [] }] },
      'bonanza':       { title: 'New Bonanza', rows: [] },
    };
    onChange([...viewSections, { id, uiKey: id, type: type as any, title: SECTION_TYPE_LABEL[type] || type, order: viewSections.length, config: defaults[type] || {} }]);
  };

  const toggle = (key: string) => setCollapsed(prev => ({ ...prev, [key]: !prev[key] }));

  const dataSections = viewSections.filter(s => !isNonDataSection(s));
  const otherSections = viewSections.filter(isNonDataSection);
  const rowStats = useMemo(() => {
    const rows = collectTableRows(viewSections);
    const allRows = rows.filter(row => (row.scopeIds || ['ALL']).includes('ALL')).length;
    return {
      total: rows.length,
      all: allRows,
      regional: rows.length - allRows,
    };
  }, [viewSections]);

  const renderSectionBody = (section: ComponentInstance) => {
    const sectionKey = getSectionKey(section);
    switch (section.type) {
      case 'in-bill-table':
        return (
          <InBillTable
            instanceId={section.id}
            rows={section.config.rows || []}
            title={section.config.title}
            mode={section.config.mode || 'overall'}
            categories={categories}
            allProducts={products}
            geographyData={geography}
            onUpdate={rows => updateSection(sectionKey, { ...section.config, rows })}
            onConfigChange={patch => updateSection(sectionKey, { ...section.config, ...patch })}
            scopeView="master"
            scopeOptions={scopeOptions}
          />
        );
      case 'value-slabs':
        return (
          <ValueSlabs
            instanceId={section.id}
            config={section.config}
            onUpdate={cfg => updateSection(sectionKey, cfg)}
            scopeView="master"
            scopeOptions={scopeOptions}
          />
        );
      case 'early-bird':
        return (
          <EarlyBird
            instanceId={section.id}
            config={section.config}
            onUpdate={cfg => updateSection(sectionKey, cfg)}
            scopeView="master"
            scopeOptions={scopeOptions}
          />
        );
      case 'bonanza':
        return (
          <Bonanza
            instanceId={section.id}
            config={section.config}
            onUpdate={cfg => updateSection(sectionKey, cfg)}
            scopeView="master"
            scopeOptions={scopeOptions}
          />
        );
      // composite-preset and everything else (including API sections) use CompositePresetRenderer
      default:
        return (
          <CompositePresetRenderer
            instanceId={section.id}
            blocks={section.config?.blocks || []}
            categories={categories}
            products={products}
            geography={geography}
            scopeView="master"
            scopeOptions={scopeOptions}
            onUpdate={blocks => updateSection(sectionKey, { ...section.config, blocks })}
          />
        );
    }
  };

  const renderSectionEditor = (section: ComponentInstance, idx: number = 0) => {
    const sectionKey = getSectionKey(section);
    const isCollapsed = collapsed[sectionKey] ?? false;
    const label = section.config?.title || section.title || SECTION_TYPE_LABEL[section.type] || section.type;

    return (
      <div key={sectionKey || `${section.id}-${idx}`} className="w-full rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-zinc-50 border-b border-zinc-100">
          <button
            type="button"
            onClick={() => toggle(sectionKey)}
            className="flex items-center gap-2 flex-1 min-w-0 text-left"
          >
            {isCollapsed
              ? <ChevronRight size={14} className="text-zinc-400 shrink-0" />
              : <ChevronDown size={14} className="text-zinc-400 shrink-0" />}
            <span className="text-[11px] font-black text-zinc-700 uppercase tracking-[0.2em] truncate">{label}</span>
            <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest shrink-0">
              {SECTION_TYPE_LABEL[section.type] || section.type}
            </span>
          </button>
          <button
            type="button"
            onClick={() => removeSection(sectionKey)}
            className="p-1.5 text-slate-300 hover:text-red-400 transition-colors rounded-lg hover:bg-red-50 shrink-0"
          >
            <Trash2 size={13} />
          </button>
        </div>

        {!isCollapsed && (
          <div>{renderSectionBody(section)}</div>
        )}
      </div>
    );
  };

  return (
    <div className="flex-1 min-w-0 overflow-y-auto custom-scrollbar p-4 bg-zinc-50">
      <div className="w-full max-w-none space-y-4">

        {/* Info banner */}
        <div className="rounded-2xl border border-zinc-200 bg-white px-5 py-4 flex items-start gap-3 shadow-sm">
          <div className="w-2 h-2 rounded-full bg-zinc-400 mt-1.5 shrink-0" />
          <div>
            <p className="text-[11px] font-black text-zinc-700 uppercase tracking-[0.2em]">Master Data Store</p>
            <p className="text-xs text-zinc-400 mt-0.5">
              Add rows here and tag them to specific regions. Regional views will only show rows tagged to that region.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-600">
                Total Rows: {rowStats.total}
              </span>
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-600">
                All Regions: {rowStats.all}
              </span>
              <span className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white">
                Region Specific: {rowStats.regional}
              </span>
            </div>
          </div>
        </div>

        {/* All sections */}
        {viewSections.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-zinc-200 bg-white py-16 text-center">
            <p className="text-sm font-black text-zinc-300 uppercase tracking-widest mb-2">No sections yet</p>
            <p className="text-xs text-zinc-400">Use the buttons below to add data sections</p>
          </div>
        ) : (
          <div className="space-y-3">
            {dataSections.map((section, idx) => renderSectionEditor(section, idx))}
            {otherSections.length > 0 && (
              <div className="rounded-2xl border border-zinc-100 bg-zinc-50 px-4 py-3">
                <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-2">
                  Non-data sections ({otherSections.length}) — edit these in regional view
                </p>
                <div className="flex flex-wrap gap-2">
                  {otherSections.map((s, idx) => (
                    <span key={getSectionKey(s) || `${s.id}-${idx}`} className="px-2.5 py-1 rounded-full border border-zinc-200 bg-white text-[10px] font-bold text-zinc-500">
                      {s.config?.title || s.title || SECTION_TYPE_LABEL[s.type] || s.type}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Add section buttons */}
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-white p-4">
          <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-3">Add Data Section</p>
          <div className="flex flex-wrap gap-2">
            {(['in-bill-table', 'value-slabs', 'early-bird', 'bonanza'] as const).map(type => (
              <button
                key={type}
                type="button"
                onClick={() => addSection(type)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 hover:border-zinc-400 hover:bg-white text-[10px] font-black text-zinc-600 uppercase tracking-widest transition-all"
              >
                <Plus size={11} /> {SECTION_TYPE_LABEL[type]}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
