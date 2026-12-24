import React from 'react';
import { ComponentInstance } from '../../types';
import { clsx } from 'clsx';
import { InBillTable } from './InBillTable';
import { ValueSlabs } from './ValueSlabs';
import { EarlyBird } from './EarlyBird';
import { Bonanza } from './Bonanza';
import { ImageComponent } from './Image';
import { RichText } from './RichText';
import { Note } from './Note';
import { LayoutDashboard } from 'lucide-react';

interface Props {
  instanceId: string;
  config: {
    columns: { width: string; component: ComponentInstance | null }[];
  };
  onUpdate: (config: any) => void;
  geographyData: any;
  categories: any;
  allProducts: any;
}

export const MultiColumnLayout: React.FC<Props> = ({ instanceId, config, onUpdate, geographyData, categories, allProducts }) => {

  const renderInnerComponent = (comp: ComponentInstance | null, colIndex: number) => {
      if (!comp) {
          return (
              <div className="h-full min-h-[200px] border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-300">
                  <LayoutDashboard size={32} className="mb-2 opacity-20" />
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-40 text-center">Empty Column<br/>Assign from Properties</span>
              </div>
          );
      }

      const updateInner = (newConfig: any) => {
          const newColumns = [...config.columns];
          newColumns[colIndex] = { ...newColumns[colIndex], component: { ...comp, config: newConfig } };
          onUpdate({ ...config, columns: newColumns });
      };

      switch (comp.type) {
        case 'rich-text': return <RichText instanceId={comp.id} config={comp.config} onUpdate={updateInner} />;
        case 'note': return <Note instanceId={comp.id} config={comp.config} onUpdate={updateInner} />;
        case 'in-bill-table':
          return (
            <InBillTable
              instanceId={comp.id}
              rows={comp.config.rows}
              title={comp.config.title}
              mode={comp.config.mode || 'overall'}
              categories={categories}
              allProducts={allProducts}
              geographyData={geographyData}
              onUpdate={(rows) => updateInner({ ...comp.config, rows })}
              onConfigChange={(patch) => updateInner({ ...comp.config, ...patch, rows: comp.config.rows })}
            />
          );
        case 'value-slabs': return <ValueSlabs instanceId={comp.id} config={comp.config} onUpdate={updateInner} />;
        case 'early-bird': return <EarlyBird instanceId={comp.id} config={comp.config} onUpdate={updateInner} />;
        case 'bonanza': return <Bonanza instanceId={comp.id} config={comp.config} onUpdate={updateInner} />;
        case 'image': return <ImageComponent instanceId={comp.id} config={comp.config} onUpdate={updateInner} />;
        default: return null;
      }
  };

  return (
    <div className="flex gap-6 w-full animate-in">
        {config.columns.map((col, idx) => (
            <div key={idx} style={{ width: col.width || `${100 / config.columns.length}%` }} className="flex-shrink-0 transition-all">
                {renderInnerComponent(col.component, idx)}
            </div>
        ))}
    </div>
  );
};
