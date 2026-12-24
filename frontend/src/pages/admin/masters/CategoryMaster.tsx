import React, { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, ChevronDown, ChevronRight, Check, X, Box, Layers, Search, Link as LinkIcon, Sparkles } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { Category, Product, Subtype } from '../../../types';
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

// --- Components ---

interface ProductRowProps {
    product: Product;
    subtypes: Subtype[];
    onEdit: (id: string, newDesc: string) => void;
    onDelete: (id: string) => void;
}

const ProductRow: React.FC<ProductRowProps> = ({ product, subtypes = [], onEdit, onDelete }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(product.description || '');

    const handleSave = () => {
        if (editValue.trim() && editValue !== product.description) {
            onEdit(product.id, editValue);
        }
        setIsEditing(false);
    };

    const subtype = subtypes.find(s => s.id === product.subtype);
    const hasValidSubtype = subtype && subtype.id !== 'none' && subtype.name && subtype.name.toLowerCase() !== 'blank';

    return (
        <tr className="bg-slate-50/10 border-b border-slate-50 group transition-colors">
            <td className="px-10 py-3 pl-20" colSpan={2}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white border border-slate-200 text-slate-400 rounded-lg flex items-center justify-center text-[10px] font-black group-hover:bg-brand-purple group-hover:text-white transition-all shadow-sm">
                            P
                        </div>
                        {isEditing ? (
                            <input 
                                autoFocus
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                                onBlur={handleSave}
                                className="w-80 bg-white border border-brand-purple rounded-lg px-3 py-1.5 text-xs font-bold focus:outline-none shadow-sm font-sans"
                            />
                        ) : (
                            <div className="flex items-center gap-4">
                                <div>
                                    <p className="text-xs font-bold text-slate-700 font-sans">{product.description || 'No Description'}</p>
                                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">#{product.productCode || '---'}</p>
                                </div>
                                {hasValidSubtype && (
                                    <span className="text-[9px] font-black uppercase tracking-widest bg-slate-100 text-slate-400 px-2 py-0.5 rounded-full border border-slate-200">
                                        {subtype.name}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={(e) => { e.stopPropagation(); setIsEditing(true); }} className="p-2 text-slate-300 hover:text-brand-purple hover:bg-brand-purple/10 rounded-lg transition-all">
                            <Edit2 size={14} />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); onDelete(product.id); }} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                            <Trash2 size={14} />
                        </button>
                    </div>
                </div>
            </td>
        </tr>
    );
};

// --- Main Page ---

export const CategoryMaster: React.FC = () => {
    const {
        categories: contextCategories = [],
        subtypes = [],
        products: contextProducts = [],
        refreshMasters,
    } = useApp();
    const queryClient = useQueryClient();
    const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});
    
    // UI states
    const [isAddingCat, setIsAddingCat] = useState(false);
    const [newCatName, setNewCatName] = useState('');
    const [editingCatId, setEditingCatId] = useState<string | null>(null);
    const [editCatValue, setEditCatValue] = useState('');

    const [addingProdInCat, setAddingProdInCat] = useState<string | null>(null);
    const [prodSearchQuery, setProdSearchQuery] = useState('');
    const [newProdSubtype, setNewProdSubtype] = useState('none');
    const [searchActiveIdx, setSearchActiveIdx] = useState(-1);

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

    const addCategory = useMutation({
        mutationFn: (data: { name: string }) =>
            apiClient.post('/product-master/categories', data).then(r => r.data),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['categories'] });
            await refreshMasters();
        },
        onError: (error) => console.warn('Backend add category failed:', error),
    });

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

    const toggleCat = (id: string) => setExpandedCats(prev => ({ ...prev, [id]: !prev[id] }));

    const searchResults = useMemo(() => {
        if (!prodSearchQuery.trim() || !products) return [];
        return products
            .filter(p => p && p.categoryId !== addingProdInCat)
            .filter(p => {
                const query = prodSearchQuery.toLowerCase();
                return (p.description?.toLowerCase().includes(query) || 
                        p.productCode?.includes(prodSearchQuery));
            })
            .slice(0, 5);
    }, [products, prodSearchQuery, addingProdInCat]);

    React.useEffect(() => {
        if (searchResults.length > 0) setSearchActiveIdx(0);
        else setSearchActiveIdx(-1);
    }, [searchResults]);

    const handleAddCategory = async () => {
        if (newCatName.trim()) {
            await addCategory.mutateAsync({ name: newCatName.trim() });
        }
        setIsAddingCat(false);
        setNewCatName('');
    };

    const handleSaveCatEdit = (id: string) => {
        if (editCatValue.trim()) {
            console.warn(`Category edit skipped for ${id}: backend Phase 1 does not expose a category update endpoint.`);
        }
        setEditingCatId(null);
    };

    const handleLinkProduct = (prodId: string, catId: string) => {
        console.warn(`Product link skipped for ${prodId} -> ${catId}: backend Phase 1 does not expose a product category update endpoint.`);
        setAddingProdInCat(null);
        setProdSearchQuery('');
    };

    const handleCreateProduct = async (catId: string) => {
        if (prodSearchQuery.trim()) {
            await addProduct.mutateAsync({ name: prodSearchQuery.trim(), categoryId: catId });
            setExpandedCats(prev => ({ ...prev, [catId]: true }));
        }
        setAddingProdInCat(null);
        setProdSearchQuery('');
        setNewProdSubtype('none');
    };

    const handleSearchKeyDown = (e: React.KeyboardEvent, catId: string) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSearchActiveIdx(prev => (prev + 1) % searchResults.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSearchActiveIdx(prev => (prev - 1 + searchResults.length) % searchResults.length);
        } else if (e.key === 'Enter') {
            if (searchActiveIdx >= 0 && searchActiveIdx < searchResults.length) {
                handleLinkProduct(searchResults[searchActiveIdx].id, catId);
            } else {
                handleCreateProduct(catId);
            }
        } else if (e.key === 'Escape') {
            setAddingProdInCat(null);
            setProdSearchQuery('');
        }
    };

    const handleEditProduct = (id: string, desc: string) => {
        console.warn(`Product edit skipped for ${id} (${desc}): backend Phase 1 does not expose a product update endpoint.`);
    };

    const [deleteTargetCatId, setDeleteTargetCatId] = useState<string | null>(null);
    const [deleteTargetProdId, setDeleteTargetProdId] = useState<string | null>(null);

    const handleDeleteProduct = async () => {
        if (!deleteTargetProdId) return;
        const id = deleteTargetProdId;
        await deactivateProduct.mutateAsync(id);
        setDeleteTargetProdId(null);
    };

    const handleDeleteCategory = async () => {
        if (!deleteTargetCatId) return;
        console.warn(`Category delete skipped for ${deleteTargetCatId}: backend Phase 1 does not expose a category delete endpoint.`);
        setDeleteTargetCatId(null);
    };

    return (
        <div className="animate-in space-y-8">
            <div className="flex items-end justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase tracking-tighter">Category Master</h2>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 mt-2">Manage Brand Categories, Product Mappings, and Catalog Hierarchy <Layers size={14} /></p>
                </div>
                <button 
                    onClick={() => setIsAddingCat(true)}
                    className="px-6 py-3 bg-brand-black text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2 shadow-lg"
                >
                    <Plus size={18} /> Add Category
                </button>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden min-h-[500px]">
                <table className="w-full text-left table-auto border-collapse">
                    <thead className="bg-slate-50/50 border-b border-slate-100">
                        <tr>
                            <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category / Core Products</th>
                            <th className="w-80 px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 font-sans">
                        {isAddingCat && (
                            <tr className="bg-brand-purple/5">
                                <td className="px-10 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-white border border-brand-purple/20 text-brand-purple rounded-xl flex items-center justify-center text-xs font-black shadow-sm">
                                            +
                                        </div>
                                        <input 
                                            autoFocus
                                            placeholder="Enter category name..."
                                            value={newCatName}
                                            onChange={(e) => setNewCatName(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                                            className="flex-1 max-w-sm bg-white border border-brand-purple rounded-xl px-4 py-2 text-sm font-bold focus:outline-none shadow-sm"
                                        />
                                    </div>
                                </td>
                                <td className="px-10 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button onClick={handleAddCategory} className="p-2 bg-brand-purple text-white rounded-lg shadow-md hover:scale-105 transition-all"><Check size={18} /></button>
                                        <button onClick={() => setIsAddingCat(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg"><X size={18} /></button>
                                    </div>
                                </td>
                            </tr>
                        )}

                        {(categories || []).map(cat => {
                            const isExpanded = expandedCats[cat.id];
                            const isEditing = editingCatId === cat.id;
                            const catProducts = (products || []).filter(p => p && p.categoryId === cat.id);

                            return (
                                <React.Fragment key={cat.id}>
                                    <tr 
                                        onClick={(e) => {
                                            if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('input') || (e.target as HTMLElement).closest('select')) return;
                                            toggleCat(cat.id);
                                        }}
                                        className="group hover:bg-slate-50 transition-colors cursor-pointer border-b border-slate-50"
                                    >
                                        <td className="px-10 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="p-1 text-slate-300 group-hover:text-brand-purple transition-colors">
                                                    {isExpanded ? <ChevronDown size={18} strokeWidth={3} /> : <ChevronRight size={18} strokeWidth={3} />}
                                                </div>
                                                <div className={clsx(
                                                    "w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-black transition-all shadow-md",
                                                    isExpanded ? "bg-brand-purple text-white" : "bg-brand-purple/10 text-brand-purple group-hover:bg-brand-purple group-hover:text-white"
                                                )}>
                                                    {cat.name?.charAt(0) || '?'}
                                                </div>
                                                {isEditing ? (
                                                    <input 
                                                        autoFocus
                                                        value={editCatValue}
                                                        onChange={(e) => setEditCatValue(e.target.value)}
                                                        onKeyDown={(e) => e.key === 'Enter' && handleSaveCatEdit(cat.id)}
                                                        onBlur={() => handleSaveCatEdit(cat.id)}
                                                        className="flex-1 max-w-sm bg-white border border-brand-purple rounded-xl px-4 py-2.5 text-sm font-black focus:outline-none shadow-sm font-sans"
                                                    />
                                                ) : (
                                                    <div>
                                                        <p className="text-sm font-black text-slate-900 leading-none mb-1 uppercase tracking-tight">{cat.name || 'Untitled'}</p>
                                                        <p className="text-[10px] font-extrabold text-brand-purple/60 uppercase tracking-widest">{catProducts.length} Items Listed</p>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-10 py-6 text-right">
                                            <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => { setAddingProdInCat(cat.id); setExpandedCats(p=>({...p, [cat.id]: true})); }}
                                                    className="px-4 py-2 text-[10px] font-black text-brand-purple bg-brand-purple/5 hover:bg-brand-purple/10 rounded-xl uppercase tracking-widest flex items-center gap-2 border border-brand-purple/10 transition-all shadow-sm"
                                                >
                                                    <Plus size={14} /> Add Product
                                                </button>
                                                <button 
                                                    onClick={() => { setEditingCatId(cat.id); setEditCatValue(cat.name); }}
                                                    className="p-2.5 text-slate-300 hover:text-brand-purple hover:bg-white hover:shadow-sm rounded-xl transition-all border border-transparent hover:border-slate-100"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button 
                                                  onClick={(e) => { e.stopPropagation(); setDeleteTargetCatId(cat.id); }}
                                                  className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all border border-transparent"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>

                                    {isExpanded && (
                                        <React.Fragment>
                                            {addingProdInCat === cat.id && (
                                                <tr className="bg-brand-purple/[0.02]">
                                                    <td className="px-10 py-4 pl-20" colSpan={2}>
                                                        <div className="relative max-w-2xl bg-white p-4 rounded-2xl border border-brand-purple/20 shadow-xl animate-in zoom-in-95 duration-200">
                                                            <div className="flex items-center gap-4 mb-2">
                                                                <div className="w-8 h-8 bg-brand-purple text-white rounded-lg flex items-center justify-center">
                                                                    <Search size={16} />
                                                                </div>
                                                                <input 
                                                                    autoFocus
                                                                    placeholder="Search Product Master by name or code..."
                                                                    value={prodSearchQuery}
                                                                    onChange={(e) => setProdSearchQuery(e.target.value)}
                                                                    onKeyDown={(e) => handleSearchKeyDown(e, cat.id)}
                                                                    className="flex-1 bg-transparent border-none outline-none text-xs font-bold text-slate-700"
                                                                />
                                                                <button onClick={() => setAddingProdInCat(null)} className="p-1.5 text-slate-400 hover:bg-slate-50 rounded-lg"><X size={16} /></button>
                                                            </div>

                                                            {/* Search Results / Create Mode */}
                                                            <div className="space-y-1 mt-3">
                                                                {searchResults.map((p, idx) => (
                                                                    <button 
                                                                        key={p.id}
                                                                        onClick={() => handleLinkProduct(p.id, cat.id)}
                                                                        className={clsx(
                                                                            "w-full text-left px-3 py-2 border border-transparent rounded-xl flex items-center justify-between transition-all group/res",
                                                                            searchActiveIdx === idx ? "bg-brand-purple/10 border-brand-purple/20" : "hover:bg-brand-purple/5 hover:border-brand-purple/10"
                                                                        )}
                                                                    >
                                                                        <div>
                                                                            <p className={clsx("text-xs font-bold leading-none", searchActiveIdx === idx ? "text-brand-purple" : "text-slate-700")}>{p.description || 'Unknown Product'}</p>
                                                                            <p className="text-[9px] font-black text-slate-300 uppercase mt-1">CODE: {p.productCode || '---'}</p>
                                                                        </div>
                                                                        <LinkIcon size={14} className={clsx("transition-colors", searchActiveIdx === idx ? "text-brand-purple" : "text-slate-200 group-hover:text-brand-purple")} />
                                                                    </button>
                                                                ))}

                                                                {prodSearchQuery.trim() && (
                                                                    <div className="pt-3 mt-2 border-t border-slate-50">
                                                                        <div className="flex items-center justify-between gap-4 p-3 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                                                                            <div className="flex items-center gap-3">
                                                                                <Sparkles size={14} className="text-brand-yellow" />
                                                                                <div>
                                                                                    <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">Create as new Product</p>
                                                                                    <p className="text-xs font-bold text-slate-700 leading-none font-sans">"{prodSearchQuery}"</p>
                                                                                </div>
                                                                            </div>
                                                                            <div className="flex items-center gap-2">
                                                                                <select 
                                                                                    value={newProdSubtype} 
                                                                                    onChange={(e) => setNewProdSubtype(e.target.value)}
                                                                                    className="bg-white text-[9px] font-black uppercase tracking-widest px-2 py-1.5 rounded-lg border border-slate-200 outline-none text-slate-500 cursor-pointer shadow-sm"
                                                                                >
                                                                                    {(subtypes || []).map(s => {
                                                                                        const name = s.name || 'Unknown';
                                                                                        return <option key={s.id} value={s.id}>{name.replace('None / Blank', 'No Subtype')}</option>
                                                                                    })}
                                                                                </select>
                                                                                <button 
                                                                                    onClick={() => handleCreateProduct(cat.id)}
                                                                                    className="px-4 py-2 bg-brand-purple text-white text-[9px] font-black uppercase tracking-widest rounded-lg shadow-sm hover:scale-105 transition-all"
                                                                                >
                                                                                    Create
                                                                                </button>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {!prodSearchQuery.trim() && (
                                                                    <div className="py-8 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                                                                        <Box size={20} className="mx-auto text-slate-300 mb-2 opacity-20" />
                                                                        <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Start typing to find or create products</p>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                            {catProducts.map(p => (
                                                <ProductRow 
                                                    key={p.id} 
                                                    product={p} 
                                                    subtypes={subtypes}
                                                    onEdit={handleEditProduct} 
                                                    onDelete={(id) => setDeleteTargetProdId(id)} 
                                                />
                                            ))}
                                            {catProducts.length === 0 && !addingProdInCat && (
                                                <tr>
                                                    <td colSpan={2} className="px-10 py-10 text-center bg-slate-50/20">
                                                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">No products assigned to this category</p>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <ConfirmDialog 
                isOpen={!!deleteTargetCatId}
                title="Delete Category"
                message={`Are you sure you want to delete this category? Products within it will not be deleted but will become uncategorized.`}
                onConfirm={handleDeleteCategory}
                onCancel={() => setDeleteTargetCatId(null)}
            />
            
            <ConfirmDialog 
                isOpen={!!deleteTargetProdId}
                title="Delete Product"
                message="Are you sure you want to permanently delete this product? This action cannot be undone."
                onConfirm={handleDeleteProduct}
                onCancel={() => setDeleteTargetProdId(null)}
            />
        </div>
    );
};
