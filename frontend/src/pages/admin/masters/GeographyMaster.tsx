import React, { useState } from 'react';
import { Map, Plus, Edit2, Trash2, ChevronDown, ChevronRight, Check, X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { GeographyNode, GeographyType } from '../../../types';
import { clsx } from 'clsx';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';

interface TreeNodeProps {
    node: GeographyNode;
    level: number;
    onAdd: (parentId: string, parentType: GeographyType, name: string) => void;
    onEdit: (id: string, newName: string) => void;
    onDelete: (id: string) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({ node, level, onAdd, onEdit, onDelete }) => {
    const [expanded, setExpanded] = useState(level < 2); // expand root and zones by default
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(node.name);
    const [isAddingChild, setIsAddingChild] = useState(false);
    const [addChildValue, setAddChildValue] = useState('');

    const hasChildren = node.children && node.children.length > 0;

    const handleSaveEdit = () => {
        if (editValue.trim() && editValue !== node.name) {
            onEdit(node.id, editValue);
        } else {
            setEditValue(node.name); 
        }
        setIsEditing(false);
    };

    const handleSaveChild = () => {
        if (addChildValue.trim()) {
            onAdd(node.id, node.type, addChildValue);
            setExpanded(true);
        }
        setIsAddingChild(false);
        setAddChildValue('');
    };

    return (
        <React.Fragment>
            <tr className="group hover:bg-slate-50/50 transition-colors border-b border-slate-50 last:border-0">
                <td className="px-6 py-4">
                    <div className="flex items-center gap-3" style={{ paddingLeft: `${level * 2}rem` }}>
                        <div 
                            onClick={() => setExpanded(!expanded)}
                            className="w-6 flex items-center justify-center cursor-pointer text-slate-300 hover:text-brand-purple transition-colors"
                        >
                            {hasChildren ? (expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />) : null}
                        </div>
                        <div className={clsx(
                            "w-8 h-8 flex-shrink-0 rounded-lg flex items-center justify-center text-[10px] font-black shadow-sm border",
                            node.type === 'zone' ? "bg-brand-black text-white border-brand-black" : 
                            node.type === 'region' ? "bg-brand-purple/10 text-brand-purple border-brand-purple/20" : 
                            "bg-slate-100 text-slate-400 border-slate-200"
                        )}>
                            {node.type.charAt(0).toUpperCase()}
                        </div>
                        {isEditing ? (
                            <input
                                autoFocus
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSaveEdit();
                                    if (e.key === 'Escape') { setIsEditing(false); setEditValue(node.name); }
                                }}
                                className="bg-white border border-brand-purple rounded px-2 py-1 text-xs font-bold focus:outline-none shadow-sm min-w-[200px]"
                            />
                        ) : (
                            <div>
                                <p className={clsx(
                                    "text-sm font-bold tracking-tight",
                                    node.type === 'zone' ? "text-slate-900" : "text-slate-600"
                                )}>{node.name}</p>
                                <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{node.type}</p>
                            </div>
                        )}
                    </div>
                </td>
                <td className="px-6 py-4 text-right">
                    {isEditing ? (
                        <div className="flex items-center justify-end gap-2">
                            <button onClick={handleSaveEdit} className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-all">
                                <Check size={16} />
                            </button>
                            <button onClick={() => { setIsEditing(false); setEditValue(node.name); }} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded transition-all">
                                <X size={16} />
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            {node.type !== 'depot' && (
                                <button 
                                    onClick={() => { setIsAddingChild(true); setExpanded(true); }}
                                    className="p-1.5 text-[10px] font-bold text-brand-purple hover:bg-brand-purple/10 rounded uppercase tracking-wider flex items-center gap-1"
                                >
                                    <Plus size={12} /> Add {node.type === 'zone' ? 'Region' : 'Depot'}
                                </button>
                            )}
                            <button 
                                onClick={() => setIsEditing(true)}
                                className="p-1.5 text-slate-300 hover:text-brand-purple hover:bg-brand-purple/10 rounded transition-all"
                            >
                                <Edit2 size={14} />
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); onDelete(node.id); }}
                                className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded transition-all"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    )}
                </td>
            </tr>

            {isAddingChild && (
                <tr className="bg-brand-purple/5 border-b border-brand-purple/10">
                    <td className="px-6 py-3">
                        <div className="flex items-center gap-3" style={{ paddingLeft: `${(level + 1) * 2}rem` }}>
                            <div className="w-6" /> 
                            <div className="w-8 h-8 flex-shrink-0 bg-white text-brand-purple border border-brand-purple/20 rounded-lg flex items-center justify-center text-[10px] font-black">
                                +
                            </div>
                            <input
                                autoFocus
                                placeholder={`Enter ${node.type === 'zone' ? 'Region' : 'Depot'} name...`}
                                value={addChildValue}
                                onChange={(e) => setAddChildValue(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSaveChild();
                                    if (e.key === 'Escape') { setIsAddingChild(false); setAddChildValue(''); }
                                }}
                                className="flex-1 bg-white border border-brand-purple/30 rounded-lg px-3 py-2 text-xs font-bold focus:outline-none shadow-sm"
                            />
                        </div>
                    </td>
                    <td className="px-6 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                            <button onClick={handleSaveChild} className="px-3 py-1.5 bg-brand-purple text-white text-[10px] font-bold uppercase tracking-wider rounded-md hover:bg-brand-purple/90 transition-all shadow-sm">
                                Save
                            </button>
                            <button onClick={() => { setIsAddingChild(false); setAddChildValue(''); }} className="px-3 py-1.5 text-slate-500 text-[10px] font-bold uppercase tracking-wider hover:bg-slate-100 rounded-md transition-all">
                                Cancel
                            </button>
                        </div>
                    </td>
                </tr>
            )}

            {expanded && hasChildren && node.children!.map((child) => (
                <TreeNode 
                    key={child.id} 
                    node={child} 
                    level={level + 1} 
                    onAdd={onAdd}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </React.Fragment>
    );
};

export const GeographyMaster: React.FC = () => {
    const { geography, saveGeography } = useApp();
    const [isAddingRoot, setIsAddingRoot] = useState(false);
    const [addRootValue, setAddRootValue] = useState('');

    const handleAdd = (parentId: string | null, parentType: GeographyType | null, name: string) => {
        if (!name.trim()) return;
        const childType = parentType === null ? 'zone' : (parentType === 'zone' ? 'region' : 'depot');
        const newNode: GeographyNode = {
            id: `${childType}-${Date.now()}`,
            name: name.trim(),
            type: childType,
            children: []
        };
        if (parentId === null) {
            saveGeography([...geography, newNode]);
            return;
        }
        const mapper = (nodes: GeographyNode[]): GeographyNode[] => {
            return nodes.map(node => {
                if (node.id === parentId) {
                    return { ...node, children: [...(node.children || []), newNode] };
                }
                if (node.children) {
                    return { ...node, children: mapper(node.children) };
                }
                return node;
            });
        };
        saveGeography(mapper(geography));
    };

    const handleEdit = (id: string, name: string) => {
        if (!name.trim()) return;
        const mapper = (nodes: GeographyNode[]): GeographyNode[] => {
            return nodes.map(node => {
                if (node.id === id) {
                    return { ...node, name: name.trim() };
                }
                if (node.children) {
                    return { ...node, children: mapper(node.children) };
                }
                return node;
            });
        };
        saveGeography(mapper(geography));
    };

    const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

    const handleDelete = async () => {
        if (!deleteTargetId) return;
        const id = deleteTargetId;
        
        const filterer = (nodes: GeographyNode[]): GeographyNode[] => {
            return nodes.filter(node => node.id !== id).map(node => ({
                ...node,
                children: node.children ? filterer(node.children) : []
            }));
        };

        const result = filterer(geography);
        await saveGeography(result);
        setDeleteTargetId(null);
    };

    const confirmDelete = (id: string) => setDeleteTargetId(id);

    const handleSaveRoot = () => {
        if (addRootValue.trim()) {
            handleAdd(null, null, addRootValue);
        }
        setIsAddingRoot(false);
        setAddRootValue('');
    };

    return (
        <div className="animate-in space-y-8">
            <div className="flex items-end justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2 uppercase tracking-tighter">Geography Master</h2>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">Manage Zones, Regions, and Depots Hierarchy <Map size={14} /></p>
                </div>
                <button 
                    onClick={() => setIsAddingRoot(true)}
                    className="px-6 py-3 bg-brand-black text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2 shadow-lg"
                >
                    <Plus size={18} /> Add Root Zone
                </button>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden min-h-[500px]">
                <table className="w-full text-left border-collapse table-auto">
                    <thead className="bg-slate-50/50 border-b border-slate-100">
                        <tr>
                            <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Geography Hierarchy</th>
                            <th className="w-64 px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 font-sans">
                        {isAddingRoot && (
                            <tr className="bg-brand-purple/5">
                                <td className="px-10 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-6" /> 
                                        <div className="w-8 h-8 flex-shrink-0 bg-white text-brand-purple border border-brand-purple/20 rounded-lg flex items-center justify-center text-[10px] font-black">
                                            Z
                                        </div>
                                        <input
                                            autoFocus
                                            placeholder="Enter Root Zone name..."
                                            value={addRootValue}
                                            onChange={(e) => setAddRootValue(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') handleSaveRoot();
                                                if (e.key === 'Escape') { setIsAddingRoot(false); setAddRootValue(''); }
                                            }}
                                            className="flex-1 bg-white border border-brand-purple rounded-lg px-4 py-2 text-sm font-bold focus:outline-none shadow-sm max-w-sm"
                                        />
                                    </div>
                                </td>
                                <td className="px-10 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button onClick={handleSaveRoot} className="p-2 bg-brand-purple text-white rounded-lg shadow-md hover:scale-105 transition-all"><Check size={18} /></button>
                                        <button onClick={() => setIsAddingRoot(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg"><X size={18} /></button>
                                    </div>
                                </td>
                            </tr>
                        )}
                        {geography.map(node => (
                            <TreeNode 
                                key={node.id} 
                                node={node} 
                                level={0} 
                                onAdd={handleAdd}
                                onEdit={handleEdit}
                                onDelete={confirmDelete}
                            />
                        ))}
                        {geography.length === 0 && !isAddingRoot && (
                             <tr>
                                <td colSpan={2} className="px-10 py-20 text-center">
                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">No geography data defined</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <ConfirmDialog 
                isOpen={!!deleteTargetId}
                title="Delete Geography Node"
                message="Are you sure you want to permanently delete this geography item and all its sub-items? This cannot be undone."
                onConfirm={handleDelete}
                onCancel={() => setDeleteTargetId(null)}
            />
        </div>
    );
};
