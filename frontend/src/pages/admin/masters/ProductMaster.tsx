import React, { useState } from 'react';
import { Box, Plus, Search, Layers, Trash2, Edit3, Check, X, AlertCircle } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { Category, Product } from '../../../types';
import { clsx } from 'clsx';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { apiClient } from '../../../lib/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const mapBackendProduct = (p: any): Product => ({
    id: p.id,
    productCode: p.id.slice(0, 6).toUpperCase(),
    description: p.name,
    categoryId: p.category_id,
});

export const ProductMaster: React.FC = () => {
    const { products: contextProducts, categories: contextCategories, subtypes, refreshMasters } = useApp();
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    
    // Inline editing states
    const [editingProductId, setEditingProductId] = useState<string | null>(null);
    const [editDesc, setEditDesc] = useState('');
    const [editCatId, setEditCatId] = useState('');
    const [editSubId, setEditSubId] = useState('none');
    const [editError, setEditError] = useState<string | null>(null);

    // Inline adding states
    const [isAdding, setIsAdding] = useState(false);
    const [newDesc, setNewDesc] = useState('');
    const [newCatId, setNewCatId] = useState('');
    const [newSubId, setNewSubId] = useState('none');
    const [addError, setAddError] = useState<string | null>(null);

    // Delete states
    const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

    const { data: apiCategories = [] } = useQuery<Category[]>({
        queryKey: ['categories'],
        queryFn: async () => {
            try {
                const { data } = await apiClient.get('/product-master/categories');
                return data.map((c: any) => ({ id: c.id, name: c.name }));
            } catch (error) {
                console.warn('Backend categories failed, using context fallback:', error);
                return [];
            }
        },
    });

    const { data: apiProducts = [] } = useQuery<Product[]>({
        queryKey: ['products'],
        queryFn: async () => {
            try {
                const { data: cats } = await apiClient.get('/product-master/categories');
                const allProducts = await Promise.all(
                    cats.map((category: any) =>
                        apiClient
                            .get(`/product-master/categories/${category.id}/products`)
                            .then((response) => response.data.map(mapBackendProduct))
                    )
                );
                return allProducts.flat();
            } catch (error) {
                console.warn('Backend products failed, using context fallback:', error);
                return [];
            }
        },
    });

    const categories = apiCategories.length > 0 ? apiCategories : contextCategories;
    const products = apiProducts.length > 0 ? apiProducts : contextProducts;

    const addProduct = useMutation({
        mutationFn: (data: { name: string; categoryId: string }) =>
            apiClient.post('/product-master/products', data).then(r => r.data),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['products'] });
            await refreshMasters();
        },
        onError: (error) => console.warn('Backend add product failed:', error),
    });

    const deactivateProduct = useMutation({
        mutationFn: (id: string) =>
            apiClient.patch(`/product-master/products/${id}/deactivate`).then(r => r.data),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['products'] });
            await refreshMasters();
        },
        onError: (error) => console.warn('Backend deactivate product failed:', error),
    });

    const handleDeleteProduct = async () => {
        if (!deleteTargetId) return;
        console.log('UI: Executing delete for product', deleteTargetId);
        await deactivateProduct.mutateAsync(deleteTargetId);
        setDeleteTargetId(null);
    };
    
    const confirmDelete = (id: string) => setDeleteTargetId(id);

    const handleSaveNew = async () => {
        if (!newDesc.trim()) return;
        if (!newCatId) {
            setAddError('Please select a category');
            return;
        }

        // Check for duplicate name
        const exists = products.some(p => p.description.toLowerCase() === newDesc.trim().toLowerCase());
        if (exists) {
            setAddError('Product with this name already exists');
            return;
        }
        
        await addProduct.mutateAsync({ name: newDesc.trim(), categoryId: newCatId });
        setIsAdding(false);
        setNewDesc('');
        setAddError(null);
    };

    const handleSaveEdit = (_id: string) => {
        if (!editDesc.trim()) return;
        console.warn('Product edit skipped: backend Phase 1 does not expose a product update endpoint.');
        setEditingProductId(null);
        setEditError(null);
    };

    const filteredProducts = products.filter(p => 
        (p.description?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (p.productCode || '').includes(searchTerm)
    );

    return (
        <div className="animate-in space-y-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-2 uppercase tracking-tighter">Product Master</h2>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 mt-2">Manage Products, Attributes, and Classifications <Box size={14} /></p>
                </div>
                <div className="flex gap-4">
                    <div className="flex items-center gap-4 bg-white p-2 border border-slate-200 rounded-2xl shadow-sm">
                        <Search className="text-slate-300 ml-2" size={18} />
                        <input 
                            type="text" 
                            className="bg-transparent outline-none text-sm font-bold w-48 text-slate-700 placeholder:text-slate-300" 
                            placeholder="Search products..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button 
                        onClick={() => { 
                            setIsAdding(true); 
                            setAddError(null);
                            if (categories.length > 0 && !newCatId) setNewCatId(categories[0].id); 
                        }}
                        className="px-6 py-3 bg-brand-black text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2 shadow-lg"
                    >
                        <Plus size={18} /> Add Product
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden min-h-[500px]">
                <table className="w-full text-left border-collapse table-auto">
                    <thead className="bg-slate-50/50 text-[10px] text-slate-400 font-black uppercase tracking-widest border-b border-slate-100">
                        <tr>
                            <th className="w-32 px-10 py-6">Code</th>
                            <th className="px-6 py-6 font-black w-[400px]">Description</th>
                            <th className="px-6 py-6 w-48">Category</th>
                            <th className="px-6 py-6 w-40">Subtype</th>
                            <th className="w-40 px-10 py-6 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 font-sans">
                        {isAdding && (
                            <tr className="bg-brand-purple/5 border-b border-brand-purple/10 animate-in slide-in-from-top-1 duration-200 text-slate-900">
                                <td className="px-10 py-4 text-sm font-black text-brand-purple">#AUTO</td>
                                <td className="px-6 py-4">
                                    <div className="relative">
                                        <input 
                                            autoFocus
                                            placeholder="Enter SKU description..."
                                            value={newDesc}
                                            onChange={(e) => { setNewDesc(e.target.value); setAddError(null); }}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSaveNew()}
                                            className={clsx(
                                                "w-full bg-white border rounded-xl px-4 py-2.5 text-sm font-bold focus:outline-none shadow-sm transition-all",
                                                addError ? "border-red-500 ring-2 ring-red-500/10" : "border-brand-purple"
                                            )}
                                        />
                                        {addError && (
                                            <div className="absolute top-full left-0 mt-1 flex items-center gap-1 text-[9px] font-black text-red-500 uppercase tracking-widest animate-in slide-in-from-top-1">
                                                <AlertCircle size={10} /> {addError}
                                            </div>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <select 
                                        value={newCatId}
                                        onChange={(e) => setNewCatId(e.target.value)}
                                        className="w-full min-w-[150px] max-w-[200px] truncate bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-black uppercase tracking-widest focus:border-brand-purple focus:outline-none shadow-sm"
                                    >
                                        <option value="" disabled>Select Category</option>
                                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </td>
                                <td className="px-6 py-4">
                                    <select 
                                        value={newSubId}
                                        onChange={(e) => setNewSubId(e.target.value)}
                                        className="w-full min-w-[120px] max-w-[180px] truncate bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-black uppercase tracking-widest focus:border-brand-purple focus:outline-none shadow-sm"
                                    >
                                        {subtypes.map(s => <option key={s.id} value={s.id}>{s.name || 'None'}</option>)}
                                    </select>
                                </td>
                                <td className="px-10 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button onClick={handleSaveNew} className="p-2.5 bg-brand-purple text-white rounded-xl shadow-md hover:scale-105 transition-transform"><Check size={18} /></button>
                                        <button onClick={() => setIsAdding(false)} className="p-2.5 text-slate-400 hover:bg-white hover:shadow-sm rounded-xl transition-all border border-transparent"><X size={18} /></button>
                                    </div>
                                </td>
                            </tr>
                        )}

                        {filteredProducts.length === 0 && !isAdding && (
                             <tr>
                                <td colSpan={5} className="px-10 py-20 text-center">
                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">No products found for "{searchTerm}"</p>
                                </td>
                            </tr>
                        )}

                        {filteredProducts.map(product => {
                            const isEditing = editingProductId === product.id;
                            const catName = categories.find(c => c.id === product.categoryId)?.name || 'Uncategorized';
                            const subName = subtypes.find(s => s.id === product.subtype)?.name || 'None';

                            return (
                                <tr key={product.id} className="group hover:bg-slate-50 transition-all border-b border-slate-50">
                                    <td className="px-10 py-6 text-sm font-black text-brand-purple tracking-wider">#{product.productCode}</td>
                                    <td className="px-6 py-6">
                                        {isEditing ? (
                                            <div className="relative">
                                                <input 
                                                    autoFocus
                                                    value={editDesc}
                                                    onChange={(e) => { setEditDesc(e.target.value); setEditError(null); }}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(product.id)}
                                                    className={clsx(
                                                        "w-full bg-white border rounded-xl px-4 py-2 text-sm font-bold focus:outline-none shadow-sm",
                                                        editError ? "border-red-500" : "border-brand-purple"
                                                    )}
                                                />
                                                {editError && (
                                                    <p className="absolute top-full left-0 mt-0.5 text-[8px] font-black text-red-500 uppercase tracking-widest">{editError}</p>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="max-w-[450px]">
                                                <p className="text-sm font-bold text-slate-900 leading-none mb-1 uppercase tracking-tight truncate">{product.description}</p>
                                                {product.alias && <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">{product.alias}</p>}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-6 font-sans">
                                        {isEditing ? (
                                            <select 
                                                value={editCatId}
                                                onChange={(e) => setEditCatId(e.target.value)}
                                                className="w-full min-w-[150px] max-w-[200px] truncate bg-white border border-brand-purple rounded-xl px-3 py-2 text-[10px] font-black uppercase tracking-widest focus:outline-none shadow-sm"
                                            >
                                                <option value="" disabled>Select Category</option>
                                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                            </select>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-purple/5 text-brand-purple rounded-full text-[10px] font-black uppercase tracking-widest border border-brand-purple/10 w-fit">
                                                <Layers size={10} /> {catName}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-6">
                                        {isEditing ? (
                                            <select 
                                                value={editSubId}
                                                onChange={(e) => setEditSubId(e.target.value)}
                                                className="w-full min-w-[120px] max-w-[180px] truncate bg-white border border-brand-purple rounded-xl px-3 py-2 text-[10px] font-black uppercase tracking-widest focus:outline-none shadow-sm"
                                            >
                                                {subtypes.map(s => <option key={s.id} value={s.id}>{s.name || 'None'}</option>)}
                                            </select>
                                        ) : (
                                            subName !== 'None' && subName !== 'None / Blank' ? (
                                                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100/50 px-3 py-1 rounded-full border border-slate-100">
                                                    {subName}
                                                </span>
                                            ) : (
                                                <span className="text-[10px] font-black text-slate-200 uppercase tracking-widest italic ml-3">—</span>
                                            )
                                        )}
                                    </td>
                                    <td className="px-10 py-6 text-right">
                                        {isEditing ? (
                                           <div className="flex items-center justify-end gap-2">
                                                <button onClick={() => handleSaveEdit(product.id)} className="p-2 bg-brand-purple text-white rounded-xl shadow-md">
                                                    <Check size={16} />
                                                </button>
                                                <button onClick={() => setEditingProductId(null)} className="p-2 text-slate-400 hover:bg-white hover:shadow-sm rounded-xl">
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => { 
                                                        setEditingProductId(product.id); 
                                                        setEditDesc(product.description); 
                                                        setEditCatId(product.categoryId);
                                                        setEditSubId(product.subtype || 'none');
                                                        setEditError(null); 
                                                    }}
                                                    className="p-2.5 text-slate-300 hover:text-brand-purple hover:bg-white hover:border-slate-100 border border-transparent rounded-xl transition-all"
                                                >
                                                    <Edit3 size={16} />
                                                </button>
                                                <button onClick={(e) => { e.stopPropagation(); confirmDelete(product.id); }} className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <ConfirmDialog 
                isOpen={!!deleteTargetId}
                title="Delete Product"
                message="Are you sure you want to permanently delete this product? This action cannot be undone."
                onConfirm={handleDeleteProduct}
                onCancel={() => setDeleteTargetId(null)}
            />
        </div>
    );
};
