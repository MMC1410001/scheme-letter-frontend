import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Database,
  FileText,
  Layers,
  MapPinned,
  Sparkles,
  Workflow,
  CalendarDays,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const CreatorDashboard: React.FC = () => {
  const { schemes, templates, products, geography, schemeMasterRecords } = useApp();

  const latestScheme = useMemo(() => {
    if (schemes.length === 0) return null;
    return [...schemes].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))[0];
  }, [schemes]);

  const zoneCount = useMemo(() => {
    const root = geography.find(node => node.id === 'all-zone');
    return root?.children?.filter(node => node.type === 'zone').length || 0;
  }, [geography]);

  const quickStats = [
    { label: 'Templates', value: templates.length, icon: Layers },
    { label: 'Monthly Schemes', value: schemes.length, icon: FileText },
    { label: 'Master Rows', value: schemeMasterRecords.length, icon: FileText },
    { label: 'Zones', value: zoneCount, icon: MapPinned },
  ];

  const projectCards = [
    {
      title: 'Masters',
      copy: 'Manage geography, categories, and products from a single place.',
      icon: Database,
    },
    {
      title: 'Scheme Builder',
      copy: 'Create monthly letters with reusable blocks and structured sections.',
      icon: Workflow,
    },
    {
      title: 'Scheme Master',
      copy: 'Review extracted scheme data by date, scope, region, and category.',
      icon: Database,
    },
  ];

  return (
    <div className="animate-in space-y-8 max-w-7xl mx-auto pb-10">
      <section className="relative overflow-hidden rounded-[2.5rem] border border-zinc-800 bg-zinc-950 text-white shadow-2xl shadow-zinc-900/20">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#0a0a0a_0%,#1a1a1a_55%,#111111_100%)]" />

        <div className="relative p-8 md:p-12">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_0_6px_rgba(255,255,255,0.1)]" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/70">Scheme Builder Platform</span>
              </div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles size={16} className="text-white/60" />
                <p className="text-[10px] font-black uppercase tracking-[0.32em] text-white/60">Project home</p>
              </div>
              <h1 className="max-w-4xl text-4xl md:text-6xl font-black tracking-tight leading-[0.92] mb-5">
                Build monthly scheme letters
                <span className="block text-white/70">and keep master data in sync</span>
              </h1>
              <p className="text-base md:text-lg text-white/68 leading-8 max-w-2xl">
                A focused workspace for managing masters, creating schemes, previewing letters, and reviewing extracted data in Scheme Master.
              </p>
              <div className="mt-7 flex flex-wrap gap-2">
                {['Masters', 'Templates', 'Monthly Schemes', 'Scheme Master', 'Preview', 'Region scope'].map(chip => (
                  <span
                    key={chip}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-white/70 backdrop-blur-md"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 md:gap-4">
              {quickStats.map(stat => (
                <div key={stat.label} className="rounded-[1.6rem] border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[10px] font-black uppercase tracking-[0.28em] text-white/45">{stat.label}</p>
                    <stat.icon size={14} className="text-white/40" />
                  </div>
                  <p className="mt-2 text-3xl font-black leading-none text-white">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              to="/schemes"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-950 transition-transform hover:scale-[1.02]"
            >
              Open Scheme Builder <ArrowRight size={16} />
            </Link>
            <Link
              to="/templates"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-black text-white transition-all hover:bg-white/10"
            >
              Browse Templates <Layers size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-6">
        <div className="rounded-[2.25rem] border border-slate-100 bg-white p-7 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
          <div className="flex items-center gap-2 mb-6">
            <Workflow size={16} className="text-zinc-400" />
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-slate-400">Core workflows</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {projectCards.map(card => (
              <div key={card.title} className="rounded-[1.75rem] border border-slate-100 bg-[linear-gradient(180deg,#ffffff,#f8fafc)] p-5">
                <card.icon size={18} className="text-zinc-400" />
                <h3 className="mt-4 text-lg font-black text-slate-900">{card.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{card.copy}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2.25rem] border border-slate-100 bg-[linear-gradient(160deg,#020617_0%,#111827_55%,#0f172a_100%)] p-7 text-white shadow-2xl">
          <div className="flex items-center gap-2 mb-6">
            <CalendarDays size={16} className="text-white/50" />
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-white/55">Latest letter</p>
          </div>

          <h2 className="text-2xl font-black tracking-tight">
            {latestScheme ? latestScheme.name : 'No letter created yet'}
          </h2>
          <p className="mt-4 text-sm leading-7 text-white/70">
            {latestScheme
              ? `${new Date(latestScheme.year ?? 2026, (latestScheme.month ?? 1) - 1).toLocaleString('default', { month: 'long', year: 'numeric' })} · ${latestScheme.geographyScope?.length ? `${latestScheme.geographyScope.length} scope item(s)` : 'Pan India'}`
              : 'Create a monthly letter to see its summary here.'}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-[10px] font-black uppercase tracking-[0.28em] text-white/45">Products</p>
              <p className="mt-2 text-2xl font-black">{products.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-[10px] font-black uppercase tracking-[0.28em] text-white/45">Master rows</p>
              <p className="mt-2 text-2xl font-black">{schemeMasterRecords.length}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
