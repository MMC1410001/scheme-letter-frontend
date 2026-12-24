import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Box, Database, List, MapPinned, Sparkles } from 'lucide-react';

const tiles = [
  {
    title: 'Geography',
    description: 'Manage zones, regions, and depots.',
    to: '/admin/masters/geography',
    icon: MapPinned,
    tone: 'bg-brand-purple/10 text-brand-purple',
  },
  {
    title: 'Categories',
    description: 'Edit product category groups.',
    to: '/admin/masters/categories',
    icon: List,
    tone: 'bg-brand-green/10 text-brand-green',
  },
  {
    title: 'Products',
    description: 'Maintain SKU master data.',
    to: '/admin/masters/products',
    icon: Box,
    tone: 'bg-brand-orange/10 text-brand-orange',
  },
  {
    title: 'Scheme Master',
    description: 'Review extracted letter rows with month, scope, and region filters.',
    to: '/admin/masters/scheme-master',
    icon: Database,
    tone: 'bg-slate-900 text-white',
    featured: true,
  },
];

export const AdminHome: React.FC = () => {
  return (
    <div className="animate-in space-y-8">
      <div className="max-w-4xl">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={16} className="text-brand-purple" />
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.28em]">Admin Console</p>
        </div>
        <h2 className="text-4xl font-black text-slate-900 tracking-tight leading-none mb-3">Master Data Hub</h2>
        <p className="text-sm text-slate-500 font-medium leading-6">
          Open the core masters from one place. The highlighted Scheme Master is where the app extracts and organizes data from your generated letters.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {tiles.map((tile) => (
          <Link
            key={tile.title}
            to={tile.to}
            className="group bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 hover:shadow-2xl hover:shadow-brand-purple/5 transition-all"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${tile.tone}`}>
                  <tile.icon size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900">{tile.title}</h3>
                  <p className="text-sm text-slate-500 mt-1 leading-6 max-w-md">{tile.description}</p>
                </div>
              </div>
              <ArrowRight size={18} className="text-slate-300 group-hover:text-slate-900 group-hover:translate-x-1 transition-all" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
