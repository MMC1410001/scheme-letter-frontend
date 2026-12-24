import React, { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3, Map, Box, List,
  Settings, User as UserIcon, Layers, PenSquare, Database
} from 'lucide-react';
import { clsx } from 'clsx';

const SidebarItem = ({ to, icon, label, active }: { to: string, icon: ReactNode, label: string, active: boolean }) => (
  <Link
    to={to}
    className={clsx(
      "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all mb-0.5 group",
      active
        ? "bg-brand-purple text-white shadow-md shadow-brand-purple/20 font-bold"
        : "text-slate-500 hover:bg-slate-50 hover:text-slate-800 font-semibold"
    )}
  >
    <span className={clsx("shrink-0 transition-transform", active ? "" : "group-hover:scale-110")}>{icon}</span>
    <span className="text-[13px]">{label}</span>
  </Link>
);

const SectionLabel = ({ label }: { label: string }) => (
  <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] px-3 mb-2 mt-6 first:mt-0">{label}</p>
);

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div className="w-56 bg-white border-r border-slate-100 flex flex-col py-6 px-4 h-full shrink-0">
      <div className="mb-8 px-1">
        <img src="/logo.png" alt="Acme Paints Logo" className="w-[140px]" />
        <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.25em] mt-2.5 ml-0.5">Scheme Builder</p>
      </div>

      <nav className="flex-1">
        {!isAdmin ? (
          <>
            <SectionLabel label="Main" />
            <SidebarItem to="/" icon={<BarChart3 size={16} />} label="Dashboard" active={location.pathname === '/'} />
            <SidebarItem to="/schemes" icon={<PenSquare size={16} />} label="Monthly Schemes" active={location.pathname.startsWith('/schemes')} />
            <SidebarItem to="/templates" icon={<Layers size={16} />} label="Letter Templates" active={location.pathname.startsWith('/templates')} />

            <SectionLabel label="Settings" />
            <SidebarItem to="/admin" icon={<Settings size={16} />} label="Admin Console" active={false} />
          </>
        ) : (
          <>
            <SectionLabel label="Admin Console" />
            <SidebarItem to="/admin/masters/geography" icon={<Map size={16} />} label="Geography" active={location.pathname === '/admin/masters/geography'} />
            <SidebarItem to="/admin/masters/categories" icon={<List size={16} />} label="Categories" active={location.pathname === '/admin/masters/categories'} />
            <SidebarItem to="/admin/masters/products" icon={<Box size={16} />} label="Products" active={location.pathname === '/admin/masters/products'} />
            <SidebarItem to="/admin/masters/scheme-master" icon={<Database size={16} />} label="Scheme Master" active={location.pathname === '/admin/masters/scheme-master'} />

            <SectionLabel label="Navigation" />
            <SidebarItem to="/" icon={<BarChart3 size={16} />} label="Back to Dashboard" active={false} />
          </>
        )}
      </nav>

      <div className="mt-auto pt-4 border-t border-slate-100 flex items-center gap-2.5 px-1">
        <div className="w-8 h-8 bg-brand-purple/10 rounded-lg flex items-center justify-center text-brand-purple shrink-0">
            <UserIcon size={15} />
        </div>
        <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-800 truncate">Creator</p>
            <p className="text-[9px] font-medium text-slate-400 uppercase tracking-wider">Acme Paints</p>
        </div>
      </div>
    </div>
  );
};
