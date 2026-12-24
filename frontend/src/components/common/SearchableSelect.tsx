import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, X } from 'lucide-react';
import { clsx } from 'clsx';

export interface SelectOption {
    value: string;
    label: string;
    group?: string;
}

interface Props {
    options: SelectOption[];
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
}

export const SearchableSelect: React.FC<Props> = ({ options, value, onChange, placeholder = 'Select...', disabled, className }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find(o => o.value === value) || 
                           options.find(o => o.label.toLowerCase() === value?.toLowerCase()) ||
                           options.find(o => o.label.toLowerCase().startsWith(value?.toLowerCase() || ''));
    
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
                    "flex flex-col justify-center min-h-[42px] px-3 bg-white border rounded-xl cursor-pointer transition-all",
                    isOpen ? "border-brand-purple ring-1 ring-brand-purple/20 shadow-sm" : "border-slate-200 hover:border-slate-300",
                    disabled && "opacity-50 cursor-not-allowed bg-slate-50"
                )}
                onClick={() => !disabled && setIsOpen(!isOpen)}
            >
                <div className="flex items-center justify-between">
                    {selectedOption ? (
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span className="text-sm font-bold text-slate-700 truncate">{selectedOption.label}</span>
                        </div>
                    ) : value ? (
                        <span className="text-sm font-bold text-rose-500 truncate italic">Unknown ID: {value}</span>
                    ) : (
                        <span className="text-sm text-slate-400">{placeholder}</span>
                    )}
                    <ChevronDown size={14} className={clsx("text-slate-400 transition-transform flex-shrink-0", isOpen && "rotate-180")} />
                </div>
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
                        {filteredOptions.length > 0 ? (
                            <>
                                {Object.entries(groupedOptions.groups).map(([groupName, groupOpts]) => (
                                    <div key={groupName} className="mb-2 last:mb-0">
                                        <div className="px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 bg-slate-50/50 rounded-md mb-1">
                                            {groupName}
                                        </div>
                                        {groupOpts.map(opt => (
                                            <button
                                                type="button"
                                                key={opt.value}
                                                className={clsx(
                                                    "w-full px-3 py-2 text-left text-sm rounded-lg cursor-pointer transition-colors",
                                                    value === opt.value 
                                                        ? "bg-brand-purple text-white font-bold" 
                                                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                                                )}
                                                onMouseDown={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    onChange(opt.value);
                                                    setIsOpen(false);
                                                    setSearch('');
                                                }}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                ))}
                                {groupedOptions.noGroup.map(opt => (
                                    <button
                                        type="button"
                                        key={opt.value}
                                        className={clsx(
                                            "w-full px-3 py-2 text-left text-sm rounded-lg cursor-pointer transition-colors",
                                            value === opt.value 
                                                ? "bg-brand-purple text-white font-bold" 
                                                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                                        )}
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            onChange(opt.value);
                                            setIsOpen(false);
                                            setSearch('');
                                        }}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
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
