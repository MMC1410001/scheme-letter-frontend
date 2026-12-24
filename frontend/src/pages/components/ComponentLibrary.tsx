import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { ColumnCreateDialog, ColumnCreateValue } from '../../components/ui/ColumnCreateDialog';
import { ComponentDefinition, ComponentBlock, BaseBlockType, ColumnDataType } from '../../types';
import { GridTable } from '../../components/builder/GridTable';
import {
  Plus, Trash2, Copy, Save, ArrowUp, ArrowDown,
  Type, Calendar, AlignLeft, List, Image as ImageIcon,
  MessageSquare, X, Layout, Check, Loader2, Puzzle, Info, Grid3X3,
  ChevronRight, GripVertical
} from 'lucide-react';
import { clsx } from 'clsx';

const BLOCK_OPTIONS: { type: BaseBlockType; label: string; icon: React.FC<any>; desc: string }[] = [
  { type: 'section-title',  label: 'Section Title',    icon: Type,         desc: 'A bold heading for a new section' },
  { type: 'rich-text',      label: 'Text / Paragraph', icon: AlignLeft,    desc: 'Free-form paragraph or body copy' },
  { type: 'note',           label: 'Note / Callout',   icon: MessageSquare,desc: 'Highlighted note or disclaimer' },
  { type: 'date-range',     label: 'Date Range',        icon: Calendar,     desc: 'Offer validity period' },
  { type: 'grid-table',     label: 'Grid Table',        icon: Grid3X3,      desc: 'Reusable editable table' },
  { type: 'bullet-list',    label: 'Bullet List',       icon: List,         desc: 'List of points' },
  { type: 'image',          label: 'Image',             icon: ImageIcon,    desc: 'Logo or banner image' },
  { type: 'footer',         label: 'Footer / Sign-off', icon: Layout,       desc: 'Closing text and signature' },
  { type: 'horizontal-row', label: 'Side-by-Side',      icon: Layout,       desc: 'Two or more blocks side by side' },
];

const blockIcon = (type: BaseBlockType) => {
  const found = BLOCK_OPTIONS.find(b => b.type === type);
  if (!found) return <Puzzle size={14} />;
  return <found.icon size={14} />;
};

export const ComponentLibrary: React.FC = () => {
  const { componentDefinitions, saveComponentDefinition, deleteComponentDefinition } = useApp();
  const [selectedDef, setSelectedDef] = useState<ComponentDefinition | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showBlockMenu, setShowBlockMenu] = useState(false);
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSavedFeedback, setShowSavedFeedback] = useState(false);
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

  const categories = useMemo(() => {
    const set = new Set<string>();
    componentDefinitions.forEach(d => { if (d.blockFamily) set.add(d.blockFamily); });
    return Array.from(set).sort();
  }, [componentDefinitions]);

  const filteredDefs = useMemo(() => {
    if (filterCategory === 'all') return componentDefinitions;
    return componentDefinitions.filter(d => d.blockFamily === filterCategory);
  }, [componentDefinitions, filterCategory]);

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this section preset? This cannot be undone.')) {
      await deleteComponentDefinition(id);
      if (selectedDef?.id === id) setSelectedDef(null);
    }
  };

  const handleSave = async () => {
    if (!selectedDef) return;
    setIsSaving(true);
    await saveComponentDefinition(selectedDef);
    setIsDirty(false);
    setIsSaving(false);
    setShowSavedFeedback(true);
    setTimeout(() => setShowSavedFeedback(false), 2000);
  };

  const attemptSelect = async (def: ComponentDefinition | null, isNew = false) => {
    if (isDirty) {
      const wantSave = window.confirm('You have unsaved changes. Save them first?');
      if (wantSave) await handleSave();
    }
    setSelectedDef(def);
    setSelectedBlockId(null);
    setIsAddingNewCategory(false);
    setIsDirty(isNew);
  };

  const handleCreateNew = () => {
    const newDef: ComponentDefinition = {
      id: `cdef-${Date.now()}`,
      name: 'New Section Preset',
      key: 'new-section-preset',
      blockFamily: 'Custom',
      type: 'composite-preset',
      description: '',
      isActive: true,
      isBase: false,
      blocks: [],
      defaultConfig: {}
    };
    attemptSelect(newDef, true);
  };

  const handleDuplicate = (def: ComponentDefinition) => {
    attemptSelect({
      ...def,
      id: `cdef-${Date.now()}`,
      name: `${def.name} (Copy)`,
      key: `${def.key || 'comp'}-copy`,
      isBase: false,
    }, true);
  };

  const updateDef = (updater: (prev: ComponentDefinition) => ComponentDefinition) => {
    setSelectedDef(prev => {
      if (!prev) return null;
      setIsDirty(true);
      return updater(prev);
    });
  };

  const addBlock = (type: BaseBlockType) => {
    const newBlock: ComponentBlock = { id: `block-${Date.now()}`, type, config: {} };
    switch (type) {
      case 'grid-table': newBlock.config = { title: '', note: '', headers: ['Column 1', 'Column 2'], columnTypes: ['text', 'text'], rows: [['', ''], ['', '']] }; break;
      case 'note': newBlock.config = { prefix: 'Note:', bulletMode: false, isSmall: true, isItalic: true }; break;
      case 'date-range': newBlock.config = { label: 'Valid From - To', startDate: '', endDate: '' }; break;
      case 'horizontal-row': newBlock.config = { columns: 2, children: [] }; break;
      case 'footer': newBlock.config = { closingText: 'Thanks & Regards,', signOff: '' }; break;
      case 'rich-text': newBlock.config = { alignment: 'left', isItalic: false, isSmall: false }; break;
      case 'section-title': newBlock.config = { title: '', alignment: 'left' }; break;
    }
    updateDef(d => ({ ...d, blocks: [...(d.blocks || []), newBlock] }));
    setSelectedBlockId(newBlock.id);
    setShowBlockMenu(false);
  };

  const removeBlock = (id: string) => {
    updateDef(d => ({ ...d, blocks: (d.blocks || []).filter(b => b.id !== id) }));
    if (selectedBlockId === id) setSelectedBlockId(null);
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    updateDef(d => {
      const blocks = [...(d.blocks || [])];
      if (direction === 'up' && index > 0) [blocks[index - 1], blocks[index]] = [blocks[index], blocks[index - 1]];
      else if (direction === 'down' && index < blocks.length - 1) [blocks[index + 1], blocks[index]] = [blocks[index], blocks[index + 1]];
      return { ...d, blocks };
    });
  };

  const updateBlockConfig = (id: string, updates: any) => {
    updateDef(d => ({
      ...d,
      blocks: (d.blocks || []).map(b => b.id === id ? { ...b, config: { ...b.config, ...updates } } : b)
    }));
  };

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

  const selectedBlock = selectedDef?.blocks?.find(b => b.id === selectedBlockId);

  return (
    <div className="flex h-full overflow-hidden">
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

      {/* ── Left panel: preset list ──────────────────────────────────── */}
      <div className="w-64 border-r border-slate-100 flex flex-col bg-slate-50/40 shrink-0">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 bg-white">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-black text-slate-800">Section Presets</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Reusable letter sections</p>
            </div>
            <button
              onClick={handleCreateNew}
              className="p-1.5 text-brand-purple hover:bg-brand-purple/10 rounded-lg transition-colors"
              title="Create new preset"
            >
              <Plus size={16} />
            </button>
          </div>
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="w-full text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-brand-purple"
          >
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Info tip */}
        <div className="mx-3 mt-3 mb-1 flex gap-2 bg-brand-purple/5 border border-brand-purple/10 rounded-xl p-2.5 text-[10px] text-brand-purple/70 leading-relaxed">
          <Info size={12} className="shrink-0 mt-0.5" />
          <span>Section presets are reusable building blocks you can drop into any letter template.</span>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
          {filteredDefs.length === 0 && (
            <div className="py-10 text-center text-slate-300 text-xs">
              <Puzzle size={28} strokeWidth={1} className="mx-auto mb-2 opacity-40" />
              No presets yet
            </div>
          )}
          {filteredDefs.map(def => (
            <div
              key={def.id}
              onClick={() => attemptSelect(def)}
              className={clsx(
                "group relative p-3 rounded-xl cursor-pointer border transition-all",
                selectedDef?.id === def.id
                  ? 'bg-brand-purple/5 border-brand-purple/30 shadow-sm'
                  : 'bg-white border-slate-100 hover:border-slate-200 hover:shadow-sm'
              )}
            >
              <div className="flex items-start gap-2">
                <div className={clsx(
                  "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                  selectedDef?.id === def.id ? 'bg-brand-purple text-white' : 'bg-slate-100 text-slate-500'
                )}>
                  <Puzzle size={13} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{def.name}</p>
                  <p className="text-[9px] text-slate-400 mt-0.5">{def.blockFamily || 'Custom'}</p>
                </div>
                {selectedDef?.id === def.id && (
                  <ChevronRight size={12} className="text-brand-purple shrink-0 mt-1" />
                )}
              </div>

              {/* Hover actions */}
              <div className="absolute top-2 right-2 hidden group-hover:flex bg-white border border-slate-100 rounded-lg shadow-sm">
                <button
                  onClick={e => { e.stopPropagation(); handleDuplicate(def); }}
                  className="p-1 text-slate-400 hover:text-brand-purple"
                  title="Duplicate"
                >
                  <Copy size={12} />
                </button>
                <button
                  onClick={e => { e.stopPropagation(); handleDelete(def.id); }}
                  className="p-1 text-slate-400 hover:text-red-500"
                  title="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Center: preset builder ────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {selectedDef ? (
          <>
            {/* Toolbar */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-base font-black text-slate-900">{selectedDef.name}</h2>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-0.5">
                  {(selectedDef.blocks || []).length} content block{(selectedDef.blocks || []).length !== 1 ? 's' : ''}
                </p>
              </div>
              <button
                onClick={handleSave}
                className={clsx(
                  "flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  isDirty
                    ? "bg-brand-purple text-white shadow-md shadow-brand-purple/20 hover:scale-105"
                    : "bg-slate-100 text-slate-400 cursor-not-allowed"
                )}
                disabled={!isDirty}
              >
                {isSaving ? <Loader2 size={13} className="animate-spin" /> : showSavedFeedback ? <Check size={13} /> : <Save size={13} />}
                {isSaving ? 'Saving…' : showSavedFeedback ? 'Saved!' : 'Save Preset'}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              <div className="max-w-lg mx-auto space-y-5">

                {/* Preset meta */}
                <div className="bg-slate-50 rounded-2xl border border-slate-100 p-5 space-y-4">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Preset Details</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Preset Name</label>
                      <input
                        type="text"
                        className="input-field shadow-none text-sm"
                        value={selectedDef.name}
                        onChange={e => updateDef(d => ({ ...d, name: e.target.value }))}
                        placeholder="e.g. Value Slabs Section"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Category</label>
                      {isAddingNewCategory ? (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            className="input-field shadow-none flex-1 text-sm"
                            value={selectedDef.blockFamily || ''}
                            onChange={e => updateDef(d => ({ ...d, blockFamily: e.target.value }))}
                            placeholder="Category name…"
                            autoFocus
                          />
                          <button
                            onClick={() => setIsAddingNewCategory(false)}
                            className="px-2 text-[10px] font-bold text-slate-500 hover:text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200"
                          >
                            Done
                          </button>
                        </div>
                      ) : (
                        <select
                          className="input-field shadow-none text-sm"
                          value={selectedDef.blockFamily || ''}
                          onChange={e => {
                            if (e.target.value === '__NEW__') {
                              setIsAddingNewCategory(true);
                              updateDef(d => ({ ...d, blockFamily: '' }));
                            } else {
                              updateDef(d => ({ ...d, blockFamily: e.target.value }));
                            }
                          }}
                        >
                          <option value="" disabled>Pick a category…</option>
                          {categories.map(c => <option key={c} value={c}>{c}</option>)}
                          {selectedDef.blockFamily && !categories.includes(selectedDef.blockFamily) && (
                            <option value={selectedDef.blockFamily}>{selectedDef.blockFamily}</option>
                          )}
                          <option value="__NEW__">+ New category</option>
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                {/* Blocks */}
                <div className="space-y-3">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Content Blocks</h3>

                  {(!selectedDef.blocks || selectedDef.blocks.length === 0) ? (
                    <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl text-center text-slate-300">
                      <Puzzle size={28} strokeWidth={1} className="mx-auto mb-2 opacity-40" />
                      <p className="text-xs font-bold uppercase tracking-widest">No blocks yet</p>
                      <p className="text-[10px] mt-1">Add content blocks below to define this section</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedDef.blocks.map((block, idx) => (
                        <div
                          key={block.id}
                          onClick={() => setSelectedBlockId(block.id === selectedBlockId ? null : block.id)}
                          className={clsx(
                            "group flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all",
                            selectedBlockId === block.id
                              ? "border-brand-purple bg-brand-purple/5 shadow-sm"
                              : "border-slate-100 bg-white hover:border-slate-200 shadow-sm"
                          )}
                        >
                          <GripVertical size={13} className="text-slate-200 cursor-grab shrink-0" />
                          <div className={clsx(
                            "w-7 h-7 rounded-lg flex items-center justify-center shrink-0",
                            selectedBlockId === block.id ? "bg-brand-purple text-white" : "bg-slate-100 text-slate-500"
                          )}>
                            {blockIcon(block.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-800 capitalize">
                              {block.type.replace(/-/g, ' ')}
                            </p>
                            {block.type === 'table' && (
                              <p className="text-[10px] text-slate-400">{block.config.columns?.length || 0} columns</p>
                            )}
                            {block.type === 'section-title' && block.config.title && (
                              <p className="text-[10px] text-slate-400 truncate">"{block.config.title}"</p>
                            )}
                          </div>
                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={e => { e.stopPropagation(); moveBlock(idx, 'up'); }} disabled={idx === 0} className="p-1 text-slate-300 hover:text-slate-700 disabled:opacity-20">
                              <ArrowUp size={12} />
                            </button>
                            <button onClick={e => { e.stopPropagation(); moveBlock(idx, 'down'); }} disabled={idx === (selectedDef.blocks?.length || 0) - 1} className="p-1 text-slate-300 hover:text-slate-700 disabled:opacity-20">
                              <ArrowDown size={12} />
                            </button>
                            <button onClick={e => { e.stopPropagation(); removeBlock(block.id); }} className="p-1 text-slate-300 hover:text-red-500">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add block */}
                  <div className="relative">
                    <button
                      onClick={() => setShowBlockMenu(v => !v)}
                      className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center gap-2 text-slate-400 hover:text-brand-purple hover:border-brand-purple/40 hover:bg-brand-purple/5 transition-all text-[10px] font-black uppercase tracking-widest"
                    >
                      <Plus size={13} /> Add Content Block
                    </button>

                    {showBlockMenu && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-20 grid grid-cols-2 gap-1">
                        {BLOCK_OPTIONS.map(opt => (
                          <button
                            key={opt.type}
                            onClick={() => addBlock(opt.type)}
                            className="flex items-start gap-2.5 p-2.5 rounded-lg hover:bg-brand-purple/5 text-left transition-colors group"
                          >
                            <div className="w-6 h-6 bg-slate-100 group-hover:bg-brand-purple/10 rounded-md flex items-center justify-center shrink-0 mt-0.5">
                              <opt.icon size={13} className="text-slate-500 group-hover:text-brand-purple" />
                            </div>
                            <div>
                              <p className="text-[11px] font-bold text-slate-700 group-hover:text-brand-purple leading-tight">{opt.label}</p>
                              <p className="text-[9px] text-slate-400 leading-tight mt-0.5">{opt.desc}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-300 p-8">
            <Puzzle size={52} strokeWidth={1} className="mb-4 opacity-20" />
            <p className="font-black text-sm uppercase tracking-[0.15em] opacity-30 text-center">
              Select a preset to edit<br/>or create a new one
            </p>
          </div>
        )}
      </div>

      {/* ── Right panel: block settings ───────────────────────────────── */}
      {selectedBlock && (
        <div className="w-64 border-l border-slate-100 bg-slate-50/40 flex flex-col shrink-0">
          <div className="px-4 py-4 border-b border-slate-100 bg-white flex items-center justify-between shrink-0">
            <div>
              <h3 className="text-xs font-black text-slate-800 capitalize">{selectedBlock.type.replace(/-/g, ' ')}</h3>
              <p className="text-[9px] text-slate-400 uppercase tracking-widest mt-0.5">Block Settings</p>
            </div>
            <button onClick={() => setSelectedBlockId(null)} className="text-slate-300 hover:text-slate-600 p-1">
              <X size={14} />
            </button>
          </div>

          <div className="p-4 overflow-y-auto custom-scrollbar flex-1 space-y-4">

            {selectedBlock.type === 'section-title' && (
              <>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Default Title Text</label>
                  <input type="text" className="input-field shadow-none text-sm" value={selectedBlock.config.title || ''} onChange={e => updateBlockConfig(selectedBlock.id, { title: e.target.value })} placeholder="Section heading…" />
                </div>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Alignment</label>
                  <select className="input-field shadow-none text-sm" value={selectedBlock.config.alignment || 'left'} onChange={e => updateBlockConfig(selectedBlock.id, { alignment: e.target.value })}>
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
              </>
            )}

            {selectedBlock.type === 'note' && (
              <>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Label Prefix</label>
                  <input type="text" className="input-field shadow-none text-sm" value={selectedBlock.config.prefix || ''} onChange={e => updateBlockConfig(selectedBlock.id, { prefix: e.target.value })} placeholder="Note:" />
                </div>
                <div className="space-y-2.5">
                  {[
                    { key: 'isSmall', label: 'Small text' },
                    { key: 'isItalic', label: 'Italic style' },
                    { key: 'bulletMode', label: 'Display as bullets' },
                  ].map(opt => (
                    <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="rounded text-brand-purple border-slate-300 focus:ring-brand-purple" checked={selectedBlock.config[opt.key] ?? false} onChange={e => updateBlockConfig(selectedBlock.id, { [opt.key]: e.target.checked })} />
                      <span className="text-xs font-bold text-slate-700">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </>
            )}

            {selectedBlock.type === 'rich-text' && (
              <>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Alignment</label>
                  <select className="input-field shadow-none text-sm" value={selectedBlock.config.alignment || 'left'} onChange={e => updateBlockConfig(selectedBlock.id, { alignment: e.target.value })}>
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
                <div className="space-y-2.5">
                  {[
                    { key: 'isSmall', label: 'Small text' },
                    { key: 'isItalic', label: 'Italic style' },
                  ].map(opt => (
                    <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="rounded text-brand-purple border-slate-300 focus:ring-brand-purple" checked={selectedBlock.config[opt.key] ?? false} onChange={e => updateBlockConfig(selectedBlock.id, { [opt.key]: e.target.checked })} />
                      <span className="text-xs font-bold text-slate-700">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </>
            )}

            {selectedBlock.type === 'footer' && (
              <>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Closing Text</label>
                  <input type="text" className="input-field shadow-none text-sm" value={selectedBlock.config.closingText || ''} onChange={e => updateBlockConfig(selectedBlock.id, { closingText: e.target.value })} placeholder="Thanks & Regards," />
                </div>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Name / Designation</label>
                  <input type="text" className="input-field shadow-none text-sm" value={selectedBlock.config.signOff || ''} onChange={e => updateBlockConfig(selectedBlock.id, { signOff: e.target.value })} placeholder="Name, Title" />
                </div>
              </>
            )}

            {selectedBlock.type === 'date-range' && (
              <>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Date Label</label>
                  <input
                    type="text"
                    className="input-field shadow-none text-sm"
                    value={selectedBlock.config.label || ''}
                    onChange={e => updateBlockConfig(selectedBlock.id, { label: e.target.value })}
                    placeholder="e.g. Validity"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Start Date</label>
                    <input
                      type="date"
                      className="input-field shadow-none text-sm"
                      value={selectedBlock.config.startDate || ''}
                      onChange={e => updateBlockConfig(selectedBlock.id, { startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">End Date</label>
                    <input
                      type="date"
                      className="input-field shadow-none text-sm"
                      value={selectedBlock.config.endDate || ''}
                      onChange={e => updateBlockConfig(selectedBlock.id, { endDate: e.target.value })}
                    />
                  </div>
                </div>
              </>
            )}

            {selectedBlock.type === 'grid-table' && (
              <div className="rounded-2xl border border-slate-100 bg-slate-50/30 overflow-hidden">
                <GridTable
                  instanceId={selectedBlock.id}
                  config={selectedBlock.config as any}
                  onUpdate={(cfg) => updateBlockConfig(selectedBlock.id, cfg)}
                />
              </div>
            )}

            {selectedBlock.type === 'horizontal-row' && (
              <>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Number of Columns</label>
                  <select className="input-field shadow-none text-sm" value={selectedBlock.config.columns || 2} onChange={e => updateBlockConfig(selectedBlock.id, { columns: Number(e.target.value) })}>
                    <option value={2}>2 columns</option>
                    <option value={3}>3 columns</option>
                    <option value={4}>4 columns</option>
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Grid Tables</label>
                    <button
                      onClick={() => {
                        const children = selectedBlock.config.children || [];
                        const nextChildId = `child-${Date.now()}`;
                        const nextColId = `col-${Date.now()}`;
                        requestColumnCreate({
                          defaultLabel: 'Column 1',
                          defaultDataType: 'text',
                          onConfirm: ({ label, dataType }) => {
                            updateBlockConfig(selectedBlock.id, {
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
                      className="text-[9px] font-black text-brand-purple flex items-center gap-1 hover:underline"
                    >
                      <Plus size={10} /> Add Grid Table
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {(selectedBlock.config.children || []).map((child: any, idx: number) => (
                      <div key={child.id} className="p-2.5 bg-white border border-slate-100 rounded-lg flex justify-between items-center group">
                        <span className="text-xs font-bold text-slate-600">Grid Table {idx + 1}</span>
                        <button onClick={() => {
                          const children = [...selectedBlock.config.children];
                          children.splice(idx, 1);
                          updateBlockConfig(selectedBlock.id, { children });
                        }} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                    {(!selectedBlock.config.children || selectedBlock.config.children.length === 0) && (
                      <p className="text-[10px] text-slate-300 italic text-center py-3">No tables added</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {selectedBlock.type === 'table' && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Table Columns</label>
                  <button
                    onClick={() => {
                      const cols = selectedBlock.config.columns || [];
                      const newColId = `col-${Date.now()}`;
                      requestColumnCreate({
                        defaultLabel: 'New Column',
                        defaultDataType: 'text',
                        onConfirm: ({ label, dataType }) => {
                          updateBlockConfig(selectedBlock.id, {
                            columns: [...cols, { id: newColId, label, dataType }],
                          });
                        },
                      });
                    }}
                    className="text-[9px] font-black text-brand-purple flex items-center gap-1 hover:underline"
                  >
                    <Plus size={10} /> Add Column
                  </button>
                </div>
                <div className="space-y-2">
                  {(selectedBlock.config.columns || []).map((col: any, idx: number) => (
                    <div key={col.id} className="p-2.5 bg-white border border-slate-100 rounded-lg relative group">
                      <button onClick={() => {
                        const cols = [...selectedBlock.config.columns];
                        cols.splice(idx, 1);
                        updateBlockConfig(selectedBlock.id, { columns: cols });
                      }} className="absolute top-2 right-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100">
                        <X size={12} />
                      </button>
                      <div className="space-y-1.5 pr-5">
                        <input
                          type="text"
                          className="w-full text-xs font-bold bg-slate-50 border border-slate-100 rounded px-2 py-1 outline-none focus:border-brand-purple"
                          value={col.label}
                          onChange={e => {
                            const cols = [...selectedBlock.config.columns];
                            cols[idx] = { ...cols[idx], label: e.target.value };
                            updateBlockConfig(selectedBlock.id, { columns: cols });
                          }}
                          placeholder="Column Label"
                        />
                        <select
                          className="w-full text-[10px] text-slate-600 bg-slate-50 border border-slate-100 rounded px-2 py-1 outline-none focus:border-brand-purple"
                          value={col.dataType}
                          onChange={e => {
                            const cols = [...selectedBlock.config.columns];
                            cols[idx] = { ...cols[idx], dataType: e.target.value };
                            updateBlockConfig(selectedBlock.id, { columns: cols });
                          }}
                        >
                          <option value="text">Plain Text</option>
                          <option value="number">Number</option>
                          <option value="percentage">Percentage (%)</option>
                          <option value="currency">Currency (₹)</option>
                          <option value="range">Range</option>
                        </select>
                      </div>
                    </div>
                  ))}
                  {(!selectedBlock.config.columns || selectedBlock.config.columns.length === 0) && (
                    <p className="text-[10px] text-slate-300 italic text-center py-3">No columns defined</p>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
};
