import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, X, Check } from 'lucide-react';
import { clsx } from 'clsx';
import { SelectOption } from './SearchableSelect';

interface Props {
    options: SelectOption[];
    values: string[];
    onChange: (vals: string[]) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
}

export const MultiSelect: React.FC<Props> = ({ options, values, onChange, placeholder = 'Select items...', disabled, className }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    const toggleValue = (val: string) => {
        if (values.includes(val)) {
            onChange(values.filter(v => v !== val));
        } else {
            onChange([...values, val]);
        }
    };

    const removeValue = (e: React.MouseEvent, val: string) => {
        e.stopPropagation();
        onChange(values.filter(v => v !== val));
    };

    const filteredOptions = options.filter(o => 
        o.label.toLowerCase().includes(search.toLowerCase()) ||
        (o.group && o.group.toLowerCase().includes(search.toLowerCase()))
    );

    const groupedOptions = useMemo(() => {
        const groups: Record<string, SelectOption[]> = {};
        const noGroup: SelectOption[] = [];
        
        filteredOptions.forEach(opt => {
            if (opt.group) {
                if (!groups[opt.group]) groups[opt.group] = [];
                groups[opt.group].push(opt);
            } else {
                noGroup.push(opt);
            }
        });
        
        return { groups, noGroup };
    }, [filteredOptions]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className={clsx("relative w-full", className)} ref={containerRef}>
            <div 
                className={clsx(
                    "min-h-[42px] px-3 py-1.5 bg-white border rounded-xl cursor-pointer transition-all flex items-center justify-between gap-2",
                    isOpen ? "border-brand-purple ring-1 ring-brand-purple/20 shadow-sm" : "border-slate-200 hover:border-slate-300",
                    disabled && "opacity-50 cursor-not-allowed bg-slate-50"
                )}
                onClick={() => !disabled && setIsOpen(!isOpen)}
            >
                <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
                    {values.length > 0 ? (
                        values.map(val => {
                            const opt = options.find(o => o.value === val) || 
                                        options.find(o => o.label.toLowerCase() === val?.toLowerCase()) ||
                                        options.find(o => o.label.toLowerCase().startsWith(val?.toLowerCase() || ''));
                            return (
                                <span key={val} className={clsx(
                                    "inline-flex items-center gap-1 px-2.5 py-1 font-bold text-[10px] uppercase tracking-widest rounded-lg",
                                    opt ? "bg-brand-purple/10 text-brand-purple" : "bg-rose-50 text-rose-500 border border-rose-100"
                                )}>
                                    {opt ? opt.label : `Unknown: ${val}`}
                                    <button 
                                        type="button"
                                        onClick={(e) => removeValue(e, val)}
                                        className={clsx(
                                            "p-0.5 rounded-full transition-colors ml-1",
                                            opt ? "hover:bg-brand-purple/20" : "hover:bg-rose-100"
                                        )}
                                    >
                                        <X size={10} />
                                    </button>
                                </span>
                            );
                        })
                    ) : (
                        <span className="text-sm text-slate-400 py-1">{placeholder}</span>
                    )}
                </div>
                <ChevronDown size={14} className={clsx("text-slate-400 transition-transform flex-shrink-0", isOpen && "rotate-180")} />
            </div>

            {isOpen && (
                <div className="absolute z-50 w-full mt-2 bg-white border border-slate-100 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                    <div className="p-2 border-b border-slate-50 relative">
                        <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                            type="text"
                            className="w-full pl-8 pr-2 py-1.5 text-sm outline-none bg-slate-50 rounded-lg focus:bg-white focus:ring-1 focus:ring-brand-purple/20 transition-all text-slate-600"
                            placeholder="Search..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            onClick={e => e.stopPropagation()}
                            autoFocus
                        />
                    </div>
                    <div className="max-h-60 overflow-y-auto custom-scrollbar p-1">
                        {values.length > 0 && search === '' && (
                            <button 
                                onClick={(e) => { e.stopPropagation(); onChange([]); }}
                                className="w-full px-3 py-2 text-xs font-bold text-slate-400 hover:text-red-500 hover:bg-red-50 text-left rounded-lg transition-colors mb-1 uppercase tracking-widest"
                            >
                                Clear All Selections
                            </button>
                        )}
                        {filteredOptions.length > 0 ? (
                            <>
                                {Object.entries(groupedOptions.groups).map(([groupName, groupOpts]) => (
                                    <div key={groupName} className="mb-2 last:mb-0">
                                        <div className="px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 bg-slate-50/50 rounded-md mb-1">
                                            {groupName}
                                        </div>
                                        {groupOpts.map(opt => {
                                            const isSelected = values.includes(opt.value);
                                            return (
                                                <button
                                                    type="button"
                                                    key={opt.value}
                                                    className={clsx(
                                                        "w-full px-3 py-2 text-left text-sm rounded-lg cursor-pointer transition-colors flex items-center justify-between",
                                                        isSelected ? "bg-brand-purple/5 text-brand-purple" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                                                    )}
                                                    onMouseDown={(e) => {
                                                        e.stopPropagation();
                                                        e.preventDefault();
                                                        toggleValue(opt.value);
                                                    }}
                                                >
                                                    <span className={clsx(isSelected && "font-bold")}>{opt.label}</span>
                                                    {isSelected && <Check size={14} className="text-brand-purple" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                ))}
                                {groupedOptions.noGroup.map(opt => {
                                    const isSelected = values.includes(opt.value);
                                    return (
                                        <button
                                            type="button"
                                            key={opt.value}
                                            className={clsx(
                                                "w-full px-3 py-2 text-left text-sm rounded-lg cursor-pointer transition-colors flex items-center justify-between",
                                                isSelected ? "bg-brand-purple/5 text-brand-purple" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                                            )}
                                            onMouseDown={(e) => {
                                                e.stopPropagation();
                                                e.preventDefault();
                                                toggleValue(opt.value);
                                            }}
                                        >
                                            <span className={clsx(isSelected && "font-bold")}>{opt.label}</span>
                                            {isSelected && <Check size={14} className="text-brand-purple" />}
                                        </button>
                                    );
                                })}
                            </>
                        ) : (
                            <div className="p-4 text-center text-xs text-slate-400 font-bold uppercase tracking-widest">
                                No results found
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
