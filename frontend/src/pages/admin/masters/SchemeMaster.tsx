import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronUp, Download, Filter, Layers, MapPinned, RefreshCw, Search, FileText } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../../../context/AppContext';
import { MultiSelect } from '../../../components/common/MultiSelect';
import { SearchableSelect, SelectOption } from '../../../components/common/SearchableSelect';
import { GeographyNode, SchemeMasterRecord } from '../../../types';

const monthKey = (record: SchemeMasterRecord) => {
  const month = String(record.schemeMonth ?? '').padStart(2, '0');
  const year = record.schemeYear ?? '';
  return `${year}-${month}`;
};

const formatMonthLabel = (key: string) => {
  if (!key || !/^\d{4}-\d{2}$/.test(key)) return key || 'All months';
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleString('default', { month: 'long', year: 'numeric' });
};

const exportCsv = (rows: SchemeMasterRecord[]) => {
  const headers = [
    'Scheme',
    'Scheme Month',
    'Scope',
    'Category',
    'Subtype',
    'Products',
    'Benefit Mode',
    'Benefit Value',
  ];

  const lines = rows.map((row) => {
    const benefitValue = row.benefit.mode === 'date-wise'
      ? (row.benefit.periods || []).join(' | ')
      : `${row.benefit.percentage ?? ''}%`;
    return [
      row.schemeName,
      row.schemeDateLabel,
      row.scopeLabel,
      row.categoryName,
      row.subtype || '',
      row.productNames.join(', '),
      row.benefit.mode,
      benefitValue,
    ].map(value => `"${String(value).replace(/"/g, '""')}"`).join(',');
  });

  const blob = new Blob([[headers.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `scheme-master-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

const getZoneNodes = (geography: GeographyNode[]) => {
  const root = geography.find(node => node.id === 'all-zone');
  return root?.children?.filter(node => node.type === 'zone') || geography.filter(node => node.type === 'zone' && node.id !== 'all-zone');
};

export const SchemeMaster: React.FC = () => {
  const { schemeMasterRecords, refreshSchemeMasterRecords, geography } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [monthFrom, setMonthFrom] = useState('');
  const [monthTo, setMonthTo] = useState('');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'master' | 'region'>('all');
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showFilters, setShowFilters] = useState(true);

  const zoneNodes = useMemo(() => getZoneNodes(geography), [geography]);
  const regionOptions: SelectOption[] = useMemo(() => zoneNodes.map(zone => ({
    value: zone.id,
    label: `${zone.name} (${zone.children?.length || 0})`,
  })), [zoneNodes]);

  const categoryOptions: SelectOption[] = useMemo(() => {
    const values = Array.from(new Set(schemeMasterRecords.map(record => record.categoryName))).sort();
    return [{ value: '', label: 'All categories' }, ...values.map(value => ({ value, label: value }))];
  }, [schemeMasterRecords]);

  const filteredRecords = useMemo(() => {
    return schemeMasterRecords.filter((record) => {
      const q = searchTerm.trim().toLowerCase();
      const month = monthKey(record);
      const matchesSearch = !q || [
        record.schemeName,
        record.schemeDateLabel,
        record.scopeLabel,
        record.categoryName,
        record.subtype,
        record.productNames.join(' '),
      ].join(' ').toLowerCase().includes(q);
      const matchesFrom = !monthFrom || month >= monthFrom;
      const matchesTo = !monthTo || month <= monthTo;
      const matchesScope = scopeFilter === 'all'
        ? true
        : scopeFilter === 'master'
          ? record.scopeLabel === 'Pan India'
          : record.scopeLabel !== 'Pan India';
      const matchesRegion = selectedRegions.length === 0 || selectedRegions.some(regionId => record.scopeIds.includes(regionId));
      const matchesCategory = !selectedCategory || record.categoryName === selectedCategory;
      return matchesSearch && matchesFrom && matchesTo && matchesScope && matchesRegion && matchesCategory;
    });
  }, [monthFrom, monthTo, scopeFilter, searchTerm, selectedCategory, selectedRegions, schemeMasterRecords]);

  const stats = useMemo(() => {
    const uniqueSchemes = new Set(filteredRecords.map(record => record.schemeId));
    const uniqueRegions = new Set(filteredRecords.flatMap(record => record.scopeIds));
    const uniqueCategories = new Set(filteredRecords.map(record => record.categoryName));
    return {
      rows: filteredRecords.length,
      schemes: uniqueSchemes.size,
      regions: uniqueRegions.size,
      categories: uniqueCategories.size,
    };
  }, [filteredRecords]);

  const activeMonthRange = `${monthFrom ? formatMonthLabel(monthFrom) : 'All months'} → ${monthTo ? formatMonthLabel(monthTo) : 'Latest'}`;
  const clearFilters = () => {
    setSearchTerm('');
    setMonthFrom('');
    setMonthTo('');
    setScopeFilter('all');
    setSelectedRegions([]);
    setSelectedCategory('');
  };
  useEffect(() => {
    refreshSchemeMasterRecords();
  }, [refreshSchemeMasterRecords]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-slate-400">Scheme Master</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Extracted master rows</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Filter the rows extracted from saved scheme letters by month, scope, region, and category.
            </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={clearFilters}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
          >
            Clear Filters
          </button>
          <button
            onClick={refreshSchemeMasterRecords}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} /> Sync From Letters
          </button>
          <button
            onClick={() => exportCsv(filteredRecords)}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50"
            disabled={filteredRecords.length === 0}
          >
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Master Rows', value: stats.rows, icon: FileText },
          { label: 'Schemes', value: stats.schemes, icon: Layers },
          { label: 'Regions', value: stats.regions, icon: MapPinned },
          { label: 'Categories', value: stats.categories, icon: Filter },
        ].map(card => (
          <div key={card.label} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-slate-50 text-slate-500 flex items-center justify-center">
              <card.icon size={18} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400">{card.label}</p>
              <p className="mt-1 text-2xl font-black text-slate-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[320px_minmax(0,1fr)] gap-6 items-start">
        <aside className={clsx(
          'rounded-2xl border border-slate-100 bg-white shadow-sm sticky top-4',
          showFilters ? 'p-5 space-y-5' : 'p-4'
        )}>
          <button
            type="button"
            onClick={() => setShowFilters(prev => !prev)}
            className="w-full flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5 text-left"
          >
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">Filters</p>
              <p className="mt-1 text-sm font-bold text-slate-900">{showFilters ? 'Hide filters' : 'Show filters'}</p>
            </div>
            {showFilters ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
          </button>

          {showFilters && (
            <>
          <div>
            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">Search</p>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
              <Search size={16} className="text-slate-300" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search scheme, region, product..."
                className="w-full bg-transparent text-sm font-medium text-slate-700 outline-none placeholder:text-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="mb-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">From</p>
              <input
                type="month"
                value={monthFrom}
                onChange={(e) => setMonthFrom(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <p className="mb-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">To</p>
              <input
                type="month"
                value={monthTo}
                onChange={(e) => setMonthTo(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">Scope</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'all', label: 'All' },
                { value: 'master', label: 'Pan India' },
                { value: 'region', label: 'Regions' },
              ].map(option => (
                <button
                  key={option.value}
                  onClick={() => setScopeFilter(option.value as 'all' | 'master' | 'region')}
                  className={clsx(
                    'rounded-xl border px-3 py-2 text-[10px] font-black uppercase tracking-widest transition-all',
                    scopeFilter === option.value
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">Regions</p>
            <MultiSelect
              options={regionOptions}
              values={selectedRegions}
              onChange={setSelectedRegions}
              placeholder="All India"
            />
            <p className="mt-2 text-[10px] font-medium text-slate-400">
              Leave empty to include all zones, or pick one or more zones to narrow the table.
            </p>
          </div>

          <div>
            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">Category</p>
            <SearchableSelect
              options={categoryOptions}
              value={selectedCategory}
              onChange={setSelectedCategory}
              placeholder="All categories"
            />
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">Active filters</p>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-bold text-slate-600">{activeMonthRange}</span>
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-bold text-slate-600">
                {scopeFilter === 'all' ? 'All scope' : scopeFilter === 'master' ? 'Pan India' : 'Regional only'}
              </span>
              {selectedRegions.length > 0 && (
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-bold text-slate-600">
                  {selectedRegions.length} zone(s)
                </span>
              )}
              {selectedCategory && (
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-bold text-slate-600">
                  {selectedCategory}
                </span>
              )}
            </div>
          </div>
            </>
          )}
        </aside>

        <section className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">Master table</p>
              <h3 className="mt-1 text-base font-black text-slate-900">Rows extracted from saved letters</h3>
            </div>
            <p className="text-xs font-bold text-slate-400">{filteredRecords.length} record(s)</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full table-fixed border-collapse text-left">
              <thead className="bg-slate-50">
                <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <th className="w-[18%] border-b border-slate-100 px-5 py-4">Scheme</th>
                  <th className="w-[12%] border-b border-slate-100 px-5 py-4">Date</th>
                  <th className="w-[18%] border-b border-slate-100 px-5 py-4">Scope</th>
                  <th className="w-[16%] border-b border-slate-100 px-5 py-4">Category</th>
                  <th className="w-[26%] border-b border-slate-100 px-5 py-4">Products / Brands</th>
                  <th className="w-[10%] border-b border-slate-100 px-5 py-4 text-center">Benefit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredRecords.map(record => (
                  <tr key={record.id} className="align-top hover:bg-slate-50/60">
                    <td className="px-5 py-4 align-top">
                      <p className="break-words text-sm font-bold text-slate-900">{record.schemeName}</p>
                      <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">{record.sectionTitle}</p>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                        <CalendarDays size={14} className="shrink-0 text-slate-300" />
                        <span className="break-words">{record.schemeDateLabel}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <span className={clsx(
                        'inline-flex max-w-full rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-widest leading-tight',
                        record.scopeLabel === 'Pan India'
                          ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                      )}>
                        <span className="break-words">{record.scopeLabel}</span>
                      </span>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <p className="break-words text-sm font-medium text-slate-800">{record.categoryName}</p>
                      {record.subtype && <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">{record.subtype}</p>}
                    </td>
                    <td className="px-5 py-4 align-top">
                      <p className="break-words text-sm leading-6 text-slate-700">{record.productNames.join(', ')}</p>
                    </td>
                    <td className="px-5 py-4 align-top text-center">
                      {record.benefit.mode === 'date-wise' ? (
                        <div className="space-y-1">
                          {(record.benefit.periods || []).map((value, index) => (
                            <div key={`${record.id}-${index}`} className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-bold leading-tight text-slate-700 break-words">
                              {['1-9th', '10-20th', '21-30th'][index]}: {value}%
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-base font-black text-slate-900">{record.benefit.percentage ?? 0}%</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-16 text-center">
                      <p className="text-sm font-bold text-slate-400">No extracted rows matched your filters.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
