import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';

// Components
import { Sidebar } from './components/layout/Sidebar';

// Pages
import { CreatorDashboard } from './pages/dashboard/CreatorDashboard';
import { TemplateList } from './pages/templates/TemplateList';
import { TemplateEdit } from './pages/templates/TemplateEdit';
import { SchemeList } from './pages/schemes/SchemeList';
import { SchemeEditorPage } from './pages/schemes/SchemeEditorPage';
import { GeographyMaster } from './pages/admin/masters/GeographyMaster';
import { CategoryMaster } from './pages/admin/masters/CategoryMaster';
import { ProductMaster } from './pages/admin/masters/ProductMaster';
import { SchemeMaster } from './pages/admin/masters/SchemeMaster';
import { AdminHome } from './pages/admin/AdminHome';
import { SchemeLetterDelta } from './pages/schemes/SchemeLetterDelta';


const App: React.FC = () => {
  const location = useLocation();
  const isEditor = location.pathname.match(/\/(?:templates|schemes)\/[^/]+\/edit$/) !== null;

  if (isEditor) {
      return (
          <Routes>
              <Route path="/templates/:id/edit" element={<TemplateEdit />} />
              <Route path="/schemes/:id/edit" element={<SchemeEditorPage />} />
          </Routes>
      );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden relative">
          <header className="h-14 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-10">
              <div className="flex items-center gap-3">
                  <div className="w-1.5 h-5 bg-zinc-900 rounded-full" />
                  <span className="text-sm font-black text-slate-800 uppercase tracking-widest">Acme Paints</span>
                  <span className="text-slate-200 text-lg font-thin">/</span>
                  <span className="text-sm font-bold text-slate-500">Scheme Builder Platform</span>
              </div>
              <div className="flex items-center gap-4">
                  <button className="relative p-2 text-slate-400 hover:text-zinc-900 transition-colors rounded-lg hover:bg-zinc-50">
                      <Bell size={18} />
                      <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
                  </button>
              </div>
          </header>

          <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              <Routes>
                  <Route path="/" element={<CreatorDashboard />} />
                  <Route path="/templates" element={<TemplateList />} />
                  <Route path="/schemes" element={<SchemeList />} />
                  <Route path="/admin" element={<AdminHome />} />
                  <Route path="/admin/masters" element={<AdminHome />} />
                  <Route path="/admin/masters/geography" element={<GeographyMaster />} />
                  <Route path="/admin/masters/categories" element={<CategoryMaster />} />
                  <Route path="/admin/masters/products" element={<ProductMaster />} />
                  <Route path="/admin/masters/scheme-master" element={<SchemeMaster />} />
                  <Route path="/schemes/:id/delta" element={<SchemeLetterDelta />} />

                  <Route path="*" element={<div className="flex items-center justify-center h-full text-slate-400 uppercase tracking-[.2em] font-light">404 | Coming Soon</div>} />
              </Routes>
          </main>
      </div>
    </div>
  );
};

export default App;
