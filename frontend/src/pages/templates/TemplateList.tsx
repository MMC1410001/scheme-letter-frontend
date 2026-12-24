import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layers, Plus, Copy, Trash2, Edit3, Puzzle, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { clsx } from 'clsx';
import { ComponentLibrary } from '../components/ComponentLibrary';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { TextInputDialog } from '../../components/ui/TextInputDialog';

export const TemplateList: React.FC = () => {
    const { templates, cloneTemplate, deleteTemplate } = useApp();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'templates' | 'presets'>('templates');
    const [cloneModal, setCloneModal] = useState<{
        isOpen: boolean;
        templateId: string;
        templateName: string;
    }>({ isOpen: false, templateId: '', templateName: '' });

    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        templateId: string;
        templateName: string;
    }>({ isOpen: false, templateId: '', templateName: '' });

    const handleConfirmDelete = async () => {
        await deleteTemplate(confirmModal.templateId);
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
    };

    const handleCloneConfirm = async (name: string) => {
        const newTpl = await cloneTemplate(cloneModal.templateId, name);
        setCloneModal(prev => ({ ...prev, isOpen: false }));
        navigate(`/templates/${newTpl.id}/edit`);
    };

    return (
        <div className="animate-in flex flex-col h-[calc(100vh-96px)]">
            {/* Page header */}
            <div className="flex items-start justify-between shrink-0 mb-6">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-none mb-1">Letter Templates</h2>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Define reusable letter layouts for monthly schemes</p>
                </div>
                {activeTab === 'templates' && (
                    <Link to="/templates/new/edit" className="btn-primary flex items-center gap-2">
                        <Plus size={16} /> New Template
                    </Link>
                )}
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit mb-6 shrink-0">
                <button
                    onClick={() => setActiveTab('templates')}
                    className={clsx(
                        "px-5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all",
                        activeTab === 'templates' ? "bg-white text-brand-purple shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                >
                    <Layers size={14} /> Letter Templates
                </button>
                <button
                    onClick={() => setActiveTab('presets')}
                    className={clsx(
                        "px-5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all",
                        activeTab === 'presets' ? "bg-white text-brand-purple shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                >
                    <Puzzle size={14} /> Section Presets
                </button>
            </div>

            <div className="flex-1 min-h-0">
                {activeTab === 'templates' ? (
                    <div className="h-full overflow-y-auto custom-scrollbar pr-1 pb-8">
                        <div className="grid grid-cols-2 gap-5">
                            {templates.map(tpl => (
                                <div key={tpl.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-brand-purple/5 hover:border-brand-purple/20 transition-all group">
                                    <div className="flex justify-between items-start mb-5">
                                        <div className="w-11 h-11 bg-brand-purple/10 text-brand-purple rounded-xl flex items-center justify-center">
                                            <Layers size={22} />
                                        </div>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => setCloneModal({ isOpen: true, templateId: tpl.id, templateName: tpl.name })}
                                                className="p-2 text-slate-400 hover:text-brand-purple hover:bg-brand-purple/5 rounded-lg transition-all"
                                                title="Copy template"
                                            >
                                                <Copy size={15} />
                                            </button>
                                            <button
                                                onClick={() => setConfirmModal({ isOpen: true, templateId: tpl.id, templateName: tpl.name })}
                                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                                title="Delete template"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>
                                    <h3 className="text-base font-black text-slate-900 mb-1">{tpl.name}</h3>
                                    <p className="text-xs text-slate-400 font-medium mb-6 leading-relaxed">
                                        {tpl.description || 'Base layout with standard sections and in-bill tables.'}
                                    </p>
                                    <div className="flex items-center justify-end pt-4 border-t border-slate-50">
                                        <button
                                            type="button"
                                            onClick={() => setCloneModal({ isOpen: true, templateId: tpl.id, templateName: tpl.name })}
                                            className="mr-3 flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all active:scale-95"
                                        >
                                            Copy <ArrowRight size={12} className="ml-0.5" />
                                        </button>
                                        <Link
                                            to={`/templates/${tpl.id}/edit`}
                                            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-purple transition-all active:scale-95"
                                        >
                                            Edit Layout <Edit3 size={12} className="ml-0.5" />
                                        </Link>
                                    </div>
                                </div>
                            ))}

                            {templates.length === 0 && (
                                <div className="col-span-2 h-64 flex flex-col items-center justify-center text-slate-300 border-2 border-dashed border-slate-100 rounded-2xl">
                                    <Layers size={40} strokeWidth={1} className="mb-3" />
                                    <p className="font-bold text-sm uppercase tracking-wider">No templates yet</p>
                                    <p className="text-xs mt-1 text-slate-300">Create your first letter template above</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="h-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <ComponentLibrary />
                    </div>
                )}
            </div>

            <ConfirmDialog
                isOpen={confirmModal.isOpen}
                title="Delete Template?"
                message={`Are you sure you want to delete "${confirmModal.templateName}"? This cannot be undone.`}
                confirmLabel="Yes, Delete"
                variant="danger"
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
            />

            <TextInputDialog
                isOpen={cloneModal.isOpen}
                title="Copy Template"
                message={`Give your copy of "${cloneModal.templateName}" a new name.`}
                defaultValue={`${cloneModal.templateName} (Copy)`}
                confirmLabel="Create Copy"
                cancelLabel="Cancel"
                onConfirm={handleCloneConfirm}
                onCancel={() => setCloneModal(prev => ({ ...prev, isOpen: false }))}
            />
        </div>
    );
};
