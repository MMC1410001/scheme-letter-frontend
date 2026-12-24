import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
    ArrowLeft, Save, Send, CheckCircle, Zap, Search, ChevronRight,
    Clock, GitCompare, User, X, Copy, Mail, ExternalLink, History, Edit3, Printer, Eye
} from 'lucide-react';

import { useScheme, useRegionalScheme, useSaveScheme, useUpdateSchemeDate } from '../../hooks/useSchemes';
import { useGeographyIndex } from '../../hooks/useGeography';
import { useDeltaFull } from '../../hooks/useDelta';
import { DeltaChangeCard } from './SchemeLetterDelta';

const isMasterScope = (scope: string) => scope === 'master';
import { clsx } from 'clsx';
import { Builder } from '../../components/builder/Builder';
import { SchemeLetter } from '../../components/preview/SchemeLetter';
import { MasterDataGrid } from '../../components/builder/MasterDataGrid';
import { useApp } from '../../context/AppContext';
import { GeographyNode, Scheme, ComponentInstance } from '../../types';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { SearchableSelect, SelectOption } from '../../components/common/SearchableSelect';
import { MultiSelect } from '../../components/common/MultiSelect';
import { apiClient } from '../../lib/api';
import type { DeltaItem as PersistedDeltaItem } from '../../types/delta.types';
import { sortSectionsByFunctionalOrder, withUniqueSectionUiKeys } from '../../utils/sectionKeys';

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

const sectionsFromMasterBlocks = (blocks: any[] = []): ComponentInstance[] => {
    const sections = blocks
        .map((block: any, index: number) => {
            const section = block?.config?.frontendSection || (
                block?.id && block?.type && block?.config ? block : null
            );
            if (!section) return null;
            return {
                ...section,
                sourceBlockId: block.blockId || section.sourceBlockId,
                order: section.order ?? index,
                config: {
                    ...(section.config || {}),
                    blocks: Array.isArray(section.config?.blocks) ? section.config.blocks : [],
                },
            };
        })
        .filter(Boolean)
        .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)) as ComponentInstance[];

    return withUniqueSectionUiKeys(sortSectionsByFunctionalOrder(sections));
};

const mapApiSchemeToFrontend = (payload: any): Scheme | null => {
    const masterScheme = Array.isArray(payload)
        ? payload[0]
        : payload?.scheme || payload;

    if (!masterScheme) return null;

    const viewSections = Array.isArray(payload?.sections)
        ? payload.sections
        : sectionsFromMasterBlocks(masterScheme.blocks || []);

    const [yearRaw, monthRaw] = String(masterScheme.cycle_month || '').split('-');
    const now = new Date();

    return {
        id: masterScheme.id,
        templateId: masterScheme.template_id && masterScheme.template_id !== masterScheme.id
            ? masterScheme.template_id
            : '',
        name: masterScheme.display_name || masterScheme.letter_number || 'Scheme Letter',
        month: Number.parseInt(monthRaw, 10) || now.getMonth() + 1,
        year: Number.parseInt(yearRaw, 10) || now.getFullYear(),
        geographyScope: masterScheme.geography_scope || [],
        sections: withUniqueSectionUiKeys(sortSectionsByFunctionalOrder(clone(viewSections))),
        status: masterScheme.status === 'published' ? 'saved' : 'draft',
        createdAt: masterScheme.created_at || new Date().toISOString(),
        updatedAt: masterScheme.updated_at || new Date().toISOString(),
    };
};

export const SchemeEditorPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { schemes, saveScheme, geography } = useApp();
    const [scheme, setScheme] = useState<Scheme | null>(null);
    const [draftSections, setDraftSections] = useState<ComponentInstance[]>([]);
    const [initialScheme, setInitialScheme] = useState<Scheme | null>(null);
    const [activeScope, setActiveScope] = useState('master');
    const [selectedScopeIds, setSelectedScopeIds] = useState<string[]>([]);
    const [selectedZoneId, setSelectedZoneId] = useState('');
    const [selectedRegionIds, setSelectedRegionIds] = useState<string[]>([]);
    const [regionalSchemeId, setRegionalSchemeId] = useState<string | null>(null);
    const [liveDeltaItems, setLiveDeltaItems] = useState<PersistedDeltaItem[]>([]);
    const [isPreview, setIsPreview] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [showSubmitModal, setShowSubmitModal] = useState(false);
    const [copied, setCopied] = useState(false);
    const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
    const [scopeLoadKey, setScopeLoadKey] = useState(0);
    const useApi = import.meta.env.VITE_USE_API === 'true';
    const hasLoadedApiScopeRef = useRef(false);

    const { data: regionalHistory, isLoading: isLoadingHistory } = useDeltaFull(
        activeScope !== 'master' ? regionalSchemeId : null
    );
    const selectedScopeIdsRef = useRef<string[]>([]);

    useEffect(() => {
        selectedScopeIdsRef.current = selectedScopeIds;
    }, [selectedScopeIds]);

    useEffect(() => {
        setLiveDeltaItems([]);
    }, [activeScope, scopeLoadKey]);

    const geographyIndex = useMemo(() => {
        const nodes = new Map<string, GeographyNode>();
        const nodeByCode = new Map<string, GeographyNode>();
        const parentById = new Map<string, string | undefined>();

        const walk = (items: GeographyNode[], parentId?: string) => {
            items.forEach(node => {
                nodes.set(node.id, node);
                if (node.code) nodeByCode.set(node.code, node);
                parentById.set(node.id, parentId);
                if (node.children?.length) walk(node.children, node.id);
            });
        };

        walk(geography);
        return { nodes, nodeByCode, parentById };
    }, [geography]);

    const scopeIdToRegionNode = useCallback((scopeId: string) => {
        return geographyIndex.nodes.get(scopeId) || geographyIndex.nodeByCode.get(scopeId);
    }, [geographyIndex.nodes, geographyIndex.nodeByCode]);

    const scopeIdToRegionCode = useCallback((scopeId: string) => {
        if (scopeId === 'master' || scopeId === 'ALL') return scopeId;
        if (scopeId === 'all-zone' || scopeId === 'pan-india') return 'ALL';
        return scopeIdToRegionNode(scopeId)?.code || scopeId;
    }, [scopeIdToRegionNode]);

    const scopeIdsToUiIds = useCallback((scopeIds: string[] = []) => {
        return scopeIds
            .map(scopeId => {
                if (scopeId === 'ALL' || scopeId === 'all-zone' || scopeId === 'pan-india') return null;
                return scopeIdToRegionNode(scopeId)?.id || scopeId;
            })
            .filter(Boolean) as string[];
    }, [scopeIdToRegionNode]);

    const zoneNodes = useMemo(() => {
        const root = geography.find(node => node.id === 'all-zone');
        if (root?.children?.length) {
            return root.children.filter(node => node.type === 'zone');
        }
        // Fallback: walk entire tree for zone nodes
        const zones: GeographyNode[] = [];
        const walk = (nodes: GeographyNode[]) => {
            nodes.forEach(n => {
                if (n.type === 'zone' && n.id !== 'all-zone') zones.push(n);
                if (n.children?.length) walk(n.children);
            });
        };
        walk(geography);
        return zones;
    }, [geography]);

    const zoneOptions: SelectOption[] = useMemo(
        () => zoneNodes.map(zone => ({ value: zone.id, label: zone.name })),
        [zoneNodes]
    );

    const regionOptions: SelectOption[] = useMemo(() => {
        if (!selectedZoneId) return [];
        const zone = geographyIndex.nodes.get(selectedZoneId);
        return (zone?.children || [])
            .filter(node => node.type === 'region')
            .map(region => ({ value: region.id, label: region.name }));
    }, [geographyIndex, selectedZoneId]);

    const getZoneRegionIds = (zoneId: string) => {
        const zone = geographyIndex.nodes.get(zoneId);
        if (!zone) return [];
        const ids: string[] = [];
        const walk = (node: GeographyNode) => {
            if (node.type === 'region') ids.push(node.id);
            node.children?.forEach(walk);
        };
        zone.children?.forEach(walk);
        return ids;
    };

    const getScopeLabel = (scopeId: string) => {
        if (scopeId === 'master') return 'Master Base Scheme';
        if (scopeId === 'pan-india' || scopeId === 'all-zone') return 'Pan India';
        const node = scopeIdToRegionNode(scopeId);
        if (!node) return scopeId;
        if (node.type === 'region') {
            const parentId = geographyIndex.parentById.get(node.id);
            const parent = parentId ? geographyIndex.nodes.get(parentId) : undefined;
            return parent?.type === 'zone' ? `${parent.name} / ${node.name}` : node.name;
        }
        return node.name;
    };

    const selectedScopeGroups = useMemo(() => {
        const groups = zoneNodes.map(zone => {
            const allZoneRegionIds = getZoneRegionIds(zone.id);
            const regionIds = allZoneRegionIds.filter(id => selectedScopeIds.includes(id));
            if (regionIds.length === 0) return null;
            return {
                allSelected: false,
                regionIds,
            };
        }).filter(Boolean) as Array<{
            allSelected: boolean;
            regionIds: string[];
        }>;

        return { groups };
    }, [selectedScopeIds, zoneNodes]);

    const scopeLabels = useMemo(() => {
        if (selectedScopeIds.length === 0) return ['Pan India'];

        const groupLabels = selectedScopeGroups.groups.flatMap(group => {
            if (group.allSelected) return ['ALL'];
            return group.regionIds.map(regionId => geographyIndex.nodes.get(regionId)?.name || regionId);
        });

        return groupLabels.length > 0 ? groupLabels : ['Pan India'];
    }, [geographyIndex.nodes, selectedScopeGroups, selectedScopeIds]);

    const rowScopeOptions = useMemo(
        () => selectedScopeIds.map(scopeIdToRegionCode),
        [scopeIdToRegionCode, selectedScopeIds]
    );

    const rowScopeView = useMemo(
        () => activeScope === 'master' ? 'master' : scopeIdToRegionCode(activeScope),
        [activeScope, scopeIdToRegionCode]
    );

    const editableScheme = useMemo(() => {
        if (!scheme) return null;
        return {
            ...scheme,
            sections: draftSections,
        };
    }, [scheme, draftSections]);

    const schemeDateValue = `${scheme?.year ?? new Date().getFullYear()}-${String(scheme?.month ?? (new Date().getMonth() + 1)).padStart(2, '0')}-01`;

    const updateSchemeDate = (value: string) => {
        const picked = new Date(`${value}T00:00:00`);
        setScheme(prev => prev ? {
            ...prev,
            month: picked.getMonth() + 1,
            year: picked.getFullYear(),
        } : prev);
    };

    const isDirty = useMemo(() => {
        if (!scheme || !initialScheme) return false;
        const currentSnapshot = {
            ...scheme,
            sections: draftSections,
            geographyScope: selectedScopeIds,
        };
        const initialSnapshot = {
            ...initialScheme,
            geographyScope: initialScheme.geographyScope || [],
        };
        return JSON.stringify(currentSnapshot) !== JSON.stringify(initialSnapshot);
    }, [draftSections, initialScheme, scheme, selectedScopeIds]);

    useEffect(() => {
        if (useApi && id && !id.startsWith('sch-')) return;

        const sch = schemes.find(s => s.id === id);
        if (sch && !initialScheme) {
            const clonedSections = withUniqueSectionUiKeys(sortSectionsByFunctionalOrder(clone(sch.sections || [])));
            const initialScope = sch.geographyScope && sch.geographyScope.length > 0
                ? sch.geographyScope
                : [];
            setScheme({
                ...sch,
                geographyScope: initialScope,
                sections: clonedSections,
            });
            setInitialScheme({
                ...sch,
                geographyScope: initialScope,
                sections: clonedSections,
            });
            setDraftSections(clonedSections);
            setSelectedScopeIds(initialScope);
        }
    }, [id, initialScheme, schemes, useApi]);

    useEffect(() => {
        if (!useApi || !id || id.startsWith('sch-')) return;

        let isMounted = true;
        const applyApiScheme = (apiScheme: Scheme | null) => {
            if (!apiScheme || !isMounted) return;

            const sections = withUniqueSectionUiKeys(sortSectionsByFunctionalOrder(clone(apiScheme.sections || [])));
            const apiScopeIds = scopeIdsToUiIds(apiScheme.geographyScope || []);
            const currentScopeIds = scopeIdsToUiIds(selectedScopeIdsRef.current);
            const nextScopeIds = hasLoadedApiScopeRef.current
                ? Array.from(new Set([...currentScopeIds, ...apiScopeIds]))
                : apiScopeIds;
            hasLoadedApiScopeRef.current = true;

            const nextScheme = { ...apiScheme, geographyScope: nextScopeIds, sections };
            const nextInitialScheme = { ...apiScheme, geographyScope: apiScopeIds, sections };

            setScheme(nextScheme);
            setInitialScheme(nextInitialScheme);
            setDraftSections(sections);
            setSelectedScopeIds(nextScopeIds);
        };

        const loadScopeFromDb = async () => {
            try {
                const params = activeScope === 'master' ? undefined : { regionId: activeScope };
                const { data } = await apiClient.get(`/master-schemes/${id}/frontend-view`, { params });
                if (data?.regionalScheme?.id) {
                    setRegionalSchemeId(data.regionalScheme.id);
                }
                applyApiScheme(mapApiSchemeToFrontend(data));
            } catch (error) {
                console.warn('Failed to load scope view from DB:', error);

                try {
                    const { data } = await apiClient.get('/master-schemes');
                    const masters = Array.isArray(data) ? data : [];
                    const master = masters.find((item: any) => item.id === id)
                        ?? masters.find((item: any) => item.active !== false)
                        ?? masters[0]
                        ?? null;

                    if (master?.id && master.id !== id && isMounted) {
                        navigate(`/schemes/${master.id}/edit`, { replace: true });
                    }

                    applyApiScheme(mapApiSchemeToFrontend(master));
                } catch (fallbackError) {
                    console.warn('Failed to load master scheme list fallback:', fallbackError);
                }
            } finally {
                if (isMounted) setScopeLoadKey(current => current + 1);
            }
        };

        loadScopeFromDb();

        return () => {
            isMounted = false;
        };
    }, [activeScope, id, navigate, scopeIdsToUiIds, useApi]);

    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) e.preventDefault();
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isDirty]);

    const handleManualSave = async () => {
        if (!scheme) return;
        const deltaItemsToPersist = liveDeltaItems.filter(item => item.isUnsaved);
        const updated = {
            ...scheme,
            geographyScope: selectedScopeIds,
            sections: draftSections,
            updatedAt: new Date().toISOString(),
        };
        setScheme(updated);
        setInitialScheme(updated);

        if (useApi && activeScope !== 'master' && !scheme.id.startsWith('sch-')) {
            // Regional scope: pass regionId so the backend tags new blocks to this
            // region only (applicableRegions: [regionCode]) instead of ['ALL']
            await apiClient.patch(`/master-schemes/${scheme.id}/frontend-blocks`, {
                name: updated.name,
                templateId: updated.templateId || undefined,
                geographyScope: updated.geographyScope ?? [],
                blocks: updated.sections,
                regionId: activeScope,
                regionalSchemeId,
            });
        } else {
            await saveScheme(updated);
        }

        if (
            useApi &&
            !scheme.id.startsWith('sch-') &&
            deltaItemsToPersist.length > 0 &&
            (activeScope === 'master' || regionalSchemeId)
        ) {
            await apiClient.post(`/master-schemes/${scheme.id}/delta/frontend`, {
                regionalSchemeId: activeScope !== 'master' ? regionalSchemeId : undefined,
                changedBy: 'maker',
                items: deltaItemsToPersist,
            });
        }

        if (activeScope === 'master') {
            queryClient.invalidateQueries({ queryKey: ['delta', 'master-summary', id] });
        } else if (regionalSchemeId) {
            queryClient.invalidateQueries({ queryKey: ['delta', 'summary', regionalSchemeId] });
        }
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
    };

    const handleBack = () => {
        if (isDirty) setShowLeaveConfirm(true);
        else navigate('/schemes');
    };

    const addScope = () => {
        const nextIds = new Set(selectedScopeIds);
        if (selectedZoneId) {
            const zoneRegionIds = getZoneRegionIds(selectedZoneId);
            const idsToAdd = selectedRegionIds.length > 0 ? selectedRegionIds : zoneRegionIds;
            idsToAdd.forEach(id => nextIds.add(id));
        } else {
            selectedRegionIds.forEach(id => nextIds.add(id));
        }

        const next = Array.from(nextIds);
        if (next.length === selectedScopeIds.length && next.every((value, index) => value === selectedScopeIds[index])) {
            return;
        }

        setSelectedScopeIds(next);
        setScheme(current => current ? { ...current, geographyScope: next } : current);
        setActiveScope(selectedRegionIds[0] || (selectedZoneId ? getZoneRegionIds(selectedZoneId)[0] : '') || 'master');
        setSelectedZoneId('');
        setSelectedRegionIds([]);
    };

    const selectedMonthLabel = `${new Date(scheme?.year ?? new Date().getFullYear(), (scheme?.month ?? new Date().getMonth() + 1) - 1, 1).toLocaleString('default', { month: 'long', year: 'numeric' })}`;

    const handleCopyEmail = () => {
        const body = document.getElementById('email-body')?.innerText || '';
        navigator.clipboard.writeText(body);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleFinalSubmit = async () => {
        if (!regionalSchemeId) return;
        try {
            await save();
            setShowSubmitModal(false);
            setIsSaved(true);
            setTimeout(() => setIsSaved(false), 3000);
        } catch (e) {
            console.error(e);
        }
    };

    // Open a fresh popup window containing just the letter HTML (all inline
    // styles, so no external CSS needed) and trigger the browser print dialog.
    const handlePrint = () => {
        const letterEl = document.getElementById('scheme-letter-content');
        if (!letterEl) return;

        const win = window.open('', '_blank', 'width=900,height=1100');
        if (!win) {
            alert('Pop-up blocked. Please allow pop-ups for this site and try again.');
            return;
        }

        // Resolve relative image paths so they load inside the popup.
        const origin = window.location.origin;
        const html = letterEl.outerHTML.replace(/src="\/([^"]+)"/g, `src="${origin}/$1"`);

        win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${scheme?.name ?? 'Scheme Letter'} — Acme Paints</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; background: #fff; font-family: Arial, sans-serif; }
    img { max-width: 100%; }
    table { border-collapse: collapse; }

    /*
     * @page margin controls the white space on EVERY printed page.
     * This matches the letter's original padding so the content layout
     * stays the same, and page 2+ also get proper top/side margins.
     */
    @page { size: A4 portrait; margin: 18mm 22mm 22mm 22mm; }

    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }

      /*
       * Strip the container's own padding/border/min-height so the
       * @page margin is the sole spacing source — otherwise page 2
       * gets double margins (page margin + container padding).
       */
      #scheme-letter-content {
        width: 100%   !important;
        margin: 0     !important;
        padding: 0    !important;
        min-height: 0 !important;
        border: none  !important;
        position: relative !important;
        visibility: visible !important;
        top: 0 !important;
        left: 0 !important;
      }

      /* Hide browser-preview-only elements */
      .letter-watermark-preview { display: none !important; }
      .page-break-guide         { display: none !important; }

      /*
       * Print watermark: position:fixed repeats the element on every
       * printed page, centered across the full page viewport.
       */
      .letter-watermark-print {
        display: flex        !important;
        position: fixed      !important;
        inset: 0             !important;
        align-items: center  !important;
        justify-content: center !important;
        pointer-events: none !important;
        z-index: 9999        !important;
        overflow: hidden     !important;
      }
      .letter-watermark-print img {
        width: 70%   !important;
        opacity: 0.04 !important;
        display: block !important;
      }

      /* Prevent rows from splitting mid-row across pages */
      tr  { page-break-inside: avoid; break-inside: avoid; }

      /* Repeat column headers on every printed page */
      thead { display: table-header-group; }
      tfoot { display: table-footer-group; }

      /* Keep a section title glued to the table that follows it */
      div + table { break-before: avoid; }
    }
  </style>
</head>
<body>
  ${html}
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.focus(); window.print(); }, 300);
    });
  </script>
</body>
</html>`);
        win.document.close();
    };

    if (!scheme) return (
        <div className="h-screen flex items-center justify-center bg-zinc-50">
            <div className="flex flex-col items-center gap-4 rounded-[2rem] border border-zinc-100 bg-white px-8 py-10 shadow-xl shadow-zinc-900/5">
                <div className="w-16 h-16 border-4 border-zinc-900 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm font-black text-slate-500 uppercase tracking-[0.24em]">Loading Builder...</p>
            </div>
        </div>
    );

    const canSubmit = activeScope !== 'master';

    return (
        <div className="h-screen flex flex-col overflow-hidden font-sans bg-zinc-50">

            {/* ── Top breadcrumb bar ── */}
            <header className="h-16 bg-white border-b border-zinc-100 flex items-center justify-between px-6 shrink-0 z-20 shadow-sm">
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleBack}
                        className="p-2 text-slate-400 hover:text-zinc-900 transition-colors rounded-xl hover:bg-zinc-50"
                    >
                        <ArrowLeft size={17} />
                    </button>
                    <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-slate-400">
                        <span className="text-zinc-500">Scheme Gen</span>
                        <span className="text-slate-200">/</span>
                        <span className="text-zinc-700">Scheme Editor</span>
                        <span className="text-slate-200">/</span>
                        <span className="text-slate-900">{scheme.name}</span>
                    </div>
                    <div className="ml-4">
                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Scheme Date</label>
                        <input
                            type="date"
                            value={schemeDateValue}
                            onChange={(e) => updateSchemeDate(e.target.value)}
                            className="w-44 rounded-2xl border border-zinc-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 outline-none shadow-sm focus:border-zinc-400"
                        />
                    </div>
                </div>

                {isSaved && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-full text-[10px] font-black uppercase tracking-[0.22em] border border-zinc-800 animate-in fade-in slide-in-from-right-4">
                        <CheckCircle size={13} /> Changes Saved
                    </div>
                )}
            </header>

            {/* ── Action / sub-header bar ── */}
            <div className="h-16 bg-white border-b border-zinc-100 flex items-center justify-between px-8 shrink-0 shadow-sm z-10">
                {/* Left: scope label + preview toggle */}
                <div className="flex items-center gap-5">
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-zinc-900 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-zinc-900/20">
                                <Zap size={12} fill="currentColor" />
                            </div>
                            <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.22em] leading-none">
                            {getScopeLabel(activeScope)}
                            </h2>
                            <span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 text-[9px] font-black rounded-full border border-zinc-200 uppercase tracking-[0.22em]">
                                {activeScope === 'master' ? 'Master' : 'Region'}
                            </span>
                        <span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 text-[9px] font-black rounded-full border border-zinc-200 uppercase tracking-[0.22em]">
                            {selectedMonthLabel}
                        </span>
                    </div>

                    <div className="h-5 w-px bg-gradient-to-b from-transparent via-slate-200 to-transparent" />

                    {/* Preview / Editor toggle — only for regional scope */}
                    {!isMasterScope(activeScope) && (
                        <>
                            <button
                                onClick={() => setIsPreview(!isPreview)}
                                className={clsx(
                                    "flex items-center gap-2 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] transition-all rounded-full border",
                                    isPreview
                                        ? "bg-zinc-950 text-white border-transparent shadow-lg shadow-zinc-900/20"
                                        : "text-slate-500 hover:text-slate-900 border-slate-200 hover:bg-white"
                                )}
                            >
                                {isPreview ? <Edit3 size={13} /> : <Eye size={13} />}
                                {isPreview ? 'Back to Editor' : 'Preview Letter'}
                            </button>
                            {isPreview && (
                                <button
                                    onClick={handlePrint}
                                    className="flex items-center gap-2 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] transition-all rounded-full border border-slate-900 bg-slate-900 text-white hover:bg-slate-700 shadow-sm"
                                >
                                    <Printer size={13} /> Download PDF
                                </button>
                            )}
                        </>
                    )}
                </div>

                {/* Right: save / submit */}
                <div className="flex items-center gap-3">
                    {/*
                    <button
                        onClick={() => {
                            const type = activeScope === 'master' ? 'master' : 'regional';
                            const rsid = activeScope !== 'master' ? (regionalSchemeId ?? '') : '';
                            navigate(`/schemes/${id}/delta?type=${type}&rsid=${rsid}`);
                        }}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-widest text-slate-600 border border-slate-200 rounded-full hover:bg-slate-50 transition-all"
                    >
                        <GitCompare size={13} />
                        View Delta
                    </button>
                    */}
                    <button
                        onClick={() => navigate('/schemes')}
                        className="px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-rose-500 hover:bg-rose-50 rounded-full transition-all border border-rose-100"
                    >
                        Scrap Changes
                    </button>
                    <button
                        onClick={handleManualSave}
                        className="flex items-center gap-2 px-5 py-1.5 bg-white text-slate-700 rounded-full text-[10px] font-black uppercase tracking-[0.22em] border border-slate-200 hover:border-zinc-300 hover:bg-zinc-50 transition-all disabled:opacity-40"
                        disabled={!isDirty || isSaved}
                    >
                        {isSaved ? <><CheckCircle size={13} /> Saved!</> : <><Save size={13} /> Save</>}
                    </button>
                    <button
                        onClick={() => setShowSubmitModal(true)}
                        className="flex items-center gap-2 px-5 py-1.5 bg-zinc-950 text-white rounded-full text-[10px] font-black uppercase tracking-[0.22em] hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-900/20 disabled:opacity-30 disabled:cursor-not-allowed"
                        disabled={!canSubmit}
                    >
                        <Send size={13} /> {activeScope === 'master' ? 'Finalize Master' : 'Submit Overrides'}
                    </button>
                </div>
            </div>

            {/* ── Main layout ── */}
            <div className="flex-1 flex overflow-hidden">

                <div className="w-64 bg-white text-slate-900 border-r border-zinc-100 flex flex-col p-5 shrink-0 overflow-y-auto shadow-sm">
                    {/* Letters & Regions Selection */}
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <p className="text-[9px] font-black uppercase tracking-[0.24em] text-zinc-400">Letter Scope & Views</p>
                            <div className="space-y-2">
                                <button
                                    type="button"
                                    onClick={() => { setActiveScope('master'); setIsPreview(false); }}
                                    disabled={false}
                                    className={clsx(
                                        "w-full rounded-[1.25rem] border px-3 py-2 text-left transition-all shadow-sm",
                                        activeScope === 'master'
                                            ? "border-zinc-800 bg-zinc-900 text-white shadow-zinc-900/20"
                                            : "border-zinc-200 bg-white text-slate-700 hover:bg-zinc-50"
                                    )}
                                >
                                    <p className="text-[10px] font-black uppercase tracking-[0.22em]">Master Base</p>
                                    <p className="mt-1 text-[9px] font-bold opacity-60">All shared rows and region tags</p>
                                </button>
                                {selectedScopeGroups.groups.map(group => (
                                    <div
                                        key={group.regionIds.join('-') || 'scope'}
                                        className="rounded-[1.25rem] border border-zinc-200 bg-white px-3 py-2.5 shadow-sm"
                                    >
                                        {group.allSelected && (
                                            <div className="mt-3 flex flex-wrap gap-2">
                                                <span className="rounded-full border border-zinc-900 bg-zinc-900 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-white">
                                                    ALL
                                                </span>
                                            </div>
                                        )}
                                        {!group.allSelected && group.regionIds.length > 0 && (
                                            <div className="mt-3 flex flex-wrap gap-2">
                                                {group.regionIds.map(regionId => (
                                                    <button
                                                        key={regionId}
                                                        type="button"
                                                        onClick={() => setActiveScope(regionId)}
                                                        disabled={isPreview}
                                                        className={clsx(
                                                            "rounded-full border px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] transition-colors",
                                                            activeScope === regionId
                                                                ? "border-zinc-800 bg-zinc-900 text-white"
                                                                : "border-slate-200 text-slate-500 hover:border-zinc-400 hover:text-zinc-900"
                                                        )}
                                                    >
                                                        {geographyIndex.nodes.get(regionId)?.name || regionId}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <p className="text-[9px] font-black uppercase tracking-[0.24em] text-zinc-400">Add Scope</p>
                            <div className="rounded-[1.5rem] border border-dashed border-zinc-200 bg-zinc-50 p-3 space-y-3 shadow-sm">
                                <div>
                                    <p className="text-[9px] font-black uppercase tracking-[0.24em] text-zinc-500 mb-2">Step 1: Choose Zone</p>
                                    <SearchableSelect
                                        options={zoneOptions}
                                        value={selectedZoneId}
                                        onChange={(value) => {
                                            setSelectedZoneId(value);
                                            setSelectedRegionIds([]);
                                        }}
                                        placeholder="Select zone..."
                                        disabled={isPreview || zoneOptions.length === 0}
                                    />
                                </div>
                                <div>
                                    <p className="text-[9px] font-black uppercase tracking-[0.24em] text-zinc-500 mb-2">Step 2: Choose Regions</p>
                                    <MultiSelect
                                        options={regionOptions}
                                        values={selectedRegionIds}
                                        onChange={setSelectedRegionIds}
                                        placeholder={selectedZoneId ? 'Select one or more regions...' : 'Pick a zone first'}
                                        disabled={isPreview || !selectedZoneId || regionOptions.length === 0}
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={addScope}
                                    disabled={isPreview || !selectedZoneId}
                                    className="w-full rounded-xl bg-zinc-950 px-3 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-white shadow-sm disabled:opacity-40"
                                >
                                    Add Zone / Region Scope
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            {selectedScopeIds.length === 0 ? (
                                <div className="rounded-[1.25rem] border border-zinc-200 bg-white px-3 py-4 text-center text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
                                    No scope selected yet
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>

                {/* Canvas / Preview area */}
                <div className={clsx(
                    "flex-1 flex overflow-hidden transition-all",
                    isPreview ? "bg-zinc-100" : "bg-zinc-50"
                )}>
                    {isMasterScope(activeScope) ? (
                        <MasterDataGrid
                            sections={draftSections}
                            onChange={setDraftSections}
                            scopeOptions={rowScopeOptions}
                        />
                    ) : isPreview ? (
                        <div className="flex-1 overflow-y-auto custom-scrollbar py-12 px-8 animate-in min-h-full bg-zinc-300/40">
                            <div className="mx-auto" style={{ width: '210mm' }}>
                                <SchemeLetter
                                    scheme={editableScheme || scheme}
                                    regions={[rowScopeView]}
                                    scopeView={rowScopeView}
                                />
                            </div>
                        </div>
                    ) : !scheme ? (
                        <div className="flex-1 flex items-center justify-center text-zinc-400 text-sm">Loading scheme…</div>
                    ) : (
                        <Builder
                            key={`${rowScopeView}-${scopeLoadKey}`}
                            initialData={editableScheme || scheme}
                            onChange={setDraftSections}
                            type="scheme"
                            hideLeftSidebar={true}
                            scopeView={rowScopeView}
                            scopeOptions={rowScopeOptions}
                            initialSections={initialScheme?.sections}
                            regionalSchemeId={activeScope !== 'master' ? (regionalSchemeId ?? undefined) : undefined}
                            onDeltaChange={setLiveDeltaItems}
                        />
                    )}
                </div>
            </div>

            <ConfirmDialog
                isOpen={showLeaveConfirm}
                title="Unsaved Changes"
                message="You have unsaved changes. Leave without saving?"
                confirmLabel="Leave Anyway"
                cancelLabel="Stay & Save"
                variant="danger"
                onConfirm={() => navigate('/schemes')}
                onCancel={() => setShowLeaveConfirm(false)}
            />

            {/* ── Submit Overrides / Email Preview Modal ── */}
            {showSubmitModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-zinc-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl shadow-zinc-900/50 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 border border-white/20">
                        {/* Header: Mail Window Style */}
                        <div className="bg-zinc-900 px-8 py-5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center">
                                    <Mail className="text-white" size={20} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-white uppercase tracking-widest">Submit Overrides</h3>
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Drafting Review Email</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setShowSubmitModal(false)}
                                className="p-2 text-zinc-500 hover:text-white transition-colors rounded-xl hover:bg-white/10"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Mail Body */}
                        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-zinc-50/50">
                            <div className="space-y-6">
                                {/* Mail Headers */}
                                <div className="space-y-3 pb-6 border-b border-zinc-200">
                                    <div className="flex items-baseline gap-4">
                                        <span className="w-12 text-[10px] font-black text-zinc-400 uppercase tracking-widest">To:</span>
                                        <span className="text-xs font-bold text-zinc-600">Regional Product Managers · Central Team</span>
                                    </div>
                                    <div className="flex items-baseline gap-4">
                                        <span className="w-12 text-[10px] font-black text-zinc-400 uppercase tracking-widest">From:</span>
                                        <span className="text-xs font-bold text-zinc-600">Scheme Generator Automated Draft</span>
                                    </div>
                                    <div className="flex items-baseline gap-4">
                                        <span className="w-12 text-[10px] font-black text-zinc-400 uppercase tracking-widest">Subj:</span>
                                        <span className="text-xs font-black text-zinc-900 uppercase tracking-wider">
                                            [Override Notice] {geographyIndex.nodes.get(activeScope)?.name} · {scheme.name} · {scheme.cycleMonth}
                                        </span>
                                    </div>
                                </div>

                                {/* Content Preview */}
                                <div 
                                    id="email-body"
                                    className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-sm font-sans"
                                >
                                    <p className="text-xs font-bold text-zinc-700 mb-6">Dear Team,</p>
                                    <p className="text-xs text-zinc-600 leading-relaxed mb-6">
                                        The following overrides have been proposed for the <strong>{geographyIndex.nodes.get(activeScope)?.name}</strong> region for the <strong>{scheme.cycleMonth}</strong> cycle.
                                    </p>

                                    <div className="space-y-4 mb-6">
                                        <h5 className="text-[10px] font-black text-zinc-900 uppercase tracking-[0.2em] border-b border-zinc-100 pb-2">Change Summary ({liveDeltaItems.length})</h5>
                                        {liveDeltaItems.length === 0 ? (
                                            <p className="text-xs italic text-zinc-400">No changes detected in current session.</p>
                                        ) : (
                                            <div className="space-y-4">
                                                {liveDeltaItems.map((item, idx) => (
                                                    <div key={idx} className="pl-4 border-l-2 border-zinc-900/10">
                                                        <p className="text-[10px] font-black text-zinc-900 uppercase tracking-widest mb-1">{item.label}</p>
                                                        <div className="space-y-1">
                                                            {item.fields.map((f, fi) => (
                                                                <p key={fi} className="text-[11px] text-zinc-600">
                                                                    <span className="font-bold text-zinc-400">{f.field}:</span> {f.from} <span className="text-zinc-300 mx-1">→</span> <span className="font-bold text-zinc-900">{f.to}</span>
                                                                </p>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <p className="text-xs text-zinc-600 leading-relaxed mb-6">
                                        Please review these changes in the Scheme Portal. Once approved, they will be finalized for the upcoming cycle's letter generation.
                                    </p>
                                    <p className="text-xs font-bold text-zinc-700">Best Regards,<br/>Central Scheme Management Team</p>
                                </div>
                            </div>
                        </div>

                        {/* Footer / Actions */}
                        <div className="px-8 py-6 bg-white border-t border-zinc-100 flex items-center justify-between">
                            <button
                                onClick={handleCopyEmail}
                                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-zinc-100 text-zinc-600 text-[10px] font-black uppercase tracking-widest hover:bg-zinc-200 transition-all"
                            >
                                {copied ? <><CheckCircle size={14} className="text-emerald-500" /> Copied!</> : <><Copy size={14} /> Copy to Clipboard</>}
                            </button>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setShowSubmitModal(false)}
                                    className="px-5 py-2.5 rounded-2xl bg-white border border-zinc-200 text-zinc-500 text-[10px] font-black uppercase tracking-widest hover:bg-zinc-50 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleFinalSubmit}
                                    className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-zinc-950 text-white text-[10px] font-black uppercase tracking-widest hover:bg-zinc-900 transition-all shadow-lg shadow-zinc-950/20"
                                >
                                    <Send size={14} /> Confirm & Submit
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
