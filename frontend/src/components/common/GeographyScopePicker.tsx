import React, { useMemo } from 'react';
import { Check } from 'lucide-react';
import { GeographyNode } from '../../types';

interface Props {
  data: GeographyNode[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  availableIds?: string[];
  className?: string;
}

export const GeographyScopePicker: React.FC<Props> = ({
  data,
  selectedIds,
  onChange,
  availableIds = [],
  className,
}) => {
  const allowedSet = useMemo(() => (
    availableIds.length > 0 ? new Set(availableIds) : null
  ), [availableIds]);

  // Build flat node map
  const nodeMap = useMemo(() => {
    const map = new Map<string, GeographyNode>();
    const walk = (nodes: GeographyNode[]) => {
      nodes.forEach(n => { map.set(n.id, n); if (n.children?.length) walk(n.children); });
    };
    walk(data);
    return map;
  }, [data]);

  // Get zones filtered to only those with available regions (or zone itself available)
  const zoneNodes = useMemo(() => {
    const root = data.find(n => n.id === 'all-zone');
    const zones = root?.children?.filter(n => n.type === 'zone') || data.filter(n => n.type === 'zone' && n.id !== 'all-zone');
    return zones.filter(zone => {
      if (!allowedSet) return true;
      if (allowedSet.has(zone.id)) return true;
      return getRegionIds(zone).some(id => allowedSet.has(id));
    });
  }, [allowedSet, data, nodeMap]);

  function getRegionIds(zone: GeographyNode): string[] {
    const ids: string[] = [];
    const visit = (node: GeographyNode) => {
      if (node.type === 'region') {
        if (!allowedSet || allowedSet.has(node.id)) ids.push(node.id);
      }
      node.children?.forEach(visit);
    };
    zone.children?.forEach(visit);
    return ids;
  }

  const isSelected = (id: string) => selectedIds.includes(id);

  const toggleRegion = (regionId: string) => {
    const next = isSelected(regionId)
      ? selectedIds.filter(id => id !== regionId)
      : [...selectedIds.filter(id => id !== 'ALL'), regionId];
    onChange(next);
  };

  const toggleZone = (zone: GeographyNode) => {
    const regionIds = getRegionIds(zone);
    if (regionIds.length === 0) return;
    const allSelected = regionIds.every(id => isSelected(id));
    const next = allSelected
      ? selectedIds.filter(id => !regionIds.includes(id))
      : Array.from(new Set([...selectedIds.filter(id => id !== 'ALL'), ...regionIds]));
    onChange(next);
  };

  const getZoneState = (zone: GeographyNode) => {
    const regionIds = getRegionIds(zone);
    const count = regionIds.filter(id => isSelected(id)).length;
    return { checked: count === regionIds.length && regionIds.length > 0, partial: count > 0 && count < regionIds.length, count, total: regionIds.length };
  };

  const allRegionsActive = selectedIds.length === 0 || selectedIds.includes('ALL');

  const toggleAllRegions = () => {
    onChange(['ALL']);
  };

  if (zoneNodes.length === 0) {
    return (
      <p className="text-[10px] text-slate-400">
        No scopes available. Add zones or regions to the scheme first.
      </p>
    );
  }

  return (
    <div className={`space-y-2 ${className ?? ''}`.trim()}>
      {/* Explicit ALL applicability badge. This is not a zone parent. */}
      <button
        type="button"
        onClick={toggleAllRegions}
        className={`w-full flex items-center gap-2 px-3 py-2 rounded-[1.25rem] border text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${
          allRegionsActive
            ? 'border-zinc-900 bg-zinc-900 text-white'
            : 'border-slate-200 bg-white text-slate-500 hover:border-zinc-500 hover:text-zinc-900'
        }`}
      >
        {allRegionsActive && <Check size={10} strokeWidth={3} />}
        All Regions
        {allRegionsActive && (
          <span className="ml-auto text-[8px] opacity-60 normal-case tracking-normal font-medium">
            explicit ALL badge
          </span>
        )}
      </button>

      {zoneNodes.map(zone => {
        const regionIds = getRegionIds(zone);
        const { checked, partial, count, total } = getZoneState(zone);
        return (
          <div key={zone.id} className="rounded-[1.25rem] border border-zinc-200 bg-white overflow-hidden">
            {/* Zone header row */}
            <div className="flex items-center justify-between px-3 py-2.5 bg-zinc-50 border-b border-zinc-100">
              <span className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.22em]">
                {zone.name}
              </span>
              <button
                type="button"
                onClick={() => toggleZone(zone)}
                className={`flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border transition-colors ${
                  checked
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : partial
                    ? 'border-zinc-400 bg-zinc-100 text-zinc-700'
                    : 'border-slate-200 text-slate-400 hover:border-zinc-500 hover:text-zinc-900'
                }`}
              >
                {checked && <Check size={9} strokeWidth={3} />}
                {checked ? 'All selected' : partial ? `${count} / ${total}` : 'Select all'}
              </button>
            </div>

            {/* Regions */}
            {regionIds.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 p-3">
                {regionIds.map(regionId => {
                  const active = isSelected(regionId);
                  const name = nodeMap.get(regionId)?.name || regionId;
                  return (
                    <button
                      key={regionId}
                      type="button"
                      onClick={() => toggleRegion(regionId)}
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] transition-colors ${
                        active
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-slate-200 bg-white text-slate-500 hover:border-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="px-3 py-2.5 text-[10px] text-slate-400">No regions under this zone.</p>
            )}
          </div>
        );
      })}

      {/* Selection summary */}
      {selectedIds.length > 0 && (
        <div className="pt-1 flex items-center gap-2 flex-wrap">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Selected:</span>
          {selectedIds.map(id => (
            <span
              key={id}
              className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-zinc-600"
            >
              {nodeMap.get(id)?.name || id}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
