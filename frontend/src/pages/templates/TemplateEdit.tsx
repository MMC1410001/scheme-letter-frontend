import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Layout as LayoutIcon, Save, CheckCircle } from 'lucide-react';
import { Builder } from '../../components/builder/Builder';
import { useApp } from '../../context/AppContext';
import { Template, ComponentInstance } from '../../types';
import { clsx } from 'clsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

export const TemplateEdit: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { templates, saveTemplate } = useApp();
    const [template, setTemplate] = useState<Template | null>(null);
    const [draftSections, setDraftSections] = useState<ComponentInstance[]>([]);
    const [isSaved, setIsSaved] = useState(false);
    const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

    const editableTemplate = React.useMemo(() => {
        if (!template) return null;
        return {
            ...template,
            sections: draftSections,
        };
    }, [template, draftSections]);

    const isDirty = React.useMemo(() => {
        if (!template) return false;
        return JSON.stringify(draftSections) !== JSON.stringify(template.sections);
    }, [draftSections, template]);

    useEffect(() => {
        if (id === 'new') {
            const newTpl: Template = {
                id: `tpl-${Date.now()}`,
                name: 'New Template',
                description: 'Custom scheme letter template',
                sections: []
            };
            setTemplate(newTpl);
            setDraftSections([]);
        } else {
            const tpl = templates.find(t => t.id === id);
            if (tpl) {
                setTemplate({
                    ...tpl,
                    sections: JSON.parse(JSON.stringify(tpl.sections || [])),
                });
                setDraftSections(JSON.parse(JSON.stringify(tpl.sections || [])));
            }
        }
    }, [id, templates]);

    // Browser close protector
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isDirty]);

    const handleManualSave = async () => {
        if (!template) return;
        const updated = { ...template, sections: draftSections };
        setTemplate(updated);
        await saveTemplate(updated);
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
        if (id === 'new') {
            navigate(`/templates/${updated.id}/edit`, { replace: true });
        }
    };

    const handleBack = () => {
        if (isDirty) {
            setShowLeaveConfirm(true);
        } else {
            navigate('/templates');
        }
    };

    if (!template) return (
        <div className="h-screen flex items-center justify-center bg-slate-50">
            <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Loading Template...</p>
            </div>
        </div>
    );

    return (
        <div className="h-screen flex flex-col bg-white overflow-hidden">
            <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <button onClick={handleBack} className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                        <ChevronLeft size={20} />
                    </button>
                    <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
                        <LayoutIcon size={18} />
                    </div>
                    <div>
                        <input 
                            type="text" 
                            className="font-black text-slate-900 uppercase tracking-widest text-xs bg-transparent outline-none focus:ring-1 focus:ring-indigo-100 rounded px-1"
                            value={template.name}
                            onChange={(e) => setTemplate({ ...template, name: e.target.value })}
                        />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Editing Master Template</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                     <button 
                        onClick={handleManualSave} 
                        className={clsx(
                            "flex items-center gap-2 px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                            isSaved 
                                ? "bg-green-600 text-white shadow-lg shadow-green-200 scale-95" 
                                : "btn-primary"
                        )}
                        disabled={isSaved}
                    >
                        {isSaved ? (
                            <>
                                <CheckCircle size={16} /> Template Saved!
                            </>
                        ) : (
                            <>
                                <Save size={16} /> Save Master Template
                            </>
                        )}
                    </button>
                </div>
            </header>

            <div className="flex-1 overflow-hidden">
                <Builder 
                    initialData={editableTemplate || template} 
                    onChange={setDraftSections}
                    type="template" 
                />
            </div>

            <ConfirmDialog 
                isOpen={showLeaveConfirm}
                title="Unsaved Changes"
                message="You have unsaved changes in this template. Are you sure you want to leave without saving?"
                confirmLabel="Leave Anyway"
                cancelLabel="Stay & Save"
                variant="danger"
                onConfirm={() => navigate('/templates')}
                onCancel={() => setShowLeaveConfirm(false)}
            />
        </div>
    );
};
