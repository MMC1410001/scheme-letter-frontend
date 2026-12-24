import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, FileText, Save, Eye, Share2 } from 'lucide-react';
import { Builder } from '../../components/builder/Builder';
import { useApp } from '../../context/AppContext';
import { Scheme } from '../../types';

export const SchemeEdit: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { schemes, saveScheme } = useApp();
    const [scheme, setScheme] = useState<Scheme | null>(null);

    useEffect(() => {
        const sch = schemes.find(s => s.id === id);
        if (sch) setScheme(sch);
    }, [id, schemes]);

    const handleSave = async (updated: Scheme) => {
        await saveScheme({ ...updated, updatedAt: new Date().toISOString() });
        navigate('/schemes');
    };

    if (!scheme) return (
        <div className="h-screen flex items-center justify-center bg-slate-50">
            <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 border-4 border-zinc-900 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Loading Scheme Builder...</p>
            </div>
        </div>
    );

    const schemeDateValue = `${scheme.year ?? new Date().getFullYear()}-${String(scheme.month ?? (new Date().getMonth() + 1)).padStart(2, '0')}-01`;

    const updateSchemeDate = (value: string) => {
        const picked = new Date(`${value}T00:00:00`);
        setScheme({
            ...scheme,
            month: picked.getMonth() + 1,
            year: picked.getFullYear(),
        });
    };

    return (
        <div className="h-screen flex flex-col bg-white overflow-hidden">
            <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <Link to="/schemes" className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                        <ChevronLeft size={20} />
                    </Link>
                    <div className="w-8 h-8 bg-zinc-100 text-zinc-600 rounded-lg flex items-center justify-center">
                        <FileText size={18} />
                    </div>
                    <div>
                        <input 
                            type="text" 
                            className="font-black text-slate-900 uppercase tracking-widest text-xs bg-transparent outline-none focus:ring-1 focus:ring-zinc-200 rounded px-1 min-w-[300px]"
                            value={scheme.name}
                            onChange={(e) => setScheme({ ...scheme, name: e.target.value })}
                        />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                            Editing Monthly Scheme • {new Date(scheme.year ?? new Date().getFullYear(), (scheme.month ?? 1) - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
                        </p>
                    </div>
                    <div className="ml-4">
                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Scheme Date</label>
                        <input
                            type="date"
                            value={schemeDateValue}
                            onChange={(e) => updateSchemeDate(e.target.value)}
                            className="w-44 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-zinc-400"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-3">
                     <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                        <Eye size={16} /> Preview
                    </button>
                    <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-widest mr-4">
                        <Share2 size={16} /> Share
                    </button>
                    <button 
                        onClick={() => handleSave(scheme)} 
                        className="btn-primary flex items-center gap-2 py-2 shadow-green-100 bg-slate-900 hover:bg-slate-800"
                    >
                        <Save size={16} /> Save Changes
                    </button>
                </div>
            </header>

            <div className="flex-1 overflow-hidden">
                <Builder 
                    initialData={scheme} 
                    onSave={handleSave} 
                    type="scheme" 
                />
            </div>
        </div>
    );
};
